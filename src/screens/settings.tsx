import React, { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Profile, filterTags, keyCount } from '../engine';
import { useI18n } from '../i18n';
import { Btn, C, Card, ConfirmModal, Group, Ico, Row, S, ST, Section, T } from '../theme';

export function Settings({
  profile,
  profiles = [profile],
  histCount = 0,
  aiKey,
  setAiKey,
  onProfile,
  onClearHist,
  onReset,
}: {
  profile: Profile;
  profiles?: Profile[];
  histCount?: number;
  aiKey: string;
  setAiKey: (k: string) => void;
  onProfile: () => void;
  onClearHist: () => void;
  onReset: () => void | Promise<void>;
}) {
  const { lang, setLang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const [confirmKind, setConfirmKind] = useState<'hist' | 'reset' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const n = keyCount(aiKey);
  const tags = filterTags(profile, lang);
  const ini = (profile.name || '?').trim().charAt(0).toUpperCase() || '?';

  const handleClearPress = () => {
    if (histCount === 0) {
      setNotice(t('hist_already_empty'));
      return;
    }
    setConfirmKind('hist');
  };

  const handleConfirmClear = () => {
    onClearHist();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setNotice(t('hist_cleared'));
  };

  const handleConfirmReset = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    await onReset();
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 130 }} keyboardShouldPersistTaps="handled">
      <Text style={T.display}>{t('settings_title')}</Text>
      <Card onPress={onProfile} style={[S.row, { marginTop: 16 }]}>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: C.deep, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 21, fontWeight: '700' }}>{ini}</Text></View>
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={T.head} numberOfLines={1}>{profile.name || t('guest')}</Text>
          <Text style={T.cap}>
            {profiles.length > 1 ? `${t('family_member_count', { n: profiles.length })} · ` : ''}
            {tags.length ? t('filters_active', { n: tags.length }) : t('profile_empty_short')}
          </Text>
        </View>
        <Ico name="chevron-right" size={22} color={C.mute} />
      </Card>

      <Section title={t('language_sec')} sub={t('language_sub')}>
        <Group>
          <Row
            icon="translate"
            title={t('lang_az')}
            onPress={() => setLang('az')}
            right={<Ico name={lang === 'az' ? 'radiobox-marked' : 'radiobox-blank'} size={24} color={lang === 'az' ? C.brand : C.mute} />}
          />
          <Row
            icon="web"
            title={t('lang_en')}
            onPress={() => setLang('en')}
            right={<Ico name={lang === 'en' ? 'radiobox-marked' : 'radiobox-blank'} size={24} color={lang === 'en' ? C.brand : C.mute} />}
          />
        </Group>
      </Section>

      <Section title={t('ai_sec')} sub={t('ai_sec_sub')}>
        <Group>
          <Row icon="creation" title={t('ai_keys_title')} sub={n ? t('ai_keys_added', { n }) : t('ai_keys_none')} onPress={() => setOpen(!open)}
            right={<View style={S.row}>{n ? <Ico name="check-circle" size={20} color={ST.ok.c} /> : null}<Ico name={open ? 'chevron-up' : 'chevron-down'} size={22} color={C.mute} style={{ marginLeft: 4 }} /></View>} />
        </Group>
        {open && (
          <Card style={{ marginTop: 10 }}>
            <Text style={T.sub}>{t('ai_keys_desc')}</Text>
            <View style={{ height: 12 }} />
            <Pressable onPress={() => Linking.openURL('https://aistudio.google.com/apikey')} style={[S.row, { marginBottom: 8 }]}><Ico name="open-in-new" size={17} color={C.brand} /><Text style={{ color: C.brand, fontWeight: '600', marginLeft: 6 }}>{t('get_gemini_key')}</Text></Pressable>
            <Pressable onPress={() => Linking.openURL('https://console.groq.com/keys')} style={[S.row, { marginBottom: 12 }]}><Ico name="open-in-new" size={17} color={C.brand} /><Text style={{ color: C.brand, fontWeight: '600', marginLeft: 6 }}>{t('get_groq_key')}</Text></Pressable>
            <TextInput value={aiKey} onChangeText={setAiKey} multiline autoCapitalize="none" autoCorrect={false} placeholder={t('ai_keys_ph')} placeholderTextColor={C.mute} style={[S.input, { minHeight: 96, height: undefined, paddingTop: 12, textAlignVertical: 'top' }]} />
          </Card>
        )}
      </Section>

      <Section title={t('privacy_sec')}>
        <Group>
          <Row icon="lock-outline" title={t('privacy_t')} sub={t('privacy_s')} />
          <Row icon="database-outline" title={t('source_t')} sub={t('source_s')} chevron onPress={() => Linking.openURL('https://world.openfoodfacts.org')} />
          <Row icon="shield-alert-outline" title={t('disclaimer_t')} sub={t('disclaimer_s')} />
        </Group>
      </Section>

      <Section title={t('management_sec')}>
        <Btn
          kind="neutral"
          label={histCount > 0 ? `${t('clear_hist')} (${histCount})` : t('clear_hist')}
          icon="history"
          small
          onPress={handleClearPress}
        />
        <View style={{ height: 8 }} />
        <Btn
          kind="danger"
          label={t('reset_all')}
          icon="refresh"
          small
          onPress={() => setConfirmKind('reset')}
        />
        {notice && (
          <View style={[S.row, { marginTop: 12, backgroundColor: ST.ok.soft, borderColor: ST.ok.line, borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 12 }]}>
            <Ico name="check-circle" size={18} color={ST.ok.c} />
            <Text style={{ marginLeft: 8, color: ST.ok.ink, fontWeight: '600', fontSize: 13.5 }}>{notice}</Text>
          </View>
        )}
      </Section>
      <Text style={[T.cap, { textAlign: 'center', marginTop: 22 }]}>{t('version_txt')}</Text>

      <ConfirmModal
        visible={confirmKind === 'hist'}
        icon="history"
        danger
        title={t('clear_hist_t')}
        message={t('clear_hist_s')}
        cancelLabel={t('cancel')}
        confirmLabel={t('delete')}
        onCancel={() => setConfirmKind(null)}
        onConfirm={handleConfirmClear}
      />

      <ConfirmModal
        visible={confirmKind === 'reset'}
        icon="refresh"
        danger
        title={t('reset_all_t')}
        message={t('reset_all_s')}
        cancelLabel={t('cancel')}
        confirmLabel={t('reset')}
        onCancel={() => setConfirmKind(null)}
        onConfirm={handleConfirmReset}
      />
    </ScrollView>
  );
}
