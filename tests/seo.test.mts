import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {homeDescriptions,homeNames,homeTitle,canonicalFor,alternates,noScriptText} from '../src/seo.ts';
import {languages,directionFor} from '../src/i18n.ts';
import {manifestBase,languageAt,languagePath} from '../src/routing.ts';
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

test('v0.15: sitemap lists exactly 17 canonical URLs with alternate links',async()=>{
 const robots=await read('robots.txt');
 assert.match(robots,/^User-agent: \*\nAllow: \/\n/);
 assert.match(robots,/^Sitemap: https:\/\/darts\.bid\/sitemap\.xml$/m);
 const sitemap=await read('sitemap.xml');
 assert.match(sitemap,/xmlns:xhtml="http:\/\/www.w3.org\/1999\/xhtml"/);
 const entries=[...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)];
 assert.deepEqual(entries.map(m=>m[1].match(/<loc>(.*?)<\/loc>/)![1]),languages.map(l=>canonicalFor(l.code)));
 for(const [,entry] of entries)assert.deepEqual([...entry.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)].map(m=>({code:m[1],url:m[2]})),alternates());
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
  assert.equal(app.softwareVersion,'0.16.0');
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
