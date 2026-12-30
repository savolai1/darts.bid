import {languages,translate,type Language} from './i18n.ts';

// Public homepage copy. Keep the Finnish default in index.html in sync.
export const homeDescriptions: Record<Language, string> = {
  "fi": "Darts-pistelaskuri 501-, 301- ja Cricket-peleihin ilman tiliä. Harjoittele, seuraa tilastoja ja pelaa myös offline-tilassa ensimmäisen latauksen jälkeen.",
  "en": "Darts scoreboard for 501, 301 and Cricket without an account. Practise, track your statistics and play offline after the initial download.",
  "de": "Darts-Punktezähler für 501, 301 und Cricket ohne Konto. Trainiere, verfolge deine Statistiken und spiele nach dem ersten Laden auch offline.",
  "fr": "Compteur de fléchettes pour le 501, le 301 et le Cricket sans compte. Entraînez-vous, suivez vos statistiques et jouez hors ligne après le premier chargement.",
  "nl": "Darts-scorebord voor 501, 301 en Cricket zonder account. Oefen, volg je statistieken en speel na de eerste download ook offline.",
  "et": "Noolemängu punktiarvestus 501, 301 ja Cricketi jaoks ilma kontota. Harjuta, jälgi statistikat ja mängi pärast esimest laadimist ka võrguühenduseta.",
  "lv": "Šautriņu punktu skaitītājs 501, 301 un Cricket spēlēm bez konta. Trenējies, seko statistikai un pēc pirmās ielādes spēlē arī bezsaistē.",
  "lt": "Smiginio taškų skaičiuoklė 501, 301 ir Cricket žaidimams be paskyros. Treniruokis, stebėk statistiką ir po pirmojo įkėlimo žaisk neprisijungęs.",
  "nb": "Poengtavle for dartspillene 501, 301 og Cricket uten konto. Tren, følg statistikken din og spill uten nett etter første nedlasting.",
  "da": "Dartpointtæller til 501, 301 og Cricket uden konto. Træn, følg din statistik, og spil offline efter den første indlæsning.",
  "is": "Stigateljari fyrir 501, 301 og Cricket í pílukasti án reiknings. Æfðu þig, fylgstu með tölfræði og spilaðu án nets eftir fyrsta niðurhal.",
  "es": "Marcador de dardos para 501, 301 y Cricket sin cuenta. Entrena, consulta tus estadísticas y juega sin conexión tras la primera descarga.",
  "pt": "Marcador de dardos para 501, 301 e Cricket sem conta. Treina, acompanha as tuas estatísticas e joga offline após o primeiro carregamento.",
  "ru": "Счётчик очков для дартса 501, 301 и Cricket без аккаунта. Тренируйтесь, следите за статистикой и играйте без интернета после первой загрузки.",
  "uk": "Лічильник очок для дартсу 501, 301 та Cricket без облікового запису. Тренуйтеся, стежте за статистикою та грайте офлайн після першого завантаження.",
  "ar": "عداد نقاط لعبة السهام 501 و301 وCricket دون حساب. تدرّب وتابع إحصاءاتك والعب دون اتصال بعد التحميل الأول.",
  "tr": "Hesap açmadan 501, 301 ve Cricket için dart skor sayacı. Antrenman yap, istatistiklerini takip et ve ilk yüklemeden sonra çevrimdışı oyna."
};

export const finnishHomeTitle = "Darts.bid – Darts-pistelaskuri | 501, 301 ja Cricket";
export const englishHomeTitle = 'Darts.bid – Darts Scoreboard | 501, 301 & Cricket';

