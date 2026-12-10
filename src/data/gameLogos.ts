import type { Difficulty, Language } from '../types';

export interface GeometricLogoItem {
  id: string;
  names: readonly string[];
  theme: 'winter' | 'party' | 'objects' | 'nature';
  difficulty: Difficulty;
  draw: (ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) => void;
}

// Localized names: TR, EN, ES, FR, DE, IT, PT, RU, AR, JA, KO, ZH.
const languageOrder: readonly Language[] = ['tr','en','es','fr','de','it','pt','ru','ar','ja','ko','zh'];
const themeHints = {
  winter: ['Kış','Winter','Invierno','Hiver','Winter','Inverno','Inverno','Зима','الشتاء','冬','겨울','冬天'],
  party: ['Kutlama','Celebration','Celebración','Fête','Feier','Festa','Celebração','Праздник','احتفال','お祝い','축하','庆祝'],
  objects: ['Gündelik eşya','Everyday object','Objeto cotidiano','Objet du quotidien','Alltagsgegenstand','Oggetto quotidiano','Objeto cotidiano','Предмет быта','غرض يومي','日用品','일상용품','日常物品'],
  nature: ['Doğa','Nature','Naturaleza','Nature','Natur','Natura','Natureza','Природа','الطبيعة','自然','자연','自然'],
} as const;
const at = (lang: Language) => Math.max(0, languageOrder.indexOf(lang));
export const getLogoAnswer = (item: GeometricLogoItem, lang: Language) => item.names[at(lang)];
export const getLogoHint = (item: GeometricLogoItem, lang: Language) => themeHints[item.theme][at(lang)];

