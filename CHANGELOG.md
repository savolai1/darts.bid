# Muutoshistoria

## v0.18.0
- 12 opasaihetta kaikilla 17 kielellä: 204 uutta staattista sivua.
- Yksilölliset canonical-osoitteet, vastavuoroiset hreflangit, WebPage-rakenteinen data, metatiedot ja sisäiset linkit.
- Sivustokartassa 238 canonical-osoitetta, mukaan lukien opassivut.
- llms.txt ja IndexNow saavat opasosoitteet. Opassivuja ei esiladata offline-välimuistiin.
- Säilytetty v0.17.1:n avoimen lähdekoodin näkymä, GitHub-julkaisu, Worker ja riippuvuudet.

## v0.17.1
- 17 staattista palveluesittelyä omilla canonical- ja hreflang-tiedoilla, AboutPage-merkinnällä, kielikohtaisilla linkeillä ja samankaltaisella värimaailmalla.
- Sovelluksen alatunnisteen esittelylinkki avaa uuden välilehden. Sivustokartassa 34 canonical-URL:ia, 47 offline-resurssia.
- Erilliset hakurobottien Allow-ohjeet, valinnainen llms.txt. Aiempi yleinen robots-politiikka säilytetty.
- Pysyvä IndexNow-avain ja ilmoitusprotokolla, Worker, pelit ja tallennustila säilytetty. Uusia npm-riippuvuuksia ei lisätty.
- Aiemman v0.17.0-version avoimen lähdekoodin näkymä ja GitHub-linkit säilytetty.

## v0.17.0
- AGPL-3.0-only-lisenssi ja GitHub-linkki alatunnisteessa.
- Avoin lähdekoodi -näkymä Muut-valikossa: tagikohtainen lähdekoodi ja ZIP, julkaisut, virheilmoitukset ja lisenssi. 17 kielen luonnoskäännökset.
- README sisältää PWA-asennuslinkin; nykyinen sovellusasennus ja Cloudflare-työnkulku säilyvät. Ei APK:ta.
- Ei uusia riippuvuuksia, Worker- tai tallennusavainmuutoksia.

## v0.16.0
- Pysyvä IndexNow-avain juurihakemistoon ja Python-standardikirjastoon perustuva julkaisun jälkeinen ilmoituskomento.
- Tarkistetaan tuotannon avain, versionumero ja sivustokartan omat HTTPS-canonical-osoitteet ennen POST-pyyntöä.
- Yksi erä per julkaisu ja URL-luettelo; paikallinen hyväksyttyjen ilmoitusten historia, samanaikaisen ajon lukitus, HTTP 200/202 sekä virhetilanteiden erillinen käsittely.
- Avaintiedosto ohittaa service workerin välimuistin. Ei uusia npm-riippuvuuksia, Worker- tai tallennusavainmuutoksia.
- Ilmoitus suoritetaan käsin tehdyn Pages-julkaisun jälkeen tai ketjutetaan CLI-julkaisuun; ei ulkoista ilmoitusta käännöksen tai testauksen aikana.

## v0.15.0
- Kansainvälinen SEO: 17 erillistä kielisivua, itseensä viittaavat canonicalit, vastavuoroiset hreflang-linkit, x-default suomeen ja kielikohtainen sitemap.
- Kielikohtainen luettava HTML, metatiedot, Schema.org, Open Graph ja Twitter; arabian RTL.
- Kielivalinnan oikeat linkit ja History-navigaatio ilman pelin uudelleenlatausta. Suora kieliosoite ohittaa tallennetun valinnan, vanha juuriosoite säilyy.
- Jaettu app-juuri kuvien, äänten, manifestin, service workerin ja tallennusten käytössä. Kaikki 17 kielisivua offline-välimuistiin, 29 resurssia. Tuntemattomat polut eivät saa app-kuorta service workerilta; 404.html.
- Ei uusia riippuvuuksia, muutoksia Worker-rajapintaan tai tallennusavaimiin.

