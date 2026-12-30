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

## Uutta v0.16.0:ssa – IndexNow (vaihe 5/9)

- Sivuston juureen lisätty pysyvä satunnaisesti luotu IndexNow-avain UTF-8-tekstitiedostona. Säilytä sama avain ja tiedostonimi seuraavissa julkaisuissa; tiedosto on tarkoituksella haettavissa www-palvelimelta.
- `scripts/indexnow.py` tarkistaa avaimen ja tuotannossa olevan version sekä lukee julkiset canonical-osoitteet sivustokartasta. Väärä versio, virheellinen avain tai ulkopuolinen URL pysäyttää ilmoituksen.
- `npm run indexnow:check` tarkistaa lähettämättä mitään. `npm run indexnow:submit` lähettää yhden JSON POST -pyynnön IndexNow'n yleiseen päätepisteeseen; osallistuvat hakukoneet jakavat ilmoituksen. Tarvitaan Python 3 (3.10+), ei lisäkirjastoja.
- Sama julkaisu ja URL-luettelo ilmoitetaan vain kerran samasta käyttäjäympäristöstä. Onnistunut vastaanotto tallentuu paikalliseen XDG_STATE_HOME-/darts-indexnow/sent.json-historiaan (oletuksena ~/.local/state/darts-indexnow/sent.json).
- HTTP 200 on onnistunut vastaanotto, 202 vastaanotto vahvistuksen ollessa kesken; virheelliset vastaukset eivät kirjaudu onnistumisiksi. Epävarman POST-verkkovirheen jälkeen tarkista Bing ennen uutta yritystä.
- Nykyisessä käsin tehtävässä Cloudflare ZIP-julkaisussa suorita ilmoituskomento julkaisun jälkeen. Komento voidaan ketjuttaa CLI-julkaisuun niin, että ilmoitus tapahtuu onnistuneen julkaisun jälkeen automaattisesti. Ei ilmoituksia selaimesta, ei julkista ilmoitusrajapintaa, ei toistuvaa ilmoitusta sivukäynneillä. Google Search Console säilyy erikseen.
- Avaintiedostoa ei välimuistiteta service workerissa eikä luetella sivustokartassa. Worker-palvelu, 17 kielisivun osoitteet, pelitiedot, tallennusavaimet ja 29 offline-resurssia säilyvät.
- Julkaise darts-pages-v0.16.0.zip, suorita ilmoitus ja tarkista Bing Webmaster Toolsin IndexNow-näkymä. Katso JULKAISU.md.

## Uutta v0.15.0:ssa – kansainvälinen SEO (vaihe 2/9)

- Kaikille 17 käyttöliittymäkielelle rakennetaan erillinen staattinen HTML-sivu:
  `/fi/`, `/en/`, `/de/`, `/fr/`, `/nl/`, `/et/`, `/lv/`, `/lt/`, `/nb/`, `/da/`, `/is/`, `/es/`, `/pt/`, `/ru/`, `/uk/`, `/ar/` ja `/tr/`.
