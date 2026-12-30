# Testaus v0.18.0

## v0.18.0 – hakusanakohtaiset sisältösivut

12 aihetta × 17 kieltä = 204 uutta staattista opassivua, yhteensä 238 canonical-URL-osoitetta. Opassivut ovat verkossa luettavia eivätkä lisää sovelluksen pakollista offline-esilatausta. GitHub Actions, Cloudflare Worker ja aiempi lähdekoodinäkymä säilyvät. IndexNow tarkistaa julkaisuversion ja lukee kaikki 238 canonical-osoitetta samasta sitemap.xml-tiedostosta.


Versio v0.18.0 yhdistää avoimen lähdekoodin toiminnot ja 17 kielikohtaista palveluesittelyä. Sivustokartassa on 34 canonical-osoitetta.


- Puhdas npm ci, TypeScript 5.9.3 -tarkistus, Vite 6.4.6 -tuotantokäännös, 17 kielisivun generointi ja 29 offline-resurssia.
- 89 sovellustestiä ja 15 IndexNow-testiä; 104 testiä yhteensä.
- Uudet regressiotestit: 17 kielellä Avoin lähdekoodi -näkymä, GitHub-linkit, tagikohtaiset lähdekoodilinkit, teeman vaihto, kesken olevan vuoron säilyminen ja nykyinen PWA-asennusohje.
- npm audit --audit-level=high: 0 tunnettua haavoittuvuutta auditoinnin hetkellä. Wrangler frontend dry-run onnistui. Tuotantoon ei julkaistu.
- Git-arkiston tekstitiedostoissa ei löytynyt tyypillisiä yksityisen avaimen ja tunnuksen muotoja alustavassa tarkistuksessa. Arkisto ei sisällä Git-historiaa, joten historian tarkistus ja aineistojen jakeluoikeuksien varmistus (ASSETS.md) on tehtävä ennen julkistamista.
- Käännökset ovat luonnoksia; fyysistä puhelinta, visuaalista selaintestiä ja GitHub-linkkien todellista toimivuutta ei tarkistettu. Selaimessa ei vielä testattu PWA-asennusta. Vite huomauttaa yli 500 kB:n JS-bundlesta (noin 517 kB); käännös onnistui.
- Ei uusia riippuvuuksia, Worker- tai tallennusavainmuutoksia. Alkuperäisiä äänitiedostoja ei muutettu.

## Edellisen version testit (v0.16.0)

102/102 automaattista testiä läpäisty: 87 sovellustestiä ja 15 IndexNow-testiä. TypeScript 5.9.3 -tarkistus, Vite 6.4.1 -tuotantokäännös, 17 kielisivun generointi ja 29 offline-resurssin service worker -generointi onnistuneet.

- Testattu valmis IndexNow-avain: tiedostonimi vastaa sisältöä, UTF-8, oikea sijainti julkaisupaketissa. Service worker ei välimuistita avainta eikä korvaa sitä sovelluskuorella, paikallinen HTTP-palvelin palauttaa sen sellaisenaan.
- Mockatut tuotanto- ja IndexNow-HTTP-kutsut: oikea julkaisuversio, avain ja 17 canonical-URL:ia, väärien versioiden/avainten/canonicalien torjunta, vieraat hostit, epäkelvot sitemapit ja query/hash-osoitteet, JSON-POST, 200 ja 202, 400/403/422/429/500, duplikaattisuoja, peruttujen/epävarmojen pyyntöjen käsittely ja samanaikaisen ajon lukitus.
- Paikallinen HTTP-testi varmistaa POST-otsakkeen ja rungon, 202-vastauksen ja sen, ettei asiakas seuraa uudelleenohjausta. Oikeaa IndexNow-rajapintaa ei kutsuttu testauksessa.
- Aiemmat toiminnalliset regressiotestit läpäisty. Worker ja wrangler-asetukset, äänitiedostot, kuvat, manifest ja tallennusavaimet muuttumattomat. Uusi riippuvuus vain komentorivin Python 3 (3.10+), ei uusia Python- tai npm-paketteja.
- Julkaistun version ja avaimen todellinen saatavuus, IndexNow-vastaanotto ja indeksointi on tarkistettava julkaisun jälkeen. Tuotantoon ei tehty muutoksia. Käännöksessä käytettiin aiempaa paikallista npm-asennusta; Vite huomauttaa 508,62 kB:n JS-bundlesta. Varsinaista selaimen visuaalista testiä ei tehty, käyttöliittymään ei tehty ominaisuusmuutoksia.

## Edellisen version testit (v0.15.0)


87/87 automaattista testiä läpäisty. TypeScript 5.9.3 -tarkistus, Vite 6.4.1 -tuotantokäännös, 17 kielisivun generointi ja service workerin generointi onnistuneet.

