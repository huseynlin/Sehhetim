import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Switch, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ALLERGENS, UNWANTED, allergenName, unwantedName } from '../data';
import { Profile, filterTags } from '../engine';
import { QUOTES, useI18n } from '../i18n';
import { Btn, C, Card, Chip, ConfirmModal, Group, Ico, IconBtn, Label, Logo, R, Row, S, Section, T, Tag } from '../theme';

type P = { p: Profile; set: (p: Profile) => void };
const tg = (a: string[], k: string) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]);

export type MemberPreset = 'blank' | 'child' | 'lowsalt';

export function AddMemberModal({
  visible,
  onClose,
  onCreate,
}: {
  visible: boolean;
  onClose: () => void;
  onCreate: (name: string, preset: MemberPreset) => void;
}) {
  const { t } = useI18n();
  const ins = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [preset, setPreset] = useState<MemberPreset>('blank');

  const suggestions = [t('preset_child'), t('preset_mom'), t('preset_dad'), t('preset_me')];

  const handleSave = () => {
    const finalName = name.trim() || t('preset_child');
    onCreate(finalName, preset);
    setName('');
    setPreset('blank');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        style={{ flex: 1, backgroundColor: '#0F172A88', justifyContent: 'flex-end' }}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: C.bg,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            padding: 20,
            paddingBottom: Math.max(ins.bottom + 16, 28),
          }}
        >
          <View style={[S.row, { justifyContent: 'space-between', marginBottom: 16 }]}>
            <Text style={T.title}>{t('add_member')}</Text>
            <IconBtn name="close" onPress={onClose} size={36} />
          </View>

          <Label>{t('member_name_label')}</Label>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={t('member_name_ph')}
            placeholderTextColor={C.mute}
            style={S.input}
            autoFocus
          />

          <Label style={{ marginTop: 16 }}>{t('member_presets')}</Label>
          <View style={S.wrap}>
            {suggestions.map((sg) => (
              <Chip
                key={sg}
                label={sg}
                on={name.trim() === sg}
                onPress={() => setName(sg)}
              />
            ))}
          </View>

          <Label style={{ marginTop: 18 }}>{t('member_template')}</Label>
          <Group>
            {(
              [
                ['blank', t('tpl_blank'), t('tpl_blank_s'), 'account-outline'],
                ['child', t('tpl_child'), t('tpl_child_s'), 'baby-face-outline'],
                ['lowsalt', t('tpl_lowsalt'), t('tpl_lowsalt_s'), 'shaker-outline'],
              ] as const
            ).map(([k, title, sub, ic]) => {
              const on = preset === k;
              return (
                <Row
                  key={k}
                  icon={ic}
                  title={title}
                  sub={sub}
                  onPress={() => setPreset(k)}
                  right={
                    <Ico
                      name={on ? 'radiobox-marked' : 'radiobox-blank'}
                      size={24}
                      color={on ? C.brand : C.mute}
                    />
                  }
                />
              );
            })}
          </Group>

          <View style={{ marginTop: 20 }}>
            <Btn label={t('create_and_edit')} icon="check" onPress={handleSave} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export const AllergyPicker = ({ p, set }: P) => {
  const { lang } = useI18n();
  return (
    <View style={[S.wrap, { gap: 10 }]}>
      {Object.entries(ALLERGENS).map(([k, a]) => {
        const on = p.allergens.includes(k);
        return (
          <Pressable key={k} onPress={() => set({ ...p, allergens: tg(p.allergens, k) })} style={{ flexGrow: 1, flexBasis: '29%', minWidth: 92, minHeight: 88, paddingVertical: 10, paddingHorizontal: 4, borderRadius: R.ctl, alignItems: 'center', justifyContent: 'center', borderWidth: on ? 1.5 : 1, borderColor: on ? C.brand : C.line, backgroundColor: on ? C.brandSoft : '#fff' }}>
            <Ico name={a.icon} size={26} color={on ? C.brandInk : C.sub} />
            <Text style={{ marginTop: 6, fontWeight: '600', fontSize: 12, lineHeight: 15, color: on ? C.brandInk : C.ink2, textAlign: 'center' }} numberOfLines={2}>{allergenName(k, lang)}</Text>
            {on && <View style={{ position: 'absolute', top: 5, right: 5 }}><Ico name="check-circle" size={16} color={C.brand} /></View>}
          </Pressable>
        );
      })}
    </View>
  );
};
const Toggle = ({ icon, title, desc, value, onChange }: any) => (
  <Row icon={icon} title={title} sub={desc} right={<Switch value={value} onValueChange={onChange} trackColor={{ true: C.brand, false: C.line }} thumbColor="#fff" />} />
);
export const HealthPicker = ({ p, set }: P) => {
  const { t } = useI18n();
  return (
    <Group>
      <Toggle icon="diabetes" title={t('health_diabetes')} desc={t('health_diabetes_s')} value={p.diabetes} onChange={(v: boolean) => set({ ...p, diabetes: v })} />
      <Toggle icon="barley" title={t('health_gluten')} desc={t('health_gluten_s')} value={p.gluten} onChange={(v: boolean) => set({ ...p, gluten: v })} />
      <Toggle icon="cheese" title={t('health_lactose')} desc={t('health_lactose_s')} value={p.lactose} onChange={(v: boolean) => set({ ...p, lactose: v })} />
      <Toggle icon="shaker-outline" title={t('health_lowsalt')} desc={t('health_lowsalt_s')} value={p.lowsalt} onChange={(v: boolean) => set({ ...p, lowsalt: v })} />
      <Toggle icon="star-crescent" title={t('health_halal')} desc={t('health_halal_s')} value={p.halal} onChange={(v: boolean) => set({ ...p, halal: v })} />
      <Toggle icon="carrot" title={t('health_veg')} desc={t('health_veg_s')} value={p.vegetarian && !p.vegan} onChange={(v: boolean) => set({ ...p, vegetarian: v, vegan: v ? false : p.vegan })} />
      <Toggle icon="sprout-outline" title={t('health_vegan')} desc={t('health_vegan_s')} value={p.vegan} onChange={(v: boolean) => set({ ...p, vegan: v, vegetarian: false })} />
    </Group>
  );
};
export const DietPicker = ({ p, set }: P) => {
  const { t } = useI18n();
  return (
    <Group>
      {([['none', t('diet_none'), t('diet_none_s'), 'food-variant'], ['lowcal', t('diet_lowcal'), t('diet_lowcal_s'), 'fire'], ['protein', t('diet_protein'), t('diet_protein_s'), 'dumbbell']] as const).map(([k, title, d, ic]) => {
        const on = p.diet === k;
        return <Row key={k} icon={ic} title={title} sub={d} onPress={() => set({ ...p, diet: k })} right={<Ico name={on ? 'radiobox-marked' : 'radiobox-blank'} size={24} color={on ? C.brand : C.mute} />} />;
      })}
    </Group>
  );
};
export const UnwantedPicker = ({ p, set }: P) => {
  const { lang } = useI18n();
  return (
    <Group>
      {Object.entries(UNWANTED).map(([k, u]) => {
        const on = p.unwanted.includes(k);
        return <Row key={k} icon={u.icon} title={unwantedName(k, lang)} onPress={() => set({ ...p, unwanted: tg(p.unwanted, k) })} right={<Ico name={on ? 'checkbox-marked' : 'checkbox-blank-outline'} size={24} color={on ? C.brand : C.mute} />} />;
      })}
    </Group>
  );
};

