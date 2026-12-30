import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import {topicSlugs} from './topic-pages.mjs';
const root = new URL('../dist/',import.meta.url);
const version = JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8')).version;
async function walk(dir='') {
  const entries = await readdir(new URL(dir,root),{withFileTypes:true});
  const result=[];
  for(const entry of entries) {
    const path=join(dir,entry.name).replaceAll('\\','/');
    if(entry.isDirectory()) result.push(...await walk(path+'/'));
    else if(path!=='sw.js') result.push(path);
  }
  return result.sort();
}
// SEO guides remain network documents; do not make PWA installation depend on 204 extra requests.
const guides=new Set(topicSlugs);
const isGuide=f=>f.split('/').length===3&&guides.has(f.split('/')[1])&&f.endsWith('/index.html');
const files=(await walk()).filter(f=>!isGuide(f)&&!['robots.txt','sitemap.xml','llms.txt','404.html','_redirects'].includes(f)&&!(/^[0-9a-f]{32}\.txt$/.test(f)));
const hash=createHash('sha256');
for(const f of files) hash.update(f).update(await readFile(new URL(f,root)));
const id=hash.digest('hex').slice(0,16);
await writeFile(new URL('sw.js',root),`/* Darts PWA v${version} – generated */
const PREFIX = 'darts-pwa:' + self.registration.scope + ':';
const CACHE = PREFIX + '${id}';
const base = self.registration.scope;
const VERSION = '${version}';
// Cloudflare redirects /index.html to /. Cache the canonical launch URL.
const files = ${JSON.stringify(files)};
const urls = files.map(path => new URL(path.replace(/(^|\\/)index\\.html$/, '$1'),base).href);
const pages = new Map(files.filter(path=>path.endsWith('index.html')).map(path=>{const url=new URL(path.replace(/(^|\\/)index\\.html$/, '$1'),base);return [url.pathname,url.href];}));
async function populate() {
  const cache = await caches.open(CACHE);
  await Promise.all(urls.map(async url => {
    const response = await fetch(url, {cache:'reload', redirect:'error'});
    if (!response.ok || response.redirected) throw new Error('Offline asset unavailable: ' + url);
    const type = response.headers.get('content-type') || '';
    if (pages.has(new URL(url).pathname) && !type.includes('text/html')) throw new Error('Invalid app shell');
    if (url.endsWith('.js') && !/javascript|ecmascript/.test(type)) throw new Error('Invalid script');
    if (url.endsWith('.css') && !type.includes('text/css')) throw new Error('Invalid stylesheet');
    await cache.put(url, response);
  }));
}
async function ready() {
  const cache = await caches.open(CACHE);
  const responses = await Promise.all(urls.map(url => cache.match(url)));
  return responses.every(response => response && response.ok && !response.redirected);
}
self.addEventListener('install', event => {
  event.waitUntil(populate());
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('message', event => {
  if (event.data?.type !== 'OFFLINE_STATUS' || !event.ports[0]) return;
  event.waitUntil(ready().then(ok => event.ports[0].postMessage({version:VERSION,ready:ok})).catch(()=>event.ports[0].postMessage({version:VERSION,ready:false})));
});
self.addEventListener('fetch', event => {
  if(event.request.method!=='GET'||!event.request.url.startsWith(base)) return;
  // Public crawler files are served directly by the host, never the app shell.
  if (['robots.txt','sitemap.xml','llms.txt'].some(path=>new URL(path,base).pathname===new URL(event.request.url).pathname)) return;
  if(event.request.mode==='navigate') {
    const url=pages.get(new URL(event.request.url).pathname);
    if(url)event.respondWith(caches.open(CACHE).then(cache=>cache.match(url)).then(response=>response||fetch(event.request)));
  } else if(urls.includes(event.request.url)) {
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(event.request)).then(response=>response||fetch(event.request)));
  }
});
`);
console.log('Offline cache: '+files.length+' files, '+id);
