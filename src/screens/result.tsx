import React, { useMemo, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Alert, Pressable, ScrollView, Share, Text, View } from 'react-native';
import { ALL_META, Analysis, Product, Profile, allergenScan, analyze, findAlternatives, fmt, ingredientFlags, quality } from '../engine';
import { CAT_GLYPH, DV, LIM, allergenName, ecodeCatName } from '../data';
import { useI18n } from '../i18n';
import { Badge, Btn, C, Card, Group, Ico, LV_ICON, Row, S, ST, Tabs, Tag, Thumb, T, Label, lvSt } from '../theme';
import { HalalScale, MACRO_COL, MacroBar, NovaMark, NutriMark, Ring, ZoneBar, zoneSt } from '../visual';

export function Result({
  product: p,
  profile,
  profiles = [profile],
  onSelectProfile,
  isFav,
  onFav,
  onBack,
  onOpen,
  onAi,
  onProfile,
  onCompare,
  top,
}: {
  product: Product;
  profile: Profile;
  profiles?: Profile[];
  onSelectProfile?: (id: string) => void;
  isFav: boolean;
  onFav: () => void;
  onBack: () => void;
  onOpen: (p: Product) => void;
  onAi: () => void;
  onProfile: () => void;
  onCompare: () => void;
  top: number;
}) {
  const { lang, t } = useI18n();
  const a: Analysis = useMemo(() => analyze(p, profile, lang), [p, profile, lang]);
  const flags = useMemo(() => ingredientFlags(p, profile, lang), [p, profile, lang]);
  const q = useMemo(() => quality(p, a, lang), [p, a, lang]);
  const sc = useMemo(() => allergenScan(p), [p]);
  const st = lvSt(a.level); const V = ST[st];
  const lvTitle = t(`lv_${a.level}_title` as any);
  const lvSub = t(`lv_${a.level}_sub` as any);
  const [tab, setTab] = useState<'ing' | 'nut' | 'add' | 'hal'>('ing');
  const [openE, setOpenE] = useState<string | null>(null);
  const [alt, setAlt] = useState<any[] | 'load' | null>(null);
  const loadAlt = async () => {
    setAlt('load');
    try { setAlt(await findAlternatives(p, profile, lang)); }
    catch { setAlt(null); Alert.alert(t('alt_offline_title'), t('alt_offline_msg')); }
  };

  const NUT4: [string, 'fat' | 'sat' | 'sugar' | 'salt', readonly number[], number, number][] = [
    [t('nut_fat'), 'fat', LIM.fat, DV.fat, 1],
    [t('nut_sat'), 'sat', LIM.sat, DV.sat, 1],
    [t('nut_sugar'), 'sugar', LIM.sugar, DV.sugar, 1],
    [t('nut_salt'), 'salt', LIM.salt, DV.salt, 2],
  ];

  const HAL_TXT = {
    halal: t('halal_ok'),
    doubt: t('halal_doubt'),
    haram: t('halal_haram'),
    unknown: t('lv_unknown_sub'),
  } as const;

  const issues = a.reasons.filter((r) => r.lvl !== 'info'); const loose = a.reasons.filter((r) => r.lvl === 'info');
  const n = p.nutri; const hasNu = Object.values(n).some((v) => v !== undefined);
  const nRisk = a.ecodes.filter((e) => e.risk).length; const nHal = a.ecodes.filter((e) => e.halal).length;
  const reds = issues.filter((r) => r.lvl === 'red'); const yels = issues.filter((r) => r.lvl === 'yellow');
  const sub = a.level === 'red' ? reds.slice(0, 2).map((r) => r.title).join(' · ') : a.level === 'yellow' ? yels.slice(0, 2).map((r) => r.title).join(' · ') : lvSub;
  const activeName = profile.name?.trim() || t('self_default');
  const familyVerdicts = useMemo(
    () => profiles.map((m) => ({ m, lv: analyze(p, m, lang).level })),
    [p, profiles, lang]
  );
  const share = () => {
    const who = profiles.length > 1 ? ` (${activeName})` : '';
    Share.share({ message: `${p.name}${who}: ${lvTitle}\n${issues.map((r) => `• ${r.title} — ${r.text}`).join('\n')}\n\n${t('share_footer')}` }).catch(() => {});
  };
  const ingMain = flags.slice(0, 3); const ingRest = flags.slice(3);
  const tabs: [string, string][] = [['ing', t('tab_ing')], ['nut', t('tab_nut')], ['add', a.ecodes.length ? t('tab_add_count', { n: a.ecodes.length }) : t('tab_add')], ['hal', t('tab_hal')]];
  const metrics: React.ReactNode[] = [];
  if (p.nutriscore) metrics.push(<Metric key="ns" label="Nutri-Score" cap={t(`ns_${p.nutriscore}` as any)} visual={<NutriMark grade={p.nutriscore} />} />);
  if (p.nova) metrics.push(<Metric key="nv" label="NOVA" cap={t(`nv_${p.nova}` as any)} visual={<NovaMark n={p.nova} />} />);
  if (q) metrics.push(<Metric key="q" label={t('health_score')} cap={q.label} visual={<Ring size={46} stroke={6} pct={q.score / 100} color={ST[lvSt(q.level)].c}><Text style={{ fontWeight: '800', fontSize: 14, color: C.ink }}>{q.score}</Text></Ring>} />);
  if (a.hasIng) metrics.push(<Metric key="e" label={t('e_additives')} cap={a.ecodes.length === 0 ? t('none') : nRisk ? t('risk_attention_count', { n: nRisk }) : t('safe')} visual={<View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: a.ecodes.length === 0 ? ST.ok.soft : nRisk ? ST.warn.soft : C.line2, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontWeight: '800', fontSize: 18, color: a.ecodes.length === 0 ? ST.ok.ink : nRisk ? ST.warn.ink : C.ink }}>{a.ecodes.length}</Text></View>} />);

  const G: Record<string, [string, string]> = { ok: ['#34B36A', '#12713E'], warn: ['#F7B03B', '#D9780A'], bad: ['#F06A5E', '#C0291F'], na: ['#8C9A92', '#56655D'] };
  const glass = { width: 42, height: 42, borderRadius: 21, backgroundColor: '#FFFFFF33', alignItems: 'center' as const, justifyContent: 'center' as const };
  return (
    <View style={S.fill}>
      <ScrollView contentContainerStyle={{ paddingBottom: 56 }}>
        <LinearGradient colors={G[st]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: top + 8, paddingHorizontal: 20, paddingBottom: 62, borderBottomLeftRadius: 34, borderBottomRightRadius: 34 }}>
          <View style={[S.row, { justifyContent: 'space-between' }]}>
            <Pressable onPress={onBack} style={glass} hitSlop={8}><Ico name="arrow-left" size={22} color="#fff" /></Pressable>
            <View style={[S.row, { gap: 8 }]}>
              <Pressable onPress={onCompare} style={glass} hitSlop={8}><Ico name="scale-balance" size={21} color="#fff" /></Pressable>
              <Pressable onPress={share} style={glass} hitSlop={8}><Ico name="share-variant-outline" size={21} color="#fff" /></Pressable>
              <Pressable onPress={onFav} style={glass} hitSlop={8}><Ico name={isFav ? 'bookmark' : 'bookmark-outline'} size={22} color="#fff" /></Pressable>
            </View>
          </View>
          <View style={{ alignItems: 'center', marginTop: 8 }}>
            <View style={{ width: 92, height: 92, borderRadius: 46, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 16, shadowOffset: { width: 0, height: 8 } }}><Ico name={LV_ICON[a.level]} size={54} color={V.c} /></View>
            <Text style={{ fontSize: 30, fontWeight: '800', color: '#fff', letterSpacing: -0.6, marginTop: 14, textAlign: 'center' }}>{lvTitle}</Text>
            <Text style={{ fontSize: 14.5, color: '#FFFFFFE6', marginTop: 4, lineHeight: 20, textAlign: 'center', maxWidth: '90%' }}>{sub}</Text>
          </View>
        </LinearGradient>

        <View style={{ paddingHorizontal: 20 }}>
        <Card style={[S.row, { marginTop: -34 }]}>
          <Thumb uri={p.image} size={64} radius={14} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[T.head, { lineHeight: 22 }]} numberOfLines={2}>{p.name}</Text>
            <Text style={[T.sub, { marginTop: 1 }]} numberOfLines={1}>{[p.brand, p.qty].filter(Boolean).join(' · ') || t('unknown_brand')}</Text>
            {p.barcode ? <Text style={T.cap}>{p.barcode}</Text> : null}
          </View>
        </Card>

        {profiles.length > 1 && (
          <View style={{ marginTop: 16 }}>
            <View style={[S.row, { justifyContent: 'space-between', marginBottom: 8 }]}>
              <Label style={{ marginBottom: 0 }}>{t('family_for_title')}</Label>
              <Pressable onPress={onProfile} hitSlop={8}>
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: C.brand }}>{t('edit_profile')}</Text>
              </Pressable>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {familyVerdicts.map(({ m, lv }) => {
                const isCur = m.id === profile.id;
                const fst = ST[lvSt(lv)];
                const mName = m.name?.trim() || t('self_default');
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => onSelectProfile && onSelectProfile(m.id)}
                    style={[
                      S.row,
                      {
                        paddingVertical: 8,
                        paddingHorizontal: 12,
                        borderRadius: 16,
                        backgroundColor: isCur ? fst.soft : '#fff',
                        borderWidth: isCur ? 1.5 : 1,
                        borderColor: isCur ? fst.c : C.line,
                      },
                    ]}
                  >
                    <View
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 12,
                        backgroundColor: fst.c,
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 8,
                      }}
                    >
                      <Ico name={LV_ICON[lv]} size={14} color="#fff" />
                    </View>
                    <View>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: C.ink }} numberOfLines={1}>
                        {mName}
                      </Text>
                      <Text style={{ fontSize: 11.5, fontWeight: '600', color: fst.ink }} numberOfLines={1}>
                        {t(`lv_${lv}_short` as any)}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {(a.level === 'unknown' || !a.hasIng) && <View style={{ marginTop: 12 }}><Btn kind="primary" icon="text-recognition" label={t('read_ing_ai')} onPress={onAi} small /></View>}

        <View style={{ marginTop: 24 }}>
          <Label>{t('why_title')}</Label>
          {a.checks.length > 0 ? (
            <Group>
              {a.checks.map((c) => {
                const why = issues.filter((r) => r.id === c.id);
                return (
                  <Row key={c.id} icon={c.glyph} tint={ST[c.st].ink} tintBg={ST[c.st].soft} title={c.label}
                    sub={why.length ? why.map((r) => r.text).join('. ') : undefined}
                    right={<Badge st={c.st} label={c.short} />} />
                );
              })}
            </Group>
          ) : (
            <Group><Row icon="account-cog-outline" title={t('profile_empty_row')} sub={t('profile_empty_row_sub')} chevron onPress={onProfile} /></Group>
          )}
          {loose.map((r, i) => <View key={i} style={[S.row, { alignItems: 'flex-start', marginTop: 10, paddingHorizontal: 4 }]}><Ico name="information-outline" size={18} color={C.sub} style={{ marginTop: 1 }} /><Text style={[T.cap, { flex: 1, marginLeft: 8 }]}>{r.title}. {r.text}</Text></View>)}
        </View>

        {metrics.length > 0 && <View style={[S.wrap, { gap: 10, marginTop: 24 }]}>{metrics}</View>}

        <View style={{ marginTop: 28 }}><Tabs items={tabs} value={tab} onChange={setTab} /></View>
        <View style={{ height: 18 }} />

        {tab === 'ing' && (
          <View>
            {(a.hasIng || sc.contains.length > 0) && (
              <>
                <Label>{t('allergens')}</Label>
                {sc.contains.length === 0 && sc.traces.length === 0
                  ? <Card style={S.row}><Ico name="check-circle" size={22} color={ST.ok.c} /><Text style={[T.body, { marginLeft: 10, flex: 1 }]}>{t('no_allergens')}</Text></Card>
                  : <View style={S.wrap}>
                    {sc.contains.map((k) => {
                      const hasMine = k === 'gluten' ? profile.gluten : profile.allergens.includes(k);
                      return <Tag key={k} icon={ALL_META[k]?.icon} label={allergenName(k, lang) + (hasMine ? ` · ${t('yours')}` : '')} st="bad" />;
                    })}
                    {sc.traces.map((k) => <Tag key={k} icon={ALL_META[k]?.icon} label={`${allergenName(k, lang)} (${t('traces')})`} st="warn" />)}
                  </View>}
                <View style={{ height: 22 }} />
              </>
            )}
            <Label>{t('ingredients')}</Label>
            {flags.length === 0
              ? <Card><Text style={T.sub}>{t('no_ing_info')}</Text><View style={{ height: 12 }} /><Btn kind="tonal" label={t('read_from_photo')} icon="creation" onPress={onAi} small /></Card>
              : (
                <>
                  <Group>
                    {ingMain.map((f, i) => (
                      <Pressable key={i} onPress={() => f.why && Alert.alert(f.text, f.why)} style={[S.row, { padding: 12 }]}>
                        <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: f.lvl === 'red' ? ST.bad.soft : f.lvl === 'yellow' ? ST.warn.soft : C.line2, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontWeight: '700', fontSize: 13, color: f.lvl === 'red' ? ST.bad.ink : f.lvl === 'yellow' ? ST.warn.ink : C.ink2 }}>{i + 1}</Text></View>
                        <Text style={[T.strong, { flex: 1, marginLeft: 12 }]} numberOfLines={3}>{f.text}</Text>
                        {f.lvl ? <Ico name={f.lvl === 'red' ? ST.bad.icon : ST.warn.icon} size={20} color={f.lvl === 'red' ? ST.bad.c : ST.warn.c} /> : null}
                      </Pressable>
                    ))}
                  </Group>
                  <Text style={[T.cap, { marginTop: 8 }]}>{t('ing_order_note')}</Text>
                  {ingRest.length > 0 && (
                    <View style={[S.wrap, { marginTop: 14, gap: 6 }]}>
                      {ingRest.map((f, i) => (
                        <Pressable key={i} onPress={() => f.why && Alert.alert(f.text, f.why)} style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, backgroundColor: f.lvl === 'red' ? ST.bad.soft : f.lvl === 'yellow' ? ST.warn.soft : '#fff', borderWidth: 1, borderColor: f.lvl === 'red' ? ST.bad.line : f.lvl === 'yellow' ? ST.warn.line : C.line }}>
                          <Text style={{ color: f.lvl === 'red' ? ST.bad.ink : f.lvl === 'yellow' ? ST.warn.ink : C.ink2, fontWeight: f.lvl ? '600' : '400', fontSize: 13.5 }}>{f.text}</Text>
                        </Pressable>
                      ))}
                    </View>
                  )}
                  {flags.some((f) => f.why) && <Text style={[T.cap, { marginTop: 10 }]}>{t('tap_colored_note')}</Text>}
                </>
              )}
          </View>
        )}

        {tab === 'nut' && (
          <View>
            {!hasNu && <Card><Text style={T.sub}>{t('no_nut_info')}</Text><View style={{ height: 12 }} /><Btn kind="tonal" label={t('read_from_photo')} icon="creation" onPress={onAi} small /></Card>}
            {hasNu && (
              <>
                {n.kcal !== undefined && (
                  <Card>
                    <View style={[S.row, { alignItems: 'flex-end', justifyContent: 'space-between' }]}>
                      <View><Text style={T.over}>{t('energy_100g')}</Text><View style={[S.row, { alignItems: 'baseline', marginTop: 2 }]}><Text style={{ fontSize: 34, fontWeight: '800', color: C.ink, letterSpacing: -1 }}>{Math.round(n.kcal)}</Text><Text style={[T.sub, { marginLeft: 4 }]}>{lang === 'en' ? 'kcal' : 'kkal'}</Text></View></View>
                      <Text style={T.cap}>{t('daily_norm_pct', { pct: Math.round((n.kcal / DV.kcal) * 100) })}</Text>
                    </View>
                    {n.fat !== undefined && n.carbs !== undefined && n.protein !== undefined && <View style={{ marginTop: 14 }}><MacroBar fat={n.fat} carbs={n.carbs} protein={n.protein} /></View>}
                  </Card>
                )}
                <View style={{ height: 14 }} />
                <Label>{t('traffic_lights')}</Label>
                <Group>
                  {NUT4.map(([l, k, lim, dv, d]) => {
                    const v = n[k];
                    if (v === undefined) return <Row key={k} title={l} right={<Text style={T.cap}>{t('no_data')}</Text>} />;
                    const z = zoneSt(v, lim[0], lim[1]);
                    return (
                      <View key={k} style={{ padding: 14 }}>
                        <View style={[S.row, { justifyContent: 'space-between' }]}>
                          <Text style={T.strong}>{l}</Text>
                          <View style={S.row}><Text style={{ fontWeight: '700', fontSize: 15, color: C.ink }}>{fmt(v, d, lang)} {lang === 'en' ? 'g' : 'q'}</Text><View style={{ width: 8 }} /><Badge st={z.st} label={t(z.key)} icon={false} /></View>
                        </View>
                        <View style={{ height: 8 }} /><ZoneBar v={v} lo={lim[0]} hi={lim[1]} />
                        <Text style={[T.cap, { marginTop: 4 }]}>{t('daily_norm_pct', { pct: Math.round((v / dv) * 100) })}{k === 'sugar' && v >= 4 ? ` · ${t('sugar_cubes', { n: fmt(v / 4, 1, lang) })}` : ''}</Text>
                      </View>
                    );
                  })}
                </Group>
                {(n.protein !== undefined || n.carbs !== undefined || n.fiber !== undefined) && (
                  <>
                    <View style={{ height: 14 }} />
                    <Card>
                      {([[t('nut_protein'), 'protein', DV.protein, MACRO_COL.protein], [t('nut_carbs'), 'carbs', DV.carbs, MACRO_COL.carbs], [t('nut_fiber'), 'fiber', DV.fiber, '#8B5CF6']] as const).map(([l, k, dv, c], i, arr) => {
                        const v = n[k]; if (v === undefined) return null;
                        return <View key={k} style={{ marginBottom: i < arr.length - 1 ? 14 : 0 }}><View style={[S.row, { justifyContent: 'space-between' }]}><Text style={T.strong}>{l}</Text><Text style={T.strong}>{fmt(v, 1, lang)} {lang === 'en' ? 'g' : 'q'} <Text style={T.cap}>· {Math.round((v / dv) * 100)}%</Text></Text></View><View style={{ height: 6, borderRadius: 3, backgroundColor: C.line2, marginTop: 8 }}><View style={{ height: 6, borderRadius: 3, width: `${Math.min(v / dv, 1) * 100}%`, backgroundColor: c }} /></View></View>;
                      })}
                    </Card>
                  </>
                )}
                <Text style={[T.cap, { marginTop: 10 }]}>{t('nut_daily_note')}</Text>
              </>
            )}
          </View>
        )}

        {tab === 'add' && (
          <View>
            {a.ecodes.length === 0
              ? <Card style={S.row}><Ico name={a.hasIng ? 'check-circle' : 'help-circle'} size={22} color={a.hasIng ? ST.ok.c : ST.na.c} /><Text style={[T.body, { flex: 1, marginLeft: 10 }]}>{a.hasIng ? t('ecodes_none_ing') : t('ecodes_none_noing')}</Text></Card>
              : (
                <>
                  <Text style={[T.sub, { marginBottom: 4 }]}>
                    {t('additives_summary', {
                      total: a.ecodes.length,
                      risk: nRisk ? t('additives_risk_part', { n: nRisk }) : '',
                      halal: nHal ? t('additives_halal_part', { n: nHal }) : '',
                    })}
                  </Text>
                  <Text style={[T.cap, { marginBottom: 12 }]}>{t('tap_ecode_note')}</Text>
                  <Group>
                    {[...a.ecodes].sort((x, y) => (y.risk + y.halal * 2) - (x.risk + x.halal * 2)).map((e) => {
                      const isOpen = openE === e.code;
                      return (
                        <Row
                          key={e.code}
                          icon={CAT_GLYPH[e.cat] || 'test-tube'}
                          tint={e.halal === 2 ? ST.bad.ink : e.risk ? ST.warn.ink : C.ink2}
                          tintBg={e.halal === 2 ? ST.bad.soft : e.risk ? ST.warn.soft : C.line2}
                          title={`${e.code} · ${e.name}`}
                          sub={`${ecodeCatName(e.cat, lang)}${e.halal === 2 ? t('additive_haram_sub') : e.halal === 1 ? t('additive_halal_sub') : ''}${e.risk ? t('additive_risk_sub') : ''}`}
                          onPress={() => setOpenE(isOpen ? null : e.code)}
                          right={
                            <View style={[S.row, { gap: 6 }]}>
                              {e.halal === 2 ? (
                                <Badge st="bad" label={t('halal_haram_short')} icon={false} />
                              ) : e.halal === 1 ? (
                                <Badge st="na" label={t('halal_suspicious_tag')} icon={false} />
                              ) : e.risk ? (
                                <Badge st="warn" label={t('attention_tag')} icon={false} />
                              ) : (
                                <Ico name="check-circle" size={22} color={ST.ok.c} />
                              )}
                              <Ico name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={C.mute} />
                            </View>
                          }
                        >
                          {isOpen && (
                            <View
                              style={{
                                marginTop: 10,
                                padding: 12,
                                borderRadius: 12,
                                backgroundColor: e.halal === 2 ? ST.bad.soft : e.risk ? ST.warn.soft : C.bg,
                              }}
                            >
                              <Text style={[T.body, { color: C.ink, fontSize: 13.5 }]}>{e.desc}</Text>
                            </View>
                          )}
                        </Row>
                      );
                    })}
                  </Group>
                </>
              )}
          </View>
        )}

        {tab === 'hal' && (
          <Card>
            <View style={[S.row, { marginBottom: 14, justifyContent: 'space-between' }]}><Text style={T.head}>{t('halal_check')}</Text><Text style={T.cap}>{HAL_TXT[a.halal.status]}</Text></View>
            <HalalScale status={a.halal.status} />
            {a.halal.items.length > 0 ? (
              a.halal.items.map((x, i) => <View key={i} style={[S.row, { alignItems: 'flex-start', marginTop: 10 }]}><Ico name="circle-small" size={20} color={C.sub} /><Text style={[T.sub, { flex: 1 }]}>{x}</Text></View>)
            ) : a.halal.status === 'halal' ? (
              <View style={[S.row, { alignItems: 'center', marginTop: 12, backgroundColor: ST.ok.soft, padding: 10, borderRadius: 10 }]}>
                <Ico name="check-circle" size={18} color={ST.ok.c} />
                <Text style={[T.cap, { flex: 1, marginLeft: 8, color: ST.ok.ink, fontWeight: '600' }]}>{t('halal_safe_banner')}</Text>
              </View>
            ) : null}
            <Text style={[T.cap, { marginTop: 14 }]}>{t('halal_disclaimer')}</Text>
          </Card>
        )}

        {a.level !== 'green' && p.cats.length > 0 && (
          <View style={{ marginTop: 28 }}>
            <Label>{t('alternatives')}</Label>
            {alt === null && <Card><Text style={[T.sub, { marginBottom: 12 }]}>{t('alt_sub')}</Text><Btn kind="neutral" label={t('find_alt')} icon="magnify" onPress={loadAlt} small /></Card>}
            {alt === 'load' && <Card><ActivityIndicator color={C.brand} /></Card>}
            {Array.isArray(alt) && alt.length === 0 && <Card><Text style={T.sub}>{t('no_alt')}</Text></Card>}
            {Array.isArray(alt) && alt.length > 0 && (
              <Group>
                {alt.map((x) => (
                  <Pressable key={x.p.id} onPress={() => onOpen(x.p)} style={[S.row, { padding: 12 }]}>
                    <Thumb uri={x.p.image} size={46} /><View style={{ flex: 1, marginLeft: 12 }}><Text style={T.strong} numberOfLines={1}>{x.p.name}</Text><Text style={T.cap} numberOfLines={1}>{x.p.brand || t('no_brand')}</Text></View>
                    <Badge st="ok" label={t('score_unit', { n: x.score })} icon={false} /><Ico name="chevron-right" size={20} color={C.mute} style={{ marginLeft: 4 }} />
                  </Pressable>
                ))}
              </Group>
            )}
          </View>
        )}

        <View style={{ marginTop: 28 }}>
          <Label>{t('data_completeness')}</Label>
          <Card>
            <View style={[S.row, { flexWrap: 'wrap', gap: 10, justifyContent: 'space-between' }]}>
              {([[t('ingredients'), a.hasIng], [t('nut_table'), hasNu], [t('allergens'), p.allergenTags.length > 0 || p.traces.length > 0]] as [string, boolean][]).map(([l, ok]) => (
                <View key={l} style={[S.row, { minWidth: '28%' }]}><Ico name={ok ? 'check-circle' : 'circle-outline'} size={18} color={ok ? ST.ok.c : C.mute} /><Text style={{ marginLeft: 6, fontSize: 13, fontWeight: '600', color: ok ? C.ink : C.sub }} numberOfLines={1}>{l}</Text></View>
              ))}
            </View>
            <Divider2 />
            <View style={[S.row, { alignItems: 'flex-start' }]}>
              <Ico name={p.source === 'off' ? 'database-outline' : p.source === 'ai' ? 'creation' : 'pencil-outline'} size={18} color={C.sub} style={{ marginTop: 1 }} />
              <Text style={[T.cap, { flex: 1, marginLeft: 8 }]}>{p.source === 'off' ? t('src_off') : p.source === 'ai' ? t('src_ai') : t('src_user')}</Text>
            </View>
            {(!a.hasIng || !hasNu) && <View style={{ marginTop: 12 }}><Btn kind="tonal" label={t('missing_read_ai')} icon="creation" onPress={onAi} small /></View>}
          </Card>
        </View>
        <View style={[S.row, { alignItems: 'flex-start', marginTop: 20, paddingHorizontal: 4 }]}>
          <Ico name="shield-alert-outline" size={18} color={C.mute} style={{ marginTop: 1 }} />
          <Text style={[T.cap, { flex: 1, marginLeft: 8, color: C.mute }]}>{t('disclaimer_bottom')}</Text>
        </View>
        </View>
      </ScrollView>
    </View>
  );
}

const Divider2 = () => <View style={{ height: 1, backgroundColor: C.line2, marginVertical: 12 }} />;
const Metric = ({ label, cap, visual }: { label: string; cap: string; visual: React.ReactNode }) => (
  <View style={[S.card, S.row, { flex: 1, minWidth: '45%', padding: 12 }]}>
    {visual}
    <View style={{ flex: 1, marginLeft: 10 }}><Text style={[T.cap, { fontWeight: '700', color: C.sub }]} numberOfLines={1}>{label}</Text><Text style={[T.strong, { marginTop: 2, fontSize: 13.5 }]} numberOfLines={2}>{cap}</Text></View>
  </View>
);
