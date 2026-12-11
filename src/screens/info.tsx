import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { ALLERGENS, CAT_GLYPH, ECODE_DB, allergenName, ecodeCatName } from '../data';
import { INFO_TIPS, QUOTES, useI18n } from '../i18n';
import { Badge, Btn, C, Card, Group, Ico, LV_ICON, Row, S, ST, Section, T, Tag, lvSt } from '../theme';
import { NovaMark, NutriScale } from '../visual';

type StatusFilter = 'all' | 'safe' | 'warn' | 'halal';

const CAT_KEYS = [
  'all',
  'boya',
  'qoruyucu',
  'antioksidant',
  'turşuluq',
  'emulqator',
  'qatılaşdırıcı',
  'tamgücləndirici',
  'şirinləşdirici',
  'digər',
] as const;

export function Info() {
  const { lang, t } = useI18n();
  const [q, setQ] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [openCode, setOpenCode] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [openTip, setOpenTip] = useState<number | null>(0);
  const [showOrigPoem, setShowOrigPoem] = useState(false);
  const tips = INFO_TIPS[lang];

  const allEntries = useMemo(() => Object.entries(ECODE_DB), []);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return allEntries.filter(([code, item]) => {
      if (statusFilter === 'safe' && (item.risk !== 0 || item.halal !== 0)) return false;
      if (statusFilter === 'warn' && item.risk !== 1) return false;
      if (statusFilter === 'halal' && item.halal === 0) return false;
      if (catFilter !== 'all' && item.cat !== catFilter) return false;
      if (!term) return true;

      const catLabel = ecodeCatName(item.cat, lang).toLowerCase();
      const aliases = (item.alias || []).join(' ').toLowerCase();
      return (
        code.toLowerCase().includes(term) ||
        item.az.toLowerCase().includes(term) ||
        item.en.toLowerCase().includes(term) ||
        item.cat.toLowerCase().includes(term) ||
        catLabel.includes(term) ||
        aliases.includes(term)
      );
    });
  }, [allEntries, q, statusFilter, catFilter, lang]);

  const isFiltering = q.trim().length > 0 || statusFilter !== 'all' || catFilter !== 'all';
  const visibleList = isFiltering || showAll ? filtered : filtered.slice(0, 8);

  const statusChips: { k: StatusFilter; label: string }[] = [
    { k: 'all', label: t('filter_all_count', { n: allEntries.length }) },
    { k: 'safe', label: t('safe') },
    { k: 'warn', label: t('attention_tag') },
    { k: 'halal', label: t('filter_halal_issues') },
  ];

  const featured = QUOTES[lang].find((item) => item.id === 'nizami') || QUOTES[lang][0];
  const azFeatured = QUOTES.az.find((item) => item.id === 'nizami') || QUOTES.az[0];
  const poemText = lang === 'en' && showOrigPoem ? azFeatured.text : featured.text;
  const poemAuthor = lang === 'en' && showOrigPoem ? azFeatured.author : featured.author;
  const poemSource = lang === 'en' && showOrigPoem ? azFeatured.source : featured.source;

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 130 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 }}>
        <View style={{ flex: 1 }}>
          <Text style={T.display}>{t('info_title')}</Text>
          <Text style={[T.title, { marginTop: 8 }]}>{t('ecode_catalog_title')}</Text>
          <Text style={[T.cap, { marginTop: 2 }]}>{t('tap_ecode_note')}</Text>
        </View>

        <View
          style={{
            flexShrink: 0,
            maxWidth: '58%',
            backgroundColor: C.brandSoft,
            borderRadius: 14,
            paddingVertical: 8,
            paddingHorizontal: 10,
            borderWidth: 1,
            borderColor: C.line,
          }}
        >
          <Text style={{ fontStyle: 'italic', color: C.ink, fontSize: 14, lineHeight: 19.5, textAlign: 'left' }}>
            {poemText}
          </Text>
          <View style={[S.row, { justifyContent: 'space-between', marginTop: 5, gap: 6 }]}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: C.brandInk, flexShrink: 1 }}>
              {poemAuthor}
              {poemSource ? ` · ${poemSource}` : ''}
            </Text>
            {lang === 'en' && (
              <Pressable
                onPress={() => setShowOrigPoem((v) => !v)}
                hitSlop={8}
                style={{
                  paddingHorizontal: 7,
                  height: 20,
                  borderRadius: 10,
                  backgroundColor: '#fff',
                  borderWidth: 1,
                  borderColor: C.line,
                  justifyContent: 'center',
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: '700', color: C.brandInk }}>
                  {showOrigPoem ? 'EN' : 'AZ'}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>

      <View style={{ marginTop: 10 }}>
        <View style={[S.input, S.row, { paddingHorizontal: 11, height: 44 }]}>
          <Ico name="magnify" size={21} color={C.mute} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={t('search_ecode')}
            placeholderTextColor={C.mute}
            autoCapitalize="none"
            style={{ flex: 1, marginLeft: 8, fontSize: 14.5, color: C.ink, height: 42 }}
          />
          {q ? (
            <Pressable onPress={() => setQ('')} hitSlop={10}>
              <Ico name="close-circle" size={20} color={C.mute} />
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }} contentContainerStyle={{ gap: 8 }}>
          {statusChips.map((chip) => {
            const active = statusFilter === chip.k;
            return (
              <Pressable
                key={chip.k}
                onPress={() => setStatusFilter(chip.k)}
                style={{
                  paddingHorizontal: 13,
                  height: 34,
                  borderRadius: 17,
                  justifyContent: 'center',
                  backgroundColor: active ? C.brand : '#fff',
                  borderWidth: 1,
                  borderColor: active ? C.brand : C.line,
                }}
              >
                <Text style={{ fontSize: 13, fontWeight: '600', color: active ? '#fff' : C.ink }}>
                  {chip.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }} contentContainerStyle={{ gap: 8 }}>
          {CAT_KEYS.map((cat) => {
            const active = catFilter === cat;
            const rawLabel = cat === 'all' ? t('filter_all_cats') : ecodeCatName(cat, lang);
            const label = rawLabel[0].toUpperCase() + rawLabel.slice(1);
            return (
              <Pressable
                key={cat}
                onPress={() => setCatFilter(cat)}
                style={{
                  paddingHorizontal: 12,
                  height: 32,
                  borderRadius: 16,
                  justifyContent: 'center',
                  backgroundColor: active ? C.brandSoft : '#fff',
                  borderWidth: 1,
                  borderColor: active ? C.brand : C.line,
                }}
              >
                <Text style={{ fontSize: 12.5, fontWeight: active ? '700' : '500', color: active ? C.brandInk : C.sub }}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ marginTop: 12 }}>
          {visibleList.length === 0 ? (
            <Card>
              <Text style={T.sub}>{t('ecode_not_found')}</Text>
            </Card>
          ) : (
            <Group>
              {visibleList.map(([code, item]) => {
                const isOpen = openCode === code;
                const titleName = lang === 'en' ? item.en : item.az;
                const secondaryName = lang === 'en' ? item.az : item.en;
                const catLabel = ecodeCatName(item.cat, lang);
                const desc = lang === 'en' ? item.descEn : item.descAz;

                return (
                  <Row
                    key={code}
                    icon={CAT_GLYPH[item.cat] || 'test-tube'}
                    tint={item.halal === 2 ? ST.bad.ink : item.risk ? ST.warn.ink : C.ink2}
                    tintBg={item.halal === 2 ? ST.bad.soft : item.risk ? ST.warn.soft : C.line2}
                    title={`${code} · ${titleName}`}
                    sub={`${catLabel[0].toUpperCase() + catLabel.slice(1)} · ${secondaryName}`}
                    onPress={() => setOpenCode(isOpen ? null : code)}
                    right={
                      <View style={[S.row, { gap: 6 }]}>
                        {item.halal === 2 ? (
                          <Badge st="bad" label={t('halal_haram_short')} icon={false} />
                        ) : item.halal === 1 ? (
                          <Badge st="na" label={t('halal_suspicious_tag')} icon={false} />
                        ) : item.risk ? (
                          <Badge st="warn" label={t('attention_tag')} icon={false} />
                        ) : (
                          <Badge st="ok" label={t('safe')} icon={false} />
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
                          backgroundColor: item.halal === 2 ? ST.bad.soft : item.risk ? ST.warn.soft : C.bg,
                        }}
                      >
                        <Text style={[T.body, { color: C.ink, fontSize: 13.5 }]}>{desc}</Text>
                      </View>
                    )}
                  </Row>
                );
              })}
            </Group>
          )}

          {!isFiltering && filtered.length > 8 && (
            <View style={{ marginTop: 10 }}>
              <Btn
                kind="neutral"
                small
                label={showAll ? t('show_less') : t('show_all_ecodes', { n: filtered.length })}
                icon={showAll ? 'chevron-up' : 'chevron-down'}
                onPress={() => setShowAll(!showAll)}
              />
            </View>
          )}
        </View>
      </View>

      <Section title={t('useful_tips')}>
        <Group>
          {tips.map(([ic, title, d], i) => (
            <Row key={title} icon={ic} title={title} onPress={() => setOpenTip(openTip === i ? null : i)} right={<Ico name={openTip === i ? 'chevron-up' : 'chevron-down'} size={22} color={C.mute} />}>
              {openTip === i && <Text style={[T.body, { marginTop: 8, paddingHorizontal: 4, color: C.ink2 }]}>{d}</Text>}
            </Row>
          ))}
        </Group>
      </Section>

      <Section title={t('result_colors')}>
        <Group>
          {(['green', 'yellow', 'red', 'unknown'] as const).map((l) => (
            <Row
              key={l}
              icon={LV_ICON[l]}
              tint="#fff"
              tintBg={ST[lvSt(l)].c}
              title={t(`lv_${l}_title` as any)}
              sub={l === 'green' ? t('lv_green_sub') : l === 'yellow' ? t('color_yellow_sub') : l === 'red' ? t('color_red_sub') : t('lv_unknown_sub')}
            />
          ))}
        </Group>
      </Section>

      <Section title="Nutri-Score" sub={t('nutriscore_sub')}>
        <Card><NutriScale grade="b" /><View style={[S.row, { marginTop: 12, justifyContent: 'space-between' }]}>{(['a', 'b', 'c', 'd', 'e'] as const).map((g) => <Text key={g} style={[T.cap, { flex: 1, textAlign: 'center', fontSize: 11 }]} numberOfLines={1}>{t(`ns_${g}` as any)}</Text>)}</View></Card>
      </Section>

      <Section title={t('nova_title')}>
        <Group>{([1, 2, 3, 4] as const).map((n) => <Row key={n} title={t(`nv_${n}` as any)} right={<NovaMark n={n} size={32} />} />)}</Group>
      </Section>

      <Section title={t('main_allergens')}>
        <View style={S.wrap}>{Object.entries(ALLERGENS).map(([k, a]: any) => <Tag key={k} icon={a.icon} label={allergenName(k, lang)} />)}</View>
      </Section>
    </ScrollView>
  );
}
