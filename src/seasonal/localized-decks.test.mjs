import {test} from 'node:test';
import {strict as assert} from 'node:assert';
import {supportedLanguageCodes, seasonText} from './l10n.ts';
import {TRIVIA, WORDS} from './christmas.tsx';
import {taboo} from './social.tsx';
import {DRAW_WORDS} from './year.tsx';
import {SUPPORTED_LANGUAGES} from '../i18n/languages.ts';
const normalized = (txt) => txt.normalize('NFKC').toLocaleLowerCase().replace(/[\p{P}\p{Z}\p{Cf}]/gu,'');
test('seasonal language codes match the existing application language selector',()=>{
 assert.deepEqual([...supportedLanguageCodes].sort(),SUPPORTED_LANGUAGES.map(x=>x.code).sort());
});
for(const lang of supportedLanguageCodes){
 test(`${lang}: trivia alternatives, bingo tiles, drawing prompts and taboo terms remain distinct`,()=>{
  const local=([en,tr])=>seasonText(lang,en,tr);
  for(const deck of [WORDS,DRAW_WORDS,...TRIVIA.map(q=>q.slice(1)),...taboo]){
   const items=deck.map(local);
   assert.equal(new Set(items.map(normalized)).size,items.length,items.join(' / '));
  }
  assert.equal(TRIVIA.length,24);
  assert.equal(taboo.length,24);
 });
}
