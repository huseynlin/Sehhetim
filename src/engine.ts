import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { ALLERGENS, ECODE_DB, GLUTEN, HALAL_RULES, LIM, OATS, SUGAR, UNWANTED, VEGAN_RED, VEG_MAYBE, VEG_RED, allergenName, rangeCat, unwantedName } from './data';
import type { Rule } from './data';
import type { Lang } from './i18n';

export type Level = 'green' | 'yellow' | 'red' | 'unknown';
export type St = 'ok' | 'warn' | 'bad' | 'na';
export interface Nutri { kcal?: number; fat?: number; sat?: number; sugar?: number; protein?: number; salt?: number; carbs?: number; fiber?: number }
export interface Product {
  id: string; barcode?: string; name: string; brand?: string; image?: string; qty?: string; ingredients: string;
  allergenTags: string[]; traces: string[]; nutri: Nutri; cats: string[]; source: 'off' | 'ai' | 'user';
  nutriscore?: string; nova?: number; ia?: string[];
}
export interface Profile {
  id: string; done: boolean; name: string; allergens: string[]; diabetes: boolean; gluten: boolean; diet: 'none' | 'lowcal' | 'protein';
  halal: boolean; vegetarian: boolean; vegan: boolean; lactose: boolean; lowsalt: boolean; unwanted: string[];
}
export interface Reason { lvl: 'red' | 'yellow' | 'info'; title: string; text: string; glyph?: string; id?: string }
export interface Check { id: string; label: string; glyph: string; st: St; short: string }
export interface ECode { code: string; name: string; cat: string; halal: number; risk: number; known: boolean; desc: string }
export interface Analysis { level: Level; reasons: Reason[]; checks: Check[]; ecodes: ECode[]; halal: { status: 'halal' | 'doubt' | 'haram' | 'unknown'; items: string[] }; hasIng: boolean }
export const DEFAULT_PROFILE: Profile = { id: 'default', done: false, name: '', allergens: [], diabetes: false, gluten: false, diet: 'none', halal: false, vegetarian: false, vegan: false, lactose: false, lowsalt: false, unwanted: [] };
export const createProfile = (name = '', overrides: Partial<Profile> = {}): Profile => ({
  ...DEFAULT_PROFILE,
  ...overrides,
  id: 'p_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
  done: true,
  name: name.trim(),
});

// ---------- yaddaş ----------
export const load = async <T,>(k: string, d: T): Promise<T> => { try { const v = await AsyncStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
export const save = (k: string, v: any) => AsyncStorage.setItem(k, JSON.stringify(v)).catch(() => {});
export async function loadSecret(k: string): Promise<string> {
  try { const v = await SecureStore.getItemAsync(k); if (v) return v; } catch { /* web və ya mövcud deyil */ }
  const old = await load<string>(k, '');
  if (old) { try { await SecureStore.setItemAsync(k, old); await AsyncStorage.removeItem(k); } catch { /* qalsın */ } }
  return old;
}
export async function saveSecret(k: string, v: string) {
  try { if (v) await SecureStore.setItemAsync(k, v); else await SecureStore.deleteItemAsync(k); await AsyncStorage.removeItem(k).catch(() => {}); }
  catch { save(k, v); }
}

// ---------- mətn ----------
export const fmt = (v: number, d = 1, lang: Lang = 'az') => {
  const s = v.toFixed(d);
  const cleanNum = d ? s.replace(/\.?0+$/, '') : s;
  return lang === 'en' ? cleanNum : cleanNum.replace('.', ',');
};
const MAP: Record<string, string> = { ə: 'e', ü: 'u', ö: 'o', ı: 'i', ş: 's', ç: 'c', ğ: 'g', â: 'a', î: 'i', û: 'u', é: 'e', è: 'e', ê: 'e', à: 'a', ñ: 'n', ä: 'a', ß: 'ss' };
const clean = (s: string) => ' ' + s.toLowerCase().replace(/̇/g, '').replace(/[əüöışçğâîûéèêàñäß]/g, (c) => MAP[c]).replace(/[,;:()[\]{}/.]+/g, ' | ').replace(/[^a-z0-9|Ѐ-ӿ]+/g, ' ').replace(/\be (\d{3,4})\b/g, 'e$1').replace(/\s+/g, ' ').trim() + ' ';
const sc = new Map<string, string>();
const stemOf = (s: string) => { let v = sc.get(s); if (v === undefined) { v = clean(s).trim(); sc.set(s, v); } return v; };
const NEG_PREV = ['sans', 'sin', 'ohne', 'senza', 'без', 'bez'];
const NEG_NEXT = ['free', 'frei', 'gratuit', 'libre', 'без'];

export function find(t: string, stems: string[], o: Partial<Rule> = {}): string | null {
  for (const raw of stems) {
    const ex = raw[0] === '=';
    const s = stemOf(ex ? raw.slice(1) : raw); if (!s) continue;
    const pat = ' ' + s + (ex ? ' ' : '');
    let i = t.indexOf(pat);
    while (i >= 0) {
      const from = i + 1 + s.length;
      const end = ex ? from : (t.indexOf(' ', from) < 0 ? t.length : t.indexOf(' ', from));
      const word = t.slice(i + 1, end);
      const first = word.split(' ')[0];
      const prev = t.slice(0, i).trim().split(' ').pop() || '';
      const next = t.slice(end).trim();
      const nextWord = next.split(' ')[0];
      const skip =
        (word.length > s.length && /(siz|suz)$/.test(word)) ||
        NEG_NEXT.includes(nextWord) || NEG_PREV.includes(prev) ||
        (o.x || []).some((x) => first.startsWith(stemOf(x))) ||
        (o.free || []).some((f) => prev.startsWith(stemOf(f))) ||
        (o.after || []).some((a) => next.startsWith(stemOf(a)));
      if (!skip) return ex ? raw.slice(1) : raw;
      i = t.indexOf(pat, i + 1);
    }
  }
  return null;
}
const hit = (t: string, rules: Rule[]): string | null => { for (const r of rules) { const h = find(t, r.s, r); if (h) return h; } return null; };

export function parseE(raw: string, lang: Lang = 'az'): ECode[] {
  const seen = new Set<string>(); const out: ECode[] = [];
  const re = /(?:^|[^A-Za-z0-9Ѐ-ӿ])(?:[EeЕе]|INS\s?|ins\s?)[\s-]?(\d{3,4})([a-fA-F]?)(?:\s?\(\s?(?:iv|v|i{1,3})\s?\)|(?:iv|v|i{1,3}))?(?![0-9A-Za-z])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(raw))) {
    const off = m[0].length && !/^[EeЕеIi]/.test(m[0]) ? 1 : 0;
    if (/vitamin\s*$/i.test(raw.slice(0, m.index + off))) continue;
    const code = 'E' + m[1] + (m[2] || '').toLowerCase();
    if (seen.has(code)) continue; seen.add(code);
    const entry = ECODE_DB[code] || ECODE_DB['E' + m[1]];
    out.push(entry
      ? { code, name: lang === 'en' ? entry.en : entry.az, cat: entry.cat, halal: entry.halal, risk: entry.risk, known: true, desc: lang === 'en' ? entry.descEn : entry.descAz }
      : {
          code,
          name: lang === 'en' ? 'Not in database' : 'Bazada yoxdur',
          cat: rangeCat(+m[1]),
          halal: 1,
          risk: 0,
          known: false,
          desc: lang === 'en'
            ? 'This additive code is not yet in our local database; verify its source on the package.'
            : 'Bu E-kod hələ yerli bazada yoxdur; qablaşdırma üzərindəki mənbəyini yoxlayın.',
        });
  }
  return out;
}

