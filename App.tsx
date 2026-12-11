/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_PROFILE, Level, Product, Profile, NetError, aiAnalyze, analyze, createProfile, fetchOFF, load, loadSecret, save, saveSecret } from './src/engine';
import { LanguageProvider, useI18n } from './src/i18n';
import { Btn, C, Ico, S, T } from './src/theme';
import { Home } from './src/screens/home';
import { Scan } from './src/screens/scan';
import { Result } from './src/screens/result';
import { Compare } from './src/screens/compare';
import { History, Saved } from './src/screens/lists';
import { Info } from './src/screens/info';
import { Settings } from './src/screens/settings';
import { Form } from './src/screens/form';
import { MemberPreset, Onboarding, ProfileScreen } from './src/screens/profile';

interface Hist { id: string; product: Product; level: Level; ts: number }
type Route =
  | { n: 'scan'; compareSlot?: 0 | 1 }
  | { n: 'saved' }
  | { n: 'profile' }
  | { n: 'form'; init?: any; add?: boolean; compareSlot?: 0 | 1 }
  | { n: 'result'; product: Product }
  | { n: 'compare'; pair: [Product | null, Product | null] }
  | { n: 'notfound'; code: string };
type Tab = 'home' | 'history' | 'info' | 'settings';

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <Root />
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

