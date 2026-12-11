/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
// Lüğətlər: allergenlər, qlüten, halal, vegan, E-kodlar, istənilməyən maddələr
//
// Axtarış qaydası (engine.ts → find):
//  • stem «prefiks» kimi axtarılır: 'süd' → süd, südü, süd tozu...
//  • '=söz' dəqiq sözdür: '=un' yalnız «un»-u tapır, «unlu»-nu tapmır
//  • free  : əvvəlki söz bunlardan biri ilə başlayırsa, nəzərə alınmır («kokos südü», «rice flour»)
//  • x     : tapılan söz bunlardan biri ilə başlayırsa, nəzərə alınmır («maltodextrin» ≠ «malt»)
//  • after : sonrakı söz bunlardan biri ilə başlayırsa, nəzərə alınmır («cream of tartar»)
// Vergül, nöqtəli vergül və mötərizə «sərhəd» sayılır, ona görə «cocoa, milk» cümləsində
// «cocoa» sözü «milk» üçün istisna olmur.

export interface Rule { s: string[]; free?: string[]; x?: string[]; after?: string[] }
export interface Allergen {
  name: string; icon: string; tags: string[]; codes?: string[]; rules: Rule[];
  maybe?: { s: string[]; not: string[]; why: string };
}

const NONDAIRY = ['coconut', 'kokos', 'кокос', 'soy', 'soya', 'соев', 'almond', 'badem', 'badam', 'миндал', 'oat', 'yulaf', 'овсян', 'rice', 'düyü', 'duyu', 'pirinc', 'рисов', 'hazelnut', 'fındıq', 'fındık', 'cashew', 'plant', 'vegetable', 'bitki', 'nut'];
const BUTTER_FREE = ['cocoa', 'cacao', 'kakao', 'shea', 'karite', 'peanut', 'nut', 'almond', 'mango', 'kokum', 'coconut', 'kokos', 'palm'];
const NUT_FREE = ['земляной', 'мускатн', 'кокосов', 'nutmeg', 'muskat'];
const SUNFLOWER = ['sunflower', 'günəbaxan', 'gunebaxan', 'ayçiçek', 'ayçiçeği', 'подсолнеч', 'girasol', 'tournesol', 'sonnenblumen', 'rapeseed', 'canola'];

export const ALLERGENS: Record<string, Allergen> = {
  milk: { name: 'Süd', icon: 'cow', tags: ['en:milk'], rules: [
    { s: ['süd', 'süt', 'milk', 'молок', 'молоч', 'сливк', 'сливочн', 'laktoz', 'lactose', 'лактоз', 'whey', 'сыворот', 'molke', 'kazein', 'casein', 'казеин', 'kefir', 'кефир', 'ayran', 'творог', 'ряженк', 'pendir', 'peynir', 'cheese', 'fromage', 'queso', 'formaggio', '=сыр', '=сыра', '=сыры', '=сыре', '=kase', 'qatıq', 'yogurt', 'yoqurt', 'yoğurt', 'йогурт', 'joghurt', 'smetana', 'сметан', 'xama', 'qaymaq', 'krema', '=sahne', '=lait', 'leche', '=latte', 'lactoserum', 'ghee', 'paneer', 'kərə yağ', 'tereyag', 'yağsız süd'], free: NONDAIRY },
    { s: ['cream', '=butter'], free: [...NONDAIRY, ...BUTTER_FREE], after: ['of tartar', 'tartar'] },
  ] },
  eggs: { name: 'Yumurta', icon: 'egg-outline', tags: ['en:eggs'], codes: ['E1105'], rules: [
    { s: ['yumurta', '=egg', '=eggs', 'яйц', 'яичн', 'albumin', 'ovalbumin', 'mayonez', 'mayonnaise', 'майонез', '=ei', 'eier', 'eigelb', 'eiweiss', 'oeuf', 'huevo', 'uovo', 'uova', 'lysozym', 'lizozim', 'meringue'] },
  ] },
  peanuts: { name: 'Araxis', icon: 'peanut-outline', tags: ['en:peanuts'], rules: [
    { s: ['araxis', 'peanut', 'арахис', 'yer fıstığı', 'yer fistigi', 'yerfistigi', 'fıstık ezmesi', 'fistik ezmesi', 'земляной орех', 'cacahuete', 'erdnuss', 'arachide', 'groundnut', 'arachis'] },
  ] },
  nuts: { name: 'Qoz-fındıq', icon: 'seed-outline', tags: ['en:nuts'], rules: [
    { s: ['fındıq', 'findiq', 'fındık', 'findik', 'fıstıq', 'fistiq', 'fıstık', 'fistik', 'antep fistig', 'badam', 'badem', 'qoz', 'ceviz', 'kaşu', 'kesyu', 'cashew', 'hazelnut', 'almond', 'walnut', 'pistachio', 'pecan', 'macadamia', 'brazil nut', 'tree nut', '=nuts', '=nut', 'praline', 'nougat', 'marzipan', 'gianduja', 'haselnuss', 'mandel', 'walnuss', 'nuss', 'noisette', 'amande', 'noix', 'pistache', 'avellana', 'almendra', 'nuez', 'nocciol', 'mandorl', 'орех', 'фундук', 'миндал', 'фисташ', 'кешью', 'грецк'], free: NUT_FREE },
  ] },
  soy: { name: 'Soya', icon: 'sprout-outline', tags: ['en:soybeans'], rules: [
    { s: ['soya', 'soy', 'soj', 'соев', 'соя', '=соя', 'edamame', 'tofu', 'miso', 'tempeh', 'soja'], x: ['soyuq', 'soyad'] },
  ], maybe: { s: ['lecithin', 'lesitin', 'лецитин', 'lecitin', 'e322'], not: SUNFLOWER, why: 'Lesitin çox vaxt soyadan alınır — mənbəyi yazılmayıb' } },
  fish: { name: 'Balıq', icon: 'fish', tags: ['en:fish'], rules: [
    { s: ['balıq', 'baliq', 'balık', 'balik', 'balig', 'fish', 'рыб', 'tuna', 'somon', 'salmon', 'anchov', 'xamsı', 'xamsi', 'hamsi', 'sardin', '=cod', 'haddock', 'mackerel', 'скумбри', 'тунец', 'лосос', 'surimi', 'сурими', 'fisch', 'poisson', 'pescado', 'pesce'] },
  ], maybe: { s: ['worcester', 'caesar', 'nuoc mam'], not: [], why: 'Bu sous adətən balıq (xamsı) ehtiva edir' } },
  sesame: { name: 'Küncüt', icon: 'grain', tags: ['en:sesame-seeds'], rules: [
    { s: ['küncüt', 'kuncut', 'sesame', 'кунжут', 'tahini', 'tahin', 'susam', 'sesam', 'sesamo'] },
  ], maybe: { s: ['halva', 'halvah', 'халва'], not: [], why: 'Halva adətən küncütdən hazırlanır' } },
  shellfish: { name: 'Dəniz məhsulları', icon: 'jellyfish-outline', tags: ['en:crustaceans', 'en:molluscs'], rules: [
    { s: ['karides', 'shrimp', 'prawn', 'krab', 'crab', 'lobster', 'omar', 'креветк', 'краб', 'мидия', 'midye', 'mussel', 'oyster', 'istiridye', 'squid', 'kalamar', 'кальмар', 'octopus', 'ahtapot', 'crustacean', 'mollus', 'ракообраз', 'моллюск', 'устриц', 'langoustine', 'krill', 'scallop', 'xərçəng'], x: ['crabapple'] },
  ] },
  mustard: { name: 'Xardal', icon: 'bottle-soda-classic-outline', tags: ['en:mustard'], rules: [
    { s: ['xardal', 'hardal', 'mustard', 'горчиц', 'senf', 'moutarde', 'mostaza', 'senape'] },
  ] },
  celery: { name: 'Kərəviz', icon: 'leaf', tags: ['en:celery'], rules: [
    { s: ['kərəviz', 'kereviz', 'celery', 'сельдерей', 'selleri', 'celeri', 'apio'], x: ['apiol'] },
  ] },
  sulphites: { name: 'Sulfitlər', icon: 'bottle-wine-outline', tags: ['en:sulphur-dioxide-and-sulphites'], codes: ['E220', 'E221', 'E222', 'E223', 'E224', 'E226', 'E227', 'E228'], rules: [
    { s: ['sulfit', 'sulphit', 'сульфит', 'sulfur dioxide', 'sulphur dioxide', 'kükürd dioksid', 'kukurd dioksid', 'sulfite'] },
  ] },
  lupin: { name: 'Lupin', icon: 'flower-outline', tags: ['en:lupin'], rules: [
    { s: ['lupin', 'люпин', 'acı bakla', 'aci bakla'] },
  ] },
};

