# Darts.bid – pistelaskuri v0.18.0

## v0.18.0 – hakusanakohtaiset sisältösivut

12 aihetta × 17 kieltä = 204 uutta staattista opassivua, yhteensä 238 canonical-URL-osoitetta. Opassivut ovat verkossa luettavia eivätkä lisää sovelluksen pakollista offline-esilatausta. GitHub Actions, Cloudflare Worker ja aiempi lähdekoodinäkymä säilyvät. IndexNow tarkistaa julkaisuversion ja lukee kaikki 238 canonical-osoitetta samasta sitemap.xml-tiedostosta.


Versio v0.17.1 yhdistää avoimen lähdekoodin toiminnot ja 17 kielikohtaista palveluesittelyä. Sivustokartassa on 34 canonical-osoitetta.


17-kielinen, mobiiliin suunniteltu Progressive Web App (PWA). Sama sovellus
toimii Androidissa, iPhonessa ja tietokoneen selaimessa. Paikalliset pelit eivät tarvitse palvelinrajapintaa. Valinnainen verkkopeli käyttää omaa Cloudflare Worker -palvelua. Valinnainen käyttäjätili ja pilvisynkronointi käyttävät samaa Worker-palvelua. Ei mainoksia, analytiikkaa eikä ulkoisia fontteja.