function Root() {
  const ins = useSafeAreaInsets();
  const { lang, t } = useI18n();
  const [ready, setReady] = useState(false);
  const [profiles, setProfiles] = useState<Profile[]>([DEFAULT_PROFILE]);
  const [activeId, setActiveId] = useState<string>('default');
  const [hist, setHist] = useState<Hist[]>([]);
  const [mine, setMine] = useState<Product[]>([]);
  const [favs, setFavs] = useState<Product[]>([]);
  const [aiKey, setAiKey] = useState('');
  const [tab, setTab] = useState<Tab>('home');
  const [stack, setStack] = useState<Route[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);

  const profile = profiles.find((x) => x.id === activeId) || profiles[0] || DEFAULT_PROFILE;
  const setProfile = (next: Profile) => {
    setProfiles((list) => list.map((item) => (item.id === next.id ? next : item)));
  };
  const selectProfile = (id: string) => {
    setActiveId(id);
    Haptics.selectionAsync().catch(() => {});
  };
  const addProfile = (name: string, preset: MemberPreset) => {
    const overrides: Partial<Profile> =
      preset === 'child'
        ? { unwanted: ['color', 'sweetener'] }
        : preset === 'lowsalt'
        ? { lowsalt: true }
        : {};
    const created = createProfile(name, overrides);
    setProfiles((list) => [...list, created]);
    setActiveId(created.id);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  const deleteProfile = (id: string) => {
    setProfiles((list) => {
      if (list.length <= 1) return list;
      const next = list.filter((x) => x.id !== id);
      if (activeId === id) setActiveId(next[0].id);
      return next;
    });
  };

  useEffect(() => { (async () => {
    const savedList = await load<Profile[] | null>('profiles', null);
    const savedActive = await load<string>('active_profile_id', '');
    if (savedList && Array.isArray(savedList) && savedList.length > 0) {
      const normList = savedList.map((item, idx) => ({ ...DEFAULT_PROFILE, ...item, id: item.id || (idx === 0 ? 'default' : 'p_' + idx) }));
      setProfiles(normList);
      setActiveId(normList.some((x) => x.id === savedActive) ? savedActive : normList[0].id);
    } else {
      const legacy = await load<any>('profile', {});
      const first: Profile = { ...DEFAULT_PROFILE, ...legacy, id: legacy?.id || 'default' };
      setProfiles([first]);
      setActiveId(first.id);
    }
    setHist(await load('hist', [])); setMine(await load('mine', []));
    setFavs(await load('favs', [])); setAiKey(await loadSecret('aikey')); setReady(true);
  })(); }, []);
  useEffect(() => { if (ready) { save('profiles', profiles); save('profile', profile); } }, [profiles, activeId, ready]);
  useEffect(() => { if (ready) save('active_profile_id', activeId); }, [activeId, ready]);
  useEffect(() => { if (ready) save('hist', hist); }, [hist, ready]);
  useEffect(() => { if (ready) save('mine', mine); }, [mine, ready]);
  useEffect(() => { if (ready) save('favs', favs); }, [favs, ready]);
  useEffect(() => { if (ready) saveSecret('aikey', aiKey); }, [aiKey, ready]);
  const nav = useRef({ n: 0, tab: 'home' as Tab });
  nav.current = { n: stack.length, tab };
  useEffect(() => {
    const s = BackHandler.addEventListener('hardwareBackPress', () => { if (nav.current.n) { setStack((x) => x.slice(0, -1)); return true; } if (nav.current.tab !== 'home') { setTab('home'); return true; } return false; });
    return () => s.remove();
  }, []);

  const push = (r: Route) => setStack((s) => [...s, r]);
  const pop = () => setStack((s) => s.slice(0, -1));
  const open = (p: Product) => push({ n: 'result', product: p });
  const recordHist = (p: Product) => {
    const a = analyze(p, profile, lang);
    setHist((h) => [{ id: p.id, product: p, level: a.level, ts: Date.now() }, ...h.filter((x) => x.id !== p.id)].slice(0, 200));
    Haptics.notificationAsync(a.level === 'green' ? Haptics.NotificationFeedbackType.Success : a.level === 'red' ? Haptics.NotificationFeedbackType.Error : Haptics.NotificationFeedbackType.Warning).catch(() => {});
  };
  const show = (p: Product) => {
    recordHist(p);
    open(p);
  };
  const toggleFav = (p: Product) => setFavs((f) => (f.some((x) => x.id === p.id) ? f.filter((x) => x.id !== p.id) : [p, ...f]));

  const updateCompareSlot = (slot: 0 | 1, prod: Product) => {
    recordHist(prod);
    setStack((s) => {
      const copy = [...s];
      for (let idx = copy.length - 1; idx >= 0; idx--) {
        const item = copy[idx];
        if (item.n === 'compare') {
          const nextPair: [Product | null, Product | null] = [...item.pair] as [Product | null, Product | null];
          nextPair[slot] = prod;
          copy[idx] = { n: 'compare', pair: nextPair };
          return copy;
        }
      }
      const initial: [Product | null, Product | null] = [null, null];
      initial[slot] = prod;
      return [...copy, { n: 'compare', pair: initial }];
    });
  };

  const lookupProductByCode = async (raw: string): Promise<Product | null> => {
    const code = raw.replace(/\D/g, '');
    if (code.length < 6) {
      Alert.alert(t('err_barcode_title'), t('err_barcode_msg'));
      return null;
    }
    setBusy(t('busy_search'));
    try {
      let p: Product | null | undefined = mine.find((x) => x.barcode === code);
      if (!p) { p = await fetchOFF(code, lang); setOffline(false); }
      setBusy(null);
      if (!p) {
        Alert.alert(t('notfound_title'), t('notfound_sub', { code }));
        return null;
      }
      return p;
    } catch (e: any) {
      setBusy(null);
      const h = hist.find((x) => x.product.barcode === code);
      if (h) { setOffline(true); return h.product; }
      const kind = e instanceof NetError ? e.kind : 'offline';
      if (kind === 'offline') setOffline(true);
      Alert.alert(
        kind === 'offline' ? t('err_offline_title') : kind === 'timeout' ? t('err_timeout_title') : t('err_server_title'),
        kind === 'offline' ? t('err_offline_msg') : t('err_retry_msg')
      );
      return null;
    }
  };

  const openCode = async (raw: string) => {
    const code = raw.replace(/\D/g, '');
    if (code.length < 6) return Alert.alert(t('err_barcode_title'), t('err_barcode_msg'));
    setBusy(t('busy_search'));
    try {
      let p: Product | null | undefined = mine.find((x) => x.barcode === code);
      if (!p) { p = await fetchOFF(code, lang); setOffline(false); }
      setBusy(null);
      p ? show(p) : push({ n: 'notfound', code });
    } catch (e: any) {
      setBusy(null);
      const h = hist.find((x) => x.product.barcode === code);
      if (h) { setOffline(true); return show(h.product); }
      const kind = e instanceof NetError ? e.kind : 'offline';
      if (kind === 'offline') setOffline(true);
      Alert.alert(
        kind === 'offline' ? t('err_offline_title') : kind === 'timeout' ? t('err_timeout_title') : t('err_server_title'),
        kind === 'offline' ? t('err_offline_msg') : t('err_retry_msg')
      );
    }
  };

  // ---- Şəkildən AI ilə oxuma ----
  const pickImage = () => new Promise<string | null>((res) => Alert.alert(t('pick_img_title'), t('pick_img_sub'), [
    { text: t('pick_camera'), onPress: async () => { const pm = await ImagePicker.requestCameraPermissionsAsync(); if (!pm.granted) return res(null); const r = await ImagePicker.launchCameraAsync({ quality: 0.65, base64: true }); res(r.canceled ? null : r.assets[0].base64 ?? null); } },
    { text: t('pick_gallery'), onPress: async () => { const r = await ImagePicker.launchImageLibraryAsync({ quality: 0.65, base64: true }); res(r.canceled ? null : r.assets[0].base64 ?? null); } },
    { text: t('cancel'), style: 'cancel', onPress: () => res(null) }], { cancelable: true, onDismiss: () => res(null) }));
  const runAi = async (base?: Product | null): Promise<Product | null> => {
    if (!aiKey.trim()) {
      Alert.alert(t('err_aikey_title'), t('err_aikey_msg'), [
        { text: t('go_settings'), onPress: () => { setStack([]); setTab('settings'); } },
        { text: t('cancel'), style: 'cancel' },
      ]);
      return null;
    }
    const imgs: string[] = [];
    while (imgs.length < 3) {
      const b = await pickImage(); if (!b) break; imgs.push(b);
      if (imgs.length >= 3) break;
      const more = await new Promise<boolean>((res) => Alert.alert(t('more_img_title', { count: imgs.length }), t('more_img_sub'), [{ text: t('enough'), onPress: () => res(false) }, { text: t('take_another'), onPress: () => res(true) }], { cancelable: true, onDismiss: () => res(false) }));
      if (!more) break;
    }
    if (!imgs.length) return null;
    setBusy(t('busy_ai'));
    try { const p = await aiAnalyze(imgs, aiKey, base, lang); setBusy(null); if (p.barcode) setMine((m) => [p, ...m.filter((x) => x.id !== p.id)]); return p; }
    catch (e: any) { setBusy(null); Alert.alert(t('err_ai_read'), String(e?.message || e).slice(0, 220) + '\n\n' + t('err_ai_check')); return null; }
  };
  const aiNew = async (code?: string) => { const p = await runAi(code ? ({ id: code, barcode: code } as Product) : null); if (p) { code && setStack((s) => s.slice(0, -1)); show(p); } };
  const aiForCompareSlot = async (slot: 0 | 1) => { const p = await runAi(null); if (p) updateCompareSlot(slot, p); };
  const aiFix = async (base: Product) => { const p = await runAi(base); if (p) { setStack((s) => s.slice(0, -1)); show(p); } };
  const resetAll = async () => {
    try {
      await AsyncStorage.multiRemove(['profiles', 'profile', 'active_profile_id', 'hist', 'mine', 'favs', 'aikey', 'app_lang']);
      await AsyncStorage.clear();
    } catch {}
    await saveSecret('aikey', '');
    setStack([]);
    setHist([]);
    setMine([]);
    setFavs([]);
    setAiKey('');
    setOffline(false);
    setTab('home');
    setProfiles([{ ...DEFAULT_PROFILE, done: false }]);
    setActiveId('default');
  };

  if (!ready) return <View style={[S.fill, S.center]}><ActivityIndicator color={C.brand} size="large" /></View>;
  if (!profile.done) return (<><StatusBar barStyle="dark-content" /><Onboarding p={profile} set={setProfile} top={ins.top} onDone={() => setProfile({ ...profile, done: true })} /></>);

  const top = stack[stack.length - 1];
  const dark = top?.n === 'scan';

  const TabBtn = ({ k, ic, l }: { k: Tab; ic: string; l: string }) => <Pressable style={st.tab} onPress={() => setTab(k)}><Ico name={tab === k ? ic : ic + '-outline'} size={24} color={tab === k ? C.brand : C.mute} /><Text style={{ fontSize: 11, fontWeight: tab === k ? '700' : '500', color: tab === k ? C.brandInk : C.mute }}>{l}</Text></Pressable>;

  return (
    <View style={S.fill}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      {stack.map((r, i) => {
        const active = i === stack.length - 1;
        if (r.n === 'scan' && !active) return null;
        return (
          <View key={i} style={active ? S.fill : { display: 'none' }}>
            {r.n === 'scan' && (
              <Scan
                onBack={pop}
                onCode={async (c) => {
                  pop();
                  if (r.compareSlot !== undefined) {
                    const found = await lookupProductByCode(c);
                    if (found) updateCompareSlot(r.compareSlot, found);
                  } else {
                    openCode(c);
                  }
                }}
                onAi={() => {
                  pop();
                  if (r.compareSlot !== undefined) aiForCompareSlot(r.compareSlot);
                  else aiNew();
                }}
                onManual={() =>
                  setStack((x) => [...x.slice(0, -1), { n: 'form', add: true, compareSlot: r.compareSlot }])
                }
                top={ins.top}
              />
            )}
            {r.n === 'form' && (
              <Form
                top={ins.top}
                add={r.add}
                init={r.init}
                onBack={pop}
                onAi={() => runAi()}
                onSubmit={(p: Product, keep: boolean) => {
                  if (keep) setMine((m) => [p, ...m.filter((x) => x.id !== p.id)]);
                  setStack((s) => s.slice(0, -1));
                  if (r.compareSlot !== undefined) {
                    updateCompareSlot(r.compareSlot, p);
                  } else {
                    show(p);
                  }
                }}
              />
            )}
            {r.n === 'saved' && <Saved top={ins.top} favs={favs} setFavs={setFavs} mine={mine} setMine={setMine} profile={profile} onBack={pop} onAdd={() => push({ n: 'form', add: true })} onOpen={open} />}
            {r.n === 'profile' && (
              <ProfileScreen
                top={ins.top}
                p={profile}
                set={setProfile}
                profiles={profiles}
                onSelectProfile={selectProfile}
                onAddProfile={addProfile}
                onDeleteProfile={deleteProfile}
                onBack={pop}
              />
            )}
            {r.n === 'result' && (
              <Result
                product={r.product}
                profile={profile}
                profiles={profiles}
                onSelectProfile={selectProfile}
                top={ins.top}
                isFav={favs.some((x) => x.id === r.product.id)}
                onFav={() => toggleFav(r.product)}
                onBack={pop}
                onOpen={show}
                onAi={() => aiFix(r.product)}
                onProfile={() => push({ n: 'profile' })}
                onCompare={() => push({ n: 'compare', pair: [r.product, null] })}
              />
            )}
            {r.n === 'compare' && (
              <Compare
                top={ins.top}
                profile={profile}
                pair={r.pair}
                onSetPair={(nextPair) =>
                  setStack((s) => s.map((item, idx) => (idx === i ? { n: 'compare', pair: nextPair } : item)))
                }
                hist={hist}
                favs={favs}
                mine={mine}
                onBack={pop}
                onScanForSlot={(slot) => push({ n: 'scan', compareSlot: slot })}
                onAiForSlot={(slot) => aiForCompareSlot(slot)}
                onLookupCodeForSlot={async (code, slot) => {
                  const found = await lookupProductByCode(code);
                  if (found) {
                    updateCompareSlot(slot, found);
                    return true;
                  }
                  return false;
                }}
                onOpenResult={open}
              />
            )}
            {r.n === 'notfound' && (
              <View style={[S.fill, { padding: 24, paddingTop: ins.top + 12, paddingBottom: Math.max(ins.bottom, 24) }]}>
                <Pressable onPress={pop} hitSlop={10} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}><Ico name="arrow-left" size={21} color={C.ink} /></Pressable>
                <ScrollView contentContainerStyle={[S.fill, S.center, { backgroundColor: 'transparent' }]}>
                  <View style={{ width: 76, height: 76, borderRadius: 24, backgroundColor: C.line2, alignItems: 'center', justifyContent: 'center' }}><Ico name="barcode-off" size={36} color={C.sub} /></View>
                  <Text style={[T.title, { marginTop: 20, textAlign: 'center' }]}>{t('notfound_title')}</Text>
                  <Text style={[T.sub, { textAlign: 'center', marginTop: 8, marginBottom: 28, maxWidth: 320 }]}>{t('notfound_sub', { code: r.code })}</Text>
                  <Btn label={t('read_from_photo')} icon="camera-outline" onPress={() => aiNew(r.code)} style={{ alignSelf: 'stretch' }} />
                  <View style={{ height: 10 }} /><Btn kind="neutral" label={t('add_manually')} icon="pencil-outline" onPress={() => setStack((s) => [...s.slice(0, -1), { n: 'form', add: true, init: { code: r.code } }])} style={{ alignSelf: 'stretch' }} />
                </ScrollView>
              </View>
            )}
          </View>
        );
      })}
      {!stack.length && (
        <View style={S.fill}>
          <View style={[S.fill, { paddingTop: ins.top }]}>
            {offline && <View style={[S.row, S.center, { backgroundColor: C.deep, padding: 7 }]}><Ico name="cloud-off-outline" color="#fff" size={15} /><Text style={{ color: '#fff', fontWeight: '600', marginLeft: 6, fontSize: 13 }}>{t('offline_banner')}</Text></View>}
            {tab === 'home' && <Home profile={profile} profiles={profiles} onSelectProfile={selectProfile} onAddProfile={addProfile} hist={hist} onScan={() => push({ n: 'scan' })} onAi={() => aiNew()} onAdd={() => push({ n: 'form', add: true })} onCode={openCode} onOpen={open} onProfile={() => push({ n: 'profile' })} onHistory={() => setTab('history')} onSaved={() => push({ n: 'saved' })} onCompare={() => push({ n: 'compare', pair: [null, null] })} />}
            {tab === 'history' && <History hist={hist} setHist={setHist} profile={profile} onOpen={open} />}
            {tab === 'info' && <Info />}
            {tab === 'settings' && <Settings profile={profile} profiles={profiles} histCount={hist.length} aiKey={aiKey} setAiKey={setAiKey} onProfile={() => push({ n: 'profile' })} onClearHist={() => setHist([])} onReset={resetAll} />}
          </View>
          <View style={[st.bar, { paddingBottom: Math.max(ins.bottom, 8) }]}>
            <TabBtn k="home" ic="home-variant" l={t('tab_home')} /><TabBtn k="history" ic="clock" l={t('tab_history')} />
            <View style={{ flex: 1, alignItems: 'center' }}><Pressable style={st.fab} onPress={() => push({ n: 'scan' })}><Ico name="barcode-scan" size={26} color="#fff" /></Pressable></View>
            <TabBtn k="info" ic="book-open-variant" l={t('tab_info')} /><TabBtn k="settings" ic="cog" l={t('tab_settings')} />
          </View>
        </View>
      )}
      {busy && <View style={[StyleSheet.absoluteFill, S.center, { backgroundColor: '#0F172A99' }]}><View style={{ backgroundColor: '#fff', padding: 24, borderRadius: 20, alignItems: 'center', minWidth: 200 }}><ActivityIndicator color={C.brand} size="large" /><Text style={[T.strong, { marginTop: 14, textAlign: 'center' }]}>{busy}</Text></View></View>}
    </View>
  );
}
const st = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 8, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: C.line2, borderTopLeftRadius: 26, borderTopRightRadius: 26, shadowColor: '#0B3D20', shadowOpacity: 0.08, shadowRadius: 16, shadowOffset: { width: 0, height: -4 }, elevation: 12 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, paddingVertical: 4 },
  fab: { width: 58, height: 58, borderRadius: 29, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center', marginTop: -26, borderWidth: 4, borderColor: '#fff', shadowColor: C.deep, shadowOpacity: 0.35, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
});
