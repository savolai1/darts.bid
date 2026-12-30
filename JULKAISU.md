# Darts.bid v0.18.0 – julkaisu

## v0.18.0 – hakusanakohtaiset sisältösivut

12 aihetta × 17 kieltä = 204 uutta staattista opassivua, yhteensä 238 canonical-URL-osoitetta. Opassivut ovat verkossa luettavia eivätkä lisää sovelluksen pakollista offline-esilatausta. GitHub Actions, Cloudflare Worker ja aiempi lähdekoodinäkymä säilyvät. IndexNow tarkistaa julkaisuversion ja lukee kaikki 238 canonical-osoitetta samasta sitemap.xml-tiedostosta.


Versio v0.18.0 yhdistää avoimen lähdekoodin toiminnot ja 17 kielikohtaista palveluesittelyä. Sivustokartassa on 34 canonical-osoitetta.


**v0.18.0 lisää AGPL-lisenssin ja GitHub-lähdekoodilinkit; IndexNow säilyy.** Käytä suoraan GitHub Actions -julkaisua (alla), jos Worker v0.7.0 on jo käytössä tai käytät vain paikallista sovellusta. Jos käyttäjätilien Worker v0.7.0 jäi aiemmin julkaisematta, kohta 1 on valinnainen aiemman tilituen käyttöönotto. Käyttäjätilit tarvitsevat vähintään aiemman Worker v0.7.0:n; tämä julkaisu ei tarvitse Worker-päivitystä. Sama Cloudflare-projekti, nimi ja api.darts.bid-reitti säilyvät. v1-migraatiota ei poisteta; v2 lisää DartsAccount-luokan. Älä poista aiempaa Worker-palvelua tai huoneiden namespacea.

Kamerapisteytys toimii selaimen kameralla HTTPS-sivulla. Tarkkuus fyysisellä taululla on vielä testaamatta. Uusien pelimuotojen arkiston pilvisynkronointia käytettäessä päivitä kaikki laitteet ensin tähän versioon.

## Suositeltu julkaisu: GitHub Actions

1. Tarkista nykyinen repository sekä koko Git-historia salaisuuksien varalta
   (myös vanhat ja poistetut tiedostot sekä haarat/tagit). Tarkista ASSETS.md:n
   aineistojen jakeluoikeudet. Julkista muutokset vasta tarkistusten jälkeen.
2. Aja `npm ci && npm test && npm run test:indexnow`.
3. Tee commit, jossa on kaikki v0.18.0-muutokset. Varmista ettei tagi v0.18.0
   ole jo käytössä toiselle commitille. Älä korvaa vanhaa tagia.
4. Luo tagi `git tag -a v0.18.0 -m "Darts.bid v0.18.0"`. Kun repository
   on valmis julkiseen jakeluun, julkaise commit ja tagi samalla kertaa:
   `git push --atomic origin main v0.18.0`.
5. GitHub Actions julkaisee frontendin main-haaran päivityksen jälkeen
   nykyiselle darts.bid-verkkotunnukselle. Tarkista ajo ja halutessasi
   luo GitHub Releases -julkaisu kyseiselle olemassa olevalle tagille.
6. Varmista tagiin osoittavat lähdekoodi- ja ZIP-linkit kirjautumattomana,
   molemmat teemat, PWA:n offline-valmius ja asennus puhelimella.
   API-Workeria ei tarvitse julkaista uudelleen tämän päivityksen vuoksi.

## Arkkitehtuuri

- Nykyinen darts.bid: Cloudflare Workers -staattiset resurssit (wrangler.frontend.jsonc), sama palvelu ja verkkotunnus, ei muutosta vanhaan selaindataan.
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

## 2. Tarkista GitHub Actions -julkaisu

Älä tee rinnakkaista Pages-julkaisua. Avaa darts.bid verkossa ja odota
v0.18.0 / Offline-valmis. Jos vanha versio näkyy, sulje kaikki sovelluksen
ikkunat ja avaa uudelleen.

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

Kun julkaisupaketti on tuotannossa v0.18.0:

Fedora, lähdekoodikansiosta:

```bash
npm run indexnow:check
npm run indexnow:submit
```

Skripti käyttää package.json:n versionumeroa. Älä ilmoita vanhaa julkaisua
uudelleen, jos ilmoitus on jo hyväksytty.
