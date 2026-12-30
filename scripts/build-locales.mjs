import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {languages,directionFor,translate} from '../src/i18n.ts';
import {homeDescriptions,homeNames,homeTitle,canonicalFor,alternates,openGraphLocale,noScriptText,featureList,featureHeadings,structuredData,siteOrigin,aboutLabels,aboutCanonical,aboutAlternates} from '../src/seo.ts';
import {aboutCopy} from './about-copy.mjs';
import {topicSlugs,topicNav,topicGroups,topicLinks,writeTopicPages} from './topic-pages.mjs';
const dist=new URL('../dist/',import.meta.url);
const version=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version;
const template=await readFile(new URL('index.html',dist),'utf8');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const json=s=>JSON.stringify(s,null,2).replaceAll('<','\\u003c');
const meta=(type,key,value)=>'<meta '+type+'="'+esc(key)+'" content="'+esc(value)+'">';
const links=alternates();
function metadata(lang){
 const title=homeTitle(lang),desc=homeDescriptions[lang],url=canonicalFor(lang);
 const fields=[
  '<title>'+esc(title)+'</title>',
  meta('name','description',desc),
  '<link rel="canonical" href="'+url+'">',
  ...links.map(l=>'<link rel="alternate" hreflang="'+l.code+'" href="'+l.url+'">'),
  meta('name','robots','index, follow, max-image-preview:large'),
  ...Object.entries({'og:type':'website','og:site_name':'Darts.bid','og:title':title,'og:description':desc,'og:url':url,'og:locale':openGraphLocale[lang],'og:image':siteOrigin+'icons/icon-512.png','og:image:type':'image/png','og:image:width':'512','og:image:height':'512','og:image:alt':'Darts.bid'}).map(([k,v])=>meta('property',k,v)),
  ...Object.entries({'twitter:card':'summary','twitter:title':title,'twitter:description':desc,'twitter:image':siteOrigin+'icons/icon-512.png','twitter:image:alt':'Darts.bid'}).map(([k,v])=>meta('name',k,v)),
  '<script type="application/ld+json" id="app-schema">\n'+json(structuredData(lang,version))+'\n</script>',
 ];
 return fields.map(x=>'  '+x).join('\n');
}
function staticContent(lang,base){
 return [
  '  <div id="app">',
  '    <main class="panel">',
  '      <h1>Darts.bid – '+esc(homeNames[lang])+'</h1>',
  '      <p>'+esc(homeDescriptions[lang])+'</p>',
  '      <h2>'+esc(featureHeadings[lang])+'</h2>',
  '      <ul>'+featureList(lang).map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul>',
  '      <p><a href="'+base+lang+'/about/">'+esc(aboutLabels[lang])+'</a></p>',
  '      '+topicNav(lang,base),
  '      <nav class="seo-language-links" aria-label="'+esc(translate('Kieli',lang))+'">',
  '        '+languages.map(l=>'<a href="'+base+l.code+'/" hreflang="'+l.code+'" lang="'+l.code+'" dir="auto"'+(l.code===lang?' aria-current="page"':'')+'>'+esc(l.label)+'</a>').join(' '),
  '      </nav>',
  '      <noscript><p>'+esc(noScriptText[lang])+'</p></noscript>',
  '    </main>',
  '  </div>'
 ].join('\n');
}
function page(lang,base){
 const head=/  <!-- seo:start -->[\s\S]*?<!-- seo:end -->/;
 const body=/  <!-- app:start -->[\s\S]*?<!-- app:end -->/;
 if(!head.test(template)||!body.test(template))throw Error('Missing HTML template markers');
 return template.replace('<html lang="fi" dir="ltr"','<html lang="'+lang+'" dir="'+directionFor(lang)+'"')
  // Vite emits relative paths; a locale page shares all root assets.
  .replace(/(href|src)="\.\//g,'$1="'+base)
  .replace(head,()=>metadata(lang)).replace(body,()=>staticContent(lang,base));
}
// Legacy root stays a Finnish entry point with a canonical pointing to /fi/.
await writeFile(new URL('index.html',dist),page('fi','./'));
for(const {code} of languages){
 const dir=new URL(code+'/',dist);await mkdir(dir,{recursive:true});
 await writeFile(new URL('index.html',dir),page(code,'../'));
}
const aboutLinks=aboutAlternates();
function aboutPage(lang){
 const label=aboutLabels[lang],title=label+' – '+homeNames[lang],url=aboutCanonical(lang),desc=aboutCopy[lang][0][1].split('. ')[0]+'.';
 const schema={'@context':'https://schema.org','@type':'AboutPage','@id':url+'#webpage',url,name:title,description:desc,inLanguage:lang,isPartOf:{'@id':siteOrigin+'#website'},about:{'@id':canonicalFor(lang)+'#app'}};
 const sections=aboutCopy[lang].map(([q,a])=>'<section><h2>'+esc(q)+'</h2><p>'+esc(a)+'</p></section>').join('\n');
 return [
  '<!doctype html>',
  '<html lang="'+lang+'" dir="'+directionFor(lang)+'">',
  '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
  '<title>'+esc(title)+'</title>',
  meta('name','description',desc),
  meta('name','robots','index, follow, max-image-preview:large'),
  '<link rel="canonical" href="'+url+'">',
  ...aboutLinks.map(l=>'<link rel="alternate" hreflang="'+l.code+'" href="'+l.url+'">'),
  ...Object.entries({'og:type':'website','og:site_name':'Darts.bid','og:title':title,'og:description':desc,'og:url':url,'og:locale':openGraphLocale[lang],'og:image':siteOrigin+'icons/icon-512.png'}).map(([k,v])=>meta('property',k,v)),
  '<link rel="icon" type="image/png" sizes="192x192" href="../../icons/icon-192.png">',
  '<link rel="stylesheet" href="../../about.css">',
  '<script type="application/ld+json">'+json(schema)+'</script>',
  '</head><body>',
  '<header><a class="brand" href="../"><img src="../../icons/icon-192.png" width="42" height="42" alt=""><bdi>DARTS<span>.bid</span></bdi></a><a class="open-app" href="../">'+esc(homeNames[lang])+'</a></header>',
  '<main><h1>'+esc(title)+'</h1><p>'+esc(homeDescriptions[lang])+'</p>',
  '<section><h2>'+esc(featureHeadings[lang])+'</h2><ul>'+featureList(lang).map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul></section>',
  sections,topicNav(lang,'../../'),'<a class="open-app" href="../">'+esc(homeNames[lang])+'</a></main>',
  '<footer><nav class="language-links" aria-label="'+esc(translate('Kieli',lang))+'">'+languages.map(l=>'<a href="../../'+l.code+'/about/" hreflang="'+l.code+'" lang="'+l.code+'" dir="auto"'+(l.code===lang?' aria-current="page"':'')+'>'+esc(l.label)+'</a>').join(' ')+'</nav></footer>',
  '</body></html>',''
 ].join('\n');
}
for(const {code} of languages){
 const dir=new URL(code+'/about/',dist);await mkdir(dir,{recursive:true});
 await writeFile(new URL('index.html',dir),aboutPage(code));
}
await writeTopicPages(dist,version);
const groups=[{canonical:canonicalFor,links},{canonical:aboutCanonical,links:aboutLinks},...topicGroups()];
const xml=['<?xml version="1.0" encoding="UTF-8"?>','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',...groups.flatMap(g=>languages.map(({code})=>['  <url>','    <loc>'+g.canonical(code)+'</loc>',...g.links.map(l=>'    <xhtml:link rel="alternate" hreflang="'+l.code+'" href="'+l.url+'"/>'),'  </url>'].join('\n'))),'</urlset>',''].join('\n');
await writeFile(new URL('sitemap.xml',dist),xml);
// Optional plain-text summary for consumers that explicitly support llms.txt.
// The canonical human-readable pages are the source of truth.
const llms=['# Darts.bid','','> Browser-based darts scoreboard for use with a physical dartboard. Local play and practice do not require an account.','','## Service information','','- Local X01: 101, 301, 501, 701; also Cricket, Around the World, Shanghai, Killer and Bob’s 27.','- Practice, tournaments, match history, statistics and checkout suggestions.','- Local play works offline once the app is ready. Online X01 rooms support two to eight players and need an internet connection.','- Optional account-key sync covers player profiles and completed match history.','- Camera scoring is beta: possible hits must be reviewed and confirmed manually. Accuracy has not been validated on a physical board.','','## Official language pages','',...languages.map(l=>'- ['+l.label+': '+homeNames[l.code]+']('+canonicalFor(l.code)+') · ['+aboutLabels[l.code]+']('+aboutCanonical(l.code)+')'),'','## Darts guides','',...languages.flatMap(l=>topicLinks(l.code)),''].join('\n');
await writeFile(new URL('llms.txt',dist),llms);
console.log('SEO: '+languages.length+' localized app pages, '+languages.length+' about pages, '+(languages.length*topicSlugs.length)+' topic pages and '+(languages.length*groups.length)+' canonical sitemap URLs');

await writeFile(new URL('404.html',dist), '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Darts.bid – 404</title></head><body><main><h1>Page not found / Sivua ei löytynyt</h1><p><a href="https://darts.bid/">Darts.bid</a></p></main></body></html>');
