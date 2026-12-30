import {isLanguage,type Language} from './i18n.ts';

// Resolve the shared manifest before the pathname can be changed through History.
export function manifestBase(href:string):string {
 try {const path=new URL(href).pathname;return path.slice(0,path.lastIndexOf('/')+1);}catch{return './';}
}
const manifest=typeof document==='undefined'?undefined:document.querySelector<HTMLLinkElement>('link[rel="manifest"]')?.href;
export const appBase=import.meta.env?.DEV?'/':manifest?manifestBase(manifest):'./';
export const assetPath=(path:string)=>appBase+path;
export function languageAt(pathname:string,base=appBase):Language|undefined {
 if(!pathname.startsWith(base))return undefined;
 const match=pathname.slice(base.length).match(/^([a-z]{2})(?:\/?|\/index\.html)$/);
 return match&&isLanguage(match[1])?match[1]:undefined;
}
export function languagePath(lang:Language,base=appBase):string {return base+lang+'/';}
export function stabilizeAssets(){
 // Keep manifest, favicon and styles pointing to the same assets after pushState.
 if(typeof document==='undefined')return;
 for(const link of Array.from(document.querySelectorAll?.<HTMLLinkElement>('link[rel="manifest"],link[rel="icon"],link[rel="apple-touch-icon"],link[rel="stylesheet"],link[rel="modulepreload"]')??[])){
  const href=link.getAttribute('href');
  if(import.meta.env?.DEV&&href?.startsWith('./'))link.setAttribute('href','/'+href.slice(2));
  else if(link.href)link.setAttribute('href',link.href);
 }
}