export function splitIng(s: string): string[] {
  const out: string[] = []; let d = 0, cur = '';
  for (const ch of s.replace(/\s+/g, ' ')) {
    if (ch === '(' || ch === '[') d++;
    if (ch === ')' || ch === ']') d = Math.max(0, d - 1);
    if ((ch === ',' || ch === ';') && d === 0) { if (cur.trim()) out.push(cur.trim()); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim().replace(/\.$/, ''));
  return out;
}

// ---------- analiz ----------
const DEF_AZ: Record<St, string> = { ok: 'Uyğun', warn: 'Diqqət', bad: 'Uyğun deyil', na: 'Bilinmir' };
const DEF_EN: Record<St, string> = { ok: 'Suitable', warn: 'Caution', bad: 'Avoid', na: 'Unknown' };
const norm = (p0: Product): Product => ({ ...p0, ingredients: String(p0.ingredients || ''), allergenTags: p0.allergenTags || [], traces: p0.traces || [], cats: p0.cats || [], nutri: p0.nutri || {}, ia: p0.ia || [] });
const saltOf = (n: Nutri) => n.salt;

const HALAL_EN_MAP: Record<string, string> = {
  'Donuz məhsulu': 'Pork ingredient',
  'Alkoqollu içki': 'Alcoholic beverage',
  'Spirt / alkoqol (miqdarı bəlli deyil)': 'Spirit / alcohol (amount unspecified)',
  'Jelatin (çox vaxt donuz/heyvan mənşəlidir)': 'Gelatin (often pork/animal-derived)',
  'Karmin boyası (həşəratdan)': 'Carmine color (insect-derived)',
  'Heyvan fermenti (pepsin/rennet)': 'Animal enzyme (pepsin/rennet)',
  'Şellak (həşərat mənşəli)': 'Shellac (insect-derived)',
  'L-sistein (tük/lələk mənşəli ola bilər)': 'L-cysteine (may be hair/feather-derived)',
  'Qliserin (heyvan mənşəli ola bilər)': 'Glycerin (may be animal-derived)',
  'Heyvan yağı': 'Animal fat',
  'Ət məhsulu (halal kəsim təsdiqi lazımdır)': 'Meat ingredient (halal slaughter certification required)',
};
const halTxt = (txt: string, lang: Lang) => (lang === 'en' ? HALAL_EN_MAP[txt] || txt : txt);

export function analyze(p0: Product, prof0: Profile, lang: Lang = 'az'): Analysis {
  const en = lang === 'en';
  const DEF = en ? DEF_EN : DEF_AZ;
  const p = norm(p0);
  const prof: Profile = { ...DEFAULT_PROFILE, ...prof0, allergens: prof0.allergens || [], unwanted: prof0.unwanted || [] };
  const t = clean(p.ingredients);
  const hasIng = t.replace(/[| ]/g, '').length >= 10;
  const n = p.nutri; const ec = parseE(p.ingredients, lang);
  const segs = splitIng(p.ingredients).map(clean);
  const R: Reason[] = []; const checks: Check[] = [];
  const info = (title: string, text: string) => R.push({ lvl: 'info', title, text });

  type Add = (lvl: 'red' | 'yellow' | 'info', title: string, text: string) => void;
  const crit = (id: string, label: string, glyph: string, known: boolean, words: Partial<Record<St, string>>, fn: (add: Add) => void) => {
    const loc: Reason[] = [];
    fn((lvl, title, text) => loc.push({ lvl, title, text, glyph, id }));
    const st: St = loc.some((r) => r.lvl === 'red') ? 'bad' : loc.some((r) => r.lvl === 'yellow') ? 'warn' : known ? 'ok' : 'na';
    R.push(...loc); checks.push({ id, label, glyph, st, short: words[st] || DEF[st] });
  };
  const milk = ALLERGENS.milk; const eggs = ALLERGENS.eggs;
  const milkHit = hit(t, milk.rules) || (p.allergenTags.includes('en:milk') ? (en ? 'milk' : 'süd') : null);
  const eggHit = hit(t, eggs.rules) || (p.allergenTags.includes('en:eggs') ? (en ? 'egg' : 'yumurta') : null);
  const fishHit = hit(t, ALLERGENS.fish.rules) || hit(t, ALLERGENS.shellfish.rules);
  const meatHit = hit(t, VEG_RED);

  // allergiyalar
  for (const k of prof.allergens) {
    const a = ALLERGENS[k]; if (!a) continue;
    const nm = allergenName(k, lang);
    crit('al_' + k, nm, a.icon, hasIng, en ? { ok: 'None', warn: 'Traces', bad: 'Present' } : { ok: 'Yoxdur', warn: 'İzləri', bad: 'Var' }, (add) => {
      const h = hit(t, a.rules); const tag = a.tags.some((x) => p.allergenTags.includes(x));
      const code = (a.codes || []).find((c) => ec.some((e) => e.code === c));
      const maybe = !h && !tag && !code && a.maybe && segs.some((sg) => find(sg, a.maybe!.s) && !find(sg, a.maybe!.not));
      if (h) add('red', en ? `Contains ${nm}` : `${nm} var`, en ? `Found «${h}» in ingredients` : `Tərkibdə «${h}» tapıldı`);
      else if (code) add('red', en ? `Contains ${nm}` : `${nm} var`, en ? `Additive ${code} contains ${nm.toLowerCase()}` : `${code} qatqısı ${nm.toLowerCase()} ehtiva edir`);
      else if (tag) add('red', en ? `Contains ${nm}` : `${nm} var`, en ? 'Declared in manufacturer allergen list' : 'İstehsalçının allergen siyahısında göstərilib');
      else if (maybe) add('yellow', en ? `May contain ${nm}` : `${nm} ola bilər`, en ? 'Lecithin / sauce often derived from this allergen' : a.maybe!.why);
      else if (a.tags.some((x) => p.traces.includes(x))) add('yellow', en ? `Traces of ${nm}` : `${nm} izləri`, en ? 'Manufacturer warning: may come into contact during production' : 'İstehsalçı xəbərdarlığı: istehsal zamanı təmasda ola bilər');
    });
  }
  if (prof.gluten) crit('gluten', en ? 'Gluten' : 'Qlüten', 'barley', hasIng, en ? { ok: 'None', warn: 'Doubtful', bad: 'Present' } : { ok: 'Yoxdur', warn: 'Şübhəli', bad: 'Var' }, (add) => {
    const h = hit(t, GLUTEN);
    if (h) add('red', en ? 'Contains gluten' : 'Qlüten var', en ? `Found «${h}» in ingredients` : `Tərkibdə «${h}» tapıldı`);
    else if (p.allergenTags.includes('en:gluten')) add('red', en ? 'Contains gluten' : 'Qlüten var', en ? 'Declared in manufacturer allergen list' : 'İstehsalçının allergen siyahısında göstərilib');
    else if (find(t, OATS.s)) add('yellow', en ? 'Contains oats' : 'Yulaf var', en ? 'Oats may be cross-contaminated with gluten — check for certified gluten-free label' : 'Yulaf qlütenlə çirklənə bilər — «qlütensiz» sertifikatına baxın');
    else if (p.traces.includes('en:gluten')) add('yellow', en ? 'Traces of gluten' : 'Qlüten izləri', en ? 'Manufacturer warning: may come into contact during production' : 'İstehsalçı xəbərdarlığı: istehsal zamanı təmasda ola bilər');
  });
  if (prof.lactose && !prof.allergens.includes('milk')) crit('lactose', en ? 'Lactose' : 'Laktoza', 'cheese', hasIng, en ? { ok: 'None', warn: 'Possible', bad: 'Present' } : { ok: 'Yoxdur', warn: 'Ola bilər', bad: 'Var' }, (add) => {
    if (/(laktozsuz|laktoz free|lactose free|bez laktoz|без лактоз|sans lactose|sin lactosa|laktosefrei)/.test(t)) return;
    const lac = find(t, ['laktoz', 'lactose', 'лактоз', 'whey', 'сыворот', 'molke']);
    if (lac) add('red', en ? 'Contains lactose' : 'Laktoza var', en ? `Found «${lac}» in ingredients` : `Tərkibdə «${lac}» tapıldı`);
    else if (milkHit) add('yellow', en ? 'Contains dairy' : 'Süd məhsulu var', en ? `Found «${milkHit}» — may contain lactose` : `Tərkibdə «${milkHit}» tapıldı — laktoza ola bilər`);
  });
  if (prof.diabetes) crit('diabetes', en ? 'Diabetes' : 'Diabet', 'diabetes', n.sugar !== undefined || hasIng, en ? { ok: 'Suitable', warn: 'Caution', bad: 'High sugar' } : { ok: 'Uyğun', warn: 'Diqqət', bad: 'Çox şəkər' }, (add) => {
    const h = find(t, SUGAR.s, SUGAR);
    if (n.sugar !== undefined && n.sugar > 15) add('red', en ? 'High sugar' : 'Şəkər çoxdur', en ? `${fmt(n.sugar, 1, lang)} g sugar per 100 g (≈ ${fmt(n.sugar / 4, 1, lang)} sugar cubes)` : `100 q-da ${fmt(n.sugar, 1, lang)} q şəkər var (≈ ${fmt(n.sugar / 4, 1, lang)} kub qənd)`);
    else if (n.sugar !== undefined && n.sugar > 5) add('yellow', en ? 'Moderate sugar' : 'Orta şəkərli', en ? `${fmt(n.sugar, 1, lang)} g sugar per 100 g — monitor blood glucose` : `100 q-da ${fmt(n.sugar, 1, lang)} q şəkər var — qan şəkərinə diqqət edin`);
    else if (h) add('yellow', en ? 'Added sugar present' : 'Əlavə şəkər var', en ? `Found «${h}» in ingredients` : `Tərkibdə «${h}» tapıldı`);
    if (n.carbs !== undefined && n.carbs > 60) add('yellow', en ? 'High carbohydrates' : 'Karbohidrat çoxdur', en ? `${fmt(n.carbs, 0, lang)} g carbs per 100 g` : `100 q-da ${fmt(n.carbs, 0, lang)} q karbohidrat`);
    if (n.sugar === undefined && !h && hasIng) add('info', en ? 'Sugar amount unknown' : 'Şəkər miqdarı bəlli deyil', en ? 'Checked based on ingredients list only' : 'Yalnız tərkibə əsasən yoxlandı');
  });
  if (prof.lowsalt) crit('lowsalt', en ? 'Low salt' : 'Az duz', 'shaker-outline', saltOf(n) !== undefined, en ? { ok: 'Suitable', warn: 'Moderate salt', bad: 'High salt' } : { ok: 'Uyğun', warn: 'Orta duz', bad: 'Çox duz' }, (add) => {
    const s = saltOf(n); if (s === undefined) return;
    if (s > LIM.salt[1]) add('red', en ? 'High salt' : 'Duz çoxdur', en ? `${fmt(s, 2, lang)} g salt per 100 g (≈ ${Math.round((s / 5) * 100)}% of daily limit)` : `100 q-da ${fmt(s, 2, lang)} q duz var (≈ gündəlik normanın ${Math.round((s / 5) * 100)}%-i)`);
    else if (s > 0.6) add('yellow', en ? 'Moderate-high salt' : 'Duz orta-yüksəkdir', en ? `${fmt(s, 2, lang)} g salt per 100 g` : `100 q-da ${fmt(s, 2, lang)} q duz var`);
  });
  if (prof.diet === 'lowcal') crit('lowcal', en ? 'Low calorie' : 'Az kalorili', 'fire', n.kcal !== undefined, en ? { ok: 'Suitable', warn: 'Caloric', bad: 'High calorie' } : { ok: 'Uyğun', warn: 'Kaloridir', bad: 'Çox kalori' }, (add) => {
    if (n.kcal !== undefined && n.kcal > 400) add('red', en ? 'Very high calorie' : 'Çox kalorilidir', en ? `${Math.round(n.kcal)} kcal per 100 g` : `100 q-da ${Math.round(n.kcal)} kkal`);
    else if (n.kcal !== undefined && n.kcal > 250) add('yellow', en ? 'High calorie' : 'Kalorisi yüksəkdir', en ? `${Math.round(n.kcal)} kcal per 100 g` : `100 q-da ${Math.round(n.kcal)} kkal`);
    if (n.fat !== undefined && n.fat > LIM.fat[1]) add('yellow', en ? 'High fat' : 'Yağ çoxdur', en ? `${fmt(n.fat, 1, lang)} g fat per 100 g` : `100 q-da ${fmt(n.fat, 1, lang)} q yağ`);
  });
  if (prof.diet === 'protein') crit('protein', en ? 'High protein' : 'Yüksək zülal', 'dumbbell', n.protein !== undefined, en ? { ok: 'Suitable', warn: 'Low protein', bad: 'Low protein' } : { ok: 'Uyğun', warn: 'Zülal az', bad: 'Zülal az' }, (add) => {
    if (n.protein !== undefined && n.protein < 6) add('yellow', en ? 'Low protein' : 'Zülal azdır', en ? `Only ${fmt(n.protein, 1, lang)} g protein per 100 g` : `100 q-da cəmi ${fmt(n.protein, 1, lang)} q zülal — yüksək zülal pəhrizinə az uyğundur`);
  });

  // halal
  const hi: string[] = []; let hs = 0;
  const noAlc = /(alkoqolsuz|alkolsuz|alcohol free|non alcoholic|alcohol removed|безалкогол)/.test(t);
  for (const r of HALAL_RULES) {
    const h = find(t, r.r.s, r.r); if (!h) continue;
    if (noAlc && r.sev === 2 && r.txt === 'Alkoqollu içki') {
      hi.push(en ? `Non-alcoholic drink — trace alcohol possible («${h}»)` : `Alkoqolsuz içki — qalıq spirt ola bilər («${h}»)`);
      hs = Math.max(hs, 1); continue;
    }
    hi.push(`${halTxt(r.txt, lang)} («${h}»)`); hs = Math.max(hs, r.sev);
  }
  for (const e of ec) if (e.halal > 0) {
    hi.push(`${e.code} ${e.name}${e.known ? '' : (en ? ' — source unverified' : ' — mənşəyi yoxlanılmayıb')}`);
    hs = Math.max(hs, e.halal);
  }
  const halal: Analysis['halal'] = { status: hs === 2 ? 'haram' : hs === 1 ? 'doubt' : hasIng ? 'halal' : 'unknown', items: hi };
  if (prof.halal) crit('halal', 'Halal', 'star-crescent', hasIng, en ? { ok: 'Suitable', warn: 'Doubtful', bad: 'Haram' } : { ok: 'Uyğun', warn: 'Şübhəli', bad: 'Haram' }, (add) => {
    if (hs === 2) {
      const badE = ec.filter((e) => e.halal === 2).map((e) => `${e.code} (${e.name})`);
      const badTxt = hi.filter((x) => /Donuz|Alkoqollu|Karmin|Şellak|Pork|Alcoholic|Carmine|Shellac/.test(x));
      add('red', en ? 'Not Halal' : 'Halal deyil', [...badTxt, ...badE].join('; ') || hi[0]);
    } else if (hs === 1) add('yellow', en ? 'Halal status doubtful' : 'Halal statusu şübhəlidir', hi.slice(0, 3).join('; ') + (hi.length > 3 ? (en ? ` and ${hi.length - 3} more` : ` və ${hi.length - 3} digər`) : ''));
  });

  // vegetarian / vegan
  const iaHas = (x: string) => (p.ia || []).includes(x);
  const animalE = ec.filter((e) => e.known && e.halal === 1);
  const vegMaybe = hit(t, VEG_MAYBE) || (animalE.length ? animalE.map((e) => e.code).join(', ') : null) || (iaHas('en:maybe-vegetarian') ? (en ? 'OFF analysis' : 'OFF təhlili') : null);
  if (prof.vegetarian && !prof.vegan) crit('vegetarian', 'Vegetarian', 'carrot', hasIng, en ? { ok: 'Suitable', warn: 'Doubtful', bad: 'Contains meat/fish' } : { ok: 'Uyğun', warn: 'Şübhəli', bad: 'Ət/balıq var' }, (add) => {
    if (meatHit || fishHit || iaHas('en:non-vegetarian')) add('red', en ? 'Not vegetarian' : 'Vegetarian deyil', meatHit || fishHit ? (en ? `Found «${meatHit || fishHit}» in ingredients` : `Tərkibdə «${meatHit || fishHit}» tapıldı`) : (en ? 'Database marks product as non-vegetarian' : 'Açıq baza məhsulu vegetarian saymır'));
    else if (vegMaybe) add('yellow', en ? 'May be animal-derived' : 'Heyvan mənşəli ola bilər', en ? `Unverified source: ${vegMaybe}` : `Mənbəyi bəlli olmayan: ${vegMaybe}`);
  });
  if (prof.vegan) crit('vegan', 'Vegan', 'sprout-outline', hasIng, en ? { ok: 'Suitable', warn: 'Doubtful', bad: 'Not vegan' } : { ok: 'Uyğun', warn: 'Şübhəli', bad: 'Vegan deyil' }, (add) => {
    const vr = hit(t, VEGAN_RED);
    const why = meatHit || fishHit || milkHit || eggHit || vr;
    if (why || iaHas('en:non-vegan') || iaHas('en:non-vegetarian')) add('red', en ? 'Not vegan' : 'Vegan deyil', why ? (en ? `Found «${why}» in ingredients` : `Tərkibdə «${why}» tapıldı`) : (en ? 'Database marks product as non-vegan' : 'Açıq baza məhsulu vegan saymır'));
    else if (vegMaybe || iaHas('en:maybe-vegan')) add('yellow', en ? 'May be animal-derived' : 'Heyvan mənşəli ola bilər', en ? `Unverified source: ${vegMaybe || 'OFF analysis'}` : `Mənbəyi bəlli olmayan: ${vegMaybe || 'OFF təhlili'}`);
  });

  // istənilməyənlər
  for (const k of prof.unwanted) {
    const u = UNWANTED[k]; if (!u) continue;
    const unm = unwantedName(k, lang);
    crit('uw_' + k, unm, u.icon, hasIng, en ? { ok: 'None', warn: 'Present', bad: 'Present' } : { ok: 'Yoxdur', warn: 'Var', bad: 'Var' }, (add) => {
      let found = '';
      if (k === 'eadd') found = ec.map((e) => e.code).join(', ');
      else {
        const h = hit(t, u.rules); const codes = u.codes ? ec.filter(u.codes).map((e) => e.code) : [];
        const o = k === 'palm' && iaHas('en:palm-oil') && !h ? [en ? 'palm oil' : 'palm yağı'] : [];
        found = [h ? `«${h}»` : '', ...o, codes.join(', ')].filter(Boolean).join(', ');
      }
      if (found) add('yellow', en ? `Contains ${unm}` : `${unm} var`, en ? `In ingredients: ${found}` : `Tərkibdə: ${found}`);
    });
  }

  let level: Level;
  if (R.some((r) => r.lvl === 'red')) level = 'red';
  else if (!hasIng) {
    level = 'unknown';
    info(
      en ? 'No ingredient information' : 'Tərkib məlumatı yoxdur',
      en ? 'For safety, we do not mark this as suitable. Check the physical label or scan it with a photo.' : 'Təhlükəsizlik üçün «uyğundur» demirik. Tərkibi qabdan özünüz yoxlayın və ya şəklini çəkin.'
    );
  }
  else if (R.some((r) => r.lvl === 'yellow')) level = 'yellow';
  else level = 'green';
  return { level, reasons: R, checks, ecodes: ec, halal, hasIng };
}

export interface FilterTag { id: string; glyph: string; label: string }
export const filterTags = (p: Profile, lang: Lang = 'az'): FilterTag[] => {
  const en = lang === 'en';
  const o: FilterTag[] = [];
  p.allergens.forEach((k) => ALLERGENS[k] && o.push({ id: 'a' + k, glyph: ALLERGENS[k].icon, label: allergenName(k, lang) }));
  if (p.gluten) o.push({ id: 'gluten', glyph: 'barley', label: en ? 'Gluten-free' : 'Qlütensiz' });
  if (p.lactose) o.push({ id: 'lactose', glyph: 'cheese', label: en ? 'Lactose-free' : 'Laktozasız' });
  if (p.diabetes) o.push({ id: 'diabetes', glyph: 'diabetes', label: en ? 'Diabetes' : 'Diabet' });
  if (p.lowsalt) o.push({ id: 'lowsalt', glyph: 'shaker-outline', label: en ? 'Low salt' : 'Az duz' });
  if (p.halal) o.push({ id: 'halal', glyph: 'star-crescent', label: 'Halal' });
  if (p.vegan) o.push({ id: 'vegan', glyph: 'sprout-outline', label: 'Vegan' });
  else if (p.vegetarian) o.push({ id: 'veg', glyph: 'carrot', label: 'Vegetarian' });
  if (p.diet === 'lowcal') o.push({ id: 'lowcal', glyph: 'fire', label: en ? 'Low calorie' : 'Az kalorili' });
  if (p.diet === 'protein') o.push({ id: 'protein', glyph: 'dumbbell', label: en ? 'High protein' : 'Yüksək zülal' });
  p.unwanted.forEach((k) => UNWANTED[k] && o.push({ id: 'u' + k, glyph: UNWANTED[k].icon, label: unwantedName(k, lang) }));
  return o;
};

export const ALL_META: Record<string, { name: string; icon: string }> = { ...Object.fromEntries(Object.entries(ALLERGENS).map(([k, a]) => [k, { name: a.name, icon: a.icon }])), gluten: { name: 'Qlüten', icon: 'barley' } };
export function allergenScan(p0: Product): { contains: string[]; traces: string[] } {
  const p = norm(p0); const t = clean(p.ingredients); const ec = parseE(p.ingredients);
  const contains: string[] = []; const traces: string[] = [];
  for (const [k, a] of Object.entries(ALLERGENS)) {
    if (hit(t, a.rules) || a.tags.some((x) => p.allergenTags.includes(x)) || (a.codes || []).some((c) => ec.some((e) => e.code === c))) contains.push(k);
    else if (a.tags.some((x) => p.traces.includes(x))) traces.push(k);
  }
  if (hit(t, GLUTEN) || p.allergenTags.includes('en:gluten')) contains.push('gluten'); else if (p.traces.includes('en:gluten')) traces.push('gluten');
  return { contains, traces };
}
export interface Flag { text: string; lvl: 'red' | 'yellow' | null; why?: string }
export function ingredientFlags(p: Product, prof: Profile, lang: Lang = 'az'): Flag[] {
  const en = lang === 'en';
  return splitIng(p.ingredients || '').map((text) => {
    const t = clean(text); let lvl: Flag['lvl'] = null; let why: string | undefined;
    const set = (l: 'red' | 'yellow', w: string) => { if (lvl !== 'red' && (l === 'red' || !lvl)) { lvl = l; why = w; } };
    const es = parseE(text, lang);
    for (const k of prof.allergens) {
      const a = ALLERGENS[k];
      if (a && (hit(t, a.rules) || (a.codes || []).some((c) => es.some((e) => e.code === c)))) {
        const nm = allergenName(k, lang);
        set('red', en ? `Allergy: ${nm}` : `${nm} allergiyanız var`);
      }
    }
    if (prof.gluten && hit(t, GLUTEN)) set('red', en ? 'Contains gluten' : 'Qlüten var');
    if (prof.lactose && find(t, ['laktoz', 'lactose', 'лактоз', 'whey', 'сыворот'])) set('red', en ? 'Contains lactose' : 'Laktoza var');
    if (prof.halal) {
      for (const r of HALAL_RULES) if (find(t, r.r.s, r.r)) set(r.sev === 2 ? 'red' : 'yellow', halTxt(r.txt, lang));
      es.forEach((e) => e.halal && set(e.halal === 2 ? 'red' : 'yellow', e.halal === 2 ? (en ? `${e.code}: Not Halal` : `${e.code}: Halal deyil`) : (en ? `${e.code}: Halal status doubtful` : `${e.code}: halal statusu şübhəli`)));
    }
    if (prof.vegan || prof.vegetarian) {
      if (hit(t, VEG_RED) || hit(t, ALLERGENS.fish.rules) || hit(t, ALLERGENS.shellfish.rules)) set('red', prof.vegan ? (en ? 'Not vegan' : 'Vegan deyil') : (en ? 'Not vegetarian' : 'Vegetarian deyil'));
      else if (prof.vegan && (hit(t, ALLERGENS.milk.rules) || hit(t, ALLERGENS.eggs.rules) || hit(t, VEGAN_RED))) set('red', en ? 'Not vegan' : 'Vegan deyil');
    }
    if (prof.diabetes && find(t, SUGAR.s, SUGAR)) set('yellow', en ? 'Sugar source (diabetes)' : 'Şəkər mənbəyi (diabet)');
    for (const k of prof.unwanted) {
      const u = UNWANTED[k]; if (!u) continue;
      if (k === 'eadd' ? es.length : hit(t, u.rules) || (u.codes && es.some(u.codes))) set('yellow', (en ? 'Avoided: ' : 'İstəmədiyiniz: ') + unwantedName(k, lang));
    }
    return { text, lvl, why };
  });
}

export function quality(p: Product, a: Analysis, lang: Lang = 'az'): { score: number; label: string; level: Level } | null {
  const en = lang === 'en';
  const n = p.nutri; if ([n.sugar, n.fat, n.kcal, n.salt, n.sat].every((v) => v === undefined)) return null;
  let s = 100; const g = (v: number | undefined, lim: readonly number[], a1: number, a2: number) => { if (v !== undefined) s -= v > lim[1] ? a2 : v > lim[0] ? a1 : 0; };
  g(n.sugar, LIM.sugar, 10, 26); g(n.sat, LIM.sat, 7, 18); g(n.salt, LIM.salt, 6, 18); g(n.kcal, LIM.kcal, 7, 14); g(n.fat, LIM.fat, 3, 8);
  if ((n.protein ?? 0) >= 10) s += 5; if ((n.fiber ?? 0) >= 6) s += 5;
  s -= Math.min(16, a.ecodes.filter((e) => e.risk).length * 4);
  if (find(clean(p.ingredients || ''), UNWANTED.palm.rules[0].s)) s -= 8;
  if (p.nova === 4) s -= 6;
  s = Math.max(5, Math.min(100, Math.round(s)));
  return s >= 75
    ? { score: s, label: en ? 'Good' : 'Yaxşı', level: 'green' }
    : s >= 50
    ? { score: s, label: en ? 'Moderate' : 'Orta', level: 'yellow' }
    : { score: s, label: en ? 'Weak' : 'Zəif', level: 'red' };
}

// ---------- Open Food Facts ----------
const F = 'code,product_name,product_name_az,product_name_en,brands,quantity,image_front_url,image_front_small_url,ingredients_text,ingredients_text_az,ingredients_text_en,ingredients_text_ru,ingredients_text_tr,allergens_tags,traces_tags,nutriments,categories_tags,nutriscore_grade,nova_group,ingredients_analysis_tags';
const H = { 'User-Agent': 'Sehhetim/1.3 (https://github.com/huseynlin/Sehhetim)' };const num = (v: any) => (v === undefined || v === null || v === '' || isNaN(+v) ? undefined : +v);
export function mapOFF(o: any, code?: string, lang: Lang = 'az'): Product {
  const m = o.nutriments || {};
  const sodium = num(m.sodium_100g);
  const ns = String(o.nutriscore_grade || '').toLowerCase();
  const nv = num(o.nova_group);
  const name = lang === 'en'
    ? (o.product_name_en || o.product_name || o.product_name_az || 'Unnamed product')
    : (o.product_name_az || o.product_name || o.product_name_en || 'Adsız məhsul');
  const ingredients = lang === 'en'
    ? (o.ingredients_text_en || o.ingredients_text || o.ingredients_text_az || o.ingredients_text_tr || o.ingredients_text_ru || '')
    : (o.ingredients_text_az || o.ingredients_text || o.ingredients_text_en || o.ingredients_text_ru || o.ingredients_text_tr || '');
  return {
    id: o.code || code || 'x' + Date.now(), barcode: o.code || code, qty: o.quantity || undefined,
    name, brand: (o.brands || '').split(',')[0], image: o.image_front_url || o.image_front_small_url,
    ingredients,
    allergenTags: o.allergens_tags || [], traces: o.traces_tags || [], cats: o.categories_tags || [], source: 'off',
    nutriscore: /^[a-e]$/.test(ns) ? ns : undefined, nova: nv && nv >= 1 && nv <= 4 ? nv : undefined, ia: o.ingredients_analysis_tags || [],
    nutri: { kcal: num(m['energy-kcal_100g']), fat: num(m.fat_100g), sat: num(m['saturated-fat_100g']), sugar: num(m.sugars_100g), protein: num(m.proteins_100g), salt: num(m.salt_100g) ?? (sodium !== undefined ? sodium * 2.5 : undefined), carbs: num(m.carbohydrates_100g), fiber: num(m.fiber_100g) },
  };
}
export class NetError extends Error { kind: 'offline' | 'timeout' | 'server'; constructor(kind: NetError['kind'], msg: string) { super(msg); this.kind = kind; } }
async function get(url: string) {
  const c = new AbortController(); const to = setTimeout(() => c.abort(), 12000);
  let r: Response;
  try { r = await fetch(url, { headers: H, signal: c.signal }); }
  catch (e: any) { throw new NetError(e?.name === 'AbortError' ? 'timeout' : 'offline', String(e?.message || e)); }
  finally { clearTimeout(to); }
  try { return await r.json(); } catch { throw new NetError('server', 'HTTP ' + r.status); }
}
export async function fetchOFF(code: string, lang: Lang = 'az'): Promise<Product | null> {
  const j = await get(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${F}`);
  return j.status === 1 && j.product ? mapOFF(j.product, code, lang) : null;
}
export async function findAlternatives(p: Product, prof: Profile, lang: Lang = 'az'): Promise<{ p: Product; a: Analysis; score: number }[]> {
  for (const c of [...p.cats].reverse().slice(0, 3)) {
    const j = await get(`https://world.openfoodfacts.org/api/v2/search?categories_tags=${encodeURIComponent(c)}&fields=${F}&page_size=40&sort_by=unique_scans_n`);
    const res = (j.products || []).map((x: any) => mapOFF(x, undefined, lang)).filter((x: Product) => x.ingredients && x.name !== 'Adsız məhsul' && x.name !== 'Unnamed product' && x.id !== p.id)
      .map((x: Product) => { const a = analyze(x, prof, lang); return { p: x, a, score: quality(x, a, lang)?.score ?? 0 }; })
      .filter((x: any) => x.a.level === 'green' && x.score > 0)
      .sort((a: any, b: any) => b.score - a.score);
    if (res.length) return res.slice(0, 4);
  }
  return [];
}

// ---------- Süni intellekt: şəkildən oxu ----------
const PROMPT = `Sən qida məhsulu etiketi oxuyucususan. Verilən şəkil(lər)dəki qablaşdırmadan məlumatı DƏQİQ çıxar. YALNIZ JSON qaytar, başqa heç nə yazma:
{"readable":true,"name":"məhsulun adı","brand":"marka","ingredients":"tərkib mətni qablaşdakı kimi, söz-sözə","nutrition_per_100g":{"kcal":null,"fat":null,"sat":null,"carbs":null,"sugar":null,"fiber":null,"protein":null,"salt":null},"allergens":[],"traces":[]}
Qaydalar:
- Tərkibi heç vaxt uydurma və tərcümə etmə, qabda necə yazılıbsa elə yaz (E-kodlar və faizlər daxil). Oxuya bilmirsənsə ingredients="" və readable=false yaz.
- allergens yalnız tərkibdə olanlar; traces "izləri ola bilər / istehsalda istifadə olunub" xəbərdarlığındakılar. Dəyərlər yalnız bunlardan: milk, eggs, peanuts, nuts, soy, fish, sesame, gluten, crustaceans, molluscs, mustard, celery, sulphites, lupin.
- nutrition_per_100g: 100 q (və ya 100 ml) üçün rəqəm. Cədvəl porsiya üçündürsə 100 q-a çevir. Tapılmayanı null yaz. Duz yoxdursa natrium varsa duz = natrium*2.5. kcal üçün kJ deyil, kkal yaz (kJ / 4.184).
- Ad və marka görünmürsə boş string yaz.`;
const TAG: Record<string, string> = { milk: 'en:milk', eggs: 'en:eggs', peanuts: 'en:peanuts', nuts: 'en:nuts', soy: 'en:soybeans', fish: 'en:fish', sesame: 'en:sesame-seeds', gluten: 'en:gluten', crustaceans: 'en:crustaceans', molluscs: 'en:molluscs', mustard: 'en:mustard', celery: 'en:celery', sulphites: 'en:sulphur-dioxide-and-sulphites', lupin: 'en:lupin' };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function anthropic(imgs: string[], key: string): Promise<string> {
  const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({ model: 'claude-sonnet-5-5', max_tokens: 1800, messages: [{ role: 'user', content: [...imgs.map((d) => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: d } })), { type: 'text', text: PROMPT }] }] }) });
  const j = await r.json(); if (j.error) throw new Error(j.error.message);
  return (j.content || []).map((c: any) => c.text || '').join('');
}
async function groq(imgs: string[], key: string): Promise<string> {
  const call = async (m: string) => (await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key },
    body: JSON.stringify({ model: m, temperature: 0, max_tokens: 1800, response_format: { type: 'json_object' }, messages: [{ role: 'user', content: [{ type: 'text', text: PROMPT }, ...imgs.slice(0, 5).map((d) => ({ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + d } }))] }] }) })).json();
  let j = await call('meta-llama/llama-4-scout-17b-16e-instruct');
  if (j.error && /model|found|decommission|exist/i.test(j.error.message || '')) {
    const l = await (await fetch('https://api.groq.com/openai/v1/models', { headers: { authorization: 'Bearer ' + key } })).json();
    const c = (l.data || []).map((x: any) => x.id).find((id: string) => /llama-4|vision/i.test(id)); if (c) j = await call(c);
  }
  if (j.error) throw new Error(j.error.message);
  return j.choices?.[0]?.message?.content || '';
}
async function gemini(imgs: string[], key: string): Promise<string> {
  const body = JSON.stringify({ contents: [{ parts: [{ text: PROMPT }, ...imgs.map((d) => ({ inline_data: { mime_type: 'image/jpeg', data: d } }))] }], generationConfig: { responseMimeType: 'application/json', temperature: 0 } });
  let last = ''; const tried = new Set<string>();
  const run = async (m: string) => {
    tried.add(m);
    const j = await (await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body })).json();
    if (!j.error) { const t = (j.candidates?.[0]?.content?.parts || []).map((x: any) => x.text || '').join(''); if (t) return t; last = 'Empty response'; return ''; }
    last = j.error.message || 'error';
    if (j.error.code === 400 || j.error.code === 403) throw new Error(/key/i.test(last) ? 'Invalid Gemini API key' : last);
    await sleep(700); return '';
  };
  for (const m of ['gemini-flash-latest', 'gemini-flash-lite-latest']) { try { const t = await run(m); if (t) return t; } catch (e: any) { if (/key|açar/i.test(e.message)) throw e; last = e.message; } }
  try {
    const l = await (await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', { headers: { 'x-goog-api-key': key } })).json();
    const ms = (l.models || []).filter((x: any) => /flash/.test(x.name) && !/image|tts|live|audio|thinking|exp/.test(x.name) && (x.supportedGenerationMethods || []).includes('generateContent')).map((x: any) => x.name.replace('models/', '')).filter((n: string) => !tried.has(n)).slice(0, 4);
    for (const m of ms) { const t = await run(m); if (t) return t; }
  } catch (e: any) { if (/key|açar/i.test(e.message)) throw e; }
  throw new Error('Gemini busy: ' + last.slice(0, 70));
}
export const keyCount = (keys: string) => keys.split(/[\s,;]+/).filter((k) => k.length > 15).length;
async function askAI(imgs: string[], keys: string): Promise<string> {
  const list = keys.split(/[\s,;]+/).filter((k) => k.length > 15);
  if (!list.length) throw new Error('No AI key configured');
  const errs: string[] = [];
  for (const k of list) {
    const name = k.startsWith('sk-ant') ? 'Claude' : k.startsWith('gsk_') ? 'Groq' : 'Gemini';
    try { const t = await (name === 'Claude' ? anthropic : name === 'Groq' ? groq : gemini)(imgs, k); if (t) return t; errs.push(name + ': empty response'); }
    catch (e: any) { errs.push(name + ': ' + String(e.message || e).slice(0, 80)); }
  }
  throw new Error(list.length > 1 ? errs.join('\n') : errs[0]);
}
const sane = (v: number | undefined, max: number) => (v === undefined || v < 0 || v > max ? undefined : v);
export function cleanNutri(n: Nutri): Nutri {
  const o: Nutri = { kcal: sane(n.kcal, 950), fat: sane(n.fat, 100), sat: sane(n.sat, 100), carbs: sane(n.carbs, 100), sugar: sane(n.sugar, 100), fiber: sane(n.fiber, 100), protein: sane(n.protein, 100), salt: sane(n.salt, 100) };
  if (o.sat !== undefined && o.fat !== undefined && o.sat > o.fat) o.sat = undefined;
  if (o.sugar !== undefined && o.carbs !== undefined && o.sugar > o.carbs) o.sugar = undefined;
  return o;
}
export async function aiAnalyze(imgs: string[], key: string, base?: Product | null, lang: Lang = 'az'): Promise<Product> {
  const raw = await askAI(imgs, key);
  const a = raw.indexOf('{'), b = raw.lastIndexOf('}');
  if (a < 0 || b < 0) throw new Error(lang === 'en' ? 'Could not parse AI response' : 'AI cavabı başa düşülmədi');
  let d: any; try { d = JSON.parse(raw.slice(a, b + 1)); } catch { throw new Error(lang === 'en' ? 'Could not parse AI response' : 'AI cavabı başa düşülmədi'); }
  const nu = d.nutrition_per_100g || {};
  const tags = (arr: any) => (Array.isArray(arr) ? arr : []).map((x: string) => TAG[x]).filter(Boolean);
  const pick = (x: any, y?: number) => (num(x) !== undefined ? num(x) : y);
  const bn = base?.nutri || {};
  const nutri = cleanNutri({ kcal: pick(nu.kcal, bn.kcal), fat: pick(nu.fat, bn.fat), sat: pick(nu.sat, bn.sat), sugar: pick(nu.sugar, bn.sugar), protein: pick(nu.protein, bn.protein), salt: pick(nu.salt, bn.salt), carbs: pick(nu.carbs, bn.carbs), fiber: pick(nu.fiber, bn.fiber) });
  const ingredients = d.ingredients || base?.ingredients || '';
  if (d.readable === false && !ingredients && Object.values(nutri).every((v) => v === undefined)) {
    throw new Error(lang === 'en' ? 'Label text unreadable. Capture closer in good lighting.' : 'Yazı oxunmadı. Qabı daha yaxından, işıqlı və hərəkətsiz çəkin.');
  }
  return {
    id: base?.id || 'ai' + Date.now(), barcode: base?.barcode, image: base?.image, cats: base?.cats || [], source: 'ai', qty: base?.qty, nutriscore: base?.nutriscore, nova: base?.nova, ia: base?.ia,
    name: d.name || base?.name || (lang === 'en' ? 'Unnamed product' : 'Adsız məhsul'), brand: d.brand || base?.brand, ingredients,
    allergenTags: [...new Set([...(base?.allergenTags || []), ...tags(d.allergens)])], traces: [...new Set([...(base?.traces || []), ...tags(d.traces)])], nutri,
  };
}
