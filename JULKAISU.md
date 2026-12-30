# Darts.bid v0.16.0 – julkaisu

**v0.16.0 lisää IndexNow-ilmoitukset (vaihe 5/9).** Siirry suoraan Pages-julkaisuun (kohta 2), jos Worker v0.7.0 on jo käytössä tai käytät vain paikallista sovellusta. Jos käyttäjätilien Worker v0.7.0 jäi aiemmin julkaisematta, kohta 1 on valinnainen aiemman tilituen käyttöönotto. Käyttäjätilit tarvitsevat vähintään aiemman Worker v0.7.0:n; tämä julkaisu ei tarvitse Worker-päivitystä. Sama Cloudflare-projekti, nimi ja api.darts.bid-reitti säilyvät. v1-migraatiota ei poisteta; v2 lisää DartsAccount-luokan. Älä poista aiempaa Worker-palvelua tai huoneiden namespacea.

Kamerapisteytys toimii selaimen kameralla HTTPS-sivulla. Tarkkuus fyysisellä taululla on vielä testaamatta. Uusien pelimuotojen arkiston pilvisynkronointia käytettäessä päivitä kaikki laitteet ensin tähän versioon.

## Arkkitehtuuri

- Nykyinen darts.bid: Cloudflare Pages, sama projekti ja verkkotunnus, ei muutosta vanhaan selaindataan.
- api.darts.bid: Cloudflare Worker `darts-rooms`, Durable Object `DartsRoom` sekä uusi `DartsAccount`. Ei kotipalvelinta, Tailscalea, avoimia kotiverkon portteja eikä ulkoista tietokantaa.
- Verkkopelin käyttöliittymä on osa PWA:ta, mutta verkko-API:a käytetään vain Verkkopeli-näkymässä. Paikallinen peli toimii ilman Worker-palvelua.

## 1. Päivitä Worker v0.7.0

Pura erillinen darts-worker-v0.7.0.zip uuteen kansioon Fedora-koneella. Paketti sisältää valmiiksi käännetyn worker.mjs-tiedoston ja wrangler.jsonc-asetukset. Node.js:n (suositus 22 tai uudempi), npm:n ja internetyhteyden tulee olla käytettävissä.

```bash
cd ~/Downloads
mkdir -p darts-worker-v0.7.0
unzip darts-worker-v0.7.0.zip -d darts-worker-v0.7.0
cd darts-worker-v0.7.0
npx wrangler@4 login
npx wrangler@4 deploy
```

Kirjaudu samaan Cloudflare-tiliin, jossa darts.bid sijaitsee. Valitse oikea tili, jos Wrangler kysyy sitä. Wrangler käyttää asetusten custom domain -reititystä ja luo SQLite Durable Object -luokan. Jos api.darts.bid on jo käytössä toisessa palvelussa tai deploy ehdottaa sen korvaamista, pysähdy ja tarkista tilanne. Älä poista darts.bid Pages-projektia tai sen DNS-tietueita. Älä muuta maksullista tilausta ilman omaa erillistä päätöstä.

SQLite Durable Objects on saatavilla Workers Free -paketissa sen käyttörajojen puitteissa. API:n pyyntörajoitukset ovat IP-kohtaisia ja Cloudflare-sijaintikohtaisia; ne eivät ole ehdoton maailmanlaajuinen väärinkäytön esto. Seuraa Cloudflare-käyttöä. 
Tarkista Worker ja api.darts.bid Cloudflare Dashboardin Workers & Pages -kohdasta.

Testaa terminaalissa:
```bash
curl -i -H 'Origin: https://darts.bid' https://api.darts.bid/v1/health
```
Odotus: HTTP 200 ja {"ok":true,"version":1}. Ilman Origin-otsaketta 403 on tarkoituksellinen. Jos DNS/HTTPS ei heti toimi, odota domainin aktivoitumista.

Lähdekoodipaketissa Worker voidaan julkaista myös suoraan:

```bash
npm ci
npm test
npx wrangler@4 deploy
```
Lähdepaketin wrangler.jsonc viittaa worker/index.ts-tiedostoon; valmiin Worker-paketin wrangler.jsonc viittaa worker.mjs-tiedostoon.

Tarkista myös, että tilirajapinnan uusi CORS-vastaus on käytössä:

```bash
curl -i -X OPTIONS https://api.darts.bid/v1/account/state \
  -H 'Origin: https://darts.bid' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type'
```

Odotus: HTTP 204, `Access-Control-Allow-Origin: https://darts.bid` ja `Access-Control-Allow-Credentials: true`. Jos jälkimmäinen puuttuu, älä julkaise uutta Pages-pakettia ennen Worker-päivityksen tarkistamista.

## 2. Julkaise Pages

Cloudflare Workers & Pages > nykyinen darts.bid Pages-projekti > Create deployment. Lataa darts-pages-v0.16.0.zip kuten aiemmissa päivityksissä. Älä luo toista Pages-projektia tai poista selaindataa. Avaa darts.bid verkossa ja odota v0.16.0 / Offline-valmis. Jos vanha versio näkyy, sulje kaikki sovelluksen ikkunat ja avaa uudelleen.