function Welcome({ onStart, top }: { onStart: () => void; top: number }) {
  const { lang, setLang, t } = useI18n();
  const ins = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const isWide = width >= 600;
  const nizamiQuote = QUOTES[lang].find((q) => q.id === 'nizami') || QUOTES[lang][0];
  const jobsQuote = QUOTES[lang].find((q) => q.id === 'jobs') || QUOTES[lang][1];

  return (
    <LinearGradient colors={['#E9F7EE', '#F6FBF5', '#FFFFFF']} style={{ flex: 1, paddingTop: top + 10 }}>
      <View style={{ alignItems: 'flex-end', paddingHorizontal: 14 }}>
        <Pressable
          onPress={() => setLang(lang === 'az' ? 'en' : 'az')}
          style={[S.row, { backgroundColor: '#fff', paddingHorizontal: 14, height: 36, borderRadius: 18, borderWidth: 1, borderColor: C.line }]}
        >
          <Ico name="translate" size={16} color={C.brandInk} />
          <Text style={{ marginLeft: 6, fontWeight: '700', fontSize: 13, color: C.ink }}>
            {lang === 'az' ? 'English' : 'Azərbaycan'}
          </Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'space-between', paddingHorizontal: 14, paddingBottom: Math.max(ins.bottom, 24) }}>
        <View style={{ paddingTop: 10 }}>
          {/* Loqonun üstündə iki sitat yan-yana */}
          <View style={{ flexDirection: 'row', alignItems: 'stretch', justifyContent: 'center', gap: isWide ? 16 : 10 }}>
            <View
              style={{
                flex: 1,
                maxWidth: isWide ? 360 : undefined,
                backgroundColor: '#ffffffF0',
                borderRadius: 16,
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderWidth: 1,
                borderColor: C.line,
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ fontStyle: 'italic', color: C.ink, fontSize: 13, lineHeight: 18, textAlign: 'left' }}>
                {jobsQuote.text}
              </Text>
              <Text style={{ marginTop: 6, fontSize: 12.5, fontWeight: '700', color: C.brandInk, textAlign: 'left' }}>
                — {jobsQuote.author}
              </Text>
            </View>

            <View
              style={{
                flex: 1,
                maxWidth: isWide ? 360 : undefined,
                backgroundColor: C.brandSoft,
                borderRadius: 16,
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderWidth: 1,
                borderColor: C.line,
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ fontStyle: 'italic', color: C.ink, fontSize: 13, lineHeight: 18, textAlign: 'left' }}>
                {nizamiQuote.text}
              </Text>
              <Text style={{ marginTop: 6, fontSize: 12.5, fontWeight: '700', color: C.brandInk, textAlign: 'left' }}>
                — {nizamiQuote.author}
              </Text>
            </View>
          </View>

          <View style={{ alignItems: 'center', marginTop: 18 }}>
            <Logo size={isWide ? 90 : 76} />
          </View>

          <View style={{ alignItems: 'center', marginTop: 10 }}>
            <Text style={{ fontSize: 32, fontWeight: '800', color: C.deep, letterSpacing: -0.9 }}>{t('app_name')}</Text>
            <Text style={{ fontSize: 15, color: C.sub, textAlign: 'center', marginTop: 4, lineHeight: 21 }}>{t('welcome_slogan')}</Text>
          </View>

          <View style={{ marginTop: 18, gap: 9 }}>
            {[['barcode-scan', t('feat_1')], ['shield-check-outline', t('feat_2')], ['star-crescent', t('feat_3')]].map(([ic, title]) => (
              <View key={title} style={[S.row, { backgroundColor: '#ffffffCC', borderRadius: 16, padding: 11, borderWidth: 1, borderColor: C.line2 }]}>
                <Ico name={ic} size={21} color={C.brand} />
                <Text style={[T.strong, { marginLeft: 12, flex: 1 }]}>{title}</Text>
              </View>
            ))}
          </View>
        </View>
        <View style={{ marginTop: 20 }}>
          <Btn label={t('start')} icon="arrow-right" onPress={onStart} />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