## v0.14.0
- Tekninen SEO: robots.txt, sitemap.xml, canonical, otsikko, kuvaus, Schema.org WebSite ja WebApplication, Open Graph, Twitter-kortti ja faviconin kokomääritys.
- Luettava staattinen etusivun kuvaus myös ilman JavaScriptiä sekä lyhyt kuvateksti peliasetuksiin 17 kielellä.
- Service worker ohittaa julkiset SEO-tiedostot ja säilyttää 12 offline-resurssin välimuistin.
- Korjattu package-lock.json:n vanha tinyglobby-versiovirhe. Ei muutoksia Worker-palveluun eikä tallennusavaimiin.

## v0.13.0
- Tilastot: ajanjakso, ensimmäiset yhdeksän tikkaa, lopetusvuorot, kertoimittain ja sektoreittain värjätty osumakartta sekä harjoittelun seuranta.
- Single-, päivähaaste- ja adaptiivinen kehitysharjoitus.
- Shanghai, Killer ja Bob’s 27 paikallisina pelimuotoina, historiatuki ja peruminen.
- Kamerapisteytyksen beta: neljän pisteen kalibrointi, paikallinen kuvanmuutosten tunnistus, ehdotusten tarkistus ja hyväksyntä.
- Uusien otsikoiden ja painikkeiden luonnoskäännökset kaikkiin aiempiin kieliin; pitkille ohjeille englanninkielinen varateksti.
- Ei Worker- eikä tallennusavainten muutoksia.

## v0.12.0
- Uusi englanninkielinen kilpailukuuluttajan äänipankki (pisteet 0–180, No score).
- Erillinen pitkä 180-kuulutus, kevyt tilakaiku ja äänenvoimakkuuksien tasaus.
- Äänipankki ensisijaiseksi, aiempi ääni varalla; offline-välimuisti sisältää molemmat.
- Automaattinen bottivuoro ei katkaise kuulutusta.
- Ei muutoksia Worker-palveluun eikä tallennukseen.

## v0.11.0
- Espanja, portugali (pt-PT), venäjä, ukraina, arabia ja turkki; 17 kieltä yhteensä.
- Omakielisen kielivalikon automaattinen aakkosjärjestys.
- Arabian RTL-asettelu, numeeriset pelitoiminnot ja avainkoodit LTR.
- 398 käännösavainta/kieli, paikallinen päivämäärämuotoilu ja puheäänen valinta.
- Ei muutoksia Worker-palveluun tai pelitietojen tallennukseen.

## v0.10.0
- Yhdeksän lisäkieltä: saksa, ranska, hollanti, viro, latvia, liettua, norja (bokmål), tanska ja islanti.
- 398 käännösavainta per kieli, paikalliset sanakirjat, omakieliset nimet ja vieritettävä kielivalikko.
- Valitun kielen päivämäärä- ja lukumuotoilu sekä paikallisen puheäänen valinta, jollei ääniä ole saatavilla englanninkielinen varavaihtoehto.
- Ei muutoksia Worker-palveluun, tilikirjautumiseen tai pelitietojen tallennukseen.

## v0.9.0
- Vaalea ja tumma dartstauluteema kaikille näkymille, laitekohtainen muistaminen.
- Kielikuvakkeen vieressä kuu-/aurinkopainike; ei sivulatausta eikä aktiivisten syötteiden katoamista.
- Teeman mukainen selaimen theme-color, responsiivinen viiden kuvakkeen yläpalkki.
- Ei muutoksia Worker-palveluun tai pelitietojen skeemoihin.

## v0.8.0
- Dartstaulun musta, kerma, vihreä ja punainen koko käyttöliittymässä.
- Peli näkyvissä; kuusi muuta osiota avautuvat Muut / More -valikosta. Aktiivisen osion ilmaisin sekä sulkeminen valinnalla, Escillä ja ulkopuolelta.
- Päivitetty välimuistiversio ja PWA-teemaväri; ei muutoksia Worker-palveluun tai tallennusskeemoihin.

## v0.7.0
- Yksityinen tili, satunnainen tiliavain, istuntoevästeet ja tilin poistaminen.
- Tilikohtainen paikallinen tallennus, vierastietojen vapaaehtoinen kopiointi ja pilvisynkronointi valmistuneille peleille ja profiileille.
- Optimistinen versionhallinta, ristiriidan käsittely, paikallinen palautuskopio.
- Uusi SQLite Durable Object; vanha verkkopelirajapinta säilyy.

