import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Level, Product, Profile, analyze } from '../engine';
import { useI18n } from '../i18n';
import { Btn, C, Chip, Empty, Group, Ico, IconBtn, ProductRow, S, ST, Seg, T, lvSt } from '../theme';
import { StatBar } from '../visual';

const z = (n: number) => String(n).padStart(2, '0');
const hm = (ts: number) => { const d = new Date(ts); return `${z(d.getDate())}.${z(d.getMonth() + 1)} · ${z(d.getHours())}:${z(d.getMinutes())}`; };
const LEVELS: Level[] = ['green', 'yellow', 'red', 'unknown'];

export function History({ hist, setHist, profile, onOpen }: { hist: any[]; setHist: (h: any[]) => void; profile: Profile; onOpen: (p: Product) => void }) {
  const { lang, t } = useI18n();
  const [q, setQ] = useState(''); const [f, setF] = useState<Level | 'all'>('all');
  const dayLabel = (ts: number) => {
    const d = new Date(ts), now = new Date();
    const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(now) - day(d)) / 86400000);
    return diff === 0 ? t('today') : diff === 1 ? t('yesterday') : diff < 7 ? t('this_week') : t('earlier');
  };
  const rows = useMemo(() => hist.map((h) => ({ ...h, lv: analyze(h.product, profile, lang).level as Level })), [hist, profile, lang]);
  const cnt = (l: Level) => rows.filter((r) => r.lv === l).length;
  const list = rows.filter((r) => r.product.name.toLowerCase().includes(q.toLowerCase()) && (f === 'all' || r.lv === f));
  const groups: { head: string; items: any[] }[] = [];
  list.forEach((r) => { const g = dayLabel(r.ts); const last = groups[groups.length - 1]; if (last && last.head === g) last.items.push(r); else groups.push({ head: g, items: [r] }); });
  return (
    <View style={S.fill}>
      <View style={{ padding: 20, paddingBottom: 8 }}>
        <Text style={T.display}>{t('tab_history')}</Text>
        {rows.length > 0 && <View style={{ marginTop: 14 }}><StatBar parts={LEVELS.map((l) => ({ v: cnt(l), c: ST[lvSt(l)].c }))} /></View>}
        <View style={[S.input, S.row, { marginTop: 14, paddingHorizontal: 12 }]}>
          <Ico name="magnify" size={20} color={C.mute} />
          <TextInput value={q} onChangeText={setQ} placeholder={t('search_product')} placeholderTextColor={C.mute} style={{ flex: 1, marginLeft: 8, fontSize: 15, color: C.ink, height: 48 }} />
          {q ? <Pressable onPress={() => setQ('')} hitSlop={10}><Ico name="close-circle" size={20} color={C.mute} /></Pressable> : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
          <View style={[S.row, { gap: 8 }]}>
            <Chip label={t('total_count', { n: rows.length })} on={f === 'all'} onPress={() => setF('all')} />
            {LEVELS.map((l) => <Chip key={l} label={`${t(`lv_${l}_short` as any)} · ${cnt(l)}`} on={f === l} onPress={() => setF(l)} />)}
          </View>
        </ScrollView>
      </View>
      <FlatList data={groups} keyExtractor={(g) => g.head} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 130 }}
        ListEmptyComponent={<Empty icon="history" title={hist.length ? t('nothing_found') : t('history_empty')} text={hist.length ? t('change_filter') : t('history_empty_sub')} />}
        renderItem={({ item: g }) => (
          <View style={{ marginTop: 16 }}>
            <Text style={[T.over, { marginBottom: 8 }]}>{g.head}</Text>
            <Group>{g.items.map((r) => <ProductRow key={r.id} product={r.product} level={r.lv} sub={`${r.product.brand || t('unknown_brand')} · ${hm(r.ts)}`} onPress={() => onOpen(r.product)} onDel={() => setHist(hist.filter((x) => x.id !== r.id))} />)}</Group>
          </View>
        )} />
    </View>
  );
}

export function Saved({ favs, mine, setMine, setFavs, profile, onAdd, onOpen, onBack, top }: any) {
  const { lang, t } = useI18n();
  const [seg, setSeg] = useState<'fav' | 'mine'>('fav');
  const [sq, setSq] = useState('');
  const ins = useSafeAreaInsets();
  const rawList: Product[] = seg === 'fav' ? favs : mine;
  const list = rawList.filter((p) => p.name.toLowerCase().includes(sq.toLowerCase()) || (p.brand || '').toLowerCase().includes(sq.toLowerCase()));
  return (
    <View style={S.fill}>
      <View style={[S.row, { paddingTop: top + 6, paddingHorizontal: 16, paddingBottom: 8, justifyContent: 'space-between' }]}>
        <IconBtn name="arrow-left" onPress={onBack} /><Text style={[T.strong, { fontSize: 17 }]}>{t('saved_title')}</Text><View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 10, paddingBottom: Math.max(ins.bottom + 24, 40) }} keyboardShouldPersistTaps="handled">
        <Seg items={[['fav', t('favorites', { n: favs.length })], ['mine', t('my_products', { n: mine.length })]]} value={seg} onChange={setSeg} />
        <View style={{ height: 14 }} />
        {rawList.length > 3 && (
          <View style={[S.input, S.row, { marginBottom: 14, paddingHorizontal: 12 }]}>
            <Ico name="magnify" size={20} color={C.mute} />
            <TextInput value={sq} onChangeText={setSq} placeholder={t('search_saved')} placeholderTextColor={C.mute} style={{ flex: 1, marginLeft: 8, fontSize: 15, color: C.ink, height: 48 }} />
            {sq ? <Pressable onPress={() => setSq('')} hitSlop={10}><Ico name="close-circle" size={20} color={C.mute} /></Pressable> : null}
          </View>
        )}
        {seg === 'mine' && <><Text style={[T.sub, { marginBottom: 12 }]}>{t('mine_desc')}</Text><Btn kind="tonal" label={t('add_new_product')} icon="plus" onPress={onAdd} small /><View style={{ height: 14 }} /></>}
        {list.length === 0 && <Empty icon={seg === 'fav' ? 'bookmark-outline' : 'package-variant-closed'} title={seg === 'fav' ? (rawList.length ? t('nothing_found') : t('fav_empty_t')) : (rawList.length ? t('nothing_found') : t('mine_empty_t'))} text={seg === 'fav' ? t('fav_empty_s') : t('mine_empty_s')} />}
        {list.length > 0 && <Group>{list.map((p) => <ProductRow key={p.id} product={p} level={analyze(p, profile, lang).level} sub={p.brand || p.barcode || t('unknown_brand')} onPress={() => onOpen(p)} onDel={() => (seg === 'fav' ? setFavs(favs.filter((x: Product) => x.id !== p.id)) : setMine(mine.filter((x: Product) => x.id !== p.id)))} />)}</Group>}
      </ScrollView>
    </View>
  );
}