export function Onboarding({ p, set, onDone, top }: P & { onDone: () => void; top: number }) {
  const { t } = useI18n();
  const [i, setI] = useState(-1);
  const ins = useSafeAreaInsets();
  if (i < 0) return <Welcome onStart={() => setI(0)} top={top} />;
  const steps = [
    { t: t('step_0_t'), s: t('step_0_s') },
    { t: t('step_1_t'), s: t('step_1_s') },
    { t: t('step_2_t'), s: t('step_2_s') },
    { t: t('step_3_t'), s: t('step_3_s') },
  ];
  return (
    <View style={[S.fill, { paddingTop: top + 12 }]}>
      <View style={{ paddingHorizontal: 20 }}>
        <View style={[S.row, { gap: 6 }]}>{steps.map((_, k) => <View key={k} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: k <= i ? C.brand : C.line }} />)}</View>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 24, paddingBottom: 30 }} keyboardShouldPersistTaps="handled">
        <Text style={T.display}>{steps[i].t}</Text>
        <Text style={[T.sub, { marginTop: 8, marginBottom: 24, fontSize: 15 }]}>{steps[i].s}</Text>
        {i === 0 && (
          <View>
            <Label>{t('your_name')}</Label>
            <TextInput value={p.name} onChangeText={(v) => set({ ...p, name: v })} placeholder={t('name_ph')} placeholderTextColor={C.mute} style={S.input} />
            <Label style={{ marginTop: 28 }}>{t('how_it_works')}</Label>
            <Group>
              <Row icon="barcode-scan" title={t('how_1_t')} sub={t('how_1_s')} />
              <Row icon="shield-check-outline" title={t('how_2_t')} sub={t('how_2_s')} />
              <Row icon="flask-outline" title={t('how_3_t')} sub={t('how_3_s')} />
            </Group>
          </View>
        )}
        {i === 1 && <AllergyPicker p={p} set={set} />}
        {i === 2 && <><HealthPicker p={p} set={set} /><View style={{ height: 20 }} /><DietPicker p={p} set={set} /></>}
        {i === 3 && <UnwantedPicker p={p} set={set} />}
      </ScrollView>
      <View style={[S.row, { padding: 20, paddingTop: 12, paddingBottom: Math.max(ins.bottom, 16), gap: 10, borderTopWidth: 1, borderColor: C.line, backgroundColor: C.bg }]}>
        <Btn kind="neutral" label={t('back')} onPress={() => setI(i - 1)} style={{ width: 96 }} />
        <Btn label={i === 3 ? t('start') : t('next')} onPress={() => (i === 3 ? onDone() : setI(i + 1))} style={{ flex: 1 }} />
      </View>
    </View>
  );
}