type Puzzle = readonly [id: string, theme: GeometricLogoItem['theme'], difficulty: Difficulty, names: string, outline: string];
/** Original 48×48 line illustrations of ordinary objects and seasonal motifs, not brand marks. */
const puzzles: readonly Puzzle[] = [
 ['pine','winter','easy','Çam ağacı|Pine tree|Pino|Pin|Kiefer|Pino|Pinheiro|Сосна|شجرة صنوبر|松の木|소나무|松树','M24 4 14 17h5L10 28h6l-8 9h32l-8-9h6l-9-11h5L24 4z M21 38v6h6v-6'],
 ['gift','party','easy','Hediye|Gift|Regalo|Cadeau|Geschenk|Regalo|Presente|Подарок|هدية|プレゼント|선물|礼物','M9 20h30v19H9z M6 15h36v7H6z M24 15v24 M24 15c-10-1-15-6-10-9 4-2 8 1 10 9 3-8 7-11 11-8 4 4-2 8-11 8z'],
 ['bell','party','easy','Çan|Bell|Campana|Cloche|Glocke|Campana|Sino|Колокол|جرس|ベル|종|铃铛','M9 33c4-3 6-8 6-16a9 9 0 0 1 18 0c0 8 2 13 6 16z M20 36a4 4 0 0 0 8 0 M24 5V3'],
 ['star','nature','easy','Yıldız|Star|Estrella|Étoile|Stern|Stella|Estrela|Звезда|نجمة|星|별|星星','m24 5 5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z'],
 ['moon','nature','easy','Hilal|Crescent moon|Luna creciente|Croissant de lune|Mondsichel|Luna crescente|Lua crescente|Полумесяц|هلال|三日月|초승달|月牙','M31 7A18 18 0 1 0 41 33 16 16 0 0 1 31 7z M36 8v8m-4-4h8'],
 ['mug','objects','easy','Kupa|Mug|Taza|Tasse|Becher|Tazza|Caneca|Кружка|كوب|マグカップ|머그잔|马克杯','M9 20h25v13a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7z M34 22h4a5 5 0 0 1 0 10h-4 M16 15c-6-4 4-5 0-10m8 10c-6-4 4-5 0-10'],
 ['umbrella','objects','easy','Şemsiye|Umbrella|Paraguas|Parapluie|Regenschirm|Ombrello|Guarda-chuva|Зонт|مظلة|傘|우산|雨伞','M6 25a18 18 0 0 1 36 0z M24 7V4m0 21v12a5 5 0 0 0 10 0 M14 25c0-12 5-18 10-18s10 6 10 18'],
 ['key','objects','easy','Anahtar|Key|Llave|Clé|Schlüssel|Chiave|Chave|Ключ|مفتاح|鍵|열쇠|钥匙','M21 24a9 9 0 1 1 4-5l15 15-4 4-4-4-4 4-4-4 4-4z M16 13h.1'],
 ['balloon','party','easy','Balon|Balloon|Globo|Ballon|Ballon|Palloncino|Balão|Воздушный шар|بالون|風船|풍선|气球','M24 32C8 24 10 7 24 7s16 17 0 25z M21 35l3-4 3 4z M24 35c7 4-7 5 0 10 M16 17q1-5 5-6'],
 ['fish','nature','easy','Balık|Fish|Pez|Poisson|Fisch|Pesce|Peixe|Рыба|سمكة|魚|물고기|鱼','M7 24c7-12 17-13 26-3l9-7v20l-9-7C24 37 14 36 7 24z M15 23h.1 M21 17q-5 7 0 14'],
 ['leaf','nature','easy','Yaprak|Leaf|Hoja|Feuille|Blatt|Foglia|Folha|Лист|ورقة شجر|葉|잎|树叶','M12 34c-5-19 13-25 27-25 0 15-6 32-27 25z M9 40 31 18 M18 30v-9m0 9 10 1'],
 ['clock','objects','easy','Saat|Clock|Reloj|Horloge|Uhr|Orologio|Relógio|Часы|ساعة|時計|시계|时钟','M24 6a18 18 0 1 0 0 36 18 18 0 1 0 0-36z M24 13v11l8 4 M24 10h.1 M37 24h.1 M11 24h.1 M24 38h.1'],
 ['candle','party','easy','Mum|Candle|Vela|Bougie|Kerze|Candela|Vela|Свеча|شمعة|ろうそく|양초|蜡烛','M18 22h12v16H18z M14 38h20v4H14z M24 22v-4 M24 6c7 7 6 13 0 13-5 0-7-5 0-13z'],
 ['sledge','winter','easy','Kızak|Sled|Trineo|Luge|Schlitten|Slitta|Trenó|Санки|زلاجة|そり|썰매|雪橇','M8 19h28l-3 6H8z M12 25v10m18-10v10 M5 35h30q6 0 7-7 M12 21h19'],
 ['skate','winter','easy','Buz pateni|Ice skate|Patín de hielo|Patin à glace|Schlittschuh|Pattino da ghiaccio|Patim de gelo|Конёк|حذاء تزلج|スケート靴|스케이트화|冰鞋','M12 7h15v15l12 5v5H9V19l3-4z M9 39h25q5 0 8-4 M13 32v7m20-7v7 M15 14h8m-8 5h8'],
 ['hat','winter','easy','Bere|Beanie|Gorro|Bonnet|Mütze|Berretto|Gorro|Шапка|قبعة صوفية|ニット帽|니트 모자|毛线帽','M9 32v-5a15 15 0 0 1 30 0v5z M7 32h34v8H7z M24 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M16 32c-1-11 2-16 4-18m12 18c1-11-2-16-4-18'],
 ['drum','party','easy','Davul|Drum|Tambor|Tambour|Trommel|Tamburo|Tambor|Барабан|طبل|太鼓|북|鼓','M7 19c0-8 34-8 34 0s-34 8-34 0z M7 19v15c0 9 34 9 34 0V19 M8 23l8 16 8-14 8 14 8-16 M11 7l12 8m15-8-12 8'],
 ['kite','objects','easy','Uçurtma|Kite|Cometa|Cerf-volant|Drachen|Aquilone|Pipa|Воздушный змей|طائرة ورقية|たこ|연|风筝','M23 4 37 17 23 33 9 17z M23 4v29 M9 17h28 M23 33q9 4 1 7-5 2-1 5 M27 36l-5 1 4 4'],
 ['mountain','nature','easy','Dağ|Mountain|Montaña|Montagne|Berg|Montagna|Montanha|Гора|جبل|山|산|山峰','M5 39 21 10l8 14 5-7 10 22z M16 20l5 4 5-4 M32 21l3 3 2-3'],
 ['orchard-fruit','nature','easy','Elma|Apple fruit|Manzana|Pomme|Apfel|Mela|Maçã|Яблоко|تفاحة|りんご|사과|苹果','M24 17C11 8 5 21 11 33c4 8 9 9 13 5 5 4 10 2 14-5 6-12 0-25-14-16z M24 17c1-7 2-10 6-13 M22 12q-7-9-12-4 3 6 12 4z'],
 ['snowflake','winter','medium','Kar tanesi|Snowflake|Copo de nieve|Flocon de neige|Schneeflocke|Fiocco di neve|Floco de neve|Снежинка|ندفة ثلج|雪の結晶|눈송이|雪花','M24 5v38 M8 14l32 20 M8 34l32-20 M19 8l5 5 5-5m-10 32 5-5 5 5 M10 12l0 6 6-2m22 20 0-6-6 2 M10 36l0-6 6 2m22-20 0 6-6-2'],
 ['mitten','winter','medium','Tek parmaklı eldiven|Mitten|Manopla|Moufle|Fäustling|Muffola|Luva de inverno|Варежка|قفاز شتوي|ミトン|벙어리장갑|连指手套','M17 35 9 24c-3-5 2-9 6-4l4 4V13c0-10 17-10 17 0v14l-4 8z M16 35h17v7H16z M19 29h14'],
 ['sleighbell','party','medium','Çıngırak|Jingle bell|Cascabel|Grelot|Schelle|Sonaglio|Guizo|Бубенчик|جرس صغير|鈴|방울|串铃','M24 12a15 15 0 1 0 0 30 15 15 0 1 0 0-30z M20 12V8a4 4 0 0 1 8 0v4 M10 27h28 M17 31l7 7 7-7 M24 38v3'],
 ['pinecone','winter','medium','Kozalak|Pinecone|Piña de pino|Pomme de pin|Tannenzapfen|Pigna|Pinha|Шишка|مخروط الصنوبر|松ぼっくり|솔방울|松果','M23 11l2-6 M24 10c-4 1-14 13-14 22 0 6 6 10 14 10s14-4 14-10c0-9-10-21-14-22z M18 18l6 5 6-5m-15 7 5 5 4-4 4 4 5-5m-17 9 8 5 8-5'],
 ['hourglass','objects','medium','Kum saati|Hourglass|Reloj de arena|Sablier|Sanduhr|Clessidra|Ampulheta|Песочные часы|ساعة رملية|砂時計|모래시계|沙漏','M12 6h24M12 42h24 M16 6c0 14 3 12 8 18-5 6-8 4-8 18m16-36c0 14-3 12-8 18 5 6 8 4 8 18 M17 36l7-5 7 5 M17 13h14'],
 ['firework','party','medium','Havai fişek|Firework|Fuego artificial|Feu d’artifice|Feuerwerk|Fuoco d’artificio|Fogo de artifício|Фейерверк|ألعاب نارية|花火|불꽃놀이|烟花','M24 10v8m0 10v8m-13-13h8m10 0h8 M14 13l5 5m10 10 5 5m-20 0 5-5m10-10 5-5 M9 8l2 2m26-2-2 2m-26 28 2-2m26 2-2-2 M24 23h.1'],
 ['acorn','nature','hard','Meşe palamudu|Acorn|Bellota|Gland|Eichel|Ghianda|Bolota|Жёлудь|ثمرة البلوط|どんぐり|도토리|橡子','M10 24c0-8 6-13 14-13s14 5 14 13z M15 24v4c0 8 5 13 9 15 4-2 9-7 9-15v-4 M24 11c0-4 2-6 6-6 M15 18l6 6 8-11m-8 0 11 10'],
 ['lantern','objects','hard','Fener|Lantern|Farol|Lanterne|Laterne|Lanterna|Lanterna|Фонарь|فانوس|ランタン|랜턴|提灯','M15 15h18l4 20H11z M10 35h28v6H10z M13 15l4-5h14l4 5 M20 10V8a4 4 0 0 1 8 0v2 M18 16v18m12-18v18 M24 21q6 9 0 10-5-1 0-10z'],
 ['holly','winter','hard','Çobanpüskülü|Holly|Acebo|Houx|Stechpalme|Agrifoglio|Azevinho|Падуб|بهشية|ヒイラギ|호랑가시나무|冬青','M23 29 11 27l4-5-7-4 7-2-1-7 6 5 5-6 1 11 5-1-5 10 M28 29l7-11 3 4 7-1-3 5 2 5-7 0 0 5-7-5 M19 31a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M26 34a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
 ['quill','objects','hard','Tüy kalem|Quill|Pluma de escribir|Plume d’écriture|Schreibfeder|Penna d’oca|Pena de escrever|Перо для письма|ريشة كتابة|羽根ペン|깃펜|羽毛笔','M9 40l24-24 M15 33C14 20 23 9 40 8c-1 15-7 26-25 25z M20 28v-9m4 5 9 1m-4-6 0-5 M9 43h15'],
];

const tint = {winter:'#ADE4F0',party:'#FFD78C',objects:'#F9E6C8',nature:'#BDEBC9'} as const;
export const LOGO_PUZZLES: GeometricLogoItem[] = puzzles.map(([id,theme,difficulty,names,outline]) => ({
  id, theme, difficulty, names:names.split('|'),
  draw(ctx,cx,cy,size) {
    if (!Number.isFinite(size) || size <= 0) return;
    ctx.save();
    try {
      const scale = size / 48;
      ctx.translate(cx - size / 2, cy - size / 2);
      ctx.scale(scale,scale);
      ctx.lineWidth = 2.45;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowBlur = 11;
      ctx.shadowColor = '#0a1727';
      ctx.strokeStyle = tint[theme];
      ctx.stroke(new Path2D(outline));
    } finally {
      ctx.restore();
    }
  },
}));