## Install / Asenna Darts.bid
- **[Open Darts.bid / Avaa sovellus](https://darts.bid/)** – Android, iPhone, desktop.
- Android: browser menu → Install app / Add to home screen.
- iPhone: Safari → Share → Add to Home Screen; open as a web app where offered.
- No APK, no app store, no separate GitHub Pages installation.

## Source code / Lähdekoodi
- [GitHub repository](https://github.com/savolai1/darts.bid)
- [Download v0.18.0 source (ZIP)](https://github.com/savolai1/darts.bid/archive/refs/tags/v0.18.0.zip)
- [Releases](https://github.com/savolai1/darts.bid/releases) · [Issues](https://github.com/savolai1/darts.bid/issues)
- License: [GNU AGPL v3.0 only](LICENSE) (SPDX: AGPL-3.0-only), for the project's own software. Third-party dependencies retain their respective licenses. See [ASSETS.md](ASSETS.md) for audio provenance and pre-publication checks.

## Uutta v0.17.1:ssa – avoin lähdekoodi

- Muut-valikon Avoin lähdekoodi -näkymä, GitHub-linkki alatunnisteessa.
- Lähdekoodin tarkastelu ja ZIP-lataus vastaavat näkyvää versiota; julkaise aina
  vastaava Git-tagi ennen tuotantojulkaisua.
- 17 kielen luonnoskäännökset, vaalea/tumma teema sekä arabian RTL-asettelu.
- Nykyinen PWA-asennus, välimuisti, pelit ja Worker-rajapinta säilyvät.



## Tikkakohtainen syöttö

X01 ja pisteharjoitus: oletuksena Tikka kerrallaan. Valitse Single, Double tai Triple ja paina taulun lukua 1–20. Ohi, 25 ja Bull 50 ovat omat painikkeensa. Kerroin palautuu singlenä seuraavalle tikalle. Kolme tikkapaikkaa näyttävät osumat ja laskettu summa näkyy yläreunassa. Peru tikka ja Tyhjennä korjaavat kirjaamattomia heittoja. Hyväksy pisteet kirjaa vuoron (kolme tikkaa tai X01:n aikaisempi lopetus/yliheitto). Lopetus ja yliheitto tunnistetaan heti tikkajärjestyksestä; uusien tikkojen syöttö estetään vuoron päätyttyä. Lopetusreitit päivittyvät jäljellä olevien tikkojen mukaan. X01:n yliheitot lasketaan tilastoissa edelleen kolmen tikan vuoroiksi.

Vuoron summa -välilehti säilyttää aiemman näppäimistön ja kokonaispisteiden syötön. Valittu syöttötapa säilyy samalla laitteella. Hyväksytyt vuorot tallentuvat kuten ennen; hyväksymätöntä tikkasyöttöä ei tallenneta sovelluksen sulkemisen yli. Vanha v0.2.0-tapahtumaloki on yhteensopiva.

## Ominaisuudet

- X01: 101, 301, 501 ja 701, 1–8 pelaajaa. Straight out ja Double out, kolmen tikan vuorosumma, mahdottomien pisteiden tarkistus, yliheitot, enintään kaksi automaattista lopetusreittiä. Lopetuksessa vahvistetaan käytettyjen tikkojen määrä, double outissa myös viimeisen tikan tupla.
- Cricket: 2–8 pelaajaa, 15–20 ja bull, tikkakohtainen syöttö, kolme merkkiä sulkee luvun. Ylimääräiset merkit tuottavat pisteitä vain jos vähintään yhdellä vastustajalla on luku auki. Kaikki kohteet sulkenut ja korkeimmissa (myös tasapisteissä) oleva pelaaja voittaa. Ei kierrosrajaa, ei cut-throat-varianttia.
- Kellokierros: yksin, 1–20 ja bull järjestyksessä, osuma/ohi, molemmat bullit kelpaavat. Pisteharjoitus: 10 kolmen tikan vuoroa, kokonaispisteet, keskiarvo ja paras vuoro.
- Ottelumuodot: yksittäinen legi, ensin 1–5 legivoittoa, tai 1–5 settivoittoa (1–5 legivoittoa per setti), X01 ja Cricket. Aloittaja kiertää pelaajilla jokaisessa legissä. Kahden pelaajan ottelu näyttää Best of -määrän; useammalla pelaajalla käytetään First to -sääntöä.
- X01-tilastot koko ottelusta: kolmen tikan keskiarvo (normaalit ja yliheitetyt vuorot 3 tikkaa, lopetuksessa valittu määrä), paras vuoro, 100+/140+/180, paras lopetus, tikat ja yliheitot. 100+ ja 140+ ovat kumulatiivisia. Cricket: pisteet, tikat, merkit ja MPR (sulkevat ja pisteitä tuottavat merkit per 3 tikkaa).
- Aktiivinen ottelu ja valmistuneiden pelien paikallinen arkisto, ei laitesynkronointia. Tila rakennetaan tapahtumalokista. Peruminen toimii myös legi- ja settirajoilla.
- PWA-manifesti, ikonit, Cloudflare-yhteensopiva service worker ja offline-valmiuden todellinen tarkistus. Sama verkkotunnus, ei tietokantaa.



## Asennus puhelimeen

- **Android:** avaa julkaistu osoite Chrome-selaimella, valikko → Asenna
  sovellus tai Lisää aloitusnäyttöön. Tarkka valikkoteksti riippuu selaimesta.
- **iPhone:** avaa osoite Safarilla → Jaa → Lisää Koti-valikkoon → Lisää.
  Jos näkyvissä, käytä avaa verkkosovelluksena -asetusta.

Avaa sovellus internetyhteydellä ja varmista, että alatunnisteessa lukee
Offline-valmis. Asenna vasta tämän jälkeen ja testaa sulkemalla sovellus kokonaan ja avaamalla se lentotilassa. Tämän jälkeen verkkoyhteyttä ei tarvita normaaliin pelaamiseen.
Selaimen tai sovelluksen datan poistaminen voi poistaa tallennetun pelin
ja offline-välimuistin. Selaimet voivat myös vapauttaa tallennustilaa.

## Päivitykset

Muuta lähdekoodia ja versionumeroa package.jsonissa, READMEssä, CHANGELOGissa
ja src/main.ts:n VERSION-vakiossa. Generoi lock-tiedoston uusi versio komennolla
`npm install --package-lock-only`, aja testit ja julkaise main-haaraan.

Build luo sisältötiivisteeseen perustuvan offline-välimuistin. Uusi
service worker odottaa, että vanhan version ikkunat suljetaan; avaa sovellus
uudelleen yhteydessä internetiin. Vanha välimuisti poistetaan vasta uuden
version aktivoituessa. Pelitallennus on erillinen välimuistista.

## Tiedostot

- `src/game.ts` – X01-säännöt; `src/session.ts` – ottelut, harjoitukset, tapahtumaloki ja tilastot; `src/cricket.ts` – Cricket; `src/checkout.ts` – lopetusreitit
- `src/main.ts` – käyttöliittymä ja tallennus
- `src/style.css` – responsiivinen ulkoasu
- `public/` – manifest ja kuvakkeet
- `scripts/build-sw.mjs` – offline-välimuistin generointi
- `tests/game.test.mts` – automaattiset sääntötestit
- `.github/workflows/deploy-frontend.yml` – GitHub Actions -julkaisutyönkulku