### SEO-tarkistukset heti julkaisun jälkeen

Avaa nämä osoitteet selaimessa:
- https://darts.bid/ (palauttaa aiemman kielivalinnan)
- https://darts.bid/fi/ (suomi)
- https://darts.bid/en/ (englanti)
- https://darts.bid/ar/ (arabia, RTL)
- https://darts.bid/robots.txt
- https://darts.bid/sitemap.xml

Fedora-terminaalissa:

```bash
curl -fsS https://darts.bid/robots.txt
curl -fsS https://darts.bid/sitemap.xml | grep '<loc>'
for lang in fi en de fr nl et lv lt nb da is es pt ru uk ar tr; do
  printf '%s: ' "$lang"
  curl -fsS "https://darts.bid/$lang/" | grep '<link rel="canonical"'
done
curl -fsS https://darts.bid/en/ | grep -E '<title>|name="description"|hreflang="x-default"'
```

Odotus: robots.txt sisältää Allow: / ja sivustokartan osoitteen; sivustokartassa on 17 URL:ia; jokaisen kielisivun canonical osoittaa itseensä. Suomenkielinen oletus ja x-default osoittavat /fi/:hin. Sivun kieli vaihtuu suoralla URL:lla, vaikka eri kieli olisi valittu aiemmin. Tarkista selaimessa käynnissä oleva heittovuoro ja vaihda kielivalikosta kieltä; keskeneräisen vuoron pitäisi säilyä. Odota Offline-valmis, katkaise Internet-yhteys ja avaa muutama kieliosoite. Jos vanha versio vielä näkyy, sulje kaikki sovelluksen ikkunat ja avaa uudestaan verkossa. Älä poista selaindataa. Cloudflaren bottisäännöt ja varsinaisten hakukonetilien rekisteröinnit tarkistetaan myöhemmissä vaiheissa.

### IndexNow – ilmoita uusi julkaisu

Kun julkaisupaketti on tuotannossa v0.16.0:

**Fedora, erillinen skripti:** lataa `darts-indexnow-v0.16.0.py` ja suorita:

```bash
cd ~/Downloads
python3 darts-indexnow-v0.16.0.py --check
python3 darts-indexnow-v0.16.0.py --submit
```

**Lähdekoodikansiosta** voit vaihtoehtoisesti käyttää `npm run indexnow:check` ja `npm run indexnow:submit`. Lähdekoodiversio käyttää package.json:n versionumeroa. Erillistä skriptiä voi käyttää myöhemmin `--version 0.17.0`-valinnalla, jos avain säilyy samana.

