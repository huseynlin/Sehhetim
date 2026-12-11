import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ALL_META, Level, Product, Profile, allergenScan, analyze, fmt, quality } from '../engine';
import { allergenName } from '../data';
import { useI18n } from '../i18n';
import { Badge, Btn, C, Card, Divider, Group, Ico, IconBtn, LV_ICON, Label, LevelBadge, R, S, ST, T, Tag, Thumb, lvSt } from '../theme';
import { NovaMark, NutriMark } from '../visual';

interface HistItem { id: string; product: Product; level: Level; ts: number }

interface CompareProps {
  top: number;
  profile: Profile;
  pair: [Product | null, Product | null];
  onSetPair: (next: [Product | null, Product | null]) => void;
  hist: HistItem[];
  favs: Product[];
  mine: Product[];
  onBack: () => void;
  onScanForSlot: (slot: 0 | 1) => void;
  onAiForSlot: (slot: 0 | 1) => void;
  onLookupCodeForSlot: (code: string, slot: 0 | 1) => Promise<boolean>;
  onOpenResult: (p: Product) => void;
}

const LEVEL_RANK: Record<Level, number> = { green: 3, yellow: 2, unknown: 1, red: 0 };

export function Compare({
  top,
  profile,
  pair,
  onSetPair,
  hist,
  favs,
  mine,
  onBack,
  onScanForSlot,
  onAiForSlot,
  onLookupCodeForSlot,
  onOpenResult,
}: CompareProps) {
  const { lang, t } = useI18n();
  const ins = useSafeAreaInsets();
  const [pickSlot, setPickSlot] = useState<0 | 1 | null>(null);
  const [search, setSearch] = useState('');
  const [manualCode, setManualCode] = useState('');

  const [pA, pB] = pair;
  const aA = useMemo(() => (pA ? analyze(pA, profile, lang) : null), [pA, profile, lang]);
  const aB = useMemo(() => (pB ? analyze(pB, profile, lang) : null), [pB, profile, lang]);
  const qA = useMemo(() => (pA && aA ? quality(pA, aA, lang) : null), [pA, aA, lang]);
  const qB = useMemo(() => (pB && aB ? quality(pB, aB, lang) : null), [pB, aB, lang]);
  const scA = useMemo(() => (pA ? allergenScan(pA) : null), [pA]);
  const scB = useMemo(() => (pB ? allergenScan(pB) : null), [pB]);

  const pool = useMemo(() => {
    const map = new Map<string, Product>();
    for (const h of hist) if (!map.has(h.product.id)) map.set(h.product.id, h.product);
    for (const f of favs) if (!map.has(f.id)) map.set(f.id, f);
    for (const m of mine) if (!map.has(m.id)) map.set(m.id, m);
    const all = Array.from(map.values());
    const q = search.trim().toLowerCase();
    if (!q) return all;
    return all.filter((x) => x.name.toLowerCase().includes(q) || (x.brand || '').toLowerCase().includes(q) || (x.barcode || '').includes(q));
  }, [hist, favs, mine, search]);

  const setSlotProduct = (slot: 0 | 1, prod: Product | null) => {
    const next: [Product | null, Product | null] = [...pair] as [Product | null, Product | null];
    next[slot] = prod;
    onSetPair(next);
  };

  const swapSlots = () => onSetPair([pair[1], pair[0]]);

  // Verdict logic when both products are loaded
  const verdict = useMemo(() => {
    if (!pA || !pB || !aA || !aB) return null;
    const rA = LEVEL_RANK[aA.level];
    const rB = LEVEL_RANK[aB.level];
    if (rA !== rB) {
      const aWins = rA > rB;
      const winP = aWins ? pA : pB;
      const loseP = aWins ? pB : pA;
      const winA = aWins ? aA : aB;
      const loseA = aWins ? aB : aA;
      return {
        winner: aWins ? 0 : 1,
        st: lvSt(winA.level),
        headline: t('cmp_winner_profile', { name: winP.name }),
        detail: t('cmp_reason_better_level', {
          win: winP.name,
          winLv: t(`lv_${winA.level}_short` as any),
          lose: loseP.name,
          loseLv: t(`lv_${loseA.level}_short` as any),
        }),
      };
    }
    const sA = qA?.score;
    const sB = qB?.score;
    if (sA !== undefined && sB !== undefined && Math.abs(sA - sB) >= 3) {
      const aWins = sA > sB;
      const winP = aWins ? pA : pB;
      return {
        winner: aWins ? 0 : 1,
        st: lvSt(aA.level),
        headline: t('cmp_winner_health', { name: winP.name }),
        detail: t('cmp_reason_better_score', {
          win: winP.name,
          sWin: aWins ? sA : sB,
          sLose: aWins ? sB : sA,
        }),
      };
    }
    const tieKey =
      aA.level === 'green'
        ? 'cmp_tie_good'
        : aA.level === 'yellow'
        ? 'cmp_tie_warn'
        : aA.level === 'red'
        ? 'cmp_tie_bad'
        : 'cmp_tie_unknown';
    return {
      winner: null,
      st: lvSt(aA.level),
      headline: t(tieKey),
      detail: '',
    };
  }, [pA, pB, aA, aB, qA, qB, t]);

  const shareComparison = () => {
    if (!pA || !pB || !aA || !aB) return;
    const uG = lang === 'en' ? 'g' : 'q';
    const uK = lang === 'en' ? 'kcal' : 'kkal';
    const lines = [
      t('cmp_share_header'),
      `1) ${pA.name} — ${t(`lv_${aA.level}_title` as any)}${qA ? ` (${qA.score}/100)` : ''}`,
      `2) ${pB.name} — ${t(`lv_${aB.level}_title` as any)}${qB ? ` (${qB.score}/100)` : ''}`,
      verdict ? `\n${verdict.headline}` : '',
      pA.nutri.sugar !== undefined || pB.nutri.sugar !== undefined
        ? `${t('nut_sugar')}: ${pA.nutri.sugar !== undefined ? fmt(pA.nutri.sugar, 1, lang) + ' ' + uG : '—'} vs ${pB.nutri.sugar !== undefined ? fmt(pB.nutri.sugar, 1, lang) + ' ' + uG : '—'}`
        : '',
      pA.nutri.salt !== undefined || pB.nutri.salt !== undefined
        ? `${t('nut_salt')}: ${pA.nutri.salt !== undefined ? fmt(pA.nutri.salt, 2, lang) + ' ' + uG : '—'} vs ${pB.nutri.salt !== undefined ? fmt(pB.nutri.salt, 2, lang) + ' ' + uG : '—'}`
        : '',
      pA.nutri.kcal !== undefined || pB.nutri.kcal !== undefined
        ? `${t('nut_kcal')}: ${pA.nutri.kcal !== undefined ? Math.round(pA.nutri.kcal) + ' ' + uK : '—'} vs ${pB.nutri.kcal !== undefined ? Math.round(pB.nutri.kcal) + ' ' + uK : '—'}`
        : '',
      `\n${t('share_footer')}`,
    ].filter(Boolean);
    Share.share({ message: lines.join('\n') }).catch(() => {});
  };

  const handleManualLookup = async () => {
    if (pickSlot === null || !manualCode.trim()) return;
    const slot = pickSlot;
    const ok = await onLookupCodeForSlot(manualCode, slot);
    if (ok) {
      setManualCode('');
      setPickSlot(null);
    }
  };

  const uG = lang === 'en' ? 'g' : 'q';
  const uKcal = lang === 'en' ? 'kcal' : 'kkal';

  const renderSlotCard = (slot: 0 | 1, prod: Product | null, an: ReturnType<typeof analyze> | null) => {
    const isWin = verdict?.winner === slot;
    if (!prod || !an) {
      return (
        <Pressable
          onPress={() => { setSearch(''); setManualCode(''); setPickSlot(slot); }}
          style={({ pressed }) => [
            S.card,
            {
              flex: 1,
              minHeight: 186,
              padding: 14,
              alignItems: 'center',
              justifyContent: 'center',
              borderStyle: 'dashed',
              borderWidth: 1.5,
              borderColor: C.brand,
              backgroundColor: '#F8FCF9',
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
            <Ico name="plus" size={24} color={C.brandInk} />
          </View>
          <Text style={[T.strong, { marginTop: 10, textAlign: 'center', fontSize: 14 }]}>{t('cmp_pick_product')}</Text>
          <Text style={[T.cap, { marginTop: 3, textAlign: 'center', fontSize: 11.5 }]} numberOfLines={2}>{t('cmp_pick_hint')}</Text>
        </Pressable>
      );
    }

    const st = lvSt(an.level);
    const V = ST[st];
    return (
      <View
        style={[
          S.card,
          {
            flex: 1,
            padding: 12,
            justifyContent: 'space-between',
            borderWidth: isWin ? 1.5 : 1,
            borderColor: isWin ? ST.ok.c : C.line2,
          },
        ]}
      >
        <View>
          <View style={[S.row, { justifyContent: 'space-between', alignItems: 'flex-start' }]}>
            <Thumb uri={prod.image} size={50} radius={12} />
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: V.c, alignItems: 'center', justifyContent: 'center' }}>
              <Ico name={LV_ICON[an.level]} size={16} color="#fff" />
            </View>
          </View>
          <Text style={[T.strong, { marginTop: 10, fontSize: 14, lineHeight: 18 }]} numberOfLines={2}>{prod.name}</Text>
          <Text style={[T.cap, { marginTop: 2, fontSize: 12 }]} numberOfLines={1}>{prod.brand || t('unknown_brand')}</Text>
          <View style={{ marginTop: 8 }}>
            <LevelBadge lv={an.level} />
          </View>
        </View>

        <View style={[S.row, { gap: 6, marginTop: 12 }]}>
          <Pressable
            onPress={() => { setSearch(''); setManualCode(''); setPickSlot(slot); }}
            style={{ flex: 1, height: 32, borderRadius: 10, backgroundColor: C.line2, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: C.ink }} numberOfLines={1}>{t('cmp_change')}</Text>
          </Pressable>
          <Pressable
            onPress={() => onOpenResult(prod)}
            style={{ flex: 1, height: 32, borderRadius: 10, backgroundColor: C.brandSoft, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontSize: 12, fontWeight: '600', color: C.brandInk }} numberOfLines={1}>{t('cmp_details')}</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={S.fill}>
      {/* Top Bar */}
      <View style={[S.row, { paddingTop: top + 6, paddingHorizontal: 16, paddingBottom: 8, justifyContent: 'space-between' }]}>
        <IconBtn name="arrow-left" onPress={onBack} />
        <Text style={[T.strong, { fontSize: 17 }]}>{t('cmp_title')}</Text>
        <View style={[S.row, { gap: 8 }]}>
          {(pA || pB) ? <IconBtn name="swap-horizontal" onPress={swapSlots} /> : null}
          {pA && pB ? <IconBtn name="share-variant-outline" onPress={shareComparison} /> : !(pA || pB) ? <View style={{ width: 40 }} /> : null}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 10, paddingBottom: Math.max(ins.bottom + 36, 56) }}>
        {/* Side-by-Side Product Slots */}
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'stretch' }}>
          {renderSlotCard(0, pA, aA)}
          {renderSlotCard(1, pB, aB)}
        </View>

        {/* Empty / Single-product Prompt */}
        {(!pA || !pB) && (
          <Card style={{ marginTop: 18, alignItems: 'center', paddingVertical: 28, paddingHorizontal: 20 }}>
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: C.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Ico name="scale-balance" size={30} color={C.brandInk} />
            </View>
            <Text style={[T.head, { marginTop: 14, textAlign: 'center' }]}>{t('cmp_empty_state_t')}</Text>
            <Text style={[T.sub, { marginTop: 6, textAlign: 'center' }]}>
              {!pA && !pB ? t('cmp_empty_state_s') : t('cmp_one_selected_s')}
            </Text>
          </Card>
        )}

        {/* Full Side-by-Side Comparison when both products exist */}
        {pA && pB && aA && aB && (
          <>
            {/* Verdict Banner */}
            {verdict && (
              <Card
                style={{
                  marginTop: 18,
                  backgroundColor: ST[verdict.st].soft,
                  borderColor: ST[verdict.st].line,
                  shadowOpacity: 0,
                }}
              >
                <View style={[S.row, { alignItems: 'flex-start' }]}>
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: ST[verdict.st].c, alignItems: 'center', justifyContent: 'center' }}>
                    <Ico name={verdict.winner !== null ? 'trophy-outline' : ST[verdict.st].icon} size={20} color="#fff" />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[T.over, { color: ST[verdict.st].ink, fontSize: 11 }]}>{t('cmp_verdict_title')}</Text>
                    <Text style={[T.strong, { color: ST[verdict.st].ink, marginTop: 2, fontSize: 15 }]}>{verdict.headline}</Text>
                    {verdict.detail ? <Text style={[T.cap, { color: C.ink2, marginTop: 4 }]}>{verdict.detail}</Text> : null}
                  </View>
                </View>
              </Card>
            )}

            {/* Overview Comparison */}
            <Label style={{ marginTop: 24 }}>{t('cmp_overview_sec')}</Label>
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              {/* Profile match row */}
              <CompareRow
                label={t('cmp_profile_match')}
                win={LEVEL_RANK[aA.level] > LEVEL_RANK[aB.level] ? 0 : LEVEL_RANK[aB.level] > LEVEL_RANK[aA.level] ? 1 : null}
                left={
                  <View style={{ alignItems: 'flex-start' }}>
                    <LevelBadge lv={aA.level} />
                    {aA.reasons.filter((r) => r.lvl !== 'info').slice(0, 2).map((r, i) => (
                      <Text key={i} style={[T.cap, { marginTop: 4, fontSize: 11.5 }]} numberOfLines={2}>• {r.title}</Text>
                    ))}
                  </View>
                }
                right={
                  <View style={{ alignItems: 'flex-end' }}>
                    <LevelBadge lv={aB.level} />
                    {aB.reasons.filter((r) => r.lvl !== 'info').slice(0, 2).map((r, i) => (
                      <Text key={i} style={[T.cap, { marginTop: 4, fontSize: 11.5, textAlign: 'right' }]} numberOfLines={2}>• {r.title}</Text>
                    ))}
                  </View>
                }
              />

              {/* Health score row */}
              <Divider />
              <CompareNumRow
                label={t('health_score')}
                valA={qA?.score}
                valB={qB?.score}
                fmtFn={(v) => `${v}/100`}
                subA={qA?.label}
                subB={qB?.label}
                higherBetter
                noData={t('no_data')}
              />

              {/* Nutri-Score */}
              {(pA.nutriscore || pB.nutriscore) && (
                <>
                  <Divider />
                  <CompareRow
                    label="Nutri-Score"
                    win={
                      pA.nutriscore && pB.nutriscore && pA.nutriscore !== pB.nutriscore
                        ? pA.nutriscore < pB.nutriscore
                          ? 0
                          : 1
                        : null
                    }
                    left={pA.nutriscore ? <NutriMark grade={pA.nutriscore} size={34} /> : <Text style={T.cap}>—</Text>}
                    right={pB.nutriscore ? <NutriMark grade={pB.nutriscore} size={34} /> : <Text style={T.cap}>—</Text>}
                  />
                </>
              )}

              {/* NOVA */}
              {(pA.nova || pB.nova) && (
                <>
                  <Divider />
                  <CompareRow
                    label="NOVA"
                    win={pA.nova && pB.nova && pA.nova !== pB.nova ? (pA.nova < pB.nova ? 0 : 1) : null}
                    left={pA.nova ? <NovaMark n={pA.nova} size={34} /> : <Text style={T.cap}>—</Text>}
                    right={pB.nova ? <NovaMark n={pB.nova} size={34} /> : <Text style={T.cap}>—</Text>}
                  />
                </>
              )}

              {/* E-additives */}
              <Divider />
              <CompareNumRow
                label={t('e_additives')}
                valA={aA.hasIng ? aA.ecodes.length : undefined}
                valB={aB.hasIng ? aB.ecodes.length : undefined}
                fmtFn={(v) => String(v)}
                subA={
                  aA.hasIng
                    ? aA.ecodes.filter((e) => e.risk).length > 0
                      ? t('risk_attention_count', { n: aA.ecodes.filter((e) => e.risk).length })
                      : aA.ecodes.length === 0
                      ? t('none')
                      : t('safe')
                    : undefined
                }
                subB={
                  aB.hasIng
                    ? aB.ecodes.filter((e) => e.risk).length > 0
                      ? t('risk_attention_count', { n: aB.ecodes.filter((e) => e.risk).length })
                      : aB.ecodes.length === 0
                      ? t('none')
                      : t('safe')
                    : undefined
                }
                higherBetter={false}
                noData={t('no_data')}
              />

              {/* Halal status */}
              <Divider />
              <CompareRow
                label="Halal"
                win={
                  aA.halal.status !== 'unknown' && aB.halal.status !== 'unknown' && aA.halal.status !== aB.halal.status
                    ? ({ halal: 2, doubt: 1, haram: 0 }[aA.halal.status] > { halal: 2, doubt: 1, haram: 0 }[aB.halal.status] ? 0 : 1)
                    : null
                }
                left={
                  <Badge
                    st={aA.halal.status === 'halal' ? 'ok' : aA.halal.status === 'doubt' ? 'warn' : aA.halal.status === 'haram' ? 'bad' : 'na'}
                    label={aA.halal.status === 'halal' ? t('halal_suitable') : aA.halal.status === 'doubt' ? t('halal_doubt_short') : aA.halal.status === 'haram' ? t('halal_haram_short') : '—'}
                    icon={false}
                  />
                }
                right={
                  <Badge
                    st={aB.halal.status === 'halal' ? 'ok' : aB.halal.status === 'doubt' ? 'warn' : aB.halal.status === 'haram' ? 'bad' : 'na'}
                    label={aB.halal.status === 'halal' ? t('halal_suitable') : aB.halal.status === 'doubt' ? t('halal_doubt_short') : aB.halal.status === 'haram' ? t('halal_haram_short') : '—'}
                    icon={false}
                  />
                }
              />
            </Card>

            {/* Nutrition per 100g Comparison */}
            <Label style={{ marginTop: 24 }}>{t('cmp_nut_sec')}</Label>
            <Card style={{ padding: 0, overflow: 'hidden' }}>
              <CompareNumRow
                label={t('nut_kcal')}
                valA={pA.nutri.kcal}
                valB={pB.nutri.kcal}
                fmtFn={(v) => `${Math.round(v)} ${uKcal}`}
                higherBetter={false}
                noData="—"
              />
              <Divider />
              <CompareNumRow
                label={t('nut_sugar')}
                valA={pA.nutri.sugar}
                valB={pB.nutri.sugar}
                fmtFn={(v) => `${fmt(v, 1, lang)} ${uG}`}
                subA={pA.nutri.sugar !== undefined && pA.nutri.sugar >= 4 ? t('sugar_cubes', { n: fmt(pA.nutri.sugar / 4, 1, lang) }) : undefined}
                subB={pB.nutri.sugar !== undefined && pB.nutri.sugar >= 4 ? t('sugar_cubes', { n: fmt(pB.nutri.sugar / 4, 1, lang) }) : undefined}
                higherBetter={false}
                noData="—"
              />
              <Divider />
              <CompareNumRow
                label={t('nut_salt')}
                valA={pA.nutri.salt}
                valB={pB.nutri.salt}
                fmtFn={(v) => `${fmt(v, 2, lang)} ${uG}`}
                higherBetter={false}
                noData="—"
              />
              <Divider />
              <CompareNumRow
                label={t('nut_fat')}
                valA={pA.nutri.fat}
                valB={pB.nutri.fat}
                fmtFn={(v) => `${fmt(v, 1, lang)} ${uG}`}
                higherBetter={false}
                noData="—"
              />
              <Divider />
              <CompareNumRow
                label={t('nut_sat')}
                valA={pA.nutri.sat}
                valB={pB.nutri.sat}
                fmtFn={(v) => `${fmt(v, 1, lang)} ${uG}`}
                higherBetter={false}
                noData="—"
              />
              <Divider />
              <CompareNumRow
                label={t('nut_protein')}
                valA={pA.nutri.protein}
                valB={pB.nutri.protein}
                fmtFn={(v) => `${fmt(v, 1, lang)} ${uG}`}
                higherBetter
                noData="—"
              />
              <Divider />
              <CompareNumRow
                label={t('nut_fiber')}
                valA={pA.nutri.fiber}
                valB={pB.nutri.fiber}
                fmtFn={(v) => `${fmt(v, 1, lang)} ${uG}`}
                higherBetter
                noData="—"
              />
              <Divider />
              <CompareNumRow
                label={t('nut_carbs')}
                valA={pA.nutri.carbs}
                valB={pB.nutri.carbs}
                fmtFn={(v) => `${fmt(v, 1, lang)} ${uG}`}
                higherBetter={null}
                noData="—"
              />
            </Card>

            {/* Allergens Side-by-Side */}
            {scA && scB && (
              <>
                <Label style={{ marginTop: 24 }}>{t('cmp_allergens_sec')}</Label>
                <Card>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={[T.cap, { fontWeight: '700', marginBottom: 8 }]} numberOfLines={1}>{pA.name}</Text>
                      {scA.contains.length === 0 ? (
                        <Text style={[T.cap, { color: ST.ok.ink }]}>{t('none')}</Text>
                      ) : (
                        <View style={S.wrap}>
                          {scA.contains.map((k) => (
                            <Tag key={k} icon={ALL_META[k]?.icon} label={allergenName(k, lang)} st="bad" />
                          ))}
                        </View>
                      )}
                    </View>
                    <View style={{ width: 1, backgroundColor: C.line2 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={[T.cap, { fontWeight: '700', marginBottom: 8 }]} numberOfLines={1}>{pB.name}</Text>
                      {scB.contains.length === 0 ? (
                        <Text style={[T.cap, { color: ST.ok.ink }]}>{t('none')}</Text>
                      ) : (
                        <View style={S.wrap}>
                          {scB.contains.map((k) => (
                            <Tag key={k} icon={ALL_META[k]?.icon} label={allergenName(k, lang)} st="bad" />
                          ))}
                        </View>
                      )}
                    </View>
                  </View>
                </Card>
              </>
            )}
          </>
        )}
      </ScrollView>

      {/* Slot Product Picker Modal */}
      <Modal visible={pickSlot !== null} animationType="slide" transparent onRequestClose={() => setPickSlot(null)}>
        <View style={{ flex: 1, backgroundColor: '#0F172A88', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: C.bg,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              maxHeight: '86%',
              paddingTop: 18,
              paddingHorizontal: 20,
              paddingBottom: Math.max(ins.bottom + 16, 24),
            }}
          >
            <View style={[S.row, { justifyContent: 'space-between', marginBottom: 14 }]}>
              <Text style={T.head}>
                {t('cmp_select_for', { slot: pickSlot === 0 ? t('cmp_slot_1') : t('cmp_slot_2') })}
              </Text>
              <IconBtn name="close" size={36} onPress={() => setPickSlot(null)} />
            </View>

            {/* Quick scan / AI actions */}
            <View style={[S.row, { gap: 8 }]}>
              <Btn
                kind="primary"
                icon="barcode-scan"
                label={t('feat_scan')}
                small
                style={{ flex: 1 }}
                onPress={() => {
                  const s = pickSlot!;
                  setPickSlot(null);
                  onScanForSlot(s);
                }}
              />
              <Btn
                kind="tonal"
                icon="camera-outline"
                label={t('scan_photo')}
                small
                style={{ flex: 1 }}
                onPress={() => {
                  const s = pickSlot!;
                  setPickSlot(null);
                  onAiForSlot(s);
                }}
              />
            </View>

            {/* Manual barcode input */}
            <View style={[S.row, { gap: 8, marginTop: 10 }]}>
              <View style={[S.input, S.row, { flex: 1, paddingHorizontal: 12, height: 46 }]}>
                <Ico name="keyboard-outline" size={19} color={C.mute} />
                <TextInput
                  value={manualCode}
                  onChangeText={setManualCode}
                  keyboardType="number-pad"
                  placeholder={t('barcode_ph')}
                  placeholderTextColor={C.mute}
                  style={{ flex: 1, marginLeft: 8, fontSize: 14.5, color: C.ink, height: 44 }}
                  onSubmitEditing={handleManualLookup}
                />
              </View>
              <Pressable
                onPress={handleManualLookup}
                style={{
                  width: 46,
                  height: 46,
                  borderRadius: R.ctl,
                  backgroundColor: manualCode ? C.brand : C.line,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ico name="arrow-right" size={20} color={manualCode ? '#fff' : C.mute} />
              </Pressable>
            </View>

            {/* Search existing history / saved */}
            <Label style={{ marginTop: 18 }}>{t('cmp_from_saved_hist')}</Label>
            <View style={[S.input, S.row, { paddingHorizontal: 12, height: 44, marginBottom: 10 }]}>
              <Ico name="magnify" size={19} color={C.mute} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder={t('search_product')}
                placeholderTextColor={C.mute}
                style={{ flex: 1, marginLeft: 8, fontSize: 14.5, color: C.ink, height: 42 }}
              />
              {search ? (
                <Pressable onPress={() => setSearch('')} hitSlop={8}>
                  <Ico name="close-circle" size={18} color={C.mute} />
                </Pressable>
              ) : null}
            </View>

            <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 300 }}>
              {pool.length === 0 ? (
                <Text style={[T.sub, { textAlign: 'center', paddingVertical: 24 }]}>{t('cmp_no_saved_items')}</Text>
              ) : (
                <Group>
                  {pool.map((item) => {
                    const lv = analyze(item, profile, lang).level;
                    const v = ST[lvSt(lv)];
                    return (
                      <Pressable
                        key={item.id}
                        onPress={() => {
                          if (pickSlot !== null) setSlotProduct(pickSlot, item);
                          setPickSlot(null);
                        }}
                        style={({ pressed }) => [S.row, { padding: 11, opacity: pressed ? 0.75 : 1 }]}
                      >
                        <Thumb uri={item.image} size={44} />
                        <View style={{ flex: 1, marginLeft: 10, paddingRight: 8 }}>
                          <Text style={T.strong} numberOfLines={1}>{item.name}</Text>
                          <Text style={T.cap} numberOfLines={1}>{item.brand || item.barcode || t('unknown_brand')}</Text>
                        </View>
                        <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: v.c, alignItems: 'center', justifyContent: 'center' }}>
                          <Ico name={LV_ICON[lv]} size={15} color="#fff" />
                        </View>
                      </Pressable>
                    );
                  })}
                </Group>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function CompareRow({
  label,
  left,
  right,
  win,
}: {
  label: string;
  left: React.ReactNode;
  right: React.ReactNode;
  win: 0 | 1 | null;
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12 }}>
      <View style={{ flex: 1, alignItems: 'flex-start', paddingRight: 6 }}>
        {left}
      </View>
      <View style={{ width: 96, alignItems: 'center', paddingHorizontal: 4 }}>
        <Text style={[T.cap, { fontWeight: '700', textAlign: 'center', color: C.sub }]} numberOfLines={2}>{label}</Text>
        {win !== null && (
          <View style={{ marginTop: 3 }}>
            <Ico name={win === 0 ? 'arrow-left-bold' : 'arrow-right-bold'} size={14} color={ST.ok.c} />
          </View>
        )}
      </View>
      <View style={{ flex: 1, alignItems: 'flex-end', paddingLeft: 6 }}>
        {right}
      </View>
    </View>
  );
}

