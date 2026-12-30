import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {homeDescriptions,homeNames,homeTitle,canonicalFor,alternates,noScriptText,aboutLabels,aboutCanonical,aboutAlternates} from '../src/seo.ts';
import {languages,directionFor} from '../src/i18n.ts';
import {manifestBase,languageAt,languagePath} from '../src/routing.ts';
import {topicSlugs,topicCanonical,topicAlternates} from '../scripts/topic-pages.mjs';
const version=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version;
const dist = new URL('../dist/',import.meta.url);
const read = (file:string)=>readFile(new URL(file,dist),'utf8');
const unescape=(s:string)=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>');
const tags=(html:string)=>[...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].map(m=>({code:m[1],url:m[2]}));

test('v0.15: all 17 localized pages have self-referencing canonical, native content and reciprocal hreflang',async()=>{
 for(const {code} of languages){
  const html=await read(code+'/index.html');
  assert.match(html,new RegExp('<html lang="'+code+'" dir="'+directionFor(code)+'"'));
  assert.equal(unescape(html.match(/<title>(.*?)<\/title>/)![1]),homeTitle(code),code);
  assert.equal(unescape(html.match(/<meta name="description" content="([^"]+)"/)![1]),homeDescriptions[code],code);
  assert.deepEqual([...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m=>m[1]),[canonicalFor(code)]);
  assert.deepEqual(tags(html),alternates());
  assert.match(html,/<meta name="robots" content="index, follow, max-image-preview:large"/);
  const app=html.match(/<div id="app">([\s\S]*?)<\/div>/)![1];
  assert.ok(app.includes(homeNames[code]));assert.ok(app.includes(homeDescriptions[code]));assert.ok(app.includes(noScriptText[code]));
  assert.match(app,/Shanghai · Killer · Bob’s 27/);
  const links=[...app.matchAll(/<a href="\.\.\/([a-z]+)\/" hreflang="([a-z]+)"/g)];
  assert.deepEqual(links.map(m=>m[1]).sort(),languages.map(l=>l.code).sort());
  assert.ok(links.every(m=>m[1]===m[2]));
  for(const path of [...html.matchAll(/(?:src|href)="(\.\.\/(?:assets|icons|manifest)[^"]+)"/g)].map(m=>m[1])){
   const relative=new URL(path,new URL(code+'/',dist));
   assert.ok((await readFile(relative)).length>0,path);
  }
  assert.match(html,/<link rel="manifest" href="\.\.\/manifest\.webmanifest"/);
  assert.match(html,/<script type="module" crossorigin src="\.\.\/assets\/.+\.js"/);
 }
});

test('v0.15: legacy root preserves entry point, canonical points to Finnish locale',async()=>{
 const html=await read('index.html');
 assert.match(html,/<html lang="fi" dir="ltr"/);
 assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)![1],canonicalFor('fi'));
 assert.deepEqual(tags(html),alternates());
 assert.match(html,/<link rel="manifest" href="\.\/manifest\.webmanifest"/);
 assert.match(html,/<script type="module" crossorigin src="\.\/assets\/.+\.js"/);
 const manifest=JSON.parse(await read('manifest.webmanifest'));
 assert.equal(manifest.id,'./');assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');
});

test('v0.17: sitemap lists 238 canonical URLs in 14 separate alternate groups',async()=>{
 const robots=await read('robots.txt');
 assert.match(robots,/^User-agent: \*\nAllow: \/\n/);
 assert.match(robots,/^Sitemap: https:\/\/darts\.bid\/sitemap\.xml$/m);
 const sitemap=await read('sitemap.xml');
 assert.match(sitemap,/xmlns:xhtml="http:\/\/www.w3.org\/1999\/xhtml"/);
 const entries=[...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)];
 assert.deepEqual(entries.map(m=>m[1].match(/<loc>(.*?)<\/loc>/)![1]),[...languages.map(l=>canonicalFor(l.code)),...languages.map(l=>aboutCanonical(l.code)),...topicSlugs.flatMap(slug=>languages.map(l=>topicCanonical(l.code,slug)))]);
 for(const [i,[,entry]] of entries.entries())assert.deepEqual([...entry.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)].map(m=>({code:m[1],url:m[2]})),i<languages.length?alternates():i<2*languages.length?aboutAlternates():topicAlternates(topicSlugs[Math.floor(i/languages.length)-2]));
 assert.doesNotMatch(sitemap,/#|<lastmod>|<changefreq>|<priority>|404\.html/);
 assert.match(await read('404.html'),/name="robots" content="noindex"/);
});

