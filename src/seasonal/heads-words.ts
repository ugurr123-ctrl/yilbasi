/** Offline Heads Up deck. Every cell is one written word in the target language. */
export const headsLanguageCodes = ['en','tr','es','fr','de','it','pt','ru','ar','ja','ko','zh'] as const;
type HeadLanguage = typeof headsLanguageCodes[number];
type Words = readonly [string,string,string,string,string,string,string,string,string,string,string,string];
type HeadsEntry = readonly [string, Words];

const groups: readonly (readonly HeadsEntry[])[] = [
  [
    ['snow', ['Snow','Kar','Nieve','Neige','Schnee','Neve','Neve','Снег','ثلج','雪','눈','雪']],
    ['mitten', ['Mitten','Eldiven','Manopla','Moufle','Fäustling','Moffola','Luva','Варежка','قفاز','ミトン','벙어리장갑','连指手套']],
    ['sleigh', ['Sleigh','Kızak','Trineo','Traîneau','Schlitten','Slitta','Trenó','Сани','مزلجة','そり','썰매','雪橇']],
    ['scarf', ['Scarf','Atkı','Bufanda','Écharpe','Schal','Sciarpa','Cachecol','Шарф','وشاح','マフラー','목도리','围巾']],
    ['lantern', ['Lantern','Fener','Farol','Lanterne','Laterne','Lanterna','Lanterna','Фонарь','فانوس','ランタン','랜턴','灯笼']],
    ['ice', ['Ice','Buz','Hielo','Glace','Eis','Ghiaccio','Gelo','Лёд','جليد','氷','얼음','冰']],
    ['chimney', ['Chimney','Baca','Chimenea','Cheminée','Schornstein','Camino','Chaminé','Дымоход','مدخنة','煙突','굴뚝','烟囱']],
    ['hat', ['Hat','Şapka','Sombrero','Chapeau','Hut','Cappello','Chapéu','Шляпа','قبعة','帽子','모자','帽子']],
  ],
  [
    ['deer', ['Deer','Geyik','Ciervo','Cerf','Hirsch','Cervo','Cervo','Олень','أيل','シカ','사슴','鹿']],
    ['penguin', ['Penguin','Penguen','Pingüino','Manchot','Pinguin','Pinguino','Pinguim','Пингвин','بطريق','ペンギン','펭귄','企鹅']],
    ['fox', ['Fox','Tilki','Zorro','Renard','Fuchs','Volpe','Raposa','Лиса','ثعلب','キツネ','여우','狐狸']],
    ['owl', ['Owl','Baykuş','Búho','Hibou','Eule','Gufo','Coruja','Сова','بومة','フクロウ','부엉이','猫头鹰']],
    ['wolf', ['Wolf','Kurt','Lobo','Loup','Wolf','Lupo','Lobo','Волк','ذئب','オオカミ','늑대','狼']],
    ['rabbit', ['Rabbit','Tavşan','Conejo','Lapin','Kaninchen','Coniglio','Coelho','Кролик','أرنب','ウサギ','토끼','兔子']],
    ['bear', ['Bear','Ayı','Oso','Ours','Bär','Orso','Urso','Медведь','دب','クマ','곰','熊']],
    ['squirrel', ['Squirrel','Sincap','Ardilla','Écureuil','Eichhörnchen','Scoiattolo','Esquilo','Белка','سنجاب','リス','다람쥐','松鼠']],
  ],
  [
    ['cookie', ['Cookie','Kurabiye','Galleta','Biscuit','Keks','Biscotto','Bolacha','Печенье','بسكويت','クッキー','쿠키','饼干']],
    ['cinnamon', ['Cinnamon','Tarçın','Canela','Cannelle','Zimt','Cannella','Canela','Корица','قرفة','シナモン','계피','肉桂']],
    ['cocoa', ['Cocoa','Kakao','Cacao','Cacao','Kakao','Cacao','Cacau','Какао','كاكاو','ココア','코코아','可可']],
    ['muffin', ['Muffin','Kek','Muffin','Muffin','Muffin','Muffin','Queque','Маффин','مافن','マフィン','머핀','玛芬']],
    ['pear', ['Pear','Armut','Pera','Poire','Birne','Pera','Pera','Груша','كمثرى','洋梨','배','梨']],
    ['banana', ['Banana','Muz','Plátano','Banane','Banane','Banana','Banana','Банан','موز','バナナ','바나나','香蕉']],
    ['waffle', ['Waffle','Waffle','Gofre','Gaufre','Waffel','Waffle','Waffle','Вафля','وافل','ワッフル','와플','华夫饼']],
    ['brownie', ['Brownie','Brownie','Brownie','Brownie','Brownie','Brownie','Brownie','Брауни','براوني','ブラウニー','브라우니','布朗尼']],
  ],
  [
    ['compass', ['Compass','Pusula','Brújula','Boussole','Kompass','Bussola','Bússola','Компас','بوصلة','羅針盤','나침반','指南针']],
    ['telescope', ['Telescope','Teleskop','Telescopio','Télescope','Teleskop','Telescopio','Telescópio','Телескоп','تلسكوب','望遠鏡','망원경','望远镜']],
    ['balloon', ['Balloon','Balon','Globo','Ballon','Luftballon','Palloncino','Balão','Шарик','بالون','風船','풍선','气球']],
    ['guitar', ['Guitar','Gitar','Guitarra','Guitare','Gitarre','Chitarra','Guitarra','Гитара','غيتار','ギター','기타','吉他']],
    ['trumpet', ['Trumpet','Trompet','Trompeta','Trompette','Trompete','Tromba','Trompete','Труба','بوق','トランペット','트럼펫','小号']],
    ['key', ['Key','Anahtar','Llave','Clé','Schlüssel','Chiave','Chave','Ключ','مفتاح','鍵','열쇠','钥匙']],
    ['suitcase', ['Suitcase','Valiz','Maleta','Valise','Koffer','Valigia','Mala','Чемодан','حقيبة','スーツケース','여행가방','行李箱']],
    ['bell', ['Bell','Çan','Campana','Cloche','Glocke','Campana','Sino','Колокол','جرس','ベル','종','铃铛']],
  ],
];