function CompareNumRow({
  label,
  valA,
  valB,
  fmtFn,
  subA,
  subB,
  higherBetter,
  noData,
}: {
  label: string;
  valA?: number;
  valB?: number;
  fmtFn: (v: number) => string;
  subA?: string;
  subB?: string;
  higherBetter: boolean | null;
  noData: string;
}) {
  let win: 0 | 1 | null = null;
  if (higherBetter !== null && valA !== undefined && valB !== undefined && Math.abs(valA - valB) > 0.04) {
    win = higherBetter ? (valA > valB ? 0 : 1) : (valA < valB ? 0 : 1);
  }

  const renderCell = (val: number | undefined, sub: string | undefined, isWinner: boolean, alignRight: boolean) => {
    if (val === undefined) {
      return <Text style={T.cap}>{noData}</Text>;
    }
    return (
      <View style={{ alignItems: alignRight ? 'flex-end' : 'flex-start' }}>
        <View
          style={{
            paddingHorizontal: isWinner ? 8 : 0,
            paddingVertical: isWinner ? 3 : 0,
            borderRadius: 8,
            backgroundColor: isWinner ? ST.ok.soft : 'transparent',
          }}
        >
          <Text style={{ fontWeight: '700', fontSize: 14, color: isWinner ? ST.ok.ink : C.ink }}>
            {fmtFn(val)}
          </Text>
        </View>
        {sub ? (
          <Text style={[T.cap, { fontSize: 11, marginTop: 2, textAlign: alignRight ? 'right' : 'left' }]} numberOfLines={1}>
            {sub}
          </Text>
        ) : null}
      </View>
    );
  };

  return (
    <CompareRow
      label={label}
      win={win}
      left={renderCell(valA, subA, win === 0, false)}
      right={renderCell(valB, subB, win === 1, true)}
    />
  );
}