test('v0.15: structured data and share metadata are correct in every language',async()=>{
 for(const {code} of languages){
  const html=await read(code+'/index.html');
  const json=JSON.parse(html.match(/<script type="application\/ld\+json" id="app-schema">([\s\S]*?)<\/script>/)![1]);
  assert.equal(json['@context'],'https://schema.org');
  const [site,app,page]=json['@graph'];
  assert.equal(site['@type'],'WebSite');assert.equal(app['@type'],'WebApplication');assert.equal(page['@type'],'WebPage');
  assert.equal(app.softwareVersion,version);
  assert.equal(site.url,'https://darts.bid/');assert.equal(app.url,canonicalFor(code));assert.equal(page.url,app.url);
  assert.equal(page.inLanguage,code);
  assert.deepEqual([...app.inLanguage].sort(),languages.map(l=>l.code).sort());
  assert.equal(app.description,homeDescriptions[code]);assert.ok(!app.aggregateRating);
  assert.equal(html.match(/<meta property="og:url" content="([^"]+)"/)![1],app.url);
  assert.equal(unescape(html.match(/<meta property="og:title" content="([^"]+)"/)![1]),homeTitle(code));
  assert.equal(unescape(html.match(/<meta property="og:description" content="([^"]+)"/)![1]),homeDescriptions[code]);
  assert.equal(html.match(/<meta property="og:image" content="([^"]+)"/)![1],app.image);
  assert.match(html,/<link rel="icon" type="image\/png" sizes="192x192" href="\.\.\/icons\/icon-192\.png"/);
 }
 for(const [file,size] of [['icons/icon-192.png',192],['icons/icon-512.png',512]] as const){
  const png=await readFile(new URL(file,dist));assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size);
 }
});
test('v0.15: routing supports root and prefixed hosts without interpreting arbitrary paths as locales',()=>{
 assert.equal(manifestBase('https://darts.bid/manifest.webmanifest'),'/');
 assert.equal(manifestBase('https://user.github.io/darts-pwa/manifest.webmanifest'),'/darts-pwa/');
 assert.equal(languageAt('/fr/','/'),'fr');assert.equal(languageAt('/fi/index.html','/'),'fi');
 assert.equal(languageAt('/en','/'),'en');assert.equal(languageAt('/unknown/','/'),undefined);
 assert.equal(languageAt('/de/game/','/'),undefined);
 assert.equal(languageAt('/darts-pwa/ar/','/darts-pwa/'),'ar');
 assert.equal(languagePath('ar','/darts-pwa/'),'/darts-pwa/ar/');
});

test('v0.17: all about pages are accessible static HTML with a canonical, proper locale links and factual content',async()=>{
 for(const {code} of languages){
  const html=await read(code+'/about/index.html');
  assert.match(html,new RegExp('<html lang="'+code+'" dir="'+directionFor(code)+'"'));
  assert.ok(html.includes(aboutLabels[code]));
  assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)![1],aboutCanonical(code));
  assert.deepEqual(tags(html),aboutAlternates());
  assert.match(html,/<meta name="robots" content="index, follow, max-image-preview:large"/);
  assert.doesNotMatch(html,/<script[^>]+(?:src=|type="module")/);
  const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
  assert.equal(schema['@type'],'AboutPage');assert.equal(schema.url,aboutCanonical(code));assert.equal(schema.inLanguage,code);
  assert.equal(schema.about['@id'],canonicalFor(code)+'#app');
  assert.equal([...html.matchAll(/<section>/g)].length,4);
  assert.match(html,/101, 301, 501, 701/);assert.match(html,/Shanghai · Killer · Bob’s 27/);
  assert.ok([...html.matchAll(/href="\.\.\/\.\.\/([a-z]+)\/about\/" hreflang="([a-z]+)"/g)].length===17);
  assert.match(html,/<a class="open-app" href="\.\.\/"/);
  assert.match(await read(code+'/index.html'),new RegExp('href="\\.\\./'+code+'/about/"'));
  for(const path of [...html.matchAll(/(?:src|href)="(\.\.\/\.\.\/(?:about\.css|icons\/[^"]+))"/g)].map(m=>m[1]))assert.ok((await readFile(new URL(path,new URL(code+'/about/',dist)))).length>0,path);
 }
 assert.match(await read('fi/about/index.html'),/tarkkuutta ei ole vahvistettu fyysisellä taululla/);
 assert.match(await read('en/about/index.html'),/accuracy has not been validated on a physical board/);
 assert.match(await read('index.html'),/href="\.\/fi\/about\/"/);
});