- Kaikkien 17 sivun HTML-lang, suunta, itseensä viittaava canonical, oma otsikko, kuvaus, käännetty luettava sisältö, no-JavaScript-ohje, linkit muihin kieliin ja 18 hreflang-merkintää tarkistettu. JSON-LD ja Open Graph koherentit; x-default /fi/.
- XML-jäsennys: sivustokartassa 17 canonical-URL:ia, jokaisella 18 vaihtoehtoista linkkiä. 404.html noindex ja puuttuu sivustokartasta.
- Paikallisen HTTP-palvelimen ja service workerin VM-testi: 29 resurssia, kaikki kielisivut aukeavat offline-tilassa omalla sisällöllään, myös query-parametrin kanssa. robots.txt ja sitemap.xml eivät jää app-kuoren alle. Tuntematonta polkua ei korvata cache-vastauksella. Poistettu kielisivu tekee offline-tilasta ei-valmiin.
- Rakennetun JS:n DOM-jäljitelmä: suora kieliosoite voittaa tallennetun kielen, vanhan juuriosoitteen kieliasetus säilyy, kielivalinta muuttaa osoitetta, takaisin/eteenpäin ja hash-osio toimivat ja keskeneräinen heittovuoro säilyy. Jaetut kuvat ja reititys tarkistettu myös GitHub-tyylisen alihakemiston simulaatiossa.
- Kaikki aiemmat toiminnalliset regressiotestit läpäisty. Worker ja wrangler-asetukset, äänitiedostot, kuvat sekä tallennusten avaimet muuttumattomat. Riippuvuudet ovat samat kuin v0.14.0:ssa.
- Uudet kielitekstit ovat luonnoskäännöksiä. Oikean selaimen visuaalinen testi jäi tekemättä, koska selainbinääri puuttui ympäristöstä; Cloudflare-julkaisu ja indeksointi on tarkistettava julkaisun jälkeen. Käännös käyttää aiempaa paikallista riippuvuusasennusta, ei puhdasta npm ci -asennusta.
- Vite huomauttaa yli 500 kB:n minifioidusta JS-bundlesta (508,62 kB / 132,36 kB gzip). Käännös onnistui; käännösten ja ominaisuuksien koodijako on mahdollinen jatkokehityskohde.

## Edellisen version testit (v0.14.0)


82/82 automaattista testiä läpäisty. TypeScript 5.9.3 -tarkistus, Vite 6.4.1 -tuotantokäännös ja offline-välimuistin generointi läpäisty.

- SEO: rakennettu etusivu sisältää luettavan kuvauksen ennen JavaScriptiä, yhden canonical-osoitteen, hakukonemetatiedot, JSON-LD-tiedot, Open Graph -tiedot ja oikeankokoiset kuvat.
- Sitemapin ja robots.txt:n sisältö tarkistettu; paikallinen HTTP-testi vahvistaa niiden saatavuuden ja MIME-tyypin. Service worker ei välimuistita eikä korvaa SEO-tiedostoja sovelluskuorella. Kaikki 12 aiempaa offline-resurssia tallentuvat edelleen.
- Rakennetun käyttöliittymän DOM-jäljitelmällä tarkistettu uusi teksti kaikilla 17 kielellä, hakukoneotsikon säilyminen JavaScriptin latauksen jälkeen ja kuvauksen poistuminen aktiiviselta pelinäytöltä.
- Aiempien 78 testin regressiotesti: kaikki läpäisty. Worker ja tallennusten avaimet muuttumattomat.
- Riippuvuudet vastasivat korjattua lockfilea. Vanhan tinyglobby-merkinnän versio ja Viten versioehto korjattiin paikallisen asennuksen ja sen lockfilen perusteella. Käännös käytti aiempaa paikallista riippuvuusasennusta; puhdasta npm ci -asennusta verkosta ei tehty.
- Vite huomauttaa yli 500 kB:n JavaScript-bundlesta (503,67 kB minifioituna, 130,17 kB gzip). Käännös onnistui. Olemassa oleva suuri kieli-/sovellusbundle kannattaa jakaa myöhemmin.
- Tässä ympäristössä Chromiumin varsinainen binääri puuttui, joten fyysisen selaimen visuaalista testiä ei tehty. Uudet lyhyet kuvauskäännökset ovat tarkistamattomia. Tuotantosivuston julkaisu, Cloudflare-asetukset ja hakukoneindeksointi on vielä varmistettava; tämä ei ole hakukonerankingin testi.

## Edellisen version testit (v0.13.0)