## v0.6.0
- DARTS.bid-logo, kuvakkeellinen kielivalikko ja valitun kielen merkintä.
- Ryhmitelty responsiivinen navigaatio, aktiivinen näkymä, logo takaisin peliin ja selaimen takaisin/eteenpäin-tuki.
- Keskeneräinen paikallinen heittovuoro säilyy näkymän vaihdossa. Kielivalinta säilyttää lomakkeiden syötteet.
- PWA:n versio ja välimuisti päivitetty. Ei muutoksia Worker-palvelimeen tai tallennusskeemaan.

## v0.5.0
- X01-verkkomoninpeli 2–8 pelaajalle, yksityiset huonekoodit, reaaliaikainen WebSocket-synkronointi ja palvelimen tarkistama vuorojärjestys.
- Cloudflare Worker ja SQLite Durable Objects, huoneen 24 tunnin vanheneminen, erilliset paluuavaimet, pyyntörajoitukset ja vanhentuneiden pistekirjausten esto.
- Valmistuneen verkkopelin tallennus paikalliseen historiaan. Vanha paikallinen peli ja offline-toiminta säilyvät.

## v0.4.0
- Neljä harjoitusohjelmaa ja paikallinen harjoitushistoria.
- Sarjat, kahden lohkon turnaukset ja pudotuspelit, vapaat kierrokset ja X01-peliin kytketty tuloksen tallennus.
- FI/EN-kielivalinta ja vapaaehtoinen puheääni X01:ssä ja pisteharjoituksessa; englanninkielinen offline-varavaihtoehto.
- Aiempi tallennus ja offline-toiminta säilytetty.

## v0.3.0
- Pelaajaprofiilit, paikallinen pelihistoria ja otteluiden tarkemmat tulokset.
- Profiilikohtaiset tilastot, kehityskäyrä ja tikkakohtainen sektorijakauma.
- X01-tietokonevastustaja, 10 vaikeustasoa ja automaattinen vuoro.
- Interaktiivinen sektoritaulu X01:ssä ja pisteharjoituksessa.
- Vanhan pelin migraatio, offline-tuki ja aiemmat syöttötavat säilytetty.

## v0.2.1
- X01 ja pisteharjoitus: erillinen tikkasyöttö, kertoimet, bull ja ohi, automaattinen vuorosumma ja jäljellä olevat pisteet.
- Tikan peruminen ja tyhjennys; vanha vuorosumman syöttötapa valittavissa.
- Tikkakohtainen lopetus- ja yliheittotarkistus sekä päivittyvät lopetusreitit.
- Hyväksytyt tikkavuorot tallentuvat tapahtumalokiin, vanhat 0.2.0-tallennukset toimivat.

## v0.2.0
- X01: myös 101, enintään kaksi automaattista lopetusreittiä ja lopetuksen tikkamäärä.
- Cricket: kolme merkkiä per kohde, pisteytys, vuorot, voitto ja MPR.
- Harjoittelu: kellokierros 1–20 + bull sekä 10 heittovuoron pisteharjoitus.
- Legi- ja settiottelut X01:ssä ja Cricketissä, kiertävä aloittaja, tapahtumien peruminen myös legirajoilla.
- Ottelukohtaiset tilastot sekä vanhan paikallisen X01-tallennuksen automaattinen siirto.
- Säilytetty 0.1.1:n Cloudflare-yhteensopiva offline-välimuisti.

## v0.1.1
- Offline-käynnistys käyttää juuriosoitetta eikä Cloudflaren uudelleenohjaamaa index.html-osoitetta.
- Offline-valmius vahvistetaan aktiiviselta service workerilta ja tarkistetaan, että kaikki resurssit ovat välimuistissa.

## v0.1.0
- Ensimmäinen X01-pistelaskuri: 301, 501 ja 701.
- 1–8 paikallista pelaajaa, Double out ja Straight out.
- Pistelukujen validointi, yliheitot, lopetuksen vahvistus, vuorojen peruminen.
- Suomenkielinen responsiivinen käyttöliittymä ja paikallinen pelitallennus.
- PWA-manifesti, kuvakkeet, offline-välimuisti ja GitHub Pages -työnkulku.
- Automaattiset pelilogiikkatestit.