export const siteOrigin='https://darts.bid/';
export const homeNames:Record<Language,string>={
 fi:'Darts-pistelaskuri',en:'Darts Scoreboard',de:'Darts-Punktezähler',fr:'Compteur de fléchettes',
 nl:'Darts-scorebord',et:'Noolemängu punktiarvestus',lv:'Šautriņu punktu skaitītājs',
 lt:'Smiginio taškų skaičiuoklė',nb:'Poengtavle for dart',da:'Dartpointtæller',
 is:'Stigateljari fyrir pílukast',es:'Marcador de dardos',pt:'Marcador de dardos',
 ru:'Счётчик очков для дартса',uk:'Лічильник очок для дартсу',
 ar:'عداد نقاط لعبة السهام',tr:'Dart skor sayacı'
};
export const homeTitle=(lang:Language)=>lang==='fi'?finnishHomeTitle:lang==='en'?englishHomeTitle:
 'Darts.bid – '+homeNames[lang]+' | 501, 301, Cricket';
export const canonicalFor=(lang:Language)=>siteOrigin+lang+'/';
export const alternates=()=>[...languages.map(l=>({code:l.code,url:canonicalFor(l.code)})),{code:'x-default',url:canonicalFor('fi')}];
export const openGraphLocale:Record<Language,string>={
 fi:'fi_FI',en:'en_GB',de:'de_DE',fr:'fr_FR',nl:'nl_NL',et:'et_EE',lv:'lv_LV',lt:'lt_LT',nb:'nb_NO',da:'da_DK',is:'is_IS',es:'es_ES',pt:'pt_PT',ru:'ru_RU',uk:'uk_UA',ar:'ar_SA',tr:'tr_TR'
};
export const noScriptText:Record<Language,string>={
 fi:'Pistelaskurin pelaaminen tarvitsee JavaScriptin. Ota JavaScript käyttöön selaimessasi.',
 en:'Enable JavaScript in your browser to use the scoreboard.',
 de:'Aktiviere JavaScript in deinem Browser, um den Punktezähler zu verwenden.',
 fr:'Activez JavaScript dans votre navigateur pour utiliser le compteur.',
 nl:'Schakel JavaScript in je browser in om het scorebord te gebruiken.',
 et:'Punktiarvestuse kasutamiseks luba brauseris JavaScript.',
 lv:'Lai izmantotu punktu skaitītāju, pārlūkprogrammā iespējo JavaScript.',
 lt:'Norėdami naudotis taškų skaičiuokle, naršyklėje įjunkite JavaScript.',
 nb:'Aktiver JavaScript i nettleseren for å bruke poengtavlen.',
 da:'Aktivér JavaScript i din browser for at bruge pointtælleren.',
 is:'Virkjaðu JavaScript í vafranum til að nota stigateljarann.',
 es:'Activa JavaScript en tu navegador para utilizar el marcador.',
 pt:'Ativa o JavaScript no navegador para utilizar o marcador.',
 ru:'Включите JavaScript в браузере, чтобы пользоваться счётчиком очков.',
 uk:'Увімкніть JavaScript у браузері, щоб користуватися лічильником очок.',
 ar:'فعّل JavaScript في متصفحك لاستخدام عداد النقاط.',
 tr:'Skor sayacını kullanmak için tarayıcında JavaScript’i etkinleştir.'
};
export function featureList(lang:Language):string[]{
 const t=(s:string)=>translate(s,lang);
 return [
  'X01: 101, 301, 501, 701 · Cricket · '+t('Kellokierros')+' · Shanghai · Killer · Bob’s 27',
  t('Tietokonevastustaja')+' (X01) · '+t('Lopetus')+' · '+t('Dartstaulu'),
  [t('Harjoittelu'),t('Turnaukset'),t('Historia'),t('Tilastot')].join(' · '),
  t('Verkkopeli')+' (X01) · '+t('Oma tili'),
  t('Kamerapisteytys (beta)')+': '+cameraNotes[lang]
 ];
}
export function structuredData(lang:Language,version:string){
 const url=canonicalFor(lang);
 return {'@context':'https://schema.org','@graph':[
  {'@type':'WebSite','@id':siteOrigin+'#website',url:siteOrigin,name:'Darts.bid',inLanguage:languages.map(l=>l.code)},
  {'@type':'WebApplication','@id':url+'#app',name:'Darts.bid',url,description:homeDescriptions[lang],applicationCategory:'GameApplication',operatingSystem:'Any',browserRequirements:'JavaScript',image:siteOrigin+'icons/icon-512.png',softwareVersion:version,inLanguage:languages.map(l=>l.code),featureList:featureList(lang)},
  {'@type':'WebPage','@id':url+'#webpage',url,name:homeTitle(lang),description:homeDescriptions[lang],inLanguage:lang,isPartOf:{'@id':siteOrigin+'#website'},mainEntity:{'@id':url+'#app'}}
 ]};
}

