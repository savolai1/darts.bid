"""Integration and protocol tests; all IndexNow HTTP traffic is mocked."""
import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from scripts import indexnow as m

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
VERSION = json.loads((ROOT / "package.json").read_text())["version"]
CODES = "fi en de fr nl et lv lt nb da is es pt ru uk ar tr".split()


def reply(status, body=b"", **headers):
    return m.Reply(status, body, headers)


def sitemap(urls):
    return ('<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
            + "".join(f"<url><loc>{u}</loc></url>" for u in urls) + "</urlset>").encode()


class Fake:
    def __init__(self, status=200):
        self.calls = []
        self.post_response = reply(status)
        self.files = {
            m.KEY_URL: reply(200, (DIST / (m.KEY + ".txt")).read_bytes()),
            m.HOME_URL: reply(200, (DIST / "fi/index.html").read_bytes()),
            m.SITEMAP_URL: reply(200, (DIST / "sitemap.xml").read_bytes()),
        }

    def __call__(self, method, url, data, limit):
        self.calls.append((method, url, data))
        if method == "POST":
            self.assert_endpoint(url)
            return self.post_response
        return self.files[url]

    @staticmethod
    def assert_endpoint(url):
        assert url == m.ENDPOINT

    @property
    def posts(self):
        return [json.loads(data) for method, _, data in self.calls if method == "POST"]


class IndexNowTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.state = Path(self.tmp.name) / "sent.json"
        self.fake = Fake()
        self.addCleanup(self.tmp.cleanup)

    def test_key_file_matches_protocol_and_is_public_not_cached(self):
        self.assertRegex(m.KEY, r"^[0-9a-f]{32}$")
        self.assertEqual((ROOT / "public" / (m.KEY+".txt")).read_bytes(), m.KEY.encode())
        self.assertEqual((DIST / (m.KEY+".txt")).read_bytes(), m.KEY.encode())
        self.assertNotIn(m.KEY, (DIST/"sw.js").read_text())

    def test_preflight_has_exact_238_canonical_urls_without_alternates_and_no_post(self):
        release = m.preflight(VERSION, self.fake)
        self.assertEqual(release.version, VERSION)
        self.assertEqual(release.urls, sorted(m.ORIGIN+"/"+c+"/"+suffix for c in CODES for suffix in ("","about/","darts-scoreboard/","501/","301/","cricket/","checkout-calculator/","practice/","rules/","dartboard-setup/","statistics/","online-darts/","tournament/","open-source/")))
        self.assertEqual(len(self.fake.calls), 3)
        self.assertFalse(self.fake.posts)
        self.assertEqual(m.default_version(), VERSION)

    def test_preflight_rejects_stale_version(self):
        with self.assertRaisesRegex(m.IndexNowError, "odotettiin"):
            m.preflight("0.15.0", self.fake)
        self.assertFalse(self.fake.posts)

    def test_preflight_rejects_wrong_key_and_redirect(self):
        self.fake.files[m.KEY_URL] = reply(200, b"<html>not key</html>")
        with self.assertRaisesRegex(m.IndexNowError, "avain"):
            m.preflight(VERSION, self.fake)
        self.fake.files[m.KEY_URL] = reply(302, b"", location="https://elsewhere.test/")
        with self.assertRaisesRegex(m.IndexNowError, "302"):
            m.preflight(VERSION, self.fake)
        self.assertFalse(self.fake.posts)

    def test_preflight_rejects_wrong_canonical(self):
        b = self.fake.files[m.HOME_URL].body.replace(b'<link rel="canonical" href="https://darts.bid/fi/">',
            b'<link rel="canonical" href="https://darts.bid/en/">')
        self.fake.files[m.HOME_URL] = reply(200, b)
        with self.assertRaisesRegex(m.IndexNowError, "canonical"):
            m.preflight(VERSION, self.fake)

    def test_sitemap_rejects_noncanonical_hosts_query_hash_and_http(self):
        for invalid in ("https://attacker.example/fi/", "https://darts.bid.attacker.example/fi/",
                        "http://darts.bid/en/", "https://darts.bid/en/#a",
                        "https://darts.bid/en/?token=abc", "https://darts.bid:443/en/"):
            with self.subTest(invalid=invalid):
                with self.assertRaises(m.IndexNowError):
                    m.sitemap_urls(sitemap([m.HOME_URL, invalid]))

    def test_sitemap_rejects_invalid_and_empty_xml_or_missing_home(self):
        for invalid in (b"<html>", b"<urlset/>", sitemap([]), sitemap([m.ORIGIN+"/en/"])):
            with self.subTest(invalid=invalid):
                with self.assertRaises(m.IndexNowError):
                    m.sitemap_urls(invalid)

    def test_fingerprint_stable_and_url_deduplication(self):
        a = m.sitemap_urls(sitemap([m.HOME_URL, m.ORIGIN+"/en/", m.HOME_URL]))
        b = m.sitemap_urls(sitemap([m.ORIGIN+"/en/", m.HOME_URL]))
        self.assertEqual(a, b)
        self.assertEqual(m.Release(VERSION, a).fingerprint, m.Release(VERSION, b).fingerprint)
        self.assertNotEqual(m.Release(VERSION+".other", a).fingerprint, m.Release(VERSION, a).fingerprint)

    def test_post_payload_and_duplicate_guard(self):
        release = m.preflight(VERSION, self.fake)
        self.assertEqual(m.submit(release, self.state, self.fake), ("sent", 200))
        self.assertEqual(self.fake.posts, [{"host":m.HOST, "key":m.KEY,
            "keyLocation":m.KEY_URL, "urlList":release.urls}])
        self.assertEqual(m.submit(release, self.state, self.fake), ("duplicate", 200))
        self.assertEqual(len(self.fake.posts), 1)
        self.assertEqual(json.loads(self.state.read_text())[release.fingerprint]["status"], 200)
        self.assertEqual(m.submit(release, self.state, self.fake, force=True), ("sent", 200))
        self.assertEqual(len(self.fake.posts), 2)

    def test_202_means_received_pending_validation_and_deduplicates(self):
        self.fake.post_response = reply(202)
        release = m.preflight(VERSION, self.fake)
        self.assertEqual(m.submit(release, self.state, self.fake), ("sent", 202))
        self.assertEqual(m.submit(release, self.state, self.fake), ("duplicate", 202))
        self.assertEqual(len(self.fake.posts), 1)

    def test_unsuccessful_responses_not_recorded_no_retries(self):
        release = m.preflight(VERSION, self.fake)
        for status in (400,403,422,429,500):
            with self.subTest(status=status):
                self.fake.post_response = reply(status, **{"retry-after":"60"} if status == 429 else {})
                with self.assertRaisesRegex(m.IndexNowError, str(status)):
                    m.submit(release, self.state, self.fake)
                self.assertFalse(self.state.exists())
                self.assertFalse(self.state.with_suffix(".lock").exists())
        self.assertEqual(len(self.fake.posts), 5)

    def test_unknown_post_result_requires_manual_verification(self):
        release = m.preflight(VERSION, self.fake)
        def fail(*_):
            raise m.IndexNowError("timeout")
        with self.assertRaisesRegex(m.IndexNowError, "tulosta ei voitu varmistaa"):
            m.submit(release, self.state, fail)
        self.assertFalse(self.state.exists())

    def test_lock_blocks_concurrent_duplicate(self):
        release = m.preflight(VERSION, self.fake)
        with m.SubmissionLock(self.state):
            with self.assertRaisesRegex(m.IndexNowError, "lukitustiedosto"):
                m.submit(release, self.state, self.fake)
        self.assertFalse(self.fake.posts)

    def test_http_client_local_wire_format_and_no_redirect(self):
        calls = []
        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *_):
                pass
            def do_GET(self):
                calls.append(("GET", self.path))
                if self.path == "/redirect":
                    self.send_response(302)
                    self.send_header("Location","/target")
                    self.end_headers()
                else:
                    self.send_response(200)
                    self.end_headers()
                    self.wfile.write(b"ok")
            def do_POST(self):
                data = self.rfile.read(int(self.headers["Content-Length"]))
                calls.append(("POST", self.path, self.headers["Content-Type"], data))
                self.send_response(202)
                self.end_headers()
        server = ThreadingHTTPServer(("127.0.0.1",0), Handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base = f"http://127.0.0.1:{server.server_port}"
        try:
            r = m.request("GET", base+"/redirect", None, 100)
            self.assertEqual(r.status,302)
            self.assertEqual(calls, [("GET","/redirect")])
            release = m.preflight(VERSION,self.fake)
            r = m.request("POST",base+"/indexnow",release.payload(),1000)
            self.assertEqual(r.status,202)
            self.assertEqual(calls[-1],("POST","/indexnow","application/json; charset=utf-8",release.payload()))
        finally:
            server.shutdown()
            server.server_close()
            thread.join()

    def test_cli_default_checks_and_does_not_submit(self):
        # preflight default argument is fixed at import, patch the function to return a verified release.
        release = m.preflight(VERSION, self.fake)
        with patch.object(m, "preflight", return_value=release), patch.object(m, "submit") as send:
            with patch("builtins.print"):
                self.assertEqual(m.main([]), 0)
                send.assert_not_called()


if __name__ == "__main__":
    unittest.main()
