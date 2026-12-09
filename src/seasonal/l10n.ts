import enKeys from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import de from './locales/de.json';
import it from './locales/it.json';
import pt from './locales/pt.json';
import ru from './locales/ru.json';
import ar from './locales/ar.json';
import ja from './locales/ja.json';
import ko from './locales/ko.json';
import zh from './locales/zh.json';

const translations: Record<string, readonly string[]> = {es,fr,de,it,pt,ru,ar,ja,ko,zh};
export const supportedLanguageCodes = ["en","tr",...Object.keys(translations)];
const keyIndex = new Map<string, number>(enKeys.map((key,i)=>[key,i]));

export function seasonText(lang:string, en:string, tr:string, ...args:(string|number)[]):string {
 const locale=lang.toLowerCase().split(/[-_]/,1)[0];
 let value=en;
 if(locale==='tr') value=tr;
 else if(locale!=='en'){
   const key=en.trim();
   const index=keyIndex.get(key);
   if(index!==undefined){
     const translated=translations[locale]?.[index];
     if(translated) value=en.replace(key,()=>translated);
   }
 }
 return args.length?value.replace(/\{(\d+)\}/g,(literal,i)=>i<args.length?String(args[i]):literal):value;
}

const secondFormats = new Map<string,Intl.NumberFormat>();
export function seasonSeconds(lang:string, seconds:number):string {
 let formatter=secondFormats.get(lang);
 if(!formatter){formatter=new Intl.NumberFormat(lang,{style:'unit',unit:'second',unitDisplay:'narrow'});secondFormats.set(lang,formatter);}
 return formatter.format(seconds);
}