const instruction: Words = [
  'Hold the phone sideways with the screen facing the group. The helper taps the left half to skip and the right half for a correct guess. You have 30 seconds.',
  'Telefonu yatay tut ve ekranı gruba çevir. Yardımcı, kartı atlamak için sol yarıya; doğru tahmini işaretlemek için sağ yarıya dokunsun. Süren 30 saniye.',
  'Sujeta el móvil en horizontal con la pantalla hacia el grupo. La persona que ayuda toca la mitad izquierda para pasar y la derecha si aciertas. Tienes 30 segundos.',
  'Tiens le téléphone à l’horizontale, écran vers le groupe. La personne qui aide touche la moitié gauche pour passer et la droite si la réponse est juste. Tu as 30 secondes.',
  'Halte das Handy quer mit dem Bildschirm zur Gruppe. Die Hilfsperson tippt links zum Überspringen und rechts bei einem richtigen Tipp. Du hast 30 Sekunden.',
  'Tieni il telefono in orizzontale con lo schermo rivolto verso il gruppo. Chi aiuta tocca a sinistra per saltare e a destra quando indovini. Hai 30 secondi.',
  'Segura o telemóvel na horizontal, com o ecrã virado para o grupo. Quem ajuda toca na metade esquerda para saltar e na direita se acertares. Tens 30 segundos.',
  'Держите телефон горизонтально экраном к группе. Помощник нажимает на левую половину, чтобы пропустить слово, и на правую при верном ответе. У вас 30 секунд.',
  'أمسك الهاتف أفقيًا واجعل الشاشة باتجاه المجموعة. يلمس المساعد النصف الأيسر للتخطي والأيمن عند الإجابة الصحيحة. لديك ٣٠ ثانية.',
  'スマホを横向きに持ち、画面をみんなに向けます。正解ならサポート役が右半分、パスなら左半分をタップします。制限時間は30秒です。',
  '휴대전화를 가로로 들고 화면을 다른 사람들에게 보여 주세요. 도우미는 건너뛰려면 왼쪽, 정답이면 오른쪽을 누르세요. 제한 시간은 30초입니다.',
  '请横握手机，把屏幕朝向大家。助手点击左半边跳过，答对时点击右半边。限时30秒。',
];

function languageIndex(lang: string) {
  const code = lang.toLowerCase().split(/[-_]/,1)[0] as HeadLanguage;
  return Math.max(headsLanguageCodes.indexOf(code), 0);
}

export const headsInstructions = (lang: string) => instruction[languageIndex(lang)];
export const headsPoolSize = groups.reduce((sum, group) => sum + group.length, 0);

type Shuffle = <T>(input: readonly T[], seed: number) => T[];

export function makeHeadsDeck(lang: string, seed: number, shuffle: Shuffle) {
  const shuffledGroups = groups.map((group,i) => shuffle(group, seed ^ Math.imul(0x9e3779b1, i + 1)));
  const loc = languageIndex(lang);
  const groupOrder = shuffle([0,1,2,3], seed ^ 0x42f0e1eb);
  return Array.from({ length: 8 }, (_, round) => groupOrder.map(group => {
    const [id, words] = shuffledGroups[group][round];
    return { id, group, word: words[loc] };
  })).flat();
}
