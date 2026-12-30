import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {languages,directionFor,translate} from '../src/i18n.ts';
import {siteOrigin,canonicalFor,homeNames,openGraphLocale,aboutLabels} from '../src/seo.ts';

export const topicSlugs=['darts-scoreboard','501','301','cricket','checkout-calculator','practice','rules','dartboard-setup','statistics','online-darts','tournament','open-source'];
const targets=['game','game','game','game','game','training','game','game','statistics','online','tournaments','source'];
const labels={fi:'Darts-oppaat',en:'Darts guides',de:'Darts-Ratgeber',fr:'Guides de fléchettes',nl:'Dartsgidsen',et:'Noolemängu juhendid',lv:'Šautriņu ceļveži',lt:'Smiginio vadovai',nb:'Dartguider',da:'Dartguider',is:'Leiðbeiningar um pílukast',es:'Guías de dardos',pt:'Guias de dardos',ru:'Руководства по дартсу',uk:'Посібники з дартсу',ar:'أدلة لعبة السهام',tr:'Dart rehberleri'};
const copy={};
let current;
for(const line of (await readFile(new URL('topic-copy.txt',import.meta.url),'utf8')).split(/\r?\n/)){
 if(!line.trim())continue;
 if(line.startsWith('# ')){
  current=line.slice(2);
  if(copy[current])throw Error('Repeated locale: '+current);
  copy[current]=[];
 }else{
  const parts=line.split('|');
  if(!current||parts.length!==3||parts.some(p=>!p.trim()))throw Error('Invalid topic row: '+line);
  copy[current].push(parts);
 }
}
if(Object.keys(copy).length!==languages.length || languages.some(({code})=>!labels[code]||copy[code]?.length!==topicSlugs.length))throw Error('Incomplete topic translations');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const json=s=>JSON.stringify(s).replaceAll('<','\\u003c');
const meta=(type,key,value)=>'<meta '+type+'="'+esc(key)+'" content="'+esc(value)+'">';
const titleFor=(lang,slug)=>copy[lang][topicSlugs.indexOf(slug)][0];
export const topicCanonical=(lang,slug)=>siteOrigin+lang+'/'+slug+'/';
export const topicAlternates=slug=>[...languages.map(({code})=>({code,url:topicCanonical(code,slug)})),{code:'x-default',url:topicCanonical('fi',slug)}];
export const topicGroups=()=>topicSlugs.map(slug=>({canonical:lang=>topicCanonical(lang,slug),links:topicAlternates(slug)}));
export function topicNav(lang,base,exclude=''){
 return '<section class="topic-guides"><h2>'+esc(labels[lang])+'</h2><ul>'+topicSlugs.filter(slug=>slug!==exclude).map(slug=>'<li><a href="'+base+lang+'/'+slug+'/">'+esc(titleFor(lang,slug))+'</a></li>').join('')+'</ul></section>';
}
export function topicLinks(lang){
 return topicSlugs.map(slug=>'- ['+titleFor(lang,slug)+']('+topicCanonical(lang,slug)+')');
}
function sourceLink(slug,version){
 if(slug==='dartboard-setup')return '<p><a href="https://australiandartsassociation.com.au/wp-content/uploads/2025/01/DRA-Rules-Final-Apr-1-2024.pdf" target="_blank" rel="noopener noreferrer">DRA Rules 2024, §6.5–6.7 (PDF)</a></p>';
 if(slug==='open-source')return '<p><a href="https://github.com/savolai1/darts.bid" target="_blank" rel="noopener noreferrer">GitHub</a> · <a href="https://github.com/savolai1/darts.bid/blob/v'+esc(version)+'/LICENSE" target="_blank" rel="noopener noreferrer">AGPL-3.0-only</a> · <a href="https://github.com/savolai1/darts.bid/archive/refs/tags/v'+esc(version)+'.zip">ZIP · v'+esc(version)+'</a></p>';
 return '';
}
function page(lang,slug,version){
 const index=topicSlugs.indexOf(slug),[heading,desc,detail]=copy[lang][index];
 const title=heading+' | Darts.bid',url=topicCanonical(lang,slug);
 const application='../#'+targets[index];
 const schema={'@context':'https://schema.org','@type':'WebPage','@id':url+'#webpage',url,name:title,description:desc,inLanguage:lang,isPartOf:{'@id':siteOrigin+'#website'},about:{'@id':canonicalFor(lang)+'#app'}};
 const links=topicAlternates(slug);
 return [
 '<!doctype html>','<html lang="'+lang+'" dir="'+directionFor(lang)+'">','<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
 '<title>'+esc(title)+'</title>',meta('name','description',desc),meta('name','robots','index, follow, max-image-preview:large'),
 '<link rel="canonical" href="'+url+'">',
 ...links.map(l=>'<link rel="alternate" hreflang="'+l.code+'" href="'+l.url+'">'),
 ...Object.entries({'og:type':'website','og:site_name':'Darts.bid','og:title':title,'og:description':desc,'og:url':url,'og:locale':openGraphLocale[lang],'og:image':siteOrigin+'icons/icon-512.png'}).map(([k,v])=>meta('property',k,v)),
 ...Object.entries({'twitter:card':'summary','twitter:title':title,'twitter:description':desc,'twitter:image':siteOrigin+'icons/icon-512.png'}).map(([k,v])=>meta('name',k,v)),
 '<link rel="icon" type="image/png" sizes="192x192" href="../../icons/icon-192.png">','<link rel="stylesheet" href="../../about.css">',
 '<script type="application/ld+json">'+json(schema)+'</script>','</head><body>',
 '<header><a class="brand" href="../"><img src="../../icons/icon-192.png" width="42" height="42" alt=""><bdi>DARTS<span>.bid</span></bdi></a><a class="open-app" href="'+application+'">'+esc(homeNames[lang])+'</a></header>',
 '<main><article><h1>'+esc(heading)+'</h1><p>'+esc(desc)+'</p><p>'+esc(detail)+'</p>'+sourceLink(slug,version)+'<p class="topic-action"><a class="open-app" href="'+application+'">'+esc(homeNames[lang])+'</a></p></article>',
 '<p><a href="../about/">'+esc(aboutLabels[lang])+'</a></p>',
 topicNav(lang,'../../',slug),'</main>',
 '<footer><nav class="language-links" aria-label="'+esc(translate('Kieli',lang))+'">'+languages.map(l=>'<a href="../../'+l.code+'/'+slug+'/" hreflang="'+l.code+'" lang="'+l.code+'" dir="auto"'+(lang===l.code?' aria-current="page"':'')+'>'+esc(l.label)+'</a>').join(' ')+'</nav></footer>',
 '</body></html>',''
 ].join('\n');
}
export async function writeTopicPages(dist,version){
 for(const {code} of languages)for(const slug of topicSlugs){
  const dir=new URL(code+'/'+slug+'/',dist);
  await mkdir(dir,{recursive:true});
  await writeFile(new URL('index.html',dir),page(code,slug,version));
 }
}
