import React, { useEffect, useRef, useState } from 'react';
import { Animated, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useI18n } from '../i18n';
import { Btn, C, Ico, IconBtn, S, T } from '../theme';

const DEMO = [['Nutella', '3017620422003'], ['Coca-Cola', '5449000000996'], ['Kinder Bueno', '8000500310427'], ['Barilla', '8076800195057']];
const DIM = '#000000A6';

const Corner = ({ s }: any) => <View style={[{ position: 'absolute', width: 28, height: 28, borderColor: '#fff' }, s]} />;

export function Scan({ onCode, onBack, onAi, onManual, top }: { onCode: (c: string) => void; onBack: () => void; onAi: () => void; onManual: () => void; top: number }) {
  const { t } = useI18n();
  const [perm, req] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [man, setMan] = useState('');
  const done = useRef(false);
  const ins = useSafeAreaInsets();
  const { width: winW } = useWindowDimensions();
  const fw = Math.min(Math.round(winW * 0.78), 290);
  const fh = Math.round(fw * 0.62);

  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    done.current = false;
    const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 1800, useNativeDriver: true }), Animated.timing(a, { toValue: 0, duration: 1800, useNativeDriver: true })]));
    l.start();
    return () => l.stop();
  }, [a]);
  const send = (c: string) => { if (done.current || !c) return; done.current = true; Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); onCode(c); };

  if (!perm) return <View style={S.fill} />;
  if (!perm.granted) return (
    <View style={[S.fill, { padding: 24, paddingTop: top + 12 }]}>
      <IconBtn name="close" onPress={onBack} />
      <ScrollView contentContainerStyle={[S.fill, S.center, { backgroundColor: 'transparent' }]}>
        <View style={{ width: 76, height: 76, borderRadius: 24, backgroundColor: C.brandSoft, alignItems: 'center', justifyContent: 'center' }}><Ico name="camera-outline" size={36} color={C.brandInk} /></View>
        <Text style={[T.title, { marginTop: 20, textAlign: 'center' }]}>{t('cam_perm_title')}</Text>
        <Text style={[T.sub, { textAlign: 'center', marginTop: 8, maxWidth: 300 }]}>{t('cam_perm_sub')}</Text>
        <Btn label={t('cam_perm_btn')} onPress={req} style={{ alignSelf: 'stretch', marginTop: 28 }} />
        <Btn kind="ghost" label={t('cam_manual_link')} onPress={onBack} style={{ marginTop: 6 }} />
      </ScrollView>
    </View>
  );
  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView style={StyleSheet.absoluteFill} facing="back" enableTorch={torch} barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }} onBarcodeScanned={({ data }) => send(data)} />

      <View style={[StyleSheet.absoluteFill, { alignItems: 'center' }]} pointerEvents="none">
        <View style={{ flex: 1, alignSelf: 'stretch', backgroundColor: DIM }} />
        <View style={{ flexDirection: 'row', height: fh }}>
          <View style={{ flex: 1, backgroundColor: DIM }} /><View style={{ width: fw }} /><View style={{ flex: 1, backgroundColor: DIM }} />
        </View>
        <View style={{ flex: 1.25, alignSelf: 'stretch', backgroundColor: DIM }} />
      </View>
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center' }]} pointerEvents="none">
        <View style={{ flex: 1 }} />
        <View style={{ width: fw, height: fh }}>
          <Corner s={{ top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 16 }} /><Corner s={{ top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 16 }} />
          <Corner s={{ bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 16 }} /><Corner s={{ bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 16 }} />
          <Animated.View style={{ position: 'absolute', left: 14, right: 14, height: 2, borderRadius: 1, backgroundColor: '#fff', opacity: 0.9, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [14, fh - 16] }) }] }} />
        </View>
        <View style={{ flex: 1.25, alignItems: 'center', paddingTop: 18 }}>
          <View style={[S.row, { backgroundColor: '#00000099', paddingHorizontal: 14, height: 34, borderRadius: 17 }]}><Ico name="barcode-scan" size={16} color="#fff" /><Text style={{ color: '#fff', fontWeight: '600', marginLeft: 8, fontSize: 13.5 }}>{t('scan_frame_hint')}</Text></View>
        </View>
      </View>

      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingTop: top + 8 }}>
        <IconBtn name="close" onPress={onBack} bg="#00000080" color="#fff" border={false} />
        <Text style={{ color: '#fff', fontWeight: '600', fontSize: 16 }}>{t('scan_title')}</Text>
        <IconBtn name={torch ? 'flashlight' : 'flashlight-off'} onPress={() => setTorch(!torch)} bg={torch ? '#fff' : '#00000080'} color={torch ? C.ink : '#fff'} border={false} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
        <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 16, paddingBottom: Math.max(ins.bottom, 20) }}>
          <View style={[S.row, { gap: 8 }]}>
            <View style={[S.input, S.row, { flex: 1, paddingHorizontal: 12, backgroundColor: C.bg, height: 48 }]}>
              <Ico name="keyboard-outline" size={20} color={C.mute} />
              <TextInput value={man} onChangeText={setMan} keyboardType="number-pad" placeholder={t('barcode_ph')} placeholderTextColor={C.mute} style={{ flex: 1, marginLeft: 8, fontSize: 15, color: C.ink, height: 46 }} onSubmitEditing={() => send(man)} />
            </View>
            <Pressable onPress={() => send(man)} style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: man ? C.brand : C.line, alignItems: 'center', justifyContent: 'center' }}><Ico name="arrow-right" size={22} color={man ? '#fff' : C.mute} /></Pressable>
          </View>
          <View style={[S.row, { gap: 8, marginTop: 10 }]}>
            <Btn kind="neutral" icon="image-outline" label={t('scan_photo')} onPress={onAi} small style={{ flex: 1 }} />
            <Btn kind="neutral" icon="pencil-outline" label={t('scan_manual')} onPress={onManual} small style={{ flex: 1 }} />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }} contentContainerStyle={{ alignItems: 'center' }}>
            <Text style={[T.cap, { marginRight: 10 }]}>{t('scan_demo')}</Text>
            {DEMO.map(([n, c]) => <Pressable key={c} onPress={() => send(c)} style={{ paddingHorizontal: 12, height: 30, borderRadius: 15, borderWidth: 1, borderColor: C.line, marginRight: 8, justifyContent: 'center' }}><Text style={{ color: C.ink2, fontWeight: '600', fontSize: 12.5 }}>{n}</Text></Pressable>)}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
