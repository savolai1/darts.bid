import {test} from 'node:test';
import assert from 'node:assert/strict';
import {languages,dictionaries,translations,translate,protect,localizeMarkup,localeFor,isLanguage,directionFor} from '../src/i18n.ts';

test('v0.11: exactly seventeen supported locales and full dictionaries for each non-Finnish language',()=>{
 assert.deepEqual(languages.map(l=>l.code),['da','de','et','en','es','fr','is','lv','lt','nl','nb','pt','fi','tr','ru','uk','ar']);
 const keys=Object.keys(translations).sort();
 for(const l of languages){
  assert.equal(isLanguage(l.code),true);assert.equal(localeFor(l.code),l.locale);
  assert.equal(Intl.NumberFormat.supportedLocalesOf(l.locale).length,1);
  if(l.code==='fi')continue;
  const dict=dictionaries[l.code];
  assert.deepEqual(Object.keys(dict).sort(),keys,l.code);
  for(const key of keys){
   assert.ok(dict[key].trim().length>0,l.code+' '+key);
   assert.equal(translate(key,l.code),dict[key],l.code+' '+key);
  }
  assert.notEqual(translate('Muut',l.code),'Muut');
  assert.notEqual(translate('Tallenna turnaustulos',l.code),'Tallenna turnaustulos');
 }
 assert.equal(isLanguage('xx'),false);
 assert.equal(directionFor('ar'),'rtl');
 assert.ok(languages.filter(l=>l.code!=='ar').every(l=>directionFor(l.code)==='ltr'));
});
test('v0.11: user-provided names and native language labels are protected in all locale variants',()=>{
 for(const {code} of languages){
  const html='<p title="Pelaajan nimi" data-value="Peli">'+protect('Peli &amp; Harjoittelu',code)+'</p><span>Peli</span>';
  const result=localizeMarkup(html,code);
  assert.match(result,/data-value="Peli"/);
  assert.match(result,/>Peli &amp; Harjoittelu<\/p>/);
  assert.ok(result.includes('<span>'+translate('Peli',code)+'</span>'));
  assert.ok(result.includes('title="'+translate('Pelaajan nimi',code)+'"'));
 }
});