// Qlüten: buğda, çovdar, arpa və törəmələri. Yulaf ayrıca (çirklənmə riski) yoxlanılır.
export const GLUTEN: Rule[] = [
  { s: ['buğda', 'bugda', 'wheat', 'пшениц', 'пшенич', 'gluten', 'qlüten', 'глютен', 'arpa', 'barley', 'ячмен', 'çovdar', 'rye', 'ржан', 'рожь', 'spelt', 'kamut', 'irmik', 'semolina', 'манк', 'манная', '=malt', 'malt extract', 'malt ekstrakt', 'malted', 'солод', 'makaron', 'macaroni', '=pasta', 'spaghetti', 'макарон', 'bulgur', 'kuskus', 'couscous', 'seitan', 'triticale', 'durum', 'farina', 'weizen', '=ble', 'trigo', 'frumento', 'farine', 'harina', 'mehl', 'gerste', 'roggen'] },
  { s: ['=un', '=unu', '=flour', '=мука', 'мука'], free: ['rice', 'düyü', 'duyu', 'pirinc', 'corn', 'qarğıdalı', 'qargidali', 'mısır', 'misir', 'potato', 'kartof', 'patates', 'tapioca', 'tapioka', 'coconut', 'kokos', 'almond', 'badem', 'badam', 'chickpea', 'nohud', 'nohut', 'buckwheat', 'qarabaşaq', 'qarabasaq', 'karabuğday', 'soy', 'soya', 'lentil', 'mərci', 'maize', 'sorghum', 'chestnut', 'lupin', 'рисов', 'кукуруз', 'картофельн', 'кокос', 'миндал', 'нутов', 'соев', 'гречнев'], after: ['рисов', 'кукуруз', 'гречнев', 'нутов', 'кокос', 'миндальн', 'картофельн'] },
];
export const OATS: Rule = { s: ['yulaf', 'oat', 'овсян', 'avena', 'avoine', 'hafer'] };

export const SUGAR: Rule = { s: ['şəkər', 'sugar', 'сахар', 'sirop', 'syrup', 'сироп', 'şurup', 'qlükoz', 'glukoz', 'glucose', 'глюкоз', 'fruktoz', 'fructose', 'фруктоз', 'dextrose', 'dekstroz', 'декстроз', 'maltodextrin', 'maltodekstrin', 'invert', '=bal', 'honey', '=мед', 'molasses', 'pekmez', 'melas', 'saccharose', 'saxaroza', 'sucre', 'zucker', 'azucar', 'zucchero', 'agave'] };

export interface Unwanted { name: string; icon: string; rules: Rule[]; codes?: (e: { code: string; cat: string }) => boolean }
const SYN_COL = new Set(['E102', 'E104', 'E110', 'E122', 'E124', 'E129', 'E131', 'E132', 'E133', 'E142', 'E143', 'E151', 'E155', 'E171']);
const ART_SWEET = new Set(['E950', 'E951', 'E952', 'E954', 'E955', 'E959', 'E961', 'E962', 'E969', 'E420', 'E421', 'E965', 'E966', 'E967']);
export const UNWANTED: Record<string, Unwanted> = {
  palm: { name: 'Palm yağı', icon: 'palm-tree', rules: [{ s: ['=palm', 'palm oil', 'palm fat', 'palm kernel', 'palm olein', 'palmolein', 'palmiye', 'palm yağ', 'palm yag', 'palmol', 'пальм', 'huile de palme', 'aceite de palma'] }] },
  hydro: { name: 'Trans yağ (hidrogenləşmiş)', icon: 'cookie-outline', rules: [{ s: ['hydrogenat', 'hidrogenl', 'hidrojenize', 'гидрогенизир', 'hydriert'] }] },
  sugar: { name: 'Əlavə şəkər / sirop', icon: 'spoon-sugar', rules: [SUGAR] },
  sweet: { name: 'Süni şirinləşdirici', icon: 'test-tube', rules: [{ s: ['aspartam', 'sukraloz', 'sucralose', 'sakxarin', 'saccharin', 'asesulfam', 'acesulfame', 'siklamat', 'cyclamate', 'ksilitol', 'xylitol', 'sorbitol', 'sweetener', 'tatlandırıcı', 'подсластител', 'süsstoff'] }], codes: (e) => ART_SWEET.has(e.code.slice(0, 4)) },
  msg: { name: 'MSG (qlutamat)', icon: 'molecule', rules: [{ s: ['qlutamat', 'glutamate', 'глутамат', 'glutamat'] }], codes: (e) => /^E62[0-5]/.test(e.code) },
  color: { name: 'Süni boyalar', icon: 'palette-outline', rules: [{ s: ['süni boya', 'artificial colo', 'boyar madde', 'краситель', 'farbstoff', 'colorant', 'renklendirici', 'colour', 'color'], free: ['natural', 'təbii', 'tebii', 'caramel', 'karamel', 'plant', 'vegetable', 'fruit'] }], codes: (e) => SYN_COL.has(e.code.slice(0, 4)) },
  preserv: { name: 'Qoruyucular', icon: 'flask-outline', rules: [{ s: ['qoruyucu', 'preservative', 'консервант', 'konservierungs', 'conservateur'] }], codes: (e) => e.cat === 'qoruyucu' },
  nitr: { name: 'Nitrit / nitrat', icon: 'sausage', rules: [{ s: ['nitrit', 'nitrite', 'нитрит', 'nitrat', 'nitrate'] }], codes: (e) => /^E2(49|5[0-2])/.test(e.code) },
  caf: { name: 'Kofein / enerji maddələri', icon: 'coffee-outline', rules: [{ s: ['kofein', 'caffeine', 'кофеин', 'koffein', 'guarana', 'taurin', 'таурин'] }] },
  eadd: { name: 'Bütün E-qatqılar', icon: 'molecule', rules: [] },
};

// 100 q / 100 ml üçün svetofor həddləri [yaşıl ≤ aşağı, qırmızı > yuxarı] (Böyük Britaniya FSA)
export const LIM = { fat: [3, 17.5], sat: [1.5, 5], sugar: [5, 22.5], salt: [0.3, 1.5], kcal: [200, 400] } as const;
// Böyüklər üçün gündəlik norma (ÜST / AB): enerji 2000 kkal, yağ 70, doymuş 20, şəkər 50, duz 5, lif 25
export const DV = { kcal: 2000, fat: 70, sat: 20, sugar: 50, salt: 5, protein: 50, fiber: 25, carbs: 260 } as const;

// ---- Halal və vegan ----
export const VINEGAR = ['vinegar', 'sirke', 'sirkə', 'уксус', 'essig', 'vinaigre', 'vinagre'];
export interface HalalRule { r: Rule; txt: string; sev: 1 | 2 }
export const HALAL_RULES: HalalRule[] = [
  { r: { s: ['donuz', 'pork', 'свинин', 'bacon', '=ham', '=lard', 'swine', 'schwein', '=porc', 'cerdo', 'maiale', 'jambon', 'jamon', 'prosciutto', 'сало', 'шпик'] }, txt: 'Donuz məhsulu', sev: 2 },
  { r: { s: ['şərab', 'wine', '=вино', '=вина', '=вине', '=rum', 'vodka', 'водка', 'pivə', 'beer', 'пиво', 'konyak', 'cognac', 'brandy', 'whisky', 'whiskey', 'viski', 'liker', 'liqueur', 'ликер', 'rakı', 'raki', 'vermut', 'tequila', '=gin', '=sake', 'mirin'], after: VINEGAR }, txt: 'Alkoqollu içki', sev: 2 },
  { r: { s: ['spirt', 'alkoqol', 'alcohol', 'этанол', 'спирт', 'etanol', 'ethanol', 'alkohol'], free: ['sugar', 'şəkər', 'seker', 'fatty', 'cetyl', 'stearyl', 'benzyl'] }, txt: 'Spirt / alkoqol (miqdarı bəlli deyil)', sev: 1 },
  { r: { s: ['jelatin', 'gelatin', 'желатин'] }, txt: 'Jelatin (çox vaxt donuz/heyvan mənşəlidir)', sev: 1 },
  { r: { s: ['karmin', 'carmine', 'кармин', 'cochineal'] }, txt: 'Karmin boyası (həşəratdan)', sev: 2 },
  { r: { s: ['pepsin', 'rennet', 'сычужн', 'peynir mayası', 'sütün mayası'] }, txt: 'Heyvan fermenti (pepsin/rennet)', sev: 1 },
  { r: { s: ['şellak', 'shellac', 'шеллак'] }, txt: 'Şellak (həşərat mənşəli)', sev: 2 },
  { r: { s: ['sistein', 'cysteine', 'цистеин'] }, txt: 'L-sistein (tük/lələk mənşəli ola bilər)', sev: 1 },
  { r: { s: ['qliserin', 'glycerin', 'glycerol', 'glycerine', 'глицерин', 'gliserin'] }, txt: 'Qliserin (heyvan mənşəli ola bilər)', sev: 1 },
  { r: { s: ['heyvan yağı', 'animal fat', 'животный жир', 'tallow', 'говяжий жир', 'hayvansal yağ'] }, txt: 'Heyvan yağı', sev: 1 },
  { r: { s: ['mal əti', 'beef', 'говяд', 'toyuq', 'chicken', 'курин', 'qoyun', 'lamb', 'баран', 'meat', 'мясо', 'индейк', 'turkey', 'hindquşu', 'dana', 'veal', 'kuzu', 'sığır', 'quş əti', 'et suyu', 'broth', 'bouillon'], x: ['meatless'] }, txt: 'Ət məhsulu (halal kəsim təsdiqi lazımdır)', sev: 1 },
];
// Vegetarian üçün qəti uyğun olmayanlar: ət, quş, balıq, jelatin, heyvan yağı
export const VEG_RED: Rule[] = [
  { s: ['mal əti', 'beef', 'говяд', 'toyuq', 'chicken', 'курин', 'qoyun', 'lamb', 'баран', 'meat', 'мясо', 'индейк', 'turkey', 'hindquşu', 'dana', 'veal', 'kuzu', 'sığır', 'quş əti', 'et suyu', 'broth', 'bouillon', 'donuz', 'pork', 'свинин', 'bacon', '=ham', '=lard', 'jelatin', 'gelatin', 'желатин', 'tallow', 'animal fat', 'heyvan yağı', 'животный жир', 'сало', 'schwein', 'jambon', 'jamon'], x: ['meatless'] },
];
// Vegan üçün əlavə olaraq uyğun olmayanlar: bal, süd və yumurta (allergen qaydaları ilə), həşərat mənşəli
export const VEGAN_RED: Rule[] = [
  { s: ['=bal', 'honey', '=мед', 'bal mumu', 'beeswax', 'propolis', 'royal jelly', 'lanolin', 'karmin', 'carmine', 'кармин', 'cochineal', 'şellak', 'shellac', 'шеллак'] },
];
export const VEG_MAYBE: Rule[] = [
  { s: ['pepsin', 'rennet', 'сычужн', 'peynir mayası', 'qliserin', 'glycerin', 'glycerol', 'глицерин', 'sistein', 'cysteine', 'mono- and diglycerides', 'natural flavour', 'natural flavor', 'təbii ətir'] },
];