test('v0.17: search crawler declarations and optional llms.txt link to public canonical pages',async()=>{
 const robots=await read('robots.txt');
 for(const bot of ['OAI-SearchBot','Claude-SearchBot','PerplexityBot','Googlebot','bingbot'])assert.ok(robots.includes('User-agent: '+bot+'\n'));
 assert.match(robots,/User-agent: bingbot\nAllow: \//);
 assert.doesNotMatch(robots,/Disallow:/);
 const llms=await read('llms.txt');
 assert.match(llms,/^# Darts.bid/);
 for(const {code} of languages){assert.ok(llms.includes('('+canonicalFor(code)+')'));assert.ok(llms.includes('('+aboutCanonical(code)+')'));}
 assert.doesNotMatch(await read('sitemap.xml'),/llms\.txt/);
 assert.doesNotMatch(await read('sw.js'),/files = .*llms\.txt/);
});

test('v0.18: 204 topic pages have distinct localized copy, reciprocal hreflang, correct canonical and a usable app link',async()=>{
 const titles=new Map<string,Set<string>>();
 for(const {code} of languages){
  titles.set(code,new Set());
  const about=await read(code+'/about/index.html');
  for(const slug of topicSlugs){
   const path=code+'/'+slug+'/index.html', html=await read(path), canonical=topicCanonical(code,slug);
   assert.match(html,new RegExp('<html lang="'+code+'" dir="'+directionFor(code)+'"'));
   assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)![1],canonical);
   assert.deepEqual(tags(html),topicAlternates(slug));
   assert.match(html,/<meta name="robots" content="index, follow, max-image-preview:large"/);
   const title=html.match(/<title>(.*?)<\/title>/)![1];
   assert.ok(!titles.get(code)!.has(title));titles.get(code)!.add(title);
   assert.match(html,/<article><h1>.+<\/h1><p>.+<\/p><p>.+<\/p>/);
   const schema=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
   assert.equal(schema.url,canonical);assert.equal(schema.inLanguage,code);
   assert.doesNotMatch(html,/<script[^>]+(?:src=|type="module")/);
   assert.match(html,/<a class="open-app" href="\.\.\/#(?:game|training|statistics|online|tournaments|source)"/);
   assert.ok(about.includes('../../'+code+'/'+slug+'/'));
   for(const {code:other} of languages)assert.ok(html.includes('href="../../'+other+'/'+slug+'/" hreflang="'+other+'"'),code+'/'+slug+'/'+other);
   for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)){
    const href=match[1];
    if(!href.startsWith('../'))continue;
    const asset=new URL(href,new URL(code+'/'+slug+'/',dist));
    if(asset.pathname.endsWith('/'))asset.pathname+='index.html';
    asset.hash='';asset.search='';
    assert.ok((await readFile(asset)).length,href);
   }
  }
 }
 const llms=await read('llms.txt');
 for(const {code} of languages)for(const slug of topicSlugs)assert.ok(llms.includes('('+topicCanonical(code,slug)+')'));
});
