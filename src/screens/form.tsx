import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ALL_META, Nutri, Product, cleanNutri } from '../engine';
import { allergenName } from '../data';
import { useI18n } from '../i18n';
import { Btn, C, Card, Group, Ico, IconBtn, IconTile, Label, S, T, Tag } from '../theme';

const Line = ({ l, v, set, kb, ph, unit, last }: { l: string; v: string; set: (t: string) => void; kb?: any; ph?: string; unit?: string; last?: boolean }) => (
  <View style={[S.row, { paddingHorizontal: 14, minHeight: 52, borderBottomWidth: last ? 0 : 1, borderColor: C.line2 }]}>
    <Text numberOfLines={1} style={[T.strong, { minWidth: 80, maxWidth: 115, flexShrink: 0 }]}>{l}</Text>
    <TextInput value={v} onChangeText={set} keyboardType={kb || 'default'} placeholder={ph || '—'} placeholderTextColor={C.mute} style={{ flex: 1, minWidth: 0, textAlign: 'right', fontSize: 15, color: C.ink, height: 50 }} />
    {unit ? <Text style={[T.cap, { marginLeft: 6, minWidth: 28, textAlign: 'left' }]}>{unit}</Text> : null}
  </View>
);
const f = (v?: number) => (v === undefined ? '' : String(v));

export function Form({ init, add, onSubmit, onBack, onAi, top }: any) {
  const { lang, t } = useI18n();
  const [name, setName] = useState(init?.name || ''); const [code, setCode] = useState(init?.code || ''); const [ing, setIng] = useState(init?.ing || '');
  const [nu, setNu] = useState<Record<string, string>>({}); const [keep, setKeep] = useState(true);
  const [ex, setEx] = useState<{ a: string[]; t: string[] }>({ a: [], t: [] });
  const ins = useSafeAreaInsets();
  const uG = lang === 'en' ? 'g' : 'q';
  const uKcal = lang === 'en' ? 'kcal' : 'kkal';
  const NK: [keyof Nutri, string, string][] = [
    ['kcal', t('nut_kcal'), uKcal],
    ['fat', t('nut_fat'), uG],
    ['sat', t('nut_sat'), uG],
    ['carbs', t('nut_carbs'), uG],
    ['sugar', t('nut_sugar'), uG],
    ['fiber', t('nut_fiber'), uG],
    ['protein', t('nut_protein'), uG],
    ['salt', t('nut_salt'), uG],
  ];
  const ai = async () => {
    const p: Product | null = await onAi(); if (!p) return;
    setName(p.name); setIng(p.ingredients); setEx({ a: p.allergenTags, t: p.traces });
    setNu(Object.fromEntries(NK.map(([k]) => [k, f(p.nutri[k])])));
  };
  const n = (v?: string) => { const x = (v || '').trim().replace(',', '.'); return x && !isNaN(+x) ? +x : undefined; };
  const go = () => {
    if (ing.trim().length < 5) return Alert.alert(t('err_ing_empty_t'), t('err_ing_empty_s'));
    const bc = code.replace(/\D/g, '');
    const nutri = cleanNutri(Object.fromEntries(NK.map(([k]) => [k, n(nu[k])])) as Nutri);
    onSubmit({ id: bc || 'm' + Date.now(), barcode: bc || undefined, name: name.trim() || t('unnamed_product'), ingredients: ing, allergenTags: ex.a, traces: ex.t, cats: [], source: 'user', nutri }, keep);
  };
  const tagFor = (tg: string) => Object.entries(ALL_META).find(([k]) => tg.includes(k === 'shellfish' ? 'crustaceans' : k));
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={S.fill}>
      <View style={[S.row, { paddingTop: top + 6, paddingHorizontal: 16, paddingBottom: 8, justifyContent: 'space-between' }]}>
        <IconBtn name="arrow-left" onPress={onBack} /><Text style={[T.strong, { fontSize: 16 }]}>{add ? t('new_product') : t('check_product')}</Text><View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 12, paddingBottom: Math.max(ins.bottom + 90, 110) }} keyboardShouldPersistTaps="handled">
        <Card onPress={ai} style={S.row}>
          <IconTile name="camera-outline" color={C.brandInk} bg={C.brandSoft} size={44} />
          <View style={{ flex: 1, marginLeft: 12 }}><Text style={T.strong}>{t('fill_from_photo')}</Text><Text style={T.cap}>{t('fill_from_photo_sub')}</Text></View>
          <Ico name="chevron-right" size={20} color={C.mute} />
        </Card>
        {(ex.a.length > 0 || ex.t.length > 0) && (
          <View style={{ marginTop: 12 }}>
            <View style={S.wrap}>
              {ex.a.map((tg) => { const entry = tagFor(tg); return entry ? <Tag key={tg} icon={entry[1].icon} label={allergenName(entry[0], lang)} st="bad" /> : null; })}
              {ex.t.map((tg) => { const entry = tagFor(tg); return entry ? <Tag key={'t' + tg} icon={entry[1].icon} label={`${allergenName(entry[0], lang)} (${t('traces')})`} st="warn" /> : null; })}
            </View>
          </View>
        )}

        <Label style={{ marginTop: 24 }}>{t('product_sec')}</Label>
        <Group><View><Line l={t('field_name')} v={name} set={setName} ph={t('field_name_ph')} /><Line l={t('field_barcode')} v={code} set={setCode} kb="number-pad" ph={t('optional')} last /></View></Group>

        <Label style={{ marginTop: 24 }}>{t('ingredients_sec')}</Label>
        <View style={[S.card, { padding: 4 }]}>
          <TextInput value={ing} onChangeText={setIng} multiline placeholder={t('ingredients_ph')} placeholderTextColor={C.mute} style={{ minHeight: 120, padding: 12, fontSize: 15, color: C.ink, textAlignVertical: 'top' }} />
        </View>

        <Label style={{ marginTop: 24 }}>{t('nutri_sec')}</Label>
        <Group><View>{NK.map(([k, l, u], i) => <Line key={k} l={l} unit={u} v={nu[k] || ''} set={(tx) => setNu((o) => ({ ...o, [k]: tx }))} kb="decimal-pad" last={i === NK.length - 1} />)}</View></Group>

        <View style={[S.card, S.row, { marginTop: 24, padding: 14, justifyContent: 'space-between' }]}>
          <View style={{ flex: 1, paddingRight: 10 }}><Text style={T.strong}>{t('save_mine')}</Text><Text style={T.cap}>{t('save_mine_sub')}</Text></View>
          <Switch value={keep} onValueChange={setKeep} trackColor={{ true: C.brand, false: C.line }} thumbColor="#fff" />
        </View>
      </ScrollView>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, paddingBottom: Math.max(ins.bottom, 16), backgroundColor: C.bg, borderTopWidth: 1, borderColor: C.line }}>
        <Btn label={t('btn_check')} icon="shield-check-outline" onPress={go} />
      </View>
    </KeyboardAvoidingView>
  );
}