export function ProfileScreen({
  p,
  set,
  profiles,
  onSelectProfile,
  onAddProfile,
  onDeleteProfile,
  onBack,
  top,
}: P & {
  profiles: Profile[];
  onSelectProfile: (id: string) => void;
  onAddProfile: (name: string, preset: MemberPreset) => void;
  onDeleteProfile: (id: string) => void;
  onBack: () => void;
  top: number;
}) {
  const { lang, t } = useI18n();
  const ins = useSafeAreaInsets();
  const [addOpen, setAddOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);

  const filled = [p.allergens.length > 0, p.diabetes || p.gluten || p.halal || p.vegan || p.vegetarian || p.lactose || p.lowsalt, p.diet !== 'none', p.unwanted.length > 0].filter(Boolean).length;
  const tags = filterTags(p, lang);
  const displayName = p.name.trim() || t('self_default');
  const ini = displayName.charAt(0).toUpperCase() || '?';

  const confirmDelete = () => {
    if (profiles.length <= 1) return;
    setDelOpen(true);
  };

  return (
    <View style={S.fill}>
      <View style={[S.row, { paddingTop: top + 6, paddingHorizontal: 16, paddingBottom: 8, justifyContent: 'space-between' }]}>
        <IconBtn name="arrow-left" onPress={onBack} />
        <Text style={[T.strong, { fontSize: 17 }]}>{profiles.length > 1 ? t('family_members') : t('my_profile')}</Text>
        <IconBtn name="account-plus-outline" onPress={() => setAddOpen(true)} color={C.brandInk} bg={C.brandSoft} border={false} />
      </View>

      {/* Ailə üzvləri seçicisi */}
      <View style={{ paddingBottom: 6 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
          {profiles.map((m) => {
            const active = m.id === p.id;
            const mName = m.name.trim() || t('self_default');
            return (
              <Pressable
                key={m.id}
                onPress={() => onSelectProfile(m.id)}
                style={[
                  S.row,
                  {
                    height: 38,
                    paddingLeft: 6,
                    paddingRight: 14,
                    borderRadius: 19,
                    backgroundColor: active ? C.deep : '#fff',
                    borderWidth: 1,
                    borderColor: active ? C.deep : C.line,
                  },
                ]}
              >
                <View
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 13,
                    backgroundColor: active ? C.brand : C.brandSoft,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 7,
                  }}
                >
                  <Text style={{ fontSize: 12, fontWeight: '700', color: active ? '#fff' : C.brandInk }}>
                    {mName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <Text style={{ fontWeight: '700', fontSize: 13.5, color: active ? '#fff' : C.ink }} numberOfLines={1}>
                  {mName}
                </Text>
              </Pressable>
            );
          })}
          <Pressable
            onPress={() => setAddOpen(true)}
            style={[
              S.row,
              {
                height: 38,
                paddingHorizontal: 13,
                borderRadius: 19,
                backgroundColor: C.brandSoft,
                borderWidth: 1,
                borderColor: C.brand,
                borderStyle: 'dashed',
              },
            ]}
          >
            <Ico name="plus" size={16} color={C.brandInk} />
            <Text style={{ marginLeft: 4, fontWeight: '700', fontSize: 13, color: C.brandInk }}>{t('add_member_short')}</Text>
          </Pressable>
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 10, paddingBottom: Math.max(ins.bottom + 24, 48) }} keyboardShouldPersistTaps="handled">
        <Card style={S.row}>
          <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: C.deep, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 22, fontWeight: '700' }}>{ini}</Text></View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <TextInput value={p.name} onChangeText={(v) => set({ ...p, name: v })} placeholder={t('your_name')} placeholderTextColor={C.mute} style={[T.head, { paddingVertical: 2, fontSize: 18 }]} />
            <Text style={[T.cap, { marginTop: 2 }]}>{filled === 0 ? t('profile_empty_stat') : t('profile_filled_stat', { n: filled })}</Text>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: C.line2, marginTop: 8 }}><View style={{ height: 6, borderRadius: 3, backgroundColor: C.brand, width: `${filled * 25}%` }} /></View>
          </View>
          {profiles.length > 1 && (
            <Pressable onPress={confirmDelete} hitSlop={10} style={{ paddingLeft: 10, paddingVertical: 6 }}>
              <Ico name="trash-can-outline" size={21} color={C.mute} />
            </Pressable>
          )}
        </Card>
        {tags.length > 0 && <View style={[S.wrap, { marginTop: 14 }]}>{tags.map((tgItem) => <Tag key={tgItem.id} icon={tgItem.glyph} label={tgItem.label} />)}</View>}
        <Section title={t('sec_allergies')} sub={t('sec_allergies_sub')}><AllergyPicker p={p} set={set} /></Section>
        <Section title={t('sec_health')}><HealthPicker p={p} set={set} /></Section>
        <Section title={t('sec_diet')}><DietPicker p={p} set={set} /></Section>
        <Section title={t('sec_unwanted')} sub={t('sec_unwanted_sub')}><UnwantedPicker p={p} set={set} /></Section>
      </ScrollView>

      <AddMemberModal visible={addOpen} onClose={() => setAddOpen(false)} onCreate={onAddProfile} />
      <ConfirmModal
        visible={delOpen}
        icon="account-remove-outline"
        danger
        title={t('delete_member_t')}
        message={t('delete_member_s', { name: displayName })}
        cancelLabel={t('cancel')}
        confirmLabel={t('delete')}
        onCancel={() => setDelOpen(false)}
        onConfirm={() => onDeleteProfile(p.id)}
      />
    </View>
  );
}