- Kielikohtainen otsikko, kuvaus, esittely, HTML-lang, suunta, canonical, Open Graph, Twitter ja Schema.org. Jokaisessa sivussa 17 vastavuoroista hreflang-merkintää ja x-default `/fi/`. Sitemap.xml sisältää 17 canonical-osoitetta ja samat vaihtoehdot. Ei hakukoneisiin vielä ilmoitettuja URL-osoitteita tässä toimituksessa.
- Vanha juuriosoite `https://darts.bid/` säilyy PWA:n käynnistysosoitteena ja osoittaa canonicalilla `/fi/`:hin; ensimmäinen käynnistys käyttää suomea, palaava käyttäjä aiemmin valitsemaansa kieltä. Suora kieliosoite voittaa tallennetun kieliasetuksen; kielivalinta muuttaa osoitetta ilman sivun uudelleenlatausta tai pelin nollautumista.
- Kaikilla kielillä jaettu juuri/manifest, sama service worker ja sama tallennustila. Offline-välimuisti sisältää 29 resurssia, mukaan lukien 17 kielisivua ja juurisivun. Äänet ja käyttöliittymän kuvat jaetaan samasta juurihakemistosta.
- Tuntemattomalle polulle tuotetaan 404.html (noindex); service worker ei tarjoa väärää kielisivua eikä API:n korviketta.
- `npm run build` generoi kielisivut ennen service workeria. Tuotantopaketin monikielisyys kannattaa testata komennolla `npm run preview`; myös GitHub Pages -alihaku on huomioitu, mutta canonical-osoitteet osoittavat varsinaiseen darts.bid-verkkotunnukseen.
- Julkaise darts-pages-v0.15.0.zip nykyisen Cloudflare Pages -projektin uutena julkaisuna. Worker-rajapinta ja tallennusavaimet ennallaan. Uudet käännökset ovat tarkistamattomia luonnoksia.

## Uutta v0.14.0:ssa – tekninen SEO (vaihe 1/9)

