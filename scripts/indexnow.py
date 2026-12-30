#!/usr/bin/env python3
"""Darts.bid IndexNow submission after a successful production deployment.

Default mode only checks the published site; pass --submit to send a request.
This file is usable on its own with Python 3 (no third-party dependencies).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import sys
import tempfile
from dataclasses import dataclass
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path
from typing import Callable
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener
from xml.etree import ElementTree as ET

HOST = "darts.bid"
ORIGIN = "https://" + HOST
KEY = "d091351fe01947f65a5c2234a9b70f12"
KEY_URL = f"{ORIGIN}/{KEY}.txt"
SITEMAP_URL = f"{ORIGIN}/sitemap.xml"
HOME_URL = f"{ORIGIN}/fi/"
ENDPOINT = "https://api.indexnow.org/indexnow"
STANDALONE_VERSION = "0.17.1"
NS = {"s": "http://www.sitemaps.org/schemas/sitemap/0.9"}
MAX_XML = 10 * 1024 * 1024
MAX_HTML = 2 * 1024 * 1024


class IndexNowError(Exception):
    pass


@dataclass(frozen=True)
class Reply:
    status: int
    body: bytes
    headers: dict[str, str]


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def request(method: str, url: str, payload: bytes | None = None,
            limit: int = MAX_HTML) -> Reply:
    """Communicate only with the supplied endpoint; never follow redirects."""
    headers = {"User-Agent": "Darts.bid-IndexNow/1.0", "Cache-Control": "no-cache"}
    if payload is not None:
        headers["Content-Type"] = "application/json; charset=utf-8"
    req = Request(url, data=payload, headers=headers, method=method)
    try:
        try:
            response = build_opener(NoRedirect()).open(req, timeout=30)
        except HTTPError as exc:
            response = exc
        with response:
            data = response.read(limit + 1)
            if len(data) > limit:
                raise IndexNowError("Vastaus on liian suuri: " + url)
            return Reply(response.code, data, {k.lower(): v for k, v in response.headers.items()})
    except (OSError, URLError, TimeoutError) as exc:
        raise IndexNowError(f"Verkkovirhe: {url}: {exc}") from exc


# Network requests are injectable for local tests, never sent during a build.
Requester = Callable[[str, str, bytes | None, int], Reply]


def get_ok(get: Requester, url: str, limit: int) -> bytes:
    response = get("GET", url, None, limit)
    if response.status != 200:
        raise IndexNowError(f"Julkaistun sivuston tarkistus epäonnistui (HTTP {response.status}): {url}")
    return response.body


class PageMetadata(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonicals: list[str] = []
        self.schemas: list[str] = []
        self._schema: list[str] | None = None

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "link" and values.get("rel") == "canonical":
            self.canonicals.append(values.get("href", ""))
        if tag == "script" and values.get("id") == "app-schema" and values.get("type") == "application/ld+json":
            self._schema = []

    def handle_data(self, data):
        if self._schema is not None:
            self._schema.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self._schema is not None:
            self.schemas.append("".join(self._schema))
            self._schema = None


def published_version(data: bytes) -> str:
    try:
        parser = PageMetadata()
        parser.feed(data.decode("utf-8"))
        if parser.canonicals != [HOME_URL] or len(parser.schemas) != 1:
            raise IndexNowError("Suomenkielisen etusivun canonical tai sovelluksen JSON-LD puuttuu.")
        graph = json.loads(parser.schemas[0])["@graph"]
        apps = [node for node in graph if node.get("@type") == "WebApplication"
                and node.get("url") == HOME_URL]
        if len(apps) != 1 or not isinstance(apps[0].get("softwareVersion"), str):
            raise IndexNowError("Julkaistun sovelluksen versionumero puuttuu.")
        return apps[0]["softwareVersion"]
    except (ValueError, KeyError, TypeError, AttributeError) as exc:
        raise IndexNowError("Julkaistun sivun metatietoja ei voitu lukea.") from exc


def sitemap_urls(data: bytes) -> list[str]:
    """Only direct canonical entries, never alternate links, queries or other hosts."""
    try:
        root = ET.fromstring(data)
    except ET.ParseError as exc:
        raise IndexNowError("Sivustokartta ei ole kelvollista XML:ää.") from exc
    if root.tag != f"{{{NS['s']}}}urlset":
        raise IndexNowError("Odotettiin sitemap.xml:n urlset-sivustokarttaa.")
    entries = root.findall("s:url", NS)
    if not 1 <= len(entries) <= 10000:
        raise IndexNowError("Sivustokartassa tulee olla 1–10 000 URL-osoitetta.")
    urls = []
    for entry in entries:
        locs = entry.findall("s:loc", NS)
        if len(locs) != 1 or not locs[0].text:
            raise IndexNowError("Sivustokartan URL-merkintä on puutteellinen.")
        url = locs[0].text.strip()
        try:
            parsed = urlsplit(url)
        except ValueError as exc:
            raise IndexNowError("Virheellinen URL sivustokartassa.") from exc
        if (parsed.scheme != "https" or parsed.netloc != HOST or not parsed.path.startswith("/")
                or parsed.query or parsed.fragment or "?" in url or "#" in url
                or any(c.isspace() or ord(c) < 33 for c in url)):
            raise IndexNowError("Sivustokartassa on muu kuin julkinen darts.bid HTTPS-URL: " + url)
        urls.append(url)
    unique = sorted(set(urls))
    if HOME_URL not in unique:
        raise IndexNowError("Sivustokartasta puuttuu oletuskielen canonical-osoite /fi/.")
    return unique


@dataclass(frozen=True)
class Release:
    version: str
    urls: list[str]

    @property
    def fingerprint(self) -> str:
        # A new release represents a changed web application across all language variants.
        data = json.dumps([HOST, KEY, self.version, self.urls], separators=(",", ":"), ensure_ascii=True)
        return hashlib.sha256(data.encode("utf-8")).hexdigest()

    def payload(self) -> bytes:
        return json.dumps({
            "host": HOST,
            "key": KEY,
            "keyLocation": KEY_URL,
            "urlList": self.urls,
        }, ensure_ascii=True).encode("utf-8")


def preflight(expected: str, get: Requester = request) -> Release:
    key = get_ok(get, KEY_URL, 1024)
    if key.strip() != KEY.encode("ascii"):
        raise IndexNowError("IndexNow-avain ei täsmää. Tarkista Pages-julkaisu.")
    version = published_version(get_ok(get, HOME_URL, MAX_HTML))
    if version != expected:
        raise IndexNowError(f"Verkossa on v{version}, mutta odotettiin v{expected}. Julkaise oikea Pages-paketti ensin.")
    urls = sitemap_urls(get_ok(get, SITEMAP_URL, MAX_XML))
    return Release(version, urls)


def state_path() -> Path:
    base = os.environ.get("XDG_STATE_HOME")
    root = Path(base) if base else Path.home() / ".local" / "state"
    return root / "darts-indexnow" / "sent.json"


def read_state(path: Path) -> dict:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(value, dict):
            raise ValueError("state is not an object")
        return value
    except FileNotFoundError:
        return {}
    except (ValueError, OSError) as exc:
        raise IndexNowError(f"Paikallista IndexNow-historiaa ei voitu lukea: {path}") from exc


def save_state(path: Path, state: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = None
    try:
        with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as f:
            tmp = Path(f.name)
            json.dump(state, f, indent=2, ensure_ascii=False)
            f.write("\n")
        os.replace(tmp, path)
    finally:
        if tmp is not None:
            tmp.unlink(missing_ok=True)


class SubmissionLock:
    """An atomic exclusive lock prevents concurrent local submissions.
    If the process is killed, the .lock file must be removed manually."""
    def __init__(self, path: Path):
        self.path = path.with_suffix(".lock")
        self.fd = None

    def __enter__(self):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        try:
            self.fd = os.open(self.path, os.O_CREAT | os.O_EXCL | os.O_WRONLY, 0o600)
        except FileExistsError as exc:
            raise IndexNowError(f"Ilmoitus on käynnissä tai lukitustiedosto jäi aiemmasta ajosta: {self.path}") from exc
        return self

    def __exit__(self, *exc):
        if self.fd is not None:
            os.close(self.fd)
            self.path.unlink(missing_ok=True)


def submit(release: Release, path: Path, post: Requester = request, force: bool = False) -> tuple[str, int | None]:
    with SubmissionLock(path):
        state = read_state(path)
        key = release.fingerprint
        if key in state and not force:
            old = state[key]
            return "duplicate", old.get("status") if isinstance(old, dict) else None
        try:
            response = post("POST", ENDPOINT, release.payload(), 64 * 1024)
        except IndexNowError as exc:
            raise IndexNowError("POST-pyynnön tulosta ei voitu varmistaa. Tarkista Bingin IndexNow-näkymä ennen uutta yritystä. " + str(exc)) from exc
        if response.status not in (200, 202):
            reasons = {
                400: "Tarkista lähetettävä JSON.",
                403: "Avainta ei voitu vahvistaa. Tarkista avaintiedoston saatavuus.",
                422: "Tarkista avain ja URL-osoitteiden verkkotunnus.",
                429: "Pyyntöjä on liikaa; odota ennen uutta yritystä.",
            }
            retry = response.headers.get("retry-after")
            msg = f"IndexNow HTTP {response.status}: {reasons.get(response.status, 'Ilmoitusta ei hyväksytty.')}"
            if retry:
                msg += f" Retry-After: {retry}"
            raise IndexNowError(msg)
        state[key] = {"version": release.version, "status": response.status,
                      "urls": len(release.urls), "time_utc": datetime.now(timezone.utc).isoformat()}
        try:
            save_state(path, state)
        except OSError as exc:
            # Search engine may already have accepted the submission. Do not retry blindly.
            raise IndexNowError(f"IndexNow vastaanotti pyynnön (HTTP {response.status}), mutta historiaa ei voitu tallentaa. Tarkista Bing ennen uutta yritystä: {exc}") from exc
        return "sent", response.status


def default_version() -> str:
    # Under the source tree, always expect the current package.json version.
    package = Path(__file__).resolve().parent.parent / "package.json"
    try:
        content = json.loads(package.read_text(encoding="utf-8"))
        if content.get("name") == "darts-pwa" and isinstance(content.get("version"), str):
            return content["version"]
    except (OSError, ValueError, AttributeError):
        pass
    return STANDALONE_VERSION


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Tarkista darts.bid-julkaisu ja ilmoita sivustokartan URL-osoitteet IndexNow-palvelulle.")
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--check", action="store_true", help="Tarkista julkaisu, älä lähetä ilmoitusta (oletus).")
    modes.add_argument("--submit", action="store_true", help="Lähetä tarkistettu julkaisu IndexNow-palvelulle.")
    parser.add_argument("--version", default=default_version(), help="Odotettu julkaisuversio, esim. 0.17.1.")
    parser.add_argument("--force", action="store_true", help="Lähetä myös aiemmin ilmoitettu julkaisu; vain tarvittaessa.")
    args = parser.parse_args(argv)
    if args.force and not args.submit:
        parser.error("--force edellyttää --submit-valintaa")
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+(?:[-+][A-Za-z0-9.-]+)?", args.version):
        parser.error("Virheellinen versionumero")
    try:
        release = preflight(args.version)
        print(f"Darts.bid v{release.version}: avain ja sivustokartta OK. {len(release.urls)} canonical-osoitetta.")
        if not args.submit:
            for url in release.urls:
                print("  " + url)
            print("Tarkistus onnistui. Ilmoitusta ei lähetetty; lähetä --submit-valinnalla.")
            return 0
        result, status = submit(release, state_path(), force=args.force)
        if result == "duplicate":
            print(f"Tämä julkaisu on jo ilmoitettu (HTTP {status}). Ei uutta pyyntöä.")
        elif status == 202:
            print("HTTP 202: URL-ilmoitus vastaanotettu. IndexNow-avaimen vahvistus on vielä kesken.")
        else:
            print("HTTP 200: URL-ilmoitus vastaanotettu.")
        print("Tarkista ilmoitus Bing Webmaster Toolsin IndexNow-näkymästä. Tämä ei takaa indeksointia.")
        return 0
    except (IndexNowError, OSError) as exc:
        print("VIRHE: " + str(exc), file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