export const featureHeadings:Record<Language,string>={
 fi:'Pelimuodot ja ominaisuudet',en:'Game modes and features',de:'Spielmodi und Funktionen',
 fr:'Modes de jeu et fonctionnalités',nl:'Spelvormen en functies',et:'Mänguviisid ja funktsioonid',
 lv:'Spēļu veidi un funkcijas',lt:'Žaidimo režimai ir funkcijos',nb:'Spillmoduser og funksjoner',
 da:'Spiltyper og funktioner',is:'Leikjagerðir og eiginleikar',es:'Modos de juego y funciones',
 pt:'Modos de jogo e funcionalidades',ru:'Режимы игры и возможности',uk:'Режими гри та можливості',
 ar:'أنماط اللعب والميزات',tr:'Oyun modları ve özellikler'
};
const cameraNotes:Record<Language,string>={
 fi:'Käyttäjä tarkistaa ja hyväksyy osumaehdotuksen itse.',
 en:'Review and confirm each suggested hit yourself.',
 de:'Prüfe und bestätige jeden vorgeschlagenen Treffer selbst.',
 fr:'Vérifiez et confirmez vous-même chaque impact proposé.',
 nl:'Controleer en bevestig elke voorgestelde treffer zelf.',
 et:'Kontrolli ja kinnita iga pakutud tabamus ise.',
 lv:'Pārbaudi un apstiprini katru ieteikto trāpījumu pats.',
 lt:'Pats patikrink ir patvirtink kiekvieną siūlomą pataikymą.',
 nb:'Kontroller og bekreft hvert foreslåtte treff selv.',
 da:'Kontrollér og bekræft selv hvert foreslået træf.',
 is:'Athugaðu og staðfestu hverja tillögu að hitti sjálf(ur).',
 es:'Comprueba y confirma tú mismo cada impacto sugerido.',
 pt:'Verifica e confirma cada acerto sugerido.',
 ru:'Самостоятельно проверяйте и подтверждайте каждое предложенное попадание.',
 uk:'Самостійно перевіряйте й підтверджуйте кожне запропоноване влучання.',
 ar:'تحقّق من كل إصابة مقترحة وأكّدها بنفسك.',
 tr:'Önerilen her isabeti kendin kontrol et ve onayla.'
};

export const aboutLabels:Record<Language,string>={
 fi:'Tietoa palvelusta',en:'About Darts.bid',de:'Über Darts.bid',fr:'À propos de Darts.bid',
 nl:'Over Darts.bid',et:'Teave Darts.bid kohta',lv:'Par Darts.bid',lt:'Apie Darts.bid',
 nb:'Om Darts.bid',da:'Om Darts.bid',is:'Um Darts.bid',es:'Acerca de Darts.bid',pt:'Sobre o Darts.bid',
 ru:'О Darts.bid',uk:'Про Darts.bid',ar:'حول Darts.bid',tr:'Darts.bid hakkında'
};
export const aboutCanonical=(lang:Language)=>canonicalFor(lang)+'about/';
export const aboutAlternates=()=>[...languages.map(l=>({code:l.code,url:aboutCanonical(l.code)})),{code:'x-default',url:aboutCanonical('fi')}];