Kommunikaatio tapahtuu HTTPS:llä IndexNow-palvelun yleisen päätepisteen kautta. Tarkistus lukee avaintiedoston, /fi/-sivun canonical-osoitteen ja Schema.org-ohjelmistoversion, sekä sitemap.xml:n varsinaiset URL-merkinnät. Nykyisessä versiossa lähetetään 17 kielisivun osoitetta. Samalle julkaisulle ei tehdä turhaa uusintailmoitusta; historia on paikallinen. Suorita `--submit --force` vain, jos Bingin tilasta ilmenee tarve lähettää uudelleen. HTTP 200 = vastaanotettu; HTTP 202 = vastaanotettu, avainvahvistus kesken. Kumpikaan ei takaa hakukoneen indeksointia. Tarkista [Bing Webmaster Tools](https://www.bing.com/webmasters/), IndexNow-näkymä. Google Search Console on edelleen erillinen.

Jos tulevaisuudessa käytät Wranglerilla suoraan Cloudflare Pages -tuotantoon julkaisua, voit ketjuttaa komennot. Korvaa projektin slug ja tuotantohaara todellisilla nykyisen Cloudflare Pages -projektin arvoilla (älä luo uutta projektia):

```bash
npm run build && npx wrangler pages deploy dist --project-name=PROJEKTIN_SLUG --branch=TUOTANTOHAARA && npm run indexnow:submit
```

Tämä on vapaaehtoinen automatisointi. Dash­boardin ZIP-lataus ei itsessään käynnistä skriptiä, joten siinä ilmoitus tehdään käsin latauksen jälkeen. Jos julkaisu ei ole vielä tullut darts.bid-verkkotunnukseen, skripti kieltäytyy lähettämästä. Odota ja suorita ilmoitus uudelleen. Jos POST-pyynnön lopputulos jäi epävarmaksi, tarkista Bing ennen uutta yritystä. Jos lukitustiedosto jäi keskeytyneestä prosessista, varmista ensin, että toinen skripti ei ole käynnissä; poista vasta sitten virheilmoituksen kertoma lukitustiedosto.

Älä vaihda IndexNow-avainta jokaisessa versiossa. Avaintiedoston on oltava julkisesti haettavissa hakukoneelle, mutta sen osoitetta ei tarvitse jakaa muualla.

## 3. Testaa kahdella laitteella

1. Avaa darts.bid kahdella laitteella, esim. puhelimella ja ThinkPadilla.
2. Verkkopeli > Luo huone. Valitse 101 ja yksi legivoitto testin nopeuttamiseksi.
3. Kopioi huonekoodi. Toisella laitteella Verkkopeli > Liity huoneeseen, anna koodi ja toinen nimi. Huonekoodiin ei sisälly henkilökohtaista paluuavainta.
4. Odota molemmissa reaaliaikaisen yhteyden tila. Host aloittaa. Syötä pisteet vain vuorossa olevalla laitteella. Tarkista tulos vastaavan toisella laitteella.
5. Sulje sovellus toisella laitteella ja avaa uudelleen Verkkopeli: sama palaamisavain palauttaa samaan huoneeseen. Katkaise yhteys ja palauta; pistetilanne saadaan palvelimelta. Pelin lopussa tallenna historiaan halutessasi.
6. Vaihda Peli-välilehdelle ja käynnistä lentotilassa. Paikallinen laskuri, harjoitukset ja historia toimivat. Verkkopeli ei voi kirjata heittoja ilman yhteyttä.

## 4. Testaa käyttäjätilit kahdella laitteella

1. Avaa darts.bid yksityisessä testi-ikkunassa tai testilaitteella, paina Oma tili -henkilökuvaketta ja luo tili. Tallenna avain turvallisesti; älä jaa sitä. Vahvista avaimen tallennus.
2. Luo pelaaja, pelaa 101 loppuun. Avaa Oma tili ja paina Synkronoi nyt. Odota Synkronoitu.
3. Avaa toisessa selaimessa darts.bid ja kirjaudu samalla avaimella. Avaa Oma tili ja synkronoi; tarkista Pelaajat/Historian ottelu ja tilastot.
4. Muokkaa molemmilla eri profiilia synkronoimatta. Synkronoi ensin ensimmäisellä ja sitten toisella. Toisella pitää näkyä ristiriita; valitse testissä haluttu versio. Tarkista varmuuskopio.
5. Kirjaudu ulos. Tarkista, ettei tilihistoria sekoitu vieraspelin historiaan. Paikallinen tilikopio säilyy.
6. Kokeile offline-peliä. Tilisynkronointi vaatii verkon, paikalliset vahvistetut pelivuorot tallentuvat normaalisti. Poista vain testitili lopuksi, jos haluat.
7. Testaa vielä aiempi Verkkopeli-toiminto kuten kohdassa 3.

Tiliavain on kirjautumissalaisuus, ei pelaajan nimi eikä huonekoodi. Avaimen kadotessa sitä ei voida palauttaa. Pilvikopiot eivät ole päästä päähän salattuja. Tilitiedot sisältävät profiilinimet ja valmiiden otteluiden tulokset. Paikallinen kopio ei ole laitteella salattu. Synkronointiristiriidat eivät yhdisty automaattisesti ja pilvikopion koko on enintään 256 KiB. Käyttäjän tulee valita säilytettävä kopio ja tarkistaa se ennen korvausta. Muilla laitteilla säilyvät paikalliset kopiot on poistettava erikseen. Istuntokohtainen uloskirjautuminen vaatii verkon.

## Rajaukset

- Verkkopelissä X01 ja legiottelut, ei Cricketiä, settejä, kameraa, chatia tai verkossa jaettuja turnauksia. Yksityiset käyttäjätilit ja profiilien/pelihistorian pilvisynkronointi toteutettu v0.7.0:ssa; ei käyttäjätiliin sidottua verkkohuoneidentiteettiä, julkisia profiileja tai rankingia.
- Huonekoodi antaa kutsumahdollisuuden ennen aloitusta. Jaa vain halutuille pelaajille. Host voi poistaa ylimääräiset osallistujat ennen aloitusta ja sulkea huoneen. Käytä mieluiten lempinimeä. Avaimen poistaminen estää paluun samalta laitteelta; käynnissä olevaan peliin ei voi lisätä uutta pelaajaa. Hostin menettäessä avaimensa uutta hostia ei siirretä tässä versiossa.
- Huoneen palvelintiedot vanhenevat 24 tuntia viimeisestä muutoksesta. Suljettu huone poistetaan hälytyksellä. Tallennettu paikallinen historia jää laitteelle. Cloudflaren oma tallennus ja varmuuskopiointijärjestelmä noudattavat sen ehtoja.
- Enintään 600 pelitapahtumaa huonetta kohti ja 24 samanaikaista WebSocket-yhteyttä. Lopputuloksen jälkeen ei voi enää perua koko ottelua; host voi perua aiempia tapahtumia kesken ottelun.
- Pyyntörajoitukset: 120 API-pyyntöä/min/IP ja 12 luonti- tai liittymispyyntöä/min/IP, likimääräiset Cloudflare-sijaintikohtaiset rajat.
- Worker- ja selainlogiikka testattu simuloidusti. Varsinainen Cloudflare-julkaisu ja kahden oikean laitteen verkkoyhteys on tarkistettava yllä olevilla ohjeilla. Palvelua ei ole julkaistu tämän toimituksen yhteydessä.

Cloudflare-ohjeet: https://developers.cloudflare.com/workers/configuration/routing/custom-domains/ ja https://developers.cloudflare.com/durable-objects/best-practices/access-durable-objects-storage/ sekä https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/
