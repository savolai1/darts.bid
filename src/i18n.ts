import {sourceLabels} from './locales/open-source.ts';
import {newEnglish,newLabels} from './locales/v13.ts';
import es from './locales/es.ts';
import pt from './locales/pt.ts';
import ru from './locales/ru.ts';
import uk from './locales/uk.ts';
import ar from './locales/ar.ts';
import tr from './locales/tr.ts';
import de from './locales/de.ts';
import fr from './locales/fr.ts';
import nl from './locales/nl.ts';
import et from './locales/et.ts';
import lv from './locales/lv.ts';
import lt from './locales/lt.ts';
import nb from './locales/nb.ts';
import da from './locales/da.ts';
import is from './locales/is.ts';
const languageDefinitions=[
 {code:'fi',label:'Suomi',locale:'fi-FI'},
 {code:'en',label:'English',locale:'en-GB'},
 {code:'de',label:'Deutsch',locale:'de-DE'},
 {code:'fr',label:'Français',locale:'fr-FR'},
 {code:'nl',label:'Nederlands',locale:'nl-NL'},
 {code:'et',label:'Eesti',locale:'et-EE'},
 {code:'lv',label:'Latviešu',locale:'lv-LV'},
 {code:'lt',label:'Lietuvių',locale:'lt-LT'},
 {code:'nb',label:'Norsk bokmål',locale:'nb-NO'},
 {code:'da',label:'Dansk',locale:'da-DK'},
 {code:'is',label:'Íslenska',locale:'is-IS'},
 {code:'es',label:'Español',locale:'es-ES'},
 {code:'pt',label:'Português',locale:'pt-PT'},
 {code:'ru',label:'Русский',locale:'ru-RU'},
 {code:'uk',label:'Українська',locale:'uk-UA'},
 {code:'ar',label:'العربية',locale:'ar'},
 {code:'tr',label:'Türkçe',locale:'tr-TR'}
] as const;
// Sort native labels using a stable, language-independent collation.
export const languages=[...languageDefinitions].sort((a,b)=>a.label.localeCompare(b.label,'en',{sensitivity:'base'}));
export type Language=typeof languages[number]['code'];
export const directionFor=(lang:Language):'ltr'|'rtl'=>lang==='ar'?'rtl':'ltr';
export const localeFor=(lang:Language)=>languages.find(l=>l.code===lang)?.locale??'fi-FI';
export const isLanguage=(value:unknown):value is Language=>languages.some(l=>l.code===value);
// Longer expressions precede individual words, preserving grammar and dynamic scores.
export const translations:Record<string,string>={
 "Muut":"More",
 "15–20 ja bull":"15–20 and bull","1–20 ja bull":"1–20 and bull","Single":"Single","Double":"Double","Triple":"Triple","Best of":"Best of","Double out":"Double out","Straight out":"Straight out",
 "Tumma teema":"Dark mode","Vaihda vaaleaan teemaan":"Switch to light mode","Vaihda tummaan teemaan":"Switch to dark mode",
 "Synkronointi tarkistetaan, kun avaat tilisivun. Paina Synkronoi nyt ennen laitteen vaihtamista.":"Sync is checked when you open the account page. Press Sync now before switching devices.","Älä jaa avainta muille.":"Do not share your key.",
 "Varmuuskopio":"Backup","Palauta varmuuskopion historia":"Restore backup history","Palautetaanko varmuuskopion historia laitteelle?":"Restore backup history on this device?","Varmuuskopio palautettu.":"Backup restored.","Varmuuskopion palautus epäonnistui.":"Backup restore failed.",
"Oma tili":"My account",
"Tilin paikallinen kopio":"Local account copy",
"Luo tili":"Create account",
"Tili luotu":"Account created",
"Tiliavain":"Account key",
"Kirjaudu":"Sign in",
"Kirjaudu tilille":"Sign in to your account",
"Kirjaudu uudelleen":"Sign in again",
"Synkronoi nyt":"Sync now",
"Synkronoitu.":"Synced.",
"Pilviyhteys":"Cloud connection",
"Paikallinen kopio":"Local copy",
"Yhdistetään…":"Connecting…",
"Kopioi tiliavain":"Copy account key",
"Olen tallentanut avaimen":"I have saved the key",
"Kirjaudu ulos":"Sign out",
"Poista tili":"Delete account",
"Vieraspelit":"Guest games",
"Kopioi vierastiedot tilille":"Copy guest data to account",
"Valitse säilytettävät tiedot":"Choose which data to keep",
"Säilytä laitteen tiedot pilvessä":"Keep device data in the cloud",
"Ota pilven tiedot käyttöön":"Use cloud data",
"Siirrä pelaajaprofiilit ja valmistuneiden pelien historia laitteiden välillä. Vieraspelaaminen toimii edelleen ilman tiliä.":"Sync profiles and completed game history between devices. Guest play still works without an account.",
"Et tarvitse sähköpostia. Saat henkilökohtaisen tiliavaimen.":"No email required. You receive a personal account key.",
"Tallenna tiliavain turvalliseen paikkaan. Avaimella kirjaudut kaikilla laitteilla. Kadonnutta avainta ei voi palauttaa. Älä jaa avainta muille.":"Keep your account key somewhere safe. Use it to sign in on any device. A lost key cannot be recovered. Do not share your key.",
"Pilveen tallennetaan pelaajaprofiilit ja valmistuneiden pelien historia. Keskeneräiset pelit, erilliset harjoitusohjelmat ja turnaukset ovat laitekohtaisia.":"The cloud stores player profiles and completed game history. Ongoing games, separate training programs and tournaments stay on this device.",
"Pilvessä ja laitteella on eri tiedot. Valinta korvaa toisen version. Korvattava historiakopio säilytetään paikallisena varmuuskopiona.":"Cloud and device data differ. Choosing a version replaces the other. The replaced history is kept as a local backup.",
"Voit kopioida tämän laitteen aiemmat pelaajat ja pelihistorian tilille. Alkuperäiset vierastiedot säilyvät.":"You can copy existing players and game history to the account. Original guest data is preserved.",
"Paikallinen tilikopio säilyy tällä laitteella myös uloskirjautumisen jälkeen.":"The local account copy remains on this device after signing out.",
"Poistaminen poistaa pilvitiedot ja tämän laitteen tilitiedot. Muilla laitteilla olevat kopiot on poistettava erikseen.":"Deletion removes cloud data and account data on this device. Copies on other devices must be deleted separately.",
"Kirjaudu uudelleen tiliavaimella.":"Sign in again with your account key.",
"Selaimen tili ei vastaa valittua tiliä. Kirjaudu uudelleen.":"The browser account does not match the selected account. Sign in again.",
"Pilvitallennuksen kokoraja ylittyi.":"Cloud storage size limit exceeded.",
"Virheelliset pilvitiedot.":"Invalid cloud data.",
"Pilvitiedot muuttuivat. Synkronoi uudelleen.":"Cloud data changed. Sync again.",
"Tilipalvelu ei ole käytettävissä.":"Account service unavailable.",
"Tilipalveluun ei saatu yhteyttä.":"Unable to reach the account service.",
"Laitteen tiedot muuttuivat. Synkronoi uudelleen.":"Device data changed. Sync again.",
"Paikallinen tallennus epäonnistui.":"Local storage failed.",
"Molemmilla laitteilla on eri muutoksia.":"Both devices have different changes.",
"Kirjautuminen onnistui.":"Signed in.",
"Tiliavain kopioitu.":"Account key copied.",
"Kopioi tiliavain käsin.":"Copy the account key manually.",
"Korvataanko pilven tiedot tämän laitteen tiedoilla?":"Replace cloud data with this device’s data?",
"Korvataanko laitteen tiedot pilven tiedoilla?":"Replace device data with cloud data?",
"Kopioidaanko vierastiedot tilille?":"Copy guest data to the account?",
"Kirjaudutaanko ulos?":"Sign out?",
"Poistetaanko tili ja pilvitiedot pysyvästi?":"Permanently delete account and cloud data?",

 'Sovelluksen osiot':'App sections','PISTELASKURI':'SCOREKEEPER','Asennus ↓':'Install ↓','Asennus':'Install','Asenna puhelimeen':'Install on phone','selaimen valikko → Asenna sovellus tai Lisää aloitusnäyttöön.':'browser menu → Install app or Add to home screen.','Safari → Jaa → Lisää Koti-valikkoon.':'Safari → Share → Add to Home Screen.','Asenna nyt':'Install now','Offline-tuki on valmis.':'Ready for offline use.','Odota, että alatunnisteessa lukee Offline-valmis ennen asennusta tai lentotilaa.':'Wait until the footer says Offline ready before installing or going offline.','Sulje ohje':'Close instructions','UUSI PELI':'NEW GAME','Valmiina':'Ready to','heittämään?':'throw?','Pelimuoto':'Game mode','Kellokierros':'Around the clock','Pisteharjoitus':'Scoring practice','10 heittovuoroa':'10 visits','Lähtöpisteet':'Starting score','Viimeinen tikka on tupla tai sisempi bull.':'The last dart must be a double or inner bull.','Tietokonevastustaja':'Computer opponent','Ei':'None','Taso':'Level','taso':'level','Tietokone':'Computer','Sulje 15–20 ja bull kolmella merkillä. Suljetusta luvusta saat pisteitä, kun se on vastustajalla auki. Kaikki suljettu ja vähintään tasapisteet voittaa.':'Close 15–20 and bull with three marks. Score on closed numbers while an opponent has them open. Close all targets and have at least equal points to win.','Poista pelaaja':'Remove player','Lisää pelaaja':'Add player','Ottelumuoto':'Match format','Yksi legi':'Single leg','Legit':'Legs','Setit':'Sets','Legivoittoja per setti':'Legs to win a set','Legivoittoja otteluun':'Legs to win the match','Settivoittoja otteluun':'Sets to win the match','legiä per setti':'legs per set','legiä/setti':'legs/set','legiä':'legs','settiä':'sets','Aloita harjoittelu':'Start practice','Aloita peli':'Start game','Palaa nykyiseen peliin':'Resume current game','Setti':'Set','Legi':'Leg','Ensin':'First to','HARJOITTELU VALMIS':'PRACTICE COMPLETE','OTTELU PÄÄTTYI':'MATCH COMPLETE','SETTI VOITETTU':'SET WON','LEGI VOITETTU':'LEG WON','hyvin heitetty!':'well played!','voitti!':'won!','voitti':'won','Pelaa uudelleen':'Play again','Aloita seuraava setti':'Start next set','Aloita seuraava legi':'Start next leg','Pikapisteet':'Quick scores','Pistenäppäimistö':'Score keypad','Tyhjennä':'Clear','Poista numero':'Backspace','Pisteiden syöttötapa':'Score input method','Tikka kerrallaan':'Dart by dart','Dartstaulu':'Dartboard','Vuoron summa':'Visit total','Vuoron tikat':'Darts this visit','Tikka':'Dart','Yliheitto · pisteet palautuvat':'Bust · score resets to','Lopetus onnistui!':'Checkout successful!','Jäljellä':'Remaining','pistettä':'points','Tikan kerroin':'Multiplier','Taulun numerot':'Board numbers','Kosketa taulun osumakohtaa.':'Tap the scoring segment.','Ohi · 0':'Miss · 0','Peru tikka':'Undo dart','Kirjaa yliheitto':'Record bust','Hyväksy lopetus':'Confirm checkout','Hyväksy pisteet':'Confirm score','Oliko viimeinen tikka tupla (tai sisempi bull)?':'Was the final dart a double (or inner bull)?','Montako tikkaa käytit lopetukseen?':'How many darts did you use to finish?','Jos kyllä, valitse lopetukseen käytetty tikkamäärä.':'If yes, select the number of darts used to finish.','Valitse lopetukseen käytetty tikkamäärä.':'Select the number of darts used to finish.','Ei tuplaa – yliheitto':'Not a double – bust','Peru vahvistus':'Cancel confirmation','LOPETUSHEITTO':'CHECKOUT','Pelaajien pisteet':'Player scores','Voittaja':'Winner','Vuorossa':'Up next','vuoroa':'visits','Tietokoneen vuoro':'Computer turn','Vuoro odottaa':'Turn paused','Tietokone heittää automaattisesti':'Computer throws automatically','Heitä tietokoneen vuoro':'Play computer turn','Heitä nyt':'Throw now','Heittovuoron pisteet':'Visit score','Viimeisimmät vuorot':'Latest visits','Yliheitto':'Bust','jäljellä':'remaining','Ei vielä heittovuoroja.':'No visits yet.','Taulu':'Board','merkkiä':'marks','tikka /':'dart /','Ohi / 0':'Miss / 0','kohdetta':'targets','tikkaa':'darts','tikka':'dart','Valmis':'Complete','Tähtää:':'Aim at:','Yksi osuma mihin tahansa valitun luvun sektoriin riittää. Bullissa kelpaa sisempi tai ulompi.':'One hit in any segment of the selected number is enough. Either bull counts.','Osui':'Hit','Ohi':'Miss','Paras':'Best','Ottelutilastot':'Match stats','Merkit':'Marks','Tikat':'Darts','Pisteet':'Points','3 tikan KA':'3-dart average','Paras vuoro':'Best visit','Paras lopetus':'Best checkout','Yliheitot':'Busts','MPR = merkit per 3 tikkaa (sulkevat ja pisteitä tuottavat osumat).':'MPR = marks per 3 darts (closing and scoring marks).','Tilastot koko ottelusta. Normaalit vuorot ja yliheitot 3 tikkaa; lopetuksessa valittu tikkamäärä. 100+ ja 140+ sisältävät myös suuremmat tulokset.':'Whole-match stats. Normal visits and busts count as 3 darts; actual dart count for checkout. 100+ and 140+ include higher scores.','HARJOITTELU':'PRACTICE','Uusi peli':'New game','Peru edellinen tapahtuma':'Undo last action','Paikallinen peli':'Local game','Offline-valmis':'Offline ready','Offline: valmistellaan':'Offline: preparing','Offline: odota valmistumista':'Offline: preparing','Offline: ei vahvistettu':'Offline: not verified','Offline: välimuisti puuttuu':'Offline: cache missing','Offline: avaa sovellus uudelleen':'Offline: reopen app','Offline ei käytössä':'Offline unavailable','Paikallista tallennusta ei voitu lukea tai käyttää. Peli saattaa kadota sivun sulkeutuessa.':'Local storage could not be read or written. Game may be lost on close.','Peli':'Game','Historia':'History','Tilastot':'Stats','Tallennetut profiilit tällä laitteella. Selaindatan poistaminen poistaa myös profiilit ja historian.':'Profiles saved on this device. Clearing site data also deletes profiles and history.','Uusi pelaaja':'New player','Pelaajan nimi':'Player name','tallennettua ottelua':'saved matches','Pelaajan uusi nimi':'New player name','Tallenna nimi':'Save name','Profiilit luodaan myös automaattisesti, kun aloitat pelin nimellä.':'Profiles are also created automatically when starting a game with a name.','Kaikki pelaajat':'All players','Pelihistoria':'Match history','Valmistuneet ottelut ja harjoitukset.':'Completed matches and training.','Harjoitus':'Practice','valmis':'complete','Piilota tulokset':'Hide results','Näytä tulokset':'Show results','Ei vielä päättyneitä pelejä.':'No completed games yet.','Ei vielä X01-pelejä.':'No X01 games yet.','Kolmen tikan keskiarvon kehitys':'3-dart average trend','Vanhin':'Oldest','Uusin':'Latest','Viimeiset':'Last','X01-ottelua · uusin keskiarvo':'X01 matches · latest average','Luo pelaajaprofiili tai aloita peli nimellä.':'Create a player profile or start a game with a name.','Kaikki päättyneet ottelut.':'All completed matches.','Pelit':'Games','Voitot':'Wins','Voitto-%':'Win %','Legivoitot':'Leg wins','Harjoitukset':'Training','Voittoprosentti lasketaan vain monen pelaajan otteluista. X01-keskiarvo painotetaan tikkamäärällä.':'Win rate includes multiplayer matches only. X01 average is weighted by darts thrown.','Keskiarvon kehitys':'Average trend','Tikkakohtaiset osumat':'Individual dart hits','Osumat tauluun':'Board hits','Kirjatut tikat':'Recorded darts','Vain tikkakohtaisesti kirjatut X01- ja pisteharjoitusheitot. Osumat tauluun eivät tarkoita osumatarkkuutta tavoiteltuun sektoriin.':'Individual throws recorded in X01 and scoring practice only. Board hits are not accuracy against an intended target.','Ei vielä yksittäin kirjattuja tikkoja.':'No individual darts recorded yet.','Tallennettu.':'Saved.','Tallennus epäonnistui':'Save failed','Virheelliset asetukset.':'Invalid settings.','Virheelliset peliasetukset.':'Invalid game settings.','Virheellinen heitto.':'Invalid throw.','Haluatko korvata kesken olevan pelin?':'Replace the game in progress?','Käytä pelaajille eri nimiä, jotta tilastot pysyvät erillään.':'Use different player names to keep statistics separate.','Vaihdetaanko syöttötapaa? Kirjaamaton vuoro tyhjennetään.':'Change input method? The unsubmitted visit will be cleared.','Yliheitto – pisteet palautettiin.':'Bust – score restored.','Mahdoton pistemäärä. Syötä kolmen tikan yhteispisteet (0–180).':'Impossible score. Enter the three-dart total (0–180).','Edellinen tapahtuma peruttu.':'Last action undone.','Nimen on oltava 1–24 merkkiä.':'Name must have 1–24 characters.','Samanniminen profiili on jo olemassa.':'A profile with that name already exists.','Virheellinen nimi.':'Invalid name.','Ääni':'Voice','Kieli':'Language','Ääni käytössä':'Voice on','Ääni pois':'Voice off','Ääni käyttää laitteen paikallista puheääntä tai mukana tulevaa englanninkielistä ääntä.':'Voice uses a local device voice or the bundled English voice.','Harjoittelu':'Training','Turnaukset':'Tournaments','Harjoitusohjelmat':'Training programs','Yhdistelmäohjelma':'Mixed program','Kolme tikkaa jokaiseen kohteeseen.':'Three darts per target.','Kolme tikkaa jokaiseen lopetukseen.':'Three darts per checkout.','Harjoittelijan nimi':'Player name','Ohjelma':'Program','Aloita ohjelma':'Start program','Uusi harjoitus':'New training','Kohde':'Target','Osumat':'Hits','Tarkkuus':'Accuracy','Harjoitushistoria':'Training history','Ei vielä päättyneitä harjoitusohjelmia.':'No completed training programs yet.','Lopetus':'Checkout','Tavoite':'Target','Peru edellinen tikka':'Undo last dart','Harjoitus valmis':'Training complete','Tuplat':'Doubles','Triplat':'Triples','Lopetukset':'Checkouts','Uusi turnaus':'New tournament','Pelaajat (yksi per rivi)':'Players (one per line)','Turnausmuoto':'Tournament format','Sarja':'Round robin','Lohkot + pudotuspelit':'Groups + knockout','Pudotuspelit':'Knockout','Luo turnaus':'Create tournament','Avaa turnaus':'Open tournament','Turnaus':'Tournament','Ei turnauksia.':'No tournaments.','Lohko':'Group','Pelatut':'Played','Voitettu':'Won','Legiero':'Leg difference','Legit puolesta':'Legs for','Ratkaistut ottelut':'Completed matches','Pelaa ottelu':'Play match','Kirjaa tulos':'Record result','Vapaa kierros':'Bye','Odottaa aiempia otteluita':'Waiting for previous matches','Turnauksen voittaja':'Tournament winner','Tasatilanne ratkaistaan legierolla, voitetuilla legeillä ja lopuksi alkuperäisellä järjestyksellä.':'Ties are broken by leg difference, legs won, then original seeding order.','Odottaa tulosta':'Awaiting result','Vuorot':'Visits','Siirry turnaukseen':'Go to tournament','Tallennettu turnaustulos.':'Tournament result saved.','Virheellinen ottelutulos.':'Invalid match result.','Virheelliset turnausasetukset.':'Invalid tournament settings.','Ottelu ei ole valmis pelattavaksi tai tulos on virheellinen.':'Match is not ready or result is invalid.','Harjoitus on jo valmis.':'Training is complete.','Virheellinen harjoitus.':'Invalid training.','Virheellinen tikka.':'Invalid dart.','Tulos':'Result','Näytä':'Show','KA':'Avg','Palaa':'Back','Pelaajatason valinta':'Player level','Tallenna':'Save','Harjoittelu on yhden pelaajan peli.':'Training is a single-player game.',
 'Ääni päällä':'Voice on','Harjoittele tuplia, triploja ja lopetuksia.':'Practice doubles, triples and checkouts.','Harjoitusohjelma':'Training program','Kolme tikkaa per kohde. Lopetuksissa viimeisen tikan on oltava tupla.':'Three darts per target. Checkouts must finish on a double.','Jatka harjoitusta':'Continue training','Harjoituksen tulokset':'Training results','Onnistuneet kohteet':'Successful targets','Osumatarkkuus':'Accuracy','Ei vielä harjoituksia.':'No training sessions yet.','Pelaa sarja, lohkot tai pudotuspelit.':'Play a league, groups or knockout tournament.','Turnauksen nimi':'Tournament name','Yksi pelaaja per rivi':'One player per line','2–16 pelaajaa, lohkoihin vähintään 4.':'2–16 players; at least 4 for groups.','Sarjataulukko':'League table','legivoittoa':'legs to win','Kierros':'Round','Pelaa keskeneräinen ottelu loppuun tai aloita muu peli.':'Finish the ongoing match or start another game.','Korvataanko kesken oleva harjoitus?':'Replace the unfinished training session?','Korvataanko tallentamaton turnaustulos?':'Discard the unsaved tournament result?','pistettä jäljellä':'points remaining','Ottelut':'Matches','Tallenna turnaustulos':'Save tournament result','Yhdistelmäharjoitus':'Mixed practice','Tuplaharjoitus':'Doubles practice','Triplaharjoitus':'Triples practice','Lopetusharjoitus':'Checkout practice','Pelaaja':'Player','Pelaajat':'Players'
, 'Lohkot ja pudotuspelit':'Groups and knockout',
 "Verkkopeli":"Online game",
 "Heittäkää omilla dartstauluilla ja jakakaa pistetilanne.":"Play on your own dartboards and share the score.",
 "Luo huone":"Create room",
 "Oma nimi":"Your name",
 "Liity huoneeseen":"Join room",
 "Huonekoodi":"Room code",
 "Verkkopeli tarvitsee internetyhteyden. Huoneen tiedot ja nimet tallentuvat verkkopalveluun; huone vanhenee 24 tunnin kuluttua viimeisestä muutoksesta.":"Online games require internet. Room data and names are stored online; rooms expire 24 hours after the last change.",
 "Reaaliaikainen yhteys":"Live connection",
 "Ei reaaliaikaista yhteyttä":"No live connection",
 "Kopioi koodi":"Copy code",
 "Yhdistä uudelleen":"Reconnect",
 "Poistu huoneesta tällä laitteella":"Leave room on this device",
 "Sulje huone":"Close room",
 "Odotetaan yhteyttä huoneeseen.":"Connecting to room.",
 "Huoneen luoja":"Room host",
 "Sinä":"You",
 "Huoneen luoja aloittaa pelin.":"The host starts the game.",
 "Sinun vuorosi":"Your turn",
 "Tallennettu historiaan":"Saved to history",
 "Tallenna pelihistoriaan":"Save to game history",
 "voitti legin!":"won the leg!",
 "Odotetaan seuraavaa legiä.":"Waiting for the next leg.",
 "Odotetaan vuoroa":"Waiting for turn",
 "Yhteys ei ole valmis":"Connection not ready",
 "Tallennetaan…":"Saving…",
 "Poistetaanko pelaaja huoneesta?":"Remove player from the room?",
 "Perutaanko edellinen yhteinen tapahtuma?":"Undo the last shared event?",
 "Suljetaanko huone kaikilta pelaajilta?":"Close the room for all players?",
 "Poistutaanko huoneesta? Tämän laitteen paluuavain poistetaan.":"Leave the room? This removes the device’s return key.",
 "Huonekoodi kopioitu.":"Room code copied.",
 "Kopioi yllä näkyvä huonekoodi.":"Copy the room code shown above.",
 "Huone on suljettu tai vanhentunut.":"The room is closed or expired.",
 "Ottelu on jo alkanut.":"The match has already started.",
 "Huone on täynnä.":"The room is full.",
 "Nimi on jo käytössä huoneessa.":"This name is already in use in the room.",
 "Huoneeseen ei ole käyttöoikeutta.":"Access to the room is denied.",
 "Pelitilanne muuttui. Tarkista pisteet ja yritä uudelleen.":"The game changed. Check the score and retry.",
 "Vain huoneen luoja voi tehdä tämän.":"Only the host can do this.",
 "Ottelu ei ole valmis aloitettavaksi.":"The match is not ready to start.",
 "Ei ole sinun vuorosi.":"It is not your turn.",
 "Huoneen käyttöraja täyttyi.":"Room limit reached.",
 "Toiminto ei ole mahdollinen.":"Action unavailable.",
 "Verkkopeli toimii osoitteessa darts.bid.":"Online play is available at darts.bid.",
 "Verkkopalveluun ei saatu yhteyttä.":"Unable to reach the online service.",
 "Verkkopalvelussa tapahtui virhe.":"Online service error.",
 "Tarkista huonekoodi.":"Check your room code.",
 "Yhteys katkesi. Yhdistetään uudelleen.":"Connection lost. Reconnecting.",
 "Ei internetyhteyttä.":"No internet connection.",
 "Mahdoton pistemäärä.":"Invalid score.",
 "Poista":"Remove",
 "Liian monta pyyntöä. Odota hetki.":"Too many requests. Wait a moment."
};
export const dictionaries:Record<Exclude<Language,'fi'>,Record<string,string>>={en:translations,de,fr,nl,et,lv,lt,nb,da,is,es,pt,ru,uk,ar,tr};
for(const [key,value] of Object.entries(newEnglish)){if(!(key in translations))translations[key]=value;for(const [code,dict] of Object.entries(dictionaries)){if(!(key in dict))dict[key]=newLabels[code]?.[key]??value;}}
for(const [code,dict] of Object.entries(dictionaries))Object.assign(dict,sourceLabels[code as keyof typeof sourceLabels]);
const regex=new RegExp('(?<![\\p{L}\\p{N}])(?:'+Object.keys(translations).sort((a,b)=>b.length-a.length).map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![\\p{L}\\p{N}])','gu');
export const translate=(text:string,lang:Language)=>lang==='fi'?text:text.replace(regex,m=>dictionaries[lang][m]??translations[m]??m);
// User values are escaped and temporarily marked so names are never translated.
export function protect(s:string,lang:Language){return lang!=='fi'?'\uE000'+s.replaceAll('\uE000','&#57344;').replaceAll('\uE001','&#57345;').replaceAll('\uE002','&#57346;').replaceAll('\uE003','&#57347;')+'\uE001':s;}
export function localizeMarkup(html:string,lang:Language){if(lang==='fi')return html;const values:string[]=[];const safe=html.replace(/\uE000([\s\S]*?)\uE001/g,(_,v)=>{values.push(v);return '\uE002'+(values.length-1)+'\uE003';});return safe.replace(/<[^>]*>|[^<]+/g,x=>x.startsWith('<')?x.replace(/(aria-label|placeholder|title)="([^"]*)"/g,(_,a,v)=>`${a}="${translate(v,lang)}"`):translate(x,lang)).replace(/\uE002(\d+)\uE003/g,(_,i)=>values[Number(i)]??'');}