78/78 automaattista testiä läpäisty. TypeScript-tarkistus, Vite-tuotantokäännös ja offline-välimuistin generointi läpäisty. Worker-lähdekoodi ja wrangler-asetukset ovat muuttumattomat v0.7.0:aan verrattuna.

- v0.13.0: seitsemän kierroksen Shanghai, välitön Shanghai-voitto, tasapelin jatkokierros, Killerin aktivointi/eliminointi, Bob’s 27:n pisteet, peruminen, palautus, arkisto ja pilvikopion parseri. Tilastoista ensimmäisen 9 tikan keskiarvo, lopetusvuorot, kerroinkohtaiset osumat, ajanjakson suodatus ja osumakartan SVG. Päivähaasteen deterministisyys ja mukautuvan harjoituksen suunnitelma. Käyttöliittymän DOM-jäljitelmät uusille pelimuodoille, historialle, tilastoille, harjoituksille ja Kameralle.
- Kameran synteettiset kuva- ja dialogitestit: perspektiivikalibrointi, bull, triple ja ohi, muuttumaton kuva, kirkkauden muutos, pieni kohde, laajan liikkeen hylkääminen, ehdotuksen hylkäys, käsin korjaus ja hyväksyntä sekä kameravirran pysäytys. Ei todellisen kameran tai heitettyjen tikkojen tarkkuustestiä; paikallisen Chromiumin suoritettava tiedosto puuttui, joten ei fyysisen laitteen visuaalista testiä.
- v0.12.0: 182 ääniosuuden ajoitustaulukko, erillinen 180, No score, ensisijainen kilpailuääni, pysäytys, varapankki ja peruttu lataus. Offline-välimuistin 12 tiedostoa ja äänipankin saatavuus verkkoyhteydettömänä testattu simuloidulla välimuistilla.
- Äänipankin kaikki osuudet teknisesti tarkistettu MP3-dekoodauksella ja amplitudimittauksella. Äänisisältö on generoitu, yhdistelmäpisteet koostettu lukusanoista. Kuuntelutestiä tai lausunnan sisällöllistä tarkistusta ei voitu tehdä tässä ympäristössä. Testaa erityisesti 60, 100, 140, 180 ja yliheitto omalla laitteella.
- v0.11.0:n uudet ja laajennetut testit: 17 kieltä, valikon aakkosjärjestys ja arabian RTL-asettelu sekä LTR-tilan palautuminen. kaikkien 398 käännösavaimen kattavuus, kielen valinta, palautuminen, omakieliset kielinimet, seitsemän osion tarkistus, pelaajien nimet ja keskeneräinen heittovuoro. Testit ovat DOM-jäljitelmätestejä; eivät äidinkielisten kielentarkistajien tai fyysisen laitteen visuaalinen tarkastus.
- v0.9:n testit: teeman vaihto ja palautuminen, kielikäännökset, aktiivisen pelin ja kirjaamattomien syötteiden säilyminen (DOM-jäljitelmä), palettien tekstikontrastit 4,5:1 sekä teeman mukainen theme-color.
- v0.8:n testit: Muut-valikon kuusi osiota, avaus ja sulkeminen, valinta, kielivalikon yhteistoiminta, Esc, ulkopuolinen klikkaus, englanninkielinen nimi ja keskeneräisen vuoron säilyminen.
- Ei visuaalista selaintestiä tässä versiossa.

- Aiemmat 49 testiä: X01, Cricket, harjoittelu, turnaukset, historia, migraatiot, nav/kielet, verkkopeli ja offline.
- Uusi tilirajapinnan testaus: satunnaiset avaimet, istuntojen tiivisteet, Secure/HttpOnly/SameSite-evästeet, CORS, eri tilien eristys, puuttuvat tunnisteet, istunnon vanheneminen, uloskirjautuminen ja tilin poisto.
- Kahden laitteen versiointi, kilpailevat päivitykset, väärä revisionumero, rikkinäinen/ylisuuri snapshot ja pyyntöraja.
- Tiliasiakkaan kaksi simuloitua laitetta: kirjautuminen samalla avaimella, profiili-/historiakopion siirto, konfliktin tunnistus ja valinta sekä paikallisten muutosten säilyminen yhteyden puuttuessa.
- Rakennetun käyttöliittymän DOM-jäljitelmä: vierastiedot säilyvät, tili ei näe vierashistoriaa ja tilin paikallinen peli palautuu.
- Testit simuloivat Worker- ja selaintilaa eivätkä varsinaista Cloudflarea, fyysisiä laitteita tai selaimen evästekäyttäytymistä. Paikallista Chromium-binääriä ei ollut edellisen version testissä saatavilla. Tuotannossa testattava evästeet ja synkronointi kahdella oikealla laitteella. Ei tietoturva-auditointia.

Cloudflare-tiliin ei ole tehty muutoksia.