// ---- E-kodlar ----
// halal: 0 = bitki/mineral (uyğun), 1 = mənbəyi şübhəli, 2 = haram (həşərat/sümük mənşəli)
// risk:  0 = standart/təhlükəsiz, 1 = həssas insanlar üçün diqqət tələb edir
export interface EEntry {
  az: string;
  en: string;
  cat: string;
  halal: 0 | 1 | 2;
  risk: 0 | 1;
  descAz: string;
  descEn: string;
  alias?: string[];
}

export const ECODE_DB: Record<string, EEntry> = {
  // Boyalar (E100–E199)
  E100: { az: 'Kurkumin', en: 'Curcumin', cat: 'boya', halal: 0, risk: 0, descAz: 'Sarıkök bitkisindən alınan təbii sarı boyadır, təhlükəsiz sayılır.', descEn: 'Natural yellow pigment extracted from turmeric; generally considered safe.', alias: ['turmeric', 'куркумин', 'zerdeçal'] },
  E101: { az: 'Riboflavin (B2 vitamini)', en: 'Riboflavin (Vitamin B2)', cat: 'boya', halal: 0, risk: 0, descAz: 'B2 vitaminidir, həm təbii sarı rəngverici, həm də vitamin kimi istifadə olunur.', descEn: 'Vitamin B2 used as a natural yellow coloring and nutrient.', alias: ['vitamin b2', 'рибофлавин'] },
  E102: { az: 'Tartrazin', en: 'Tartrazine', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik sarı boyadır. Bəzi uşaqlarda hiperaktivlik və həssas şəxslərdə allergik reaksiya yarada bilər.', descEn: 'Synthetic yellow azo dye; may trigger hyperactivity in sensitive children or allergic reactions.', alias: ['yellow 5', 'тартразин'] },
  E104: { az: 'Xinolin sarısı', en: 'Quinoline Yellow', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik boyadır; uşaqlarda diqqət dağınıqlığı və dəri həssaslığı ilə əlaqələndirilir.', descEn: 'Synthetic dye associated with sensitivity and hyperactivity in children.', alias: ['хинолиновый желтый'] },
  E110: { az: 'Sunset sarısı', en: 'Sunset Yellow FCF', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik narıncı-sarı azo boyadır; allergiya və uşaqlarda hiperaktivlik riski daşıya bilər.', descEn: 'Synthetic orange-yellow azo dye; may cause sensitivity or hyperactivity in children.', alias: ['yellow 6', 'желтый солнечный закат'] },
  E120: { az: 'Karmin (həşəratdan)', en: 'Carmine / Cochineal', cat: 'boya', halal: 2, risk: 1, descAz: 'Koşenil həşəratından alınan qırmızı boyadır. Halal və vegan qidalanmaya uyğun deyil, nadir hallarda allergiya verə bilər.', descEn: 'Red pigment derived from cochineal insects. Not suitable for Halal or vegan diets; rare allergen.', alias: ['carmine', 'cochineal', 'кармин', 'кошениль'] },
  E122: { az: 'Azorubin (Karmoizin)', en: 'Azorubine (Carmoisine)', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik qırmızı azo boyadır; həssas insanlarda və uşaqlarda reaksiya yarada bilər.', descEn: 'Synthetic red azo dye; may affect sensitive individuals and children.', alias: ['carmoisine', 'азорубин'] },
  E124: { az: 'Ponso 4R', en: 'Ponceau 4R', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik qırmızı boyadır; Avropada uşaq qidalarında məhdudlaşdırılıb.', descEn: 'Synthetic red azo dye restricted in children’s foods in Europe.', alias: ['понсо 4r'] },
  E129: { az: 'Allura qırmızısı', en: 'Allura Red AC', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik qırmızı boyadır; şirniyyat və içkilərdə istifadə olunur, həssaslıq yarada bilər.', descEn: 'Synthetic red dye used in sweets and drinks; may trigger sensitivity.', alias: ['red 40', 'красный очаровательный'] },
  E131: { az: 'Patent mavisi V', en: 'Patent Blue V', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik mavi boyadır; nadir hallarda allergik reaksiyalara səbəb ola bilər.', descEn: 'Synthetic blue dye; rarely linked to allergic reactions.' },
  E132: { az: 'İndiqotin', en: 'Indigotine (Indigo Carmine)', cat: 'boya', halal: 0, risk: 0, descAz: 'Göy-mavi qida boyasıdır; standart miqdarda təhlükəsiz hesab olunur.', descEn: 'Blue food coloring generally considered safe within standard limits.', alias: ['indigo carmine', 'индигокармин'] },
  E133: { az: 'Parlaq mavi FCF', en: 'Brilliant Blue FCF', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik mavi boyadır; həssas insanlarda yüngül reaksiya verə bilər.', descEn: 'Synthetic blue dye that may cause mild sensitivity in rare cases.', alias: ['blue 1'] },
  E140: { az: 'Xlorofil', en: 'Chlorophyll', cat: 'boya', halal: 0, risk: 0, descAz: 'Yaşıl bitkilərdən alınan təbii piqmentdir, tam təhlükəsizdir.', descEn: 'Natural green pigment from plants; completely safe.', alias: ['хлорофилл'] },
  E141: { az: 'Xlorofil-mis kompleksi', en: 'Copper complexes of chlorophylls', cat: 'boya', halal: 0, risk: 0, descAz: 'Təbii xlorofilin daha davamlı yaşıl formasıdır, təhlükəsizdir.', descEn: 'Stabilized natural green chlorophyll derivative; safe.' },
  E142: { az: 'Yaşıl S', en: 'Green S', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik yaşıl boyadır; bəzi ölkələrdə istifadəsi məhdudlaşdırılıb.', descEn: 'Synthetic green dye restricted in several countries.' },
  E143: { az: 'Möhkəm yaşıl FCF', en: 'Fast Green FCF', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik yaşıl boyadır; Avropa İttifaqında istifadəsi məhdudlaşdırılıb.', descEn: 'Synthetic green dye restricted in the European Union.' },
  E150: { az: 'Karamel rəngi', en: 'Caramel color', cat: 'boya', halal: 0, risk: 0, descAz: 'Şəkərin qızdırılması ilə alınan qəhvəyi boyadır.', descEn: 'Brown coloring produced by heating sugars.', alias: ['caramel', 'карамель'] },
  E150a: { az: 'Sadə karamel', en: 'Plain caramel', cat: 'boya', halal: 0, risk: 0, descAz: 'Kimyəvi reagentlərsiz hazırlanan ən təbii karamel növüdür.', descEn: 'Most natural caramel color produced without chemical reagents.', alias: ['plain caramel'] },
  E150b: { az: 'Kaustik sulfit karamel', en: 'Caustic sulphite caramel', cat: 'boya', halal: 0, risk: 0, descAz: 'Sulfit birləşmələri ilə hazırlanan karamel boyasıdır.', descEn: 'Caramel coloring prepared with sulphite compounds.' },
  E150c: { az: 'Ammonyak karamel', en: 'Ammonia caramel', cat: 'boya', halal: 0, risk: 1, descAz: 'Ammonyakla emal olunmuş karameldir; yüksək dozada arzuolunmaz yan maddələr yarada bilər.', descEn: 'Ammonia-processed caramel; high intake may carry trace by-products.' },
  E150d: { az: 'Sulfit ammonyak karamel', en: 'Sulphite ammonia caramel', cat: 'boya', halal: 0, risk: 1, descAz: 'Qazlı içkilərdə və souslarda tez-tez işlənən tünd karamel boyasıdır.', descEn: 'Dark caramel color commonly used in colas and sauces.' },
  E151: { az: 'Parlaq qara BN', en: 'Brilliant Black BN', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik qara boyadır; həssas şəxslərdə reaksiya yarada bilər.', descEn: 'Synthetic black dye that may trigger sensitivity in some people.' },
  E153: { az: 'Bitki kömürü', en: 'Vegetable carbon', cat: 'boya', halal: 1, risk: 0, descAz: 'Adətən bitki mənşəli kömürdür, lakin nadir hallarda sümük kömüründən alına bildiyi üçün mənbəyi yoxlanmalıdır.', descEn: 'Usually plant-derived charcoal, though rarely bone-derived; check source for Halal.', alias: ['activated carbon', 'растительный уголь'] },
  E155: { az: 'Qəhvəyi HT', en: 'Brown HT', cat: 'boya', halal: 0, risk: 1, descAz: 'Sintetik qəhvəyi azo boyadır; həssas şəxslərdə allergiya yarada bilər.', descEn: 'Synthetic brown azo dye that may cause sensitivity.' },
  E160a: { az: 'Beta-karotin', en: 'Beta-carotene', cat: 'boya', halal: 0, risk: 0, descAz: 'Yerkökü və bitkilərdə olan təbii narıncı piqment və A provitaminidir.', descEn: 'Natural orange plant pigment and provitamin A; safe.', alias: ['carotene', 'каротин'] },
  E160b: { az: 'Annatto ekstraktı', en: 'Annatto', cat: 'boya', halal: 0, risk: 1, descAz: 'Təbii bitki boyasıdır, lakin nadir hallarda həssas insanlarda allergiya verə bilər.', descEn: 'Natural plant dye that may occasionally cause sensitivity.', alias: ['annatto', 'аннато'] },
  E160c: { az: 'Paprika ekstraktı', en: 'Paprika extract', cat: 'boya', halal: 0, risk: 0, descAz: 'Qırmızı bibərdən alınan təbii rəngvericidir, təhlükəsizdir.', descEn: 'Natural red coloring extracted from sweet peppers; safe.', alias: ['paprika', 'паприка'] },
  E160d: { az: 'Likopen', en: 'Lycopene', cat: 'boya', halal: 0, risk: 0, descAz: 'Pomidorda olan təbii qırmızı antioksidant piqmentdir.', descEn: 'Natural red antioxidant pigment found in tomatoes.', alias: ['lycopene', 'ликопин'] },
  E161b: { az: 'Lutein', en: 'Lutein', cat: 'boya', halal: 0, risk: 0, descAz: 'Bitkilərdən alınan təbii sarı piqmentdir, göz sağlamlığı üçün faydalıdır.', descEn: 'Natural yellow plant pigment; safe.', alias: ['lutein', 'лютеин'] },
  E162: { az: 'Çuğundur qırmızısı', en: 'Beetroot Red (Betanin)', cat: 'boya', halal: 0, risk: 0, descAz: 'Qırmızı çuğundurdan alınan təbii boyadır, tam təhlükəsizdir.', descEn: 'Natural red pigment extracted from beetroot; completely safe.', alias: ['beetroot', 'свекольный красный'] },
  E163: { az: 'Antosianinlər', en: 'Anthocyanins', cat: 'boya', halal: 0, risk: 0, descAz: 'Üzüm, giləmeyvə və qırmızı kələmdən alınan təbii antioksidant boyalardır.', descEn: 'Natural antioxidant pigments from berries and grapes; safe.', alias: ['anthocyanin', 'антоцианы'] },
  E170: { az: 'Kalsium karbonat', en: 'Calcium carbonate', cat: 'boya', halal: 0, risk: 0, descAz: 'Təbii mineral duzdur (təbaşir/əhəngdaşı); ağ boya və kalsium mənbəyi kimi işlənir.', descEn: 'Natural mineral salt used as white color and calcium source; safe.', alias: ['карбонат кальция'] },
  E171: { az: 'Titan dioksid (AB-də qadağan)', en: 'Titanium dioxide (Banned in EU)', cat: 'boya', halal: 0, risk: 1, descAz: 'Genotoksiklik (DNT zədələnməsi) riski səbəbindən Avropa İttifaqında qida qatqısı kimi qadağan edilib.', descEn: 'Banned as a food additive in the EU due to genotoxicity concerns.', alias: ['titanium dioxide', 'диоксид титана'] },
  E172: { az: 'Dəmir oksidləri', en: 'Iron oxides and hydroxides', cat: 'boya', halal: 0, risk: 0, descAz: 'Mineral mənşəli boyalardır; orqanizmdən sorulmur və təhlükəsiz sayılır.', descEn: 'Mineral pigments not absorbed by the body; considered safe.' },

  // Qoruyucular (E200–E299)
  E200: { az: 'Sorbin turşusu', en: 'Sorbic acid', cat: 'qoruyucu', halal: 0, risk: 0, descAz: 'Kif və maya göbələklərinin qarşısını alan ən təhlükəsiz qoruyuculardan biridir.', descEn: 'One of the safest preservatives preventing mold and yeast growth.', alias: ['sorbic acid', 'сорбиновая кислота'] },
  E202: { az: 'Kalium sorbat', en: 'Potassium sorbate', cat: 'qoruyucu', halal: 0, risk: 0, descAz: 'Sorbin turşusunun duzudur; orqanizmdə yağ turşuları kimi parçalanır və təhlükəsiz sayılır.', descEn: 'Salt of sorbic acid; metabolized like fatty acids and generally safe.', alias: ['potassium sorbate', 'сорбат калия'] },
  E203: { az: 'Kalsium sorbat', en: 'Calcium sorbate', cat: 'qoruyucu', halal: 0, risk: 0, descAz: 'Sorbin turşusunun kalsium duzudur; kiflənməyə qarşı işlənir.', descEn: 'Calcium salt of sorbic acid used against mold.' },
  E210: { az: 'Benzoy turşusu', en: 'Benzoic acid', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'Həssas insanlarda allergiya və astma tutmalarını tətikləyə bilər.', descEn: 'May trigger allergic reactions or asthma symptoms in sensitive people.', alias: ['benzoic acid', 'бензойная кислота'] },
  E211: { az: 'Natrium benzoat', en: 'Sodium benzoate', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'C vitamini (E300) ilə birləşdikdə iz miqdarda benzol yarada bilər; həssaslıq yarada bilər.', descEn: 'Can form trace benzene when combined with vitamin C; may cause sensitivity.', alias: ['sodium benzoate', 'бензоат натрия'] },
  E212: { az: 'Kalium benzoat', en: 'Potassium benzoate', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'Benzoy turşusunun kalium duzudur; həssas şəxslərdə reaksiya verə bilər.', descEn: 'Potassium salt of benzoic acid; may cause sensitivity in some individuals.' },
  E220: { az: 'Kükürd dioksid (sulfit)', en: 'Sulphur dioxide', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'Güclü allergendir; astma xəstələrində nəfəs darlığı yarada bilər və B1 vitaminini parçalayır.', descEn: 'Known allergen; can trigger asthma attacks and degrades vitamin B1.', alias: ['sulphite', 'sulfite', 'диоксид серы', 'сульфит'] },
  E221: { az: 'Natrium sulfit', en: 'Sodium sulphite', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'Sulfit qrupuna aiddir; sulfit həssaslığı olanlarda reaksiya yarada bilər.', descEn: 'Sulphite preservative; may trigger reactions in sulphite-sensitive people.' },
  E223: { az: 'Natrium metabisulfit', en: 'Sodium metabisulphite', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'Sulfit qrupuna aiddir; sulfit həssaslığı və astması olanlar uzaq durmalıdır.', descEn: 'Sulphite preservative; avoid if sensitive to sulphites or asthmatic.', alias: ['metabisulfite', 'метабисульфит натрия'] },
  E224: { az: 'Kalium metabisulfit', en: 'Potassium metabisulphite', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'Qurudulmuş meyvələrdə və içkilərdə işlənən sulfit qoruyucudur.', descEn: 'Sulphite preservative used in dried fruits and beverages.' },
  E234: { az: 'Nizin', en: 'Nisin', cat: 'qoruyucu', halal: 0, risk: 0, descAz: 'Faydalı bakteriyalardan alınan təbii peptid qoruyucudur, təhlükəsizdir.', descEn: 'Natural antimicrobial peptide produced by beneficial bacteria; safe.', alias: ['nisin', 'низин'] },
  E235: { az: 'Natamisin', en: 'Natamycin', cat: 'qoruyucu', halal: 0, risk: 0, descAz: 'Pendir səthində kiflənmənin qarşısını almaq üçün işlənən təbii qoruyucudur.', descEn: 'Natural antifungal used on cheese rinds; safe.', alias: ['natamycin', 'натамицин'] },
  E249: { az: 'Kalium nitrit', en: 'Potassium nitrite', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'Emal olunmuş ət məhsullarında istifadə olunur; yüksək istilikdə nitrozamin yarada bilər.', descEn: 'Used in cured meats; can form nitrosamines under high heat.', alias: ['nitrite', 'нитрит калия'] },
  E250: { az: 'Natrium nitrit', en: 'Sodium nitrite', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'Kolbasa və sosislərdə rəng və botulizmə qarşı işlənir; tez-tez istehlakı tövsiyə edilmir.', descEn: 'Used in processed meats for color and safety; frequent intake is discouraged.', alias: ['sodium nitrite', 'нитрит натрия'] },
  E251: { az: 'Natrium nitrat', en: 'Sodium nitrate', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'Orqanizmdə nitritə çevrilə bilər; emal olunmuş ət məhsullarında məhdud istehlak olunmalıdır.', descEn: 'Can convert to nitrite in the body; limit intake in processed meats.', alias: ['nitrate', 'нитрат натрия'] },
  E252: { az: 'Kalium nitrat', en: 'Potassium nitrate', cat: 'qoruyucu', halal: 0, risk: 1, descAz: 'Ət və pendir istehsalında işlənən qoruyucudur; yüksək miqdarda zərərlidir.', descEn: 'Preservative in meats and cheeses; harmful in high amounts.', alias: ['нитрат калия'] },
  E280: { az: 'Propion turşusu', en: 'Propionic acid', cat: 'qoruyucu', halal: 0, risk: 0, descAz: 'Çörək və un məmulatlarında kiflənmənin qarşısını alan təbii turşudur.', descEn: 'Natural acid used to prevent mold in bread and baked goods; safe.' },
  E281: { az: 'Natrium propionat', en: 'Sodium propionate', cat: 'qoruyucu', halal: 0, risk: 0, descAz: 'Çörək məhsullarında təravəti qoruyur, orqanizmdə normal metabolizə olunur.', descEn: 'Preserves freshness in baked goods; safely metabolized.' },
  E282: { az: 'Kalsium propionat', en: 'Calcium propionate', cat: 'qoruyucu', halal: 0, risk: 0, descAz: 'Paketli çörəklərdə kifə qarşı işlənən təhlükəsiz kalsium duzudur.', descEn: 'Safe calcium salt used to prevent mold in packaged breads.' },

  // Turşuluq tənzimləyicilər və Antioksidantlar (E260–E399, E500–E530)
  E260: { az: 'Sirkə turşusu', en: 'Acetic acid', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Adi sirkənin əsas tərkib hissəsidir, tam təhlükəsizdir.', descEn: 'Main component of vinegar; completely safe.', alias: ['vinegar', 'acetic acid', 'уксусная кислота'] },
  E270: { az: 'Süd turşusu', en: 'Lactic acid', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Şəkərin fermentasiyasından alınır (süd məhsulu deyil), təhlükəsizdir.', descEn: 'Produced via sugar fermentation (dairy-free); safe.', alias: ['lactic acid', 'молочная кислота'] },
  E290: { az: 'Karbon dioksid', en: 'Carbon dioxide', cat: 'digər', halal: 0, risk: 0, descAz: 'Qazlı içkilərə köpük verən təbii qazdır, təhlükəsizdir.', descEn: 'Natural gas used to carbonate drinks; safe.', alias: ['co2', 'углекислый газ'] },
  E296: { az: 'Alma turşusu', en: 'Malic acid', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Almada və digər meyvələrdə təbii olaraq mövcud olan üzvi turşudur.', descEn: 'Natural organic acid found in apples and fruits; safe.', alias: ['malic acid', 'яблочная кислота'] },
  E300: { az: 'Askorbin turşusu (C vitamini)', en: 'Ascorbic acid (Vitamin C)', cat: 'antioksidant', halal: 0, risk: 0, descAz: 'Təmiz C vitaminidir; məhsulun oksidləşməsinin qarşısını alır, faydalıdır.', descEn: 'Pure Vitamin C used to prevent oxidation; beneficial and safe.', alias: ['vitamin c', 'ascorbic acid', 'аскорбиновая кислота'] },
  E301: { az: 'Natrium askorbat', en: 'Sodium ascorbate', cat: 'antioksidant', halal: 0, risk: 0, descAz: 'C vitamininin mineral duzudur, təhlükəsiz antioksidantdır.', descEn: 'Mineral salt of Vitamin C; safe antioxidant.' },
  E304: { az: 'Askorbil palmitat', en: 'Ascorbyl palmitate', cat: 'antioksidant', halal: 0, risk: 0, descAz: 'Yağda həll olan C vitamini formasıdır, təhlükəsizdir.', descEn: 'Fat-soluble form of Vitamin C; safe.' },
  E306: { az: 'Tokoferol (E vitamini)', en: 'Tocopherol-rich extract (Vitamin E)', cat: 'antioksidant', halal: 0, risk: 0, descAz: 'Bitki yağlarından alınan təbii E vitaminidir, yağların acılaşmasının qarşısını alır.', descEn: 'Natural Vitamin E from vegetable oils preventing rancidity; safe.', alias: ['vitamin e', 'tocopherol', 'токоферол'] },
  E307: { az: 'Alfa-tokoferol', en: 'Alpha-tocopherol', cat: 'antioksidant', halal: 0, risk: 0, descAz: 'E vitamininin ən aktiv formasıdır, təhlükəsizdir.', descEn: 'Most active form of Vitamin E; safe.' },
  E310: { az: 'Propil qallat', en: 'Propyl gallate', cat: 'antioksidant', halal: 0, risk: 1, descAz: 'Sintetik antioksidantdır; həssas insanlarda mədə və dəri qıcıqlanması yarada bilər.', descEn: 'Synthetic antioxidant; may cause irritation in sensitive individuals.' },
  E320: { az: 'BHA (Butilhidroksianizol)', en: 'Butylated hydroxyanisole (BHA)', cat: 'antioksidant', halal: 0, risk: 1, descAz: 'Sintetik antioksidantdır; bəzi araşdırmalarda hormon sisteminə təsiri müzakirə olunur.', descEn: 'Synthetic antioxidant with debated endocrine effects; best limited.', alias: ['bha'] },
  E321: { az: 'BHT (Butilhidroksitoluol)', en: 'Butylated hydroxytoluene (BHT)', cat: 'antioksidant', halal: 0, risk: 1, descAz: 'Yağların oksidləşməsinin qarşısını alan sintetik maddədir; mümkün qədər az istehlakı məsləhətdir.', descEn: 'Synthetic antioxidant used in fats; best kept to a minimum.', alias: ['bht'] },
  E322: { az: 'Lesitin', en: 'Lecithin', cat: 'emulqator', halal: 0, risk: 0, descAz: 'Adətən günəbaxan və ya soyadan alınan təbii emulqatordur. Soya allergiyanız varsa mənbəyinə baxın.', descEn: 'Natural emulsifier usually from sunflower or soy. Check source if allergic to soy.', alias: ['lecithin', 'лецитин'] },
  E322a: { az: 'Yulaf lesitini', en: 'Oat lecithin', cat: 'emulqator', halal: 0, risk: 0, descAz: 'Yulafdan alınan təbii emulqatordur.', descEn: 'Natural emulsifier derived from oats.' },
  E325: { az: 'Natrium laktat', en: 'Sodium lactate', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Süd turşusunun təbii duzudur (südsüz), nəmliyi saxlayır və təhlükəsizdir.', descEn: 'Dairy-free salt of lactic acid used for moisture retention; safe.' },
  E330: { az: 'Limon turşusu', en: 'Citric acid', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Sitrus meyvələrində olan təbii turşudur; ən geniş yayılan təhlükəsiz qatqıdır.', descEn: 'Natural acid found in citrus fruits; widely used and safe.', alias: ['citric acid', 'лимонная кислота'] },
  E331: { az: 'Natrium sitrat', en: 'Sodium citrates', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Limon turşusunun duzudur; turşuluğu tənzimləyir və təhlükəsizdir.', descEn: 'Salt of citric acid used as acidity regulator; safe.' },
  E334: { az: 'Şərab (tartar) turşusu', en: 'Tartaric acid', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Üzümdən alınan təbii üzvi turşudur (alkoqol ehtiva etmir), təhlükəsizdir.', descEn: 'Natural organic acid from grapes (contains no alcohol); safe.', alias: ['tartaric acid', 'винная кислота'] },
  E338: { az: 'Fosfor turşusu', en: 'Phosphoric acid', cat: 'turşuluq', halal: 0, risk: 1, descAz: 'Əsasən kola tipli qazlı içkilərdə olur; çox istehlakı kalsium sorulmasına və diş minasına mənfi təsir edə bilər.', descEn: 'Common in colas; excess intake may affect bone calcium balance and tooth enamel.', alias: ['phosphoric acid', 'ортофосфорная кислота'] },
  E339: { az: 'Natrium fosfatlar', en: 'Sodium phosphates', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Əridilmiş pendir və ət məhsullarında nəmliyi saxlamaq üçün işlənir.', descEn: 'Used in processed cheeses and meats to retain moisture.' },
  E341: { az: 'Kalsium fosfatlar', en: 'Calcium phosphates', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Qabartma tozlarında və kalsium zənginləşdirməsində işlənən mineral duzdur.', descEn: 'Mineral salt used in baking powders and calcium fortification.' },
  E385: { az: 'Kalsium dinatrium EDTA', en: 'Calcium disodium EDTA', cat: 'antioksidant', halal: 0, risk: 1, descAz: 'Konserv və souslarda rəngi qoruyan sintetik stabilizatordur; gündəlik qəbul limiti var.', descEn: 'Synthetic preservative/stabilizer in sauces; subject to daily intake limits.', alias: ['edta'] },
  E392: { az: 'Rozmarin ekstraktı', en: 'Extracts of rosemary', cat: 'antioksidant', halal: 0, risk: 0, descAz: 'Rozmarin bitkisindən alınan təbii antioksidantdır, təhlükəsizdir.', descEn: 'Natural antioxidant extracted from rosemary; safe.', alias: ['rosemary', 'экстракт розмарина'] },

  // Qatılaşdırıcılar və Emulqatorlar (E400–E499)
  E401: { az: 'Natrium alginat', en: 'Sodium alginate', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Qəhvəyi dəniz yosunlarından alınan təbii qatılaşdırıcıdır, təhlükəsizdir.', descEn: 'Natural thickener extracted from brown seaweed; safe.', alias: ['alginate', 'альгинат натрия'] },
  E406: { az: 'Aqar-aqar', en: 'Agar', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Dəniz yosunlarından alınan bitki mənşəli jelatin əvəzedicisidir; halal və vegandır.', descEn: 'Plant-based gelling agent from seaweed; Halal and vegan alternative to gelatin.', alias: ['agar', 'агар-агар'] },
  E407: { az: 'Karraginan', en: 'Carrageenan', cat: 'qatılaşdırıcı', halal: 0, risk: 1, descAz: 'Qırmızı dəniz yosunundan alınır; bəzi insanlarda həzm sistemi həssaslığı və köp yarada bilər.', descEn: 'Extracted from red seaweed; may cause digestive sensitivity in some individuals.', alias: ['carrageenan', 'каррагинан'] },
  E407a: { az: 'İşlənmiş Eucheuma yosunu', en: 'Processed eucheuma seaweed', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Dəniz yosunundan alınan təbii stabilləşdiricidir.', descEn: 'Natural seaweed-derived stabilizer.' },
  E410: { az: 'Keçiboynuzu saqqızı', en: 'Locust bean gum', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Keçiboynuzu toxumundan alınan təbii bitki lifidir, təhlükəsizdir.', descEn: 'Natural plant gum from carob seeds; safe.', alias: ['carob gum', 'камедь рожкового дерева'] },
  E412: { az: 'Quar saqqızı', en: 'Guar gum', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Quar paxlasından alınan təbii qatılaşdırıcıdır, təhlükəsizdir.', descEn: 'Natural thickener from guar beans; safe.', alias: ['guar gum', 'гуаровая камедь'] },
  E414: { az: 'Akasiya saqqızı (Qummi-arabik)', en: 'Acacia gum (Gum arabic)', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Akasiya ağacının şirəsindən alınan təbii prebiotik lifdir, təhlükəsizdir.', descEn: 'Natural prebiotic soluble fiber from acacia trees; safe.', alias: ['gum arabic', 'гуммиарабик'] },
  E415: { az: 'Ksantan saqqızı', en: 'Xanthan gum', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Şəkərin fermentasiyası ilə alınan təbii qatılaşdırıcıdır; qlütensiz bişirmədə geniş işlənir.', descEn: 'Natural thickener produced by fermentation; widely used in gluten-free foods.', alias: ['xanthan gum', 'ксантановая камедь'] },
  E418: { az: 'Gellan saqqızı', en: 'Gellan gum', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Bitki mənşəli içkilərdə çöküntünün qarşısını alan təbii stabilləşdiricidir.', descEn: 'Natural stabilizer used in plant milks and beverages; safe.', alias: ['gellan gum', 'геллановая камедь'] },
  E420: { az: 'Sorbitol', en: 'Sorbitol', cat: 'şirinləşdirici', halal: 0, risk: 1, descAz: 'Şəkər spirtidir; çox miqdarda qəbul edildikdə köp və işlədici təsir göstərə bilər.', descEn: 'Sugar alcohol; excessive consumption may cause bloating or laxative effects.', alias: ['sorbitol', 'сорбит'] },
  E421: { az: 'Mannitol', en: 'Mannitol', cat: 'şirinləşdirici', halal: 0, risk: 1, descAz: 'Saqqız və şirniyyatlarda işlənən şəkər spirtidir; çox miqdarda həzm pozğunluğu yarada bilər.', descEn: 'Sugar alcohol used in gums; excess intake can cause digestive discomfort.' },
  E422: { az: 'Qliserin (Qliserol)', en: 'Glycerol (Glycerin)', cat: 'emulqator', halal: 1, risk: 0, descAz: 'Bitki və ya heyvan yağından alına bilər. Halal və vegan qidalanma üçün mənbəyi dəqiqləşdirilməlidir.', descEn: 'May be derived from plant or animal fats. Verify source for Halal and vegan diets.', alias: ['glycerin', 'glycerol', 'глицерин'] },
  E433: { az: 'Polisorbat 80', en: 'Polysorbate 80', cat: 'emulqator', halal: 1, risk: 0, descAz: 'Yağ turşularından hazırlanan emulqatordur; yağ turşusu heyvan mənşəli ola bilər.', descEn: 'Emulsifier made from fatty acids that may be animal- or plant-derived.', alias: ['polysorbate 80', 'полисорбат 80'] },
  E440: { az: 'Pektin', en: 'Pectins', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Alma və sitrus meyvələrindən alınan təbii həll olan lifdir; halal və tam təhlükəsizdir.', descEn: 'Natural soluble fiber from apples and citrus; Halal and completely safe.', alias: ['pectin', 'пектин'] },
  E441: { az: 'Jelatin', en: 'Gelatin', cat: 'qatılaşdırıcı', halal: 1, risk: 0, descAz: 'Heyvan dərisi və sümüklərindən alınır (çox vaxt donuz və ya halal kəsilməmiş mal). Sertifikatsız olduqda şübhəlidir.', descEn: 'Derived from animal collagen (often pork or non-halal beef). Doubtful without Halal certification.', alias: ['gelatin', 'желатин'] },
  E450: { az: 'Difosfatlar', en: 'Diphosphates', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Qabartma tozlarında və emal olunmuş qidalarda işlənən mineral duzlardır.', descEn: 'Mineral salts used in baking powders and processed foods.' },
  E460: { az: 'Sellüloza', en: 'Cellulose', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Bitki hüceyrə divarından alınan təbii pəhriz lifidir, orqanizmə zərərsizdir.', descEn: 'Natural insoluble dietary fiber from plants; harmless.', alias: ['cellulose', 'целлюлоза'] },
  E466: { az: 'Karboksimetilsellüloza (CMC)', en: 'Carboxymethyl cellulose', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Bitki sellülozasından alınan qatılaşdırıcıdır; dondurma və souslarda işlənir.', descEn: 'Plant-derived cellulose thickener used in ice creams and sauces.', alias: ['cmc'] },
  E471: { az: 'Mono- və diqliseridlər', en: 'Mono- and diglycerides of fatty acids', cat: 'emulqator', halal: 1, risk: 0, descAz: 'Çörək və şirniyyatlarda yumşaqlıq verir. Bitki və ya heyvan yağından alına bildiyi üçün halal statusu mənbədən asılıdır.', descEn: 'Used for softness in bakery and sweets. Can be plant- or animal-derived; check source for Halal.', alias: ['mono and diglycerides', 'моно- и диглицериды'] },
  E472a: { az: 'Mono- və diqliseridlərin sirkə turşusu efirləri', en: 'Acetic acid esters of mono- and diglycerides', cat: 'emulqator', halal: 1, risk: 0, descAz: 'E471 törəməsidir; yağ turşusu mənbəyi bitki və ya heyvan ola bilər.', descEn: 'Derivative of E471; fatty acid source may be plant or animal.' },
  E472b: { az: 'Mono- və diqliseridlərin süd turşusu efirləri', en: 'Lactic acid esters of mono- and diglycerides', cat: 'emulqator', halal: 1, risk: 0, descAz: 'E471 törəməsidir; halal baxımından mənbəyi istehsalçıdan dəqiqləşdirilməlidir.', descEn: 'Derivative of E471; confirm plant source with manufacturer for Halal.' },
  E472c: { az: 'Mono- və diqliseridlərin limon turşusu efirləri', en: 'Citric acid esters of mono- and diglycerides', cat: 'emulqator', halal: 1, risk: 0, descAz: 'E471 törəməsidir; bitki və ya heyvan yağından hazırlana bilər.', descEn: 'Derivative of E471; may be produced from plant or animal fats.' },
  E472e: { az: 'DATEM (Mono- və diqliseridlərin efirləri)', en: 'DATEM', cat: 'emulqator', halal: 1, risk: 0, descAz: 'Un məmulatlarında həcm artırmaq üçün işlənir; yağ turşusu mənşəyi şübhəli ola bilər.', descEn: 'Dough strengthener in bakery; fatty acid origin may be animal-derived.', alias: ['datem'] },
  E476: { az: 'PGPR (Poliqliserin polirisinoleat)', en: 'Polyglycerol polyricinoleate (PGPR)', cat: 'emulqator', halal: 0, risk: 0, descAz: 'Gənəgərçək yağından alınan bitki mənşəli emulqatordur, şokoladda axıcılığı artırır.', descEn: 'Plant-based emulsifier from castor oil used in chocolate; Halal and safe.', alias: ['pgpr'] },
  E481: { az: 'Natrium stearoil laktilat', en: 'Sodium stearoyl-2-lactylate', cat: 'emulqator', halal: 1, risk: 0, descAz: 'Stearin turşusu bitki və ya heyvan yağından alına bildiyi üçün mənbəyi yoxlanmalıdır.', descEn: 'Stearic acid component may be plant- or animal-derived; check source.' },
  E491: { az: 'Sorbitan monostearat', en: 'Sorbitan monostearate', cat: 'emulqator', halal: 1, risk: 0, descAz: 'Maya və şirniyyatlarda işlənir; stearin turşusu heyvan mənşəli ola bilər.', descEn: 'Used in yeast and confectionery; stearic acid may be animal-derived.' },

  // Mineral duzlar, Dad gücləndiricilər, Mumlar və Şirinləşdiricilər (E500–E1450)
  E500: { az: 'Soda (Natrium karbonat)', en: 'Sodium carbonates (Baking soda)', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Adi yemək sodasıdır; xəmirin qabarması üçün işlənən təhlükəsiz mineral maddədir.', descEn: 'Common baking soda; safe mineral leavening agent.', alias: ['baking soda', 'сода', 'гидрокарбонат натрия'] },
  E503: { az: 'Ammonium karbonat', en: 'Ammonium carbonates', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Peçenye və vaflilərdə qabardıcı kimi işlənir; bişmə zamanı tam buxarlanır.', descEn: 'Leavening agent for biscuits that evaporates completely during baking.' },
  E508: { az: 'Kalium xlorid', en: 'Potassium chloride', cat: 'turşuluq', halal: 0, risk: 0, descAz: 'Az duzlu məhsullarda natrium duzunu əvəz edən təbii mineral duzdur.', descEn: 'Natural mineral salt used as a low-sodium salt substitute.' },
  E542: { az: 'Sümük fosfatı', en: 'Edible bone phosphate', cat: 'digər', halal: 2, risk: 0, descAz: 'Heyvan sümüklərindən alınan anti-topalanma maddəsidir. Halal, vegetarian və vegan qidalanmaya uyğun deyil.', descEn: 'Anti-caking agent derived from animal bones. Not suitable for Halal, vegetarian, or vegan diets.', alias: ['bone phosphate', 'костный фосфат'] },
  E551: { az: 'Silisium dioksid', en: 'Silicon dioxide', cat: 'digər', halal: 0, risk: 0, descAz: 'Ədviyyat və toz qarışıqların topalanmasının qarşısını alan təbii mineraldır.', descEn: 'Natural mineral anti-caking agent used in spices and powders; safe.', alias: ['silicon dioxide', 'диоксид кремния'] },
  E570: { az: 'Stearin turşusu', en: 'Stearic acid', cat: 'emulqator', halal: 1, risk: 0, descAz: 'Bitki və ya heyvan yağlarından alınır; halal statusu mənbəyə görə dəyişir.', descEn: 'Derived from plant or animal fats; Halal status depends on source.' },
  E572: { az: 'Maqnezium stearat', en: 'Magnesium stearate', cat: 'emulqator', halal: 1, risk: 0, descAz: 'Tablet və draje istehsalında işlənir; stearin turşusu heyvan mənşəli ola bilər.', descEn: 'Used in tablets and candies; stearic acid component may be animal-derived.' },
  E620: { az: 'Qlutamin turşusu', en: 'Glutamic acid', cat: 'tamgücləndirici', halal: 0, risk: 1, descAz: 'Dad gücləndiricidir; həssas insanlarda baş ağrısı və susuzluq hissi yarada bilər.', descEn: 'Flavor enhancer; may trigger headache or thirst in sensitive people.' },
  E621: { az: 'Mononatrium qlutamat (MSG)', en: 'Monosodium glutamate (MSG)', cat: 'tamgücləndirici', halal: 0, risk: 1, descAz: 'Çips, bulyon və hazır şorbalarda dadı gücləndirir; həssas şəxslərdə baş ağrısı və təzyiq dəyişikliyi yarada bilər.', descEn: 'Flavor enhancer in chips and broths; may cause sensitivity or headaches in some individuals.', alias: ['msg', 'glutamate', 'глутамат натрия'] },
  E627: { az: 'Natrium quanilat', en: 'Disodium guanylate', cat: 'tamgücləndirici', halal: 1, risk: 1, descAz: 'Çox vaxt MSG ilə birlikdə işlənir; ət və ya balıq mənşəli ola bildiyi üçün halal baxımından yoxlanmalıdır.', descEn: 'Often paired with MSG; may be derived from meat or fish—check source for Halal.', alias: ['guanylate', 'гуанилат натрия'] },
  E631: { az: 'Natrium inosinat', en: 'Disodium inosinate', cat: 'tamgücləndirici', halal: 1, risk: 1, descAz: 'Dad gücləndiricidir; ət və ya balıq ekstraktından alına bildiyi üçün halal və vegan qidalanmada şübhəlidir.', descEn: 'Flavor enhancer that may be derived from meat or fish; doubtful for Halal and vegan diets.', alias: ['inosinate', 'инозинат натрия'] },
  E635: { az: 'Natrium 5-ribonukleotid', en: 'Disodium 5’-ribonucleotides', cat: 'tamgücləndirici', halal: 1, risk: 1, descAz: 'E627 və E631 qarışığıdır; heyvan və ya balıq mənşəli ola bilər.', descEn: 'Blend of E627 and E631; may be meat- or fish-derived.' },
  E901: { az: 'Bal mumu', en: 'Beeswax', cat: 'digər', halal: 0, risk: 0, descAz: 'Arıların hazırladığı təbii mumdur; halal və təhlükəsizdir (vegan deyil).', descEn: 'Natural wax from bees; Halal and safe (not vegan).', alias: ['beeswax', 'пчелиный воск'] },
  E903: { az: 'Karnauba mumu', en: 'Carnauba wax', cat: 'digər', halal: 0, risk: 0, descAz: 'Braziliya palma yarpaqlarından alınan bitki mənşəli mumdur; halal və vegandır.', descEn: 'Plant-based wax from palm leaves; Halal and vegan.', alias: ['carnauba wax'] },
  E904: { az: 'Şellak (həşəratdan)', en: 'Shellac', cat: 'digər', halal: 2, risk: 0, descAz: 'Lak həşəratının ifrazatından alınan parlaq örtükdür. Halal və vegan qidalanmaya uyğun deyil.', descEn: 'Resinous glaze secreted by lac insects. Not suitable for Halal or vegan diets.', alias: ['shellac', 'шеллак'] },
  E920: { az: 'L-sistein', en: 'L-cysteine', cat: 'digər', halal: 1, risk: 0, descAz: 'Un yaxşılaşdırıcıdır; quş lələyi və ya tükdən alına bildiyi üçün sertifikatsız olduqda şübhəlidir.', descEn: 'Flour treatment agent; often derived from poultry feathers or hair—doubtful without Halal certification.', alias: ['cysteine', 'цистеин'] },
  E950: { az: 'Asesulfam K', en: 'Acesulfame K', cat: 'şirinləşdirici', halal: 0, risk: 1, descAz: 'Şəkərdən 200 dəfə şirin süni şirinləşdiricidir; gündəlik qəbul həddini aşmamaq tövsiyə olunur.', descEn: 'Artificial sweetener 200x sweeter than sugar; adhere to daily intake limits.', alias: ['acesulfame', 'ацесульфам'] },
  E951: { az: 'Aspartam', en: 'Aspartame', cat: 'şirinləşdirici', halal: 0, risk: 1, descAz: 'Süni şirinləşdiricidir; fenilketonuriya (PKU) xəstələri üçün qəti qadağandır.', descEn: 'Artificial sweetener; strictly unsafe for people with phenylketonuria (PKU).', alias: ['aspartame', 'аспартам'] },
  E952: { az: 'Siklamat', en: 'Cyclamates', cat: 'şirinləşdirici', halal: 0, risk: 1, descAz: 'Süni şirinləşdiricidir; ABŞ-da qadağandır, digər ölkələrdə məhdud dozada icazə verilir.', descEn: 'Artificial sweetener banned in the US and restricted in other regions.', alias: ['cyclamate', 'цикламат'] },
  E954: { az: 'Sakxarin', en: 'Saccharin', cat: 'şirinləşdirici', halal: 0, risk: 1, descAz: 'Ən qədim süni şirinləşdiricilərdən biridir; həssas şəxslərdə mədə narahatlığı yarada bilər.', descEn: 'Artificial sweetener; may cause mild digestive upset in sensitive people.', alias: ['saccharin', 'сахарин'] },
  E955: { az: 'Sukraloza', en: 'Sucralose', cat: 'şirinləşdirici', halal: 0, risk: 1, descAz: 'Kalorisiz süni şirinləşdiricidir; yüksək temperaturda bişirilməsi məsləhət görülmür.', descEn: 'Zero-calorie artificial sweetener; avoid heating at high temperatures.', alias: ['sucralose', 'сукралоза'] },
  E960: { az: 'Steviol qlikozidlər (Stevia)', en: 'Steviol glycosides (Stevia)', cat: 'şirinləşdirici', halal: 0, risk: 0, descAz: 'Steviya bitkisinin yarpaqlarından alınan təbii şirinləşdiricidir; qan şəkərini qaldırmır.', descEn: 'Natural plant-based sweetener from stevia leaves; does not spike blood sugar.', alias: ['stevia', 'стевия'] },
  E960a: { az: 'Steviol qlikozidlər (Steviya ekstraktı)', en: 'Steviol glycosides from Stevia', cat: 'şirinləşdirici', halal: 0, risk: 0, descAz: 'Bitki mənşəli təbii steviya şirinləşdiricisidir, diabet xəstələri üçün uyğundur.', descEn: 'Natural plant-extracted stevia sweetener; suitable for diabetics.', alias: ['stevia'] },
  E965: { az: 'Maltitol', en: 'Maltitol', cat: 'şirinləşdirici', halal: 0, risk: 1, descAz: 'Şəkər spirtidir; qan şəkərinə qismən təsir edir və çox miqdarda köp yarada bilər.', descEn: 'Sugar alcohol; partially impacts blood sugar and may cause bloating in excess.', alias: ['maltitol', 'мальтит'] },
  E966: { az: 'Laktitol (süddən)', en: 'Lactitol (milk-derived)', cat: 'şirinləşdirici', halal: 0, risk: 1, descAz: 'Süd şəkərindən (laktozadan) alınır; laktoza dözümsüzlüyü olanlar diqqət etməlidir.', descEn: 'Derived from milk sugar (lactose); avoid if lactose intolerant.', alias: ['lactitol'] },
  E967: { az: 'Ksilitol', en: 'Xylitol', cat: 'şirinləşdirici', halal: 0, risk: 1, descAz: 'Ağcaqayın və ya qarğıdalıdan alınan şəkər spirtidir; dişlər üçün faydalıdır, lakin çoxu işlədici təsir göstərir.', descEn: 'Sugar alcohol beneficial for teeth, but excess intake has a laxative effect.', alias: ['xylitol', 'ксилит'] },
  E968: { az: 'Eritritol', en: 'Erythritol', cat: 'şirinləşdirici', halal: 0, risk: 0, descAz: 'Kalorisiz təbii şəkər spirtidir; digər poliollarla müqayisədə həzmə daha yaxşı dözülür.', descEn: 'Zero-calorie sugar alcohol better tolerated by digestion than other polyols.', alias: ['erythritol', 'эритрит'] },
  E1105: { az: 'Lizozim (yumurtadan)', en: 'Lysozyme (egg-derived)', cat: 'digər', halal: 1, risk: 0, descAz: 'Yumurta ağından alınan fermentdir; yumurta allergiyası olanlar və veganlar üçün uyğun deyil.', descEn: 'Enzyme derived from egg white; unsuitable for egg allergy and vegans.', alias: ['lysozyme', 'лизоцим'] },
  E1200: { az: 'Polidekstroza', en: 'Polydextrose', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Aşağı kalorili həll olan pəhriz lifidir, təhlükəsizdir.', descEn: 'Low-calorie soluble dietary fiber; safe.' },
  E1404: { az: 'Oksidləşmiş nişasta', en: 'Oxidized starch', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Qarğıdalı, kartof və ya buğdadan alınan modifikasiya olunmuş nişastadır.', descEn: 'Modified plant starch used as a thickener; safe.' },
  E1412: { az: 'Distarx fosfat', en: 'Distarch phosphate', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Sous və yoqurtlarda qatılıq verən bitki mənşəli modifikasiya olunmuş nişastadır.', descEn: 'Plant-based modified starch thickener in sauces and yogurts; safe.' },
  E1422: { az: 'Asetilləşdirilmiş distarx adipat', en: 'Acetylated distarch adipate', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'İstiliyə davamlı bitki mənşəli modifikasiya olunmuş nişastadır, təhlükəsizdir.', descEn: 'Heat-stable plant-based modified starch; safe.' },
  E1442: { az: 'Hidroksipropil distarx fosfat', en: 'Hydroxypropyl distarch phosphate', cat: 'qatılaşdırıcı', halal: 0, risk: 0, descAz: 'Bitki mənşəli qatılaşdırıcı nişastadır, təhlükəsizdir.', descEn: 'Plant-derived modified starch thickener; safe.' },
};

// Geri uyğunluq üçün sadələşdirilmiş lüğət
export const ECODES: Record<string, [string, string, number, number]> = Object.fromEntries(
  Object.entries(ECODE_DB).map(([k, v]) => [k, [v.az, v.cat, v.halal, v.risk]])
);

export const rangeCat = (n: number) => (n < 200 ? 'boya' : n < 300 ? 'qoruyucu' : n < 400 ? 'antioksidant' : n < 500 ? 'qatılaşdırıcı' : n < 600 ? 'turşuluq' : n < 700 ? 'tamgücləndirici' : n >= 1400 ? 'qatılaşdırıcı' : 'digər');
export const CAT_GLYPH: Record<string, string> = { boya: 'palette-outline', qoruyucu: 'flask-outline', antioksidant: 'shield-check-outline', turşuluq: 'flask-round-bottom-outline', emulqator: 'molecule', qatılaşdırıcı: 'cube-outline', şirinləşdirici: 'spoon-sugar', tamgücləndirici: 'molecule', digər: 'test-tube' };


// ---- İngilis dili adları (UI göstəriciləri üçün) ----
export const ALLERGEN_NAMES_EN: Record<string, string> = {
  milk: 'Milk',
  eggs: 'Eggs',
  peanuts: 'Peanuts',
  nuts: 'Tree nuts',
  soy: 'Soy',
  fish: 'Fish',
  sesame: 'Sesame',
  shellfish: 'Shellfish',
  mustard: 'Mustard',
  celery: 'Celery',
  sulphites: 'Sulphites',
  lupin: 'Lupin',
  gluten: 'Gluten',
};

export const UNWANTED_NAMES_EN: Record<string, string> = {
  palm: 'Palm oil',
  hydro: 'Trans fat (hydrogenated)',
  sugar: 'Added sugar / syrup',
  sweet: 'Artificial sweeteners',
  msg: 'MSG (glutamate)',
  color: 'Artificial colors',
  preserv: 'Preservatives',
  nitr: 'Nitrite / nitrate',
  caf: 'Caffeine / stimulants',
  eadd: 'All E-additives',
};

export const ECODE_CAT_EN: Record<string, string> = {
  boya: 'color',
  qoruyucu: 'preservative',
  antioksidant: 'antioxidant',
  'turşuluq': 'acidity regulator',
  emulqator: 'emulsifier',
  'qatılaşdırıcı': 'thickener',
  'şirinləşdirici': 'sweetener',
  'tamgücləndirici': 'flavor enhancer',
  'digər': 'other',
};

export const allergenName = (k: string, lang: 'az' | 'en' = 'az') =>
  lang === 'en' ? ALLERGEN_NAMES_EN[k] || ALLERGENS[k]?.name || k : ALLERGENS[k]?.name || k;

export const unwantedName = (k: string, lang: 'az' | 'en' = 'az') =>
  lang === 'en' ? UNWANTED_NAMES_EN[k] || UNWANTED[k]?.name || k : UNWANTED[k]?.name || k;

export const ecodeCatName = (cat: string, lang: 'az' | 'en' = 'az') =>
  lang === 'en' ? ECODE_CAT_EN[cat] || cat : cat;
