import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Level, Profile, analyze, filterTags } from '../engine';
import { HOME_TIPS, useI18n } from '../i18n';
import { Btn, C, Card, Group, Hero, Ico, IconTile, LV_ICON, Logo, ProductRow, R, Row, S, ST, Section, T, Tag, lvSt } from '../theme';
import { StatBar } from '../visual';
import { AddMemberModal, MemberPreset } from './profile';

const LEVELS: Level[] = ['green', 'yellow', 'red', 'unknown'];

const Tile = ({ icon, title, onPress }: any) => (
  <Pressable onPress={onPress} style={({ pressed }) => [S.card, { flex: 1, minWidth: '45%', paddingVertical: 18, paddingHorizontal: 8, alignItems: 'center', opacity: pressed ? 0.85 : 1 }]}>
    <IconTile name={icon} size={50} />
    <Text style={[T.strong, { marginTop: 10, textAlign: 'center', fontSize: 13.5 }]} numberOfLines={2}>{title}</Text>
  </Pressable>
);

export function Home({
  profile,
  profiles = [profile],
  onSelectProfile,
  onAddProfile,
  hist,
  onScan,
  onAi,
  onAdd,
  onCode,
  onOpen,
  onProfile,
  onHistory,
  onSaved,
  onCompare,
}: any) {
  const { lang, setLang, t } = useI18n();
  const h = new Date().getHours();
  const hi = h < 5 ? t('greet_night') : h < 12 ? t('greet_morning') : h < 18 ? t('greet_day') : t('greet_evening');
  const [code, setCode] = useState('');
  const [addMemberOpen, setAddMemberOpen] = useState(false);

  const tags = useMemo(() => filterTags(profile, lang), [profile, lang]);
  const levels = useMemo(() => hist.map((x: any) => analyze(x.product, profile, lang).level as Level), [hist, profile, lang]);
  const cnt = (l: Level) => levels.filter((x: Level) => x === l).length;
  const tipsList = HOME_TIPS[lang];
  const tip = tipsList[Math.floor(Date.now() / 86400000) % tipsList.length];
  const displayName = profile.name?.trim() || (profiles.length > 1 ? t('self_default') : t('guest'));
  const ini = displayName.charAt(0).toUpperCase() || '?';
  const go = () => code && onCode(code);

  const handleCreateMember = (name: string, preset: MemberPreset) => {
    if (onAddProfile) {
      onAddProfile(name, preset);
      onProfile();
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 130 }} keyboardShouldPersistTaps="handled">
      <View style={[S.row, { justifyContent: 'space-between' }]}>
        <View style={S.row}><Logo size={38} /><Text style={[T.title, { marginLeft: 8, color: C.deep }]}>{t('app_name')}</Text></View>
        <Pressable
          onPress={() => setLang(lang === 'az' ? 'en' : 'az')}
          style={[S.row, { backgroundColor: '#fff', paddingHorizontal: 12, height: 34, borderRadius: 17, borderWidth: 1, borderColor: C.line }]}
        >
          <Ico name="translate" size={16} color={C.brandInk} />
          <Text style={{ marginLeft: 5, fontWeight: '700', fontSize: 12.5, color: C.ink }}>{lang === 'az' ? 'AZ' : 'EN'}</Text>
        </Pressable>
      </View>

      {/* Ailə / Profil kartı */}
      <Card style={{ marginTop: 18, padding: 14 }}>
        {/* Sürətli ailə üzvü keçidi */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingBottom: 12 }}>
          {profiles.map((m: Profile) => {
            const active = m.id === profile.id;
            const mName = m.name?.trim() || t('self_default');
            return (
              <Pressable
                key={m.id}
                onPress={() => onSelectProfile && onSelectProfile(m.id)}
                style={[
                  S.row,
                  {
                    height: 32,
                    paddingLeft: 5,
                    paddingRight: 11,
                    borderRadius: 16,
                    backgroundColor: active ? C.deep : C.line2,
                  },
                ]}
              >
                <View
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor: active ? C.brand : '#fff',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 6,
                  }}
                >
                  <Text style={{ fontSize: 11, fontWeight: '800', color: active ? '#fff' : C.deep }}>
                    {mName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: active ? '#fff' : C.ink2 }} numberOfLines={1}>
                  {mName}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setAddMemberOpen(true)}
            style={[
              S.row,
              {
                height: 32,
                paddingHorizontal: 10,
                borderRadius: 16,
                backgroundColor: C.brandSoft,
                borderWidth: 1,
                borderColor: C.brand,
                borderStyle: 'dashed',
              },
            ]}
          >
            <Ico name="plus" size={14} color={C.brandInk} />
            <Text style={{ marginLeft: 3, fontSize: 12, fontWeight: '700', color: C.brandInk }}>{t('add_member_short')}</Text>
          </Pressable>
        </ScrollView>

        <Pressable onPress={onProfile} style={({ pressed }) => [S.row, { opacity: pressed ? 0.8 : 1 }]}>
          <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: C.deep, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '700', fontSize: 18 }}>{ini}</Text></View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={T.cap}>{hi}</Text>
            <Text style={[T.head, { marginTop: 1 }]} numberOfLines={1}>{displayName}</Text>
            <Text style={[T.cap, { color: tags.length ? C.brandInk : C.sub }]}>{tags.length ? t('profile_active') : t('profile_empty_hint')}</Text>
          </View>
          <Ico name="chevron-right" size={22} color={C.mute} />
        </Pressable>
        {tags.length > 0 && <View style={[S.wrap, { marginTop: 12 }]}>{tags.slice(0, 6).map((tg) => <Tag key={tg.id} icon={tg.glyph} label={tg.label} />)}{tags.length > 6 && <Tag label={`+${tags.length - 6}`} />}</View>}
      </Card>

      {/* Əsas əməliyyat */}
      <Hero style={{ marginTop: 14 }}>
        <View style={{ position: 'absolute', right: -14, top: -10, opacity: 0.12 }}><Ico name="barcode-scan" size={150} color="#fff" /></View>
        <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', letterSpacing: -0.4 }}>{t('hero_title')}</Text>
        <Text style={{ color: '#CDEFD9', marginTop: 4, lineHeight: 20, fontSize: 14, maxWidth: '85%' }}>{t('hero_sub')}</Text>
        <View style={{ height: 18 }} />
        <Btn kind="light" label={t('scan_btn')} icon="barcode-scan" onPress={onScan} />
      </Hero>

      <View style={[S.row, { marginTop: 12, gap: 8 }]}>
        <View style={[S.input, S.row, { flex: 1, paddingHorizontal: 12, height: 50 }]}>
          <Ico name="keyboard-outline" size={20} color={C.mute} />
          <TextInput value={code} onChangeText={setCode} keyboardType="number-pad" placeholder={t('barcode_ph')} placeholderTextColor={C.mute} style={{ flex: 1, marginLeft: 8, fontSize: 15, color: C.ink, height: 48 }} onSubmitEditing={go} />
        </View>
        <Pressable onPress={go} style={{ width: 50, height: 50, borderRadius: R.ctl, backgroundColor: code ? C.brand : C.line, alignItems: 'center', justifyContent: 'center' }}><Ico name="arrow-right" size={22} color={code ? '#fff' : C.mute} /></Pressable>
      </View>

      <Section title={t('main_features')}>
        <View style={[S.wrap, { gap: 12 }]}>
          <Tile icon="barcode-scan" title={t('feat_scan')} onPress={onScan} />
          <Tile icon="text-recognition" title={t('feat_ai')} onPress={onAi} />
          <Tile icon="pencil-plus-outline" title={t('feat_manual')} onPress={onAdd} />
          <Tile icon="bookmark-outline" title={t('feat_saved')} onPress={onSaved} />
        </View>
        <Card onPress={onCompare} style={[S.row, { marginTop: 12, padding: 14 }]}>
          <IconTile name="scale-balance" size={44} />
          <View style={{ flex: 1, marginLeft: 12, paddingRight: 6 }}>
            <Text style={T.strong} numberOfLines={1}>{t('feat_compare')}</Text>
            <Text style={[T.cap, { marginTop: 1 }]} numberOfLines={2}>{t('feat_compare_sub')}</Text>
          </View>
          <Ico name="chevron-right" size={20} color={C.mute} />
        </Card>
      </Section>

      {hist.length > 0 ? (
        <Section title={t('recent_checks')} right={<Pressable onPress={onHistory} hitSlop={8}><Text style={{ color: C.brand, fontWeight: '700' }}>{t('all')}</Text></Pressable>}>
          <Card style={{ marginBottom: 10 }}>
            <StatBar parts={LEVELS.map((l) => ({ v: cnt(l), c: ST[lvSt(l)].c }))} />
            <View style={[S.row, { marginTop: 12, flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' }]}>
              {LEVELS.map((l) => (
                <View key={l} style={[S.row, { minWidth: '22%' }]}>
                  <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: ST[lvSt(l)].c, marginRight: 6 }} />
                  <Text style={T.cap} numberOfLines={1}>{t(`lv_${l}_short` as any)} <Text style={{ fontWeight: '700', color: C.ink }}>{cnt(l)}</Text></Text>
                </View>
              ))}
            </View>
          </Card>
          <Group>{hist.slice(0, 3).map((x: any, i: number) => <ProductRow key={x.id} product={x.product} level={levels[i] as Level} sub={x.product.brand || x.product.barcode || t('unknown_brand')} onPress={() => onOpen(x.product)} />)}</Group>
        </Section>
      ) : (
        <Section title={t('what_colors_mean')}>
          <Group>
            {LEVELS.map((l) => (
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
      )}

      <Card style={[S.row, { marginTop: 26, alignItems: 'flex-start', backgroundColor: C.brandSoft, borderColor: C.brandSoft, shadowOpacity: 0 }]}>
        <Ico name="lightbulb-on-outline" size={22} color={C.brandInk} style={{ marginTop: 1 }} />
        <View style={{ flex: 1, marginLeft: 10 }}><Text style={[T.strong, { color: C.brandInk }]}>{t('did_you_know')}</Text><Text style={[T.body, { marginTop: 2, color: C.ink2 }]}>{tip}</Text></View>
      </Card>

      <AddMemberModal visible={addMemberOpen} onClose={() => setAddMemberOpen(false)} onCreate={handleCreateMember} />
    </ScrollView>
  );
}