- Etusivun staattinen HTML sisältää suomenkielisen esittelyn myös ilman JavaScriptiä; pistelaskenta tarvitsee edelleen JavaScriptin.
- Hakukoneotsikko, kuvaus, canonical (https://darts.bid/), yleinen indeksointiohje, Schema.org WebSite ja WebApplication -tiedot, Open Graph ja Twitter-kortti sekä olemassa olevan neliöikonin tarkka kokomääritys.
- `robots.txt` sallii julkisen sivuston indeksoinnin ja ilmoittaa `sitemap.xml`:n. Sivustokartassa vain oikea etusivu. Hash-näkymät ja käyttäjätiedot eivät ole erillisiä julkisia hakusivuja.
- Lyhyt kuvaus pelin asetusten alla kaikilla 17 käyttöliittymäkielellä. Etusivun oletuskieli säilyy suomena. Erilliset kieliosoitteet ja hreflang kuuluvat vaiheeseen 2.
- SEO-tiedostot palvellaan verkosta: service worker ei sijoita niitä offline-välimuistiin eikä korvaa niitä sovelluskuorella. Paikallinen peli ja offline-toiminta ennallaan.
- Korjattu aiemman package-lock.json-tiedoston tinyglobby-version virhe vastaamaan asennettua Vite 6.4.1:n riippuvuutta; uusia riippuvuuksia ei lisätty.
- Julkaise darts-pages-v0.14.0.zip nykyisessä Cloudflare Pages -projektissa. Worker- ja tallennusavaimet säilyvät. Katso JULKAISU.md.

## Uutta v0.13.0:ssa

- **Tilastot:** pelaaja + ajanjakso (7, 30, 90, 365 päivää tai kaikki), ensimmäisten yhdeksän tikan painotettu keskiarvo (lyhyet legit mukaan), lopetusvuorot (mahdollinen checkout vuoron alussa, ei todellisten tuplayritysten prosentti), osumakartta sektori- ja kerroinkohtaisesti otteluista ja harjoituksista, harjoittelun seuranta. Single-renkaan sisä- ja ulkopuolta ei erotella, sillä vanha tallennus ei säilytä osumakoordinaatteja.
- **Harjoittelu:** Single-harjoitus (S1–S20), kuuden kohteen päivittäinen haaste (vaihtuu UTC-vuorokauden vaihtuessa), kuuden kohteen henkilökohtainen kehitysharjoitus, joka valitsee heikoimmat vähintään kahdesti harjoitellut kohteet; puuttuvat kohteet täytetään yhdistelmäharjoituksen oletuskohteilla. Suunnitelma säilytetään harjoittelun alussa.
- **Pelimuodot:** Shanghai 1–7 (Shanghai samassa vuorossa voittaa, tasapisteissä 7:n jatkokierros), Killer (2–8 pelaajaa, omat numerot D1–D8 pelaajajärjestyksessä, kolme elämää, oma tupla aktivoi Killerin, vastustajan tupla vähentää elämän) ja Bob’s 27 (yksinpeli D1–D20 + bull, kolme tikkaa per kohde, nollassa tai sen alla peli päättyy). Aiempi Kellokierros on Around the World. Uudet pelimuodot ovat paikallisia, eivät verkkopelin uusia sääntöjä. Pelit tallentuvat samaan arkistoon, peruminen ja palautus toimivat.
- **Kamerapisteytys (beta):** X01- ja pisteharjoituksen syöttötapojen vieressä. Kamerakuva käsitellään vain selaimen muistissa. Tunnistin vertaa videoruutua vertailukuvaan, etsii vakaata pientä muutosta ja ehdottaa tikan mahdollista päätä. Ei AI-mallia eikä todellista kärjen varmistusta. Pelaaja hyväksyy tai korjaa, ja hyväksytyt tikat kirjataan vuoroksi tavallisella Hyväksy pisteet -painikkeella. Kalibrointi säilyy sivun aukiolon ajan, tarkista merkit seuraavalla vuorolla.
- 17 käyttöliittymäkieltä säilyvät. Uudet lyhyet valikkotekstit on käännetty; pitkät uudet ohjeet ovat suomeksi ja englanniksi, muilla kielillä käytetään englanninkielistä varatekstiä. Käännökset ovat luonnoksia.
- Ei uusia riippuvuuksia, ulkoista kamerapalvelua eikä muutoksia Worker-koodiin. Päivitä kaikki laitteet ennen uusien pelimuotojen arkiston pilvisynkronointia; vanha sovellus ei osaa lukea uuden pelimuodon tallennettuja tapahtumia. Pilvisynkronoinnin tuotantokäyttöä ei testattu.

### Kamera – käyttö

1. Avaa paikallinen X01 tai Pisteharjoitus ja paina Kamera (beta). Salli kameran käyttö. Kamera on kiinnitettävä suojattuun paikkaan heittolinjan ulkopuolelle; koko taulun tulee näkyä. Käytä vakaata valaistusta. Kameran lupa ja selaimen HTTPS-konteksti tarvitaan.
2. Kosketa kamerakuvassa tuplarenkaan ulkoreunaa kunkin sektorin keskeltä 20 ylhäällä, 6 oikealla, 3 alhaalla ja 11 vasemmalla. Tarkista kalibrointipisteet. Jos kamera siirtyy, kalibroi uudelleen.
3. Ennen ensimmäistä tikkaa (tai vuoron alussa tikkojen poistamisen jälkeen) paina Aseta vertailukuva. Odota heiton jälkeen, että liike lakkaa. Tunnistin näyttää mahdollisen osuman. Tarkista tikan oikea kärki, vaihda vaihtoehtoista päätä tai kosketa oikeaa kärkipistettä käsin. Paina Hyväksy tikka. Jos tikka ei näy tai kuva ei muutu riittävästi, voit merkitä Ohi tai sulkea kameran ja syöttää osuman käsin.
4. Toista seuraavilla tikoilla. Kamera sulkeutuu vuoron päättyessä; voit vielä korjata tikkoja normaalilla näytöllä ennen vuoron hyväksyntää. Kameravirta suljetaan myös dialogin sulkemisen ja sivulta poistumisen yhteydessä. Kamera voidaan avata uudelleen seuraavalla vuorolla.
5. Testaa ennen oikeaa peliä eri sektorit, tuplat, triplat ja bull. Pimeys, varjot, vanhat tikat, tärinä ja viisto kuva voivat aiheuttaa väärän tuloksen. Tarkkuutta ei ole testattu fyysisellä taululla; tätä ei tule käyttää ilman ihmisen tarkistusta.

## v0.12.0:n ominaisuudet

- Uusi englanninkielinen darts-kilpailukuuluttajan tyylinen ääni, voimakas puhe ja kevyt tilakaiku. Pistemäärät 0–180 ja yliheiton "No score".
- 180 pistettä: erillinen pitkä "One hundred and eighty!" -kuulutus. Muut luvut muodostetaan alkuperäisistä äänitetyistä lukusanoista.
- Kuulutuskieli on englanti kaikilla 17 käyttöliittymäkielellä. Nykyinen äänipainike säilyy, ja ääni toimii ilman verkkoyhteyttä, kun offline-varat on tallennettu.
- Vanha offline-ääni ja paikallinen puhesyntetisaattori ovat varavaihtoehtoja. Automaattinen tietokonevastustajan vuoro odottaa aktiivisen kuulutuksen päättymistä.
- Ääni on generoitu, eikä jäljittele nimettyä henkilöä. Kuulutusten ajoitus, äänenvoimakkuus ja tekninen integraatio tarkistettu; puheen kuunteluarvio ja jokaisen luvun lausunnan tarkistus jäävät käyttöönottoon.
- Julkaise v0.12.0:n Pages-paketti. Ei Worker-muutoksia.

## v0.11.0:n ominaisuudet

- Espanja (Español), portugali (Português, Portugali), venäjä (Русский), ukraina (Українська), arabia (العربية) ja turkki (Türkçe). Yhteensä 17 kieltä.
- Kielivalikko lajitellaan automaattisesti omakielisten nimien mukaan: latinalaiset nimet aakkosjärjestyksessä, sitten kyrilliset nimet ja arabia.
- Jokaisella uudella kielellä 398 käännösavainta omassa paikallisessa sanakirjassa. Arabia käyttää oikealta vasemmalle luettavaa asettelua. Numeerinen näppäimistö, taulu, lopetusreitit ja avainkoodit säilyvät vasemmalta oikealle.
- Valittu kieli ja teema muistetaan. Äänikuulutus käyttää paikallista puheääntä tai englanninkielistä varaääntä.
- Uudet käännökset ovat tarkistamattomia luonnoskäännöksiä. RTL-asettelun automaattiset testit eivät korvaa fyysisen laitteen visuaalista tarkistusta. Julkaise darts-pages-v0.11.0.zip. Worker-palvelu on muuttumaton.

## v0.10.0:n ominaisuudet

- Kielet: Suomi, English, Deutsch, Français, Nederlands, Eesti, Latviešu, Lietuvių, Norsk bokmål, Dansk ja Íslenska.
- Jokaisella uudella kielellä on oma lähdekoodin sanakirja (src/locales/), joka kattaa 398 käyttöliittymän käännösavainta. Sanakirjat ovat paikallisia, eivätkä vaadi käännös-API:a tai verkkoyhteyttä.
- Kielivalikko näyttää kaikki vaihtoehdot omakielisinä ja tarvittaessa vierittyy. Kielivalinta, pelaajien nimet, pelitiedot ja teema säilyvät. Lukujen ja päivämäärien muotoilu seuraa valittua kieltä.
- Äänikuulutus valitsee laitteen paikallisen puheäänen, jos valitun kielen ääni on saatavilla. Muussa tapauksessa mukana oleva englanninkielinen ääni toimii kuten aiemmin. Uusia äänitiedostoja ei ole.
- Käännökset ovat ensimmäiset luonnoskäännökset, joita ei ole tarkistettu äidinkielisillä kielentarkistajilla. Yleinen darts-sanasto on paikoin englanniksi. Julkaise darts-pages-v0.10.0.zip. Worker-palvelu on muuttumaton.

## v0.9.0:n ominaisuudet

- Koko sovelluksen tumma ja vaalea dartstauluteema. Vaalea tila käyttää kermanvalkoista taustaa ja tummia tekstejä; punainen ja vihreä säilyvät toimintaväreinä.
- Kieli- ja äänipainikkeiden välinen kuu-/aurinkopainike vaihtaa teemaa heti ilman DOM-näkymän uudelleenrakennusta. Se säilyttää myös kirjaamattomat lomakkeet ja heittovuorot.
- Tumma on oletus. Teema tallennetaan laitekohtaisesti avaimella `darts-pwa.theme`, ja se palautetaan myös offline-tilassa.
- Julkaise darts-pages-v0.9.0.zip. Worker-palvelu ja pelitietojen tallennus säilyvät muuttumattomina.

## v0.8.0:n ominaisuudet

- Koko käyttöliittymän dartstaulusta johdettu värimaailma: musta, kerma, vihreä ja punainen.
- Peli ja Muut ovat ainoat näkyvät päänavigointipainikkeet. Muut avaa verkkopelin, harjoittelun, turnaukset, pelaajat, historian ja tilastot. Aktiivinen valinta ja selaimen historia toimivat kuten ennen.
- Valikko sulkeutuu valittaessa osio, klikattaessa muualle tai painettaessa Esc. Keskeneräinen vuoro säilyy näkymää vaihdettaessa.
- Päivitys muuttaa vain käyttöliittymää. Tallennukset, tiliavainkirjautuminen ja Worker v0.7.0 säilyvät. Ei sähköpostikirjautumista.
- Julkaise darts-pages-v0.8.0.zip. Uutta Worker-julkaisua ei tarvita, jos v0.7.0 on jo käytössä.

## v0.7.0:n ominaisuudet

- **Oma tili** yläpalkin henkilökuvakkeesta: luo yksityinen tili ja kirjaudu eri laitteilla 256-bittisellä satunnaisella tiliavaimella. Ei sähköpostia, salasanaa, julkista hakemistoa tai salasanan palautusta. Säilytä avain itse.
- Tiliavain näytetään luotaessa kerran. Kirjautumiseen annetaan sama avain, ei pelaajaprofiilin nimeä. Palvelin säilyttää avaimesta johdetun tunnisteen ja satunnaisten istuntoavainten SHA-256-tiivisteet; selaimen istunto on 30 päivän HttpOnly/Secure-eväste. Uloskirjautuminen mitätöi tämän istunnon palvelimella.
- Vierastiedot ja jokaisen tilin paikallinen kopio ovat erillisiä. Vanha v0.6.0:n paikallinen data säilyy vierastietoina. Tyhjään tilikopioon voi halutessaan kopioida saman laitteen vieraspelaajat ja pelihistorian; alkuperäistä vieraskopiota ei poisteta.
- Pilvitallennus synkronoi **pelaajaprofiilit ja valmistuneiden pelien historian** (myös tallennetut verkkopelit). Tilastot lasketaan synkronoidusta historiasta kuten aiemmin. Keskeneräinen peli, erilliset harjoitusohjelmat, turnaukset, verkkohuoneiden paluuavaimet ja laiteasetukset jäävät laitekohtaisiksi.
- Synkronointi tarkistetaan, kun avataan tilisivu, ja sen voi käynnistää painamalla Synkronoi nyt. Ei jatkuvaa taustasynkronointia. Tee synkronointi ennen laitteen vaihtoa. Jos vain toinen kopio muuttui, uudempi versio siirretään. Jos molemmat ovat muuttuneet, käyttäjä valitsee säilytettävän kopion; automaattista yhdistämistä ei tehdä. Korvattava historiakopio tallennetaan paikalliseksi palautettavaksi varmuuskopioksi.
- Paikalliseen keskeneräiseen peliin tai harjoitukseen liittyvät profiilit säilytetään myös pilvihistorian palautuksessa; samannimisten mutta erillisten profiilien törmäyksestä ilmoitetaan eikä historiaa korvata.
- Tilin offline-kopio pysyy laitteella uloskirjautumisenkin jälkeen, joten se ei ole salattu tai suojattu saman selaimen käyttäjältä. Tilin vaihtaminen lataa sovelluksen uudelleen; vahvistetut vuorot säilyvät, kirjaamaton vuoro ei.
- Tilin poisto poistaa palvelimen aktiiviset tilitiedot ja tämän laitteen tilitiedot. Muilla laitteilla säilyvät offline-kopiot poistetaan erikseen. Pilvipalvelun palautus-/varmuuskopiojärjestelmät noudattavat sen ehtoja.
- Cloudflare Worker: uusi SQLite Durable Object DartsAccount, vanha DartsRoom ja v1-migraatio säilyvät. Tilikohtainen snapshot-kokoraja on 256 KiB. Ei julkisia profiileja tai rankingia vielä. Julkaise ensin Worker v0.7.0 ja sen jälkeen Pages v0.7.0.

## v0.6.0:n ominaisuudet

- **DARTS.bid**-logo: .bid vihreällä, olemassa oleva tähtäinkuvake säilyy.
- Kielikuvake avaa Suomi / English -valikon; aktiivinen kieli merkitään ✓. Kieliluettelo on keskitetty lähdekoodiin (src/i18n.ts), jotta uusia käännöksiä voi lisätä. Kielivalinta säilyy laitteella.
- Navigointi: pelit (Peli, Verkkopeli, Harjoittelu, Turnaukset) ja seuranta (Pelaajat, Historia, Tilastot). Leveällä näytöllä yhtenäinen, mobiilissa kaksi ryhmää; hyvin kapealla näytöllä peliryhmä jakautuu kahteen riviin. Logo vie Peli-näkymään.
- Selaimen takaisin- ja eteenpäin-toiminto sekä #näkymä-linkit toimivat. Näkymän vaihtaminen ei nollaa paikallista peliä eikä jo syötettyä keskeneräistä heittovuoroa (sivun uudelleenlataus säilyttää aiemmin vahvistetut vuorot).
- Ääni- ja asennustoiminnot säilyvät yläreunassa, kapealla näytöllä kuvakkeina. Kielivalikon voi sulkea Esc-näppäimellä tai klikkaamalla muualle.
- Päivitys ei muuta tallennusavaimia, verkko-API:a tai Worker-lähdekoodia. Jos v0.5.0:n Worker on jo käytössä, julkaise vain uusi Pages-ZIP.

## v0.5.0:n ominaisuudet

- **Verkkopeli**: 2–8 pelaajan yhteinen X01-huone, 101/301/501/701, straight/double out, 1–5 legivoittoa. Osallistujat käyttävät omia dartstaulujaan ja kirjaavat oman vuoronsa. Syöttötavat: tikka kerrallaan, interaktiivinen taulu tai vuoron summa.
- Huone luodaan satunnaisella 16-merkkisellä heksakoodilla. Kutsu muut jakamalla koodi; jokaiselle laitteelle luodaan erillinen 256-bittinen paluuavain. Huoneen luoja aloittaa, peruu keskeneräisen ottelun viimeisen tapahtuman, käynnistää seuraavan legin ja voi sulkea huoneen. Huoneeseen voi liittyä ennen ottelun alkua. Luoja voi poistaa pelaajan aulassa. Vahvistettua lopputulosta ei voi perua.
- Cloudflare Durable Object pitää virallisen pistetilanteen. HTTPS-pistekirjaukset tarkistetaan palvelimella vuoron, pistemäärän, tikkajonon ja version perusteella. WebSocket lähettää tilannepäivitykset jäsenille reaaliajassa. Katkennut yhteys yrittää muodostua uudelleen; offline-heittoja ei jonoteta eikä lähetetä myöhemmin.
- Huone ja nimi-/pelitiedot tallentuvat verkkopalveluun; 24 tuntia viimeisestä muutoksesta huone vanhenee. Verkkopelin tuloksen voi tallentaa erikseen laitteelle pelihistoriaan, vain kerran per huone. Paikallinen peli ja historia säilyvät erillään.
- Paikalliset pelit, harjoittelu ja turnaukset toimivat ilman internetiä; niiden pelaaminen ei ota yhteyttä verkko-API:in. Huoneiden tilanne ei toimi lentotilassa.
- Julkaisu: katso JULKAISU.md. Pelkkä Pages-ZIP päivittää käyttöliittymän; verkkomoninpeli vaatii ensimmäisellä käyttöönotolla erillisen Worker-julkaisun.

## v0.4.0:n ominaisuudet

- **Harjoittelu**: tuplat D1–D20 + bull, triplat T1–T20, kahdeksan double-out-lopetusta ja yhdistelmäohjelma. Kolme tikkaa per kohde, lopetus päättyy myös yliheittoon tai onnistumiseen. Kohde onnistuu, jos vähintään yksi tarkka tupla/tripla osuu tai lopetus onnistuu. Tikkakohtainen osumatarkkuus koskee tupla- ja triplakohteita. Harjoitukset, keskeneräinen harjoitus ja tulokset säilyvät erillisessä harjoitushistoriassa.
- **Turnaukset**: 2–16 pelaajaa, sarja, pudotuspelit tai kaksi lohkoa ja pudotuspelit (vähintään 4 pelaajaa). Lohkojen kaksi parasta välieriin; tasatilanteessa legiero, voitetut legit, sitten alkuperäinen järjestys. Pudotuspeleissä tarvittaessa vapaa kierros. X01, double out, 1–5 legivoittoa. Kirjaa tulos käsin tai pelaa ottelu laskurissa ja vahvista lopputulos. Vahvistettua turnaustulosta ei voi tässä versiossa muokata. Käsin kirjattu tulos ei luo tikkakohtaista pelihistoriaa.
- **Ääni**: vapaaehtoinen vuorosumman ja yliheiton kuulutus X01:ssä ja pisteharjoituksessa. Versiosta 0.12.0 alkaen mukana oleva englanninkielinen kilpailukuulutus on ensisijainen, vanha offline-ääni ja laitteen paikallinen puhe ovat varavaihtoehtoja. Ensimmäinen painallus voi olla tarpeen äänen käynnistämiseen.
- **Kielivalinta**: Kielikuvake yläreunassa, valinta säilyy laitteella (v0.6.0). Pelaajien ja turnausten nimet säilyvät muuttumattomina.
- Vanha tallennusavain ja profiilit säilyvät; harjoitukset ja turnaukset tallennetaan avaimella `darts-pwa.extras.v4`. Kaikki äänen varat kuuluvat offline-välimuistiin.

## v0.3.0:n ominaisuudet

- **Pelaajat**: nimellä luotavat pysyvät paikalliset profiilit. Nimiä voi luoda ja muuttaa Pelaajat-näkymässä; peliä aloitettaessa aiemmat nimet näkyvät ehdotuksina. Uusi nimi luo profiilin automaattisesti. Käytä eri nimiä samassa ottelussa. Nimen muuttaminen säilyttää profiilin tunnisteen ja historian.
- **Historia**: päättyneet ottelut ja harjoitukset kirjataan automaattisesti, selaaminen pelaajittain ja ottelukohtainen tulos. Lopetuksen peruminen poistaa päättyneen ottelun arkistosta, uudelleen päättyminen tallentaa sen vain kerran. Keskeytetty korvattu peli ei jää arkistoon.
- **Tilastot**: profiilikohtainen pelaaminen, moninpelien voitot ja voittoprosentti, X01-keskiarvo (painotettu tikkamäärällä), legivoitot, 100+/140+/180, paras vuoro ja lopetus, Cricket MPR, harjoitukset sekä viimeisten 20 X01-ottelun kehityskäyrä. Tikkakohtaisista X01- ja pisteharjoitusosumista sektorijakauma sekä tauluun osuneiden tikkojen osuus. Tämä ei ole aiottuun kohteeseen osumisen tarkkuus.
- **Tietokonevastustaja**: X01:ssä yhden ihmispelaajan ja botin ottelu. Tasot 1–10, simuloidut osumat ja loppuratkaisut. Botin vuoro heitetään automaattisesti lyhyen viiveen jälkeen, tai voit painaa Heitä nyt. Perumisen jälkeen botin vuoro odottaa käsin tehtävää käynnistystä. Botin tasot ovat simuloituja eivätkä mitattuihin oikeiden pelaajien luokituksiin kalibroituja.
- **Dartstaulu**: X01 ja pisteharjoitus, uusi kolmas syöttötapa. Kosketa single-, double- tai triple-sektoria; oikea pistearvo kirjataan. 25, bull ja ohi myös erillisinä painikkeina. Vanhat tikkakohtainen numeronäppäimistö ja vuoron summa säilyvät.
- **Tallennus**: uusi paikallinen skeema `darts-pwa.data.v3` sisältää profiilit, aktiivisen pelin ja päättyneet ottelut. Ennen päivitystä tallennettu nykyinen peli palautetaan tarvittaessa vanhasta skeemasta, ja jos se on päättynyt, lisätään historiaan siirtohetken päivämäärällä. Aiemman version tallentamattomia otteluita ei voi palauttaa. Vanha tallennus jätetään paikalleen. Tiedot ovat laite-/selainkohtaiset, eikä synkronointia tai erillistä varmuuskopiointia ole. Selaindatan poistaminen voi poistaa profiilit ja historian. Paikallisen tallennustilan kasvua kannattaa seurata, jos pelejä kertyy erittäin paljon.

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

## Cloudflare-julkaisu

Nykyinen frontend-julkaisu tapahtuu GitHub Actionsilla nykyiseen Cloudflare
Workers -palveluun. Katso JULKAISU.md. Varmista v0.17.1 ja Offline-valmis ennen
lentotilaa; älä muuta DNS-asetuksia tai poista selaindataa.

## Kokeile Fedoralla

Käytä Node.js 22.13+ (suositus Node 22 tai 24 LTS) ja npm:ää.
Tarkista ensin `node --version` ja `npm --version`. Jos puuttuvat:

```bash
sudo dnf install nodejs npm
```

Pura ZIP, avaa terminaali projektin kansioon:

```bash
npm ci
npm test
npm run dev
```

Avaa terminaalin näyttämä osoite, yleensä http://localhost:5173.
Kehitystilassa service worker ei ole käytössä.

### Tuotantoversion ja offline-toiminnan testaus

```bash
npm run build
npm run preview
```

Avaa http://localhost:4173. Odota alatunnisteen tekstiä **Offline-valmis**.
Katkaise selaimen verkkoyhteys (kehittäjätyökalut, Network → Offline) ja
lataa sivu uudelleen; voit jatkaa peliä. localhost kelpaa service workerille;
puhelimella käytä HTTPS-julkaisua, koska tavallinen lähiverkon HTTP-osoite
ei yleensä tue service workeria.

## Julkaisu GitHubista

Nykyinen tuotantojulkaisu rakentuu ja julkaistaan Cloudflareen GitHub Actions
-työnkululla `.github/workflows/deploy-frontend.yml` main-haaran päivityksestä.
Katso JULKAISU.md. Varmista ennen julkaisua, että repository on julkinen, tagi
vastaa julkaistavaa lähdekoodia ja julkiseen jakeluun on tarvittavat oikeudet.
Erillistä GitHub Pages -julkaisua ei tarvita.

Voit itse ylläpitää staattista sovellusta rakentamalla `npm ci && npm run build`
ja tarjoamalla dist-hakemiston HTTPS-palvelimella. Verkkopeli ja tilit tarvitsevat
sopivasti konfiguroidun Worker-palvelun.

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
