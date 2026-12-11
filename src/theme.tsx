import React from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import type { Level, St } from './engine';
import { useI18n } from './i18n';

export const C = {
  bg: '#F2F7F1', surface: '#FFFFFF', ink: '#12281C', ink2: '#33473A', sub: '#62756A', mute: '#9BAAA0', line: '#DFE9E0', line2: '#EDF3EC',
  brand: '#1E8E4E', brandSoft: '#E3F3E7', brandInk: '#136B3A', deep: '#0F5132',
};
export const R = { card: 20, ctl: 16, sm: 12 };
export const shadow = { shadowColor: '#0B3D20', shadowOpacity: 0.07, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 2 } as const;

export const Ico = ({ name, size = 22, color = C.ink, style }: { name: string; size?: number; color?: string; style?: any }) => (
  <MaterialCommunityIcons name={name as any} size={size} color={color} style={style} />
);

export const ST: Record<St, { c: string; soft: string; ink: string; line: string; icon: string }> = {
  ok: { c: '#1E9E54', soft: '#E6F6EC', ink: '#0B6B36', line: '#B5E3C6', icon: 'check-circle' },
  warn: { c: '#F79009', soft: '#FFFAEB', ink: '#B54708', line: '#FEDF89', icon: 'alert-circle' },
  bad: { c: '#E03A2F', soft: '#FEF3F2', ink: '#B42318', line: '#FECDCA', icon: 'close-circle' },
  na: { c: '#667085', soft: '#F2F4F7', ink: '#475467', line: '#E4E7EC', icon: 'help-circle' },
};
export const lvSt = (l: Level): St => (l === 'green' ? 'ok' : l === 'yellow' ? 'warn' : l === 'red' ? 'bad' : 'na');
export const LV_ICON: Record<Level, string> = {
  green: 'check',
  yellow: 'exclamation',
  red: 'close',
  unknown: 'help',
};

export const T = StyleSheet.create({
  display: { fontSize: 30, fontWeight: '700', color: C.ink, letterSpacing: -0.8 },
  title: { fontSize: 22, fontWeight: '700', color: C.ink, letterSpacing: -0.4 },
  head: { fontSize: 17, fontWeight: '600', color: C.ink, letterSpacing: -0.2 },
  body: { fontSize: 15, lineHeight: 22, color: C.ink2 },
  strong: { fontSize: 15, fontWeight: '600', color: C.ink },
  sub: { fontSize: 14, lineHeight: 20, color: C.sub },
  cap: { fontSize: 12.5, lineHeight: 17, color: C.sub },
  over: { fontSize: 12, fontWeight: '600', color: C.sub, letterSpacing: 0.7, textTransform: 'uppercase' },
});
export const S = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg }, row: { flexDirection: 'row', alignItems: 'center' }, center: { alignItems: 'center', justifyContent: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  card: { backgroundColor: C.surface, borderRadius: R.card, borderWidth: 1, borderColor: C.line2, ...shadow },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: R.ctl, paddingHorizontal: 14, height: 50, fontSize: 15, color: C.ink },
});

export const Card = ({ children, style, onPress }: any) => onPress
  ? <Pressable onPress={onPress} style={({ pressed }) => [S.card, { padding: 16, opacity: pressed ? 0.85 : 1 }, style]}>{children}</Pressable>
  : <View style={[S.card, { padding: 16 }, style]}>{children}</View>;

export const Divider = ({ inset = 0 }: { inset?: number }) => <View style={{ height: 1, backgroundColor: C.line2, marginLeft: inset }} />;
export const Group = ({ children, style }: any) => {
  const kids = React.Children.toArray(children).filter(Boolean);
  return <View style={[S.card, { overflow: 'hidden' }, style]}>{kids.map((k, i) => <View key={i}>{i > 0 && <Divider inset={64} />}{k}</View>)}</View>;
};
export const IconTile = ({ name, color = C.brandInk, bg = C.brandSoft, size = 38 }: { name: string; color?: string; bg?: string; size?: number }) => (
  <View style={{ width: size, height: size, borderRadius: R.sm + 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Ico name={name} size={size * 0.55} color={color} /></View>
);
export const Row = ({ icon, tint, tintBg, title, sub, right, onPress, chevron, children, pad = 14 }: any) => (
  <Pressable disabled={!onPress} onPress={onPress} style={({ pressed }) => ({ padding: pad, opacity: pressed ? 0.8 : 1 })}>
    <View style={S.row}>
      {icon ? <IconTile name={icon} color={tint} bg={tintBg} /> : null}
      <View style={{ flex: 1, marginLeft: icon ? 12 : 0, paddingRight: right || chevron ? 8 : 0 }}>
        <Text style={T.strong} numberOfLines={1}>{title}</Text>
        {sub ? <Text style={[T.cap, { marginTop: 1 }]} numberOfLines={2}>{sub}</Text> : null}
      </View>
      {right}
      {chevron ? <Ico name="chevron-right" size={20} color={C.mute} style={{ marginLeft: 4 }} /> : null}
    </View>
    {children}
  </Pressable>
);

export const Btn = ({ label, icon, onPress, kind = 'primary', disabled, style, small }: any) => {
  const k: Record<string, [string, string, string?]> = {
    primary: [C.deep, '#fff'], accent: [C.brand, '#fff'], tonal: [C.brandSoft, C.brandInk], neutral: [C.line2, C.ink], light: ['#fff', C.ink], outline: ['transparent', C.ink, C.line], ghost: ['transparent', C.brand], danger: ['#FEF3F2', '#B42318'],
  };
  const [bg, fg, bd] = k[kind] || k.primary;
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [{ height: small ? 42 : 52, borderRadius: small ? 14 : 16, backgroundColor: bg, borderWidth: bd ? 1 : 0, borderColor: bd, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: small ? 12 : 18, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }, style]}>
      {icon ? <Ico name={icon} size={small ? 17 : 20} color={fg} style={{ marginRight: 6 }} /> : null}
      <Text style={{ color: fg, fontWeight: '600', fontSize: small ? 13.5 : 15.5 }} numberOfLines={1} ellipsizeMode="tail">{label}</Text>
    </Pressable>
  );
};
export const IconBtn = ({ name, onPress, color = C.ink, bg = '#fff', size = 40, border = true }: any) => (
  <Pressable onPress={onPress} hitSlop={8} style={({ pressed }) => ({ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, borderWidth: border ? 1 : 0, borderColor: C.line, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}><Ico name={name} size={size * 0.52} color={color} /></Pressable>
);

export const Badge = ({ st, label, icon = true }: { st: St; label: string; icon?: boolean }) => (
  <View style={[S.row, { backgroundColor: ST[st].soft, paddingLeft: icon ? 6 : 10, paddingRight: 10, height: 26, borderRadius: 13, alignSelf: 'flex-start' }]}>
    {icon ? <Ico name={ST[st].icon} size={15} color={ST[st].c} style={{ marginRight: 4 }} /> : null}
    <Text style={{ color: ST[st].ink, fontWeight: '600', fontSize: 12.5 }}>{label}</Text>
  </View>
);
export const LevelBadge = ({ lv }: { lv: Level }) => {
  const { t } = useI18n();
  return <Badge st={lvSt(lv)} label={t(`lv_${lv}_short` as any)} />;
};

export const Chip = ({ label, on, onPress, icon }: any) => (
  <Pressable onPress={onPress} style={[S.row, { paddingHorizontal: 14, height: 38, borderRadius: 19, borderWidth: 1, borderColor: on ? C.deep : C.line, backgroundColor: on ? C.deep : '#fff' }]}>
    {icon ? <Ico name={icon} size={16} color={on ? '#fff' : C.sub} style={{ marginRight: 6 }} /> : null}
    <Text style={{ color: on ? '#fff' : C.ink2, fontWeight: '600', fontSize: 13.5 }}>{label}</Text>
  </Pressable>
);
export const Tag = ({ icon, label, st }: { icon?: string; label: string; st?: St }) => (
  <View style={[S.row, { paddingLeft: icon ? 8 : 12, paddingRight: 12, height: 32, borderRadius: 16, backgroundColor: st ? ST[st].soft : '#fff', borderWidth: 1, borderColor: st ? ST[st].line : C.line, maxWidth: '100%' }]}>
    {icon ? <Ico name={icon} size={16} color={st ? ST[st].c : C.sub} style={{ marginRight: 6 }} /> : null}
    <Text style={{ color: st ? ST[st].ink : C.ink2, fontWeight: '600', fontSize: 13, flexShrink: 1 }} numberOfLines={1}>{label}</Text>
  </View>
);

export const Seg = ({ items, value, onChange }: { items: [string, string][]; value: string; onChange: (v: any) => void }) => (
  <View style={{ flexDirection: 'row', backgroundColor: C.line2, borderRadius: 12, padding: 3 }}>
    {items.map(([k, l]) => (
      <Pressable key={k} onPress={() => onChange(k)} style={{ flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: value === k ? '#fff' : 'transparent', borderWidth: 0, ...(value === k ? shadow : {}) }}>
        <Text style={{ fontWeight: '600', fontSize: 13.5, color: value === k ? C.ink : C.sub }} numberOfLines={1}>{l}</Text>
      </Pressable>
    ))}
  </View>
);
export const Tabs = ({ items, value, onChange }: { items: [string, string][]; value: string; onChange: (v: any) => void }) => (
  <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: C.line }}>
    {items.map(([k, l]) => (
      <Pressable key={k} onPress={() => onChange(k)} style={{ flex: 1, alignItems: 'center', paddingVertical: 10, paddingHorizontal: 4, borderBottomWidth: 2.5, borderColor: value === k ? C.brand : 'transparent', marginBottom: -1 }}>
        <Text style={{ fontWeight: value === k ? '700' : '500', fontSize: 13.5, color: value === k ? C.brandInk : C.sub, textAlign: 'center' }} numberOfLines={1} ellipsizeMode="tail">{l}</Text>
      </Pressable>
    ))}
  </View>
);

export const Thumb = ({ uri, size = 52, radius }: { uri?: string; size?: number; radius?: number }) => (
  <View style={{ width: size, height: size, borderRadius: radius ?? 12, backgroundColor: uri ? '#fff' : C.line2, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
    {uri ? <Image source={{ uri }} style={{ width: size, height: size }} resizeMode="contain" /> : <Ico name="package-variant-closed" size={size * 0.46} color={C.mute} />}
  </View>
);
export const Label = ({ children, style }: any) => <Text style={[T.over, { marginBottom: 8 }, style]}>{children}</Text>;
export const Section = ({ title, sub, children, right, top = 26 }: any) => (
  <View style={{ marginTop: top }}>
    <View style={[S.row, { justifyContent: 'space-between', marginBottom: 10 }]}>
      <View style={{ flex: 1 }}><Text style={T.head}>{title}</Text>{sub ? <Text style={[T.cap, { marginTop: 2 }]}>{sub}</Text> : null}</View>{right}
    </View>
    {children}
  </View>
);
export const Empty = ({ icon, title, text }: any) => (
  <View style={{ alignItems: 'center', paddingVertical: 56, paddingHorizontal: 28 }}>
    <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.line2, alignItems: 'center', justifyContent: 'center' }}><Ico name={icon} size={30} color={C.sub} /></View>
    <Text style={[T.head, { marginTop: 14 }]}>{title}</Text><Text style={[T.sub, { textAlign: 'center', marginTop: 4 }]}>{text}</Text>
  </View>
);

export const ProductRow = ({ product, level, sub, onPress, onDel }: any) => {
  const { t } = useI18n();
  const lv = level as Level;
  const v = ST[lvSt(lv)];
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ padding: 12, opacity: pressed ? 0.8 : 1 })}>
      <View style={S.row}>
        <Thumb uri={product.image} size={54} />
        <View style={{ flex: 1, marginLeft: 12, paddingRight: 8 }}>
          <Text style={T.strong} numberOfLines={1}>{product.name}</Text>
          <Text style={[T.cap, { marginTop: 2 }]} numberOfLines={1}>{sub}</Text>
          <Text style={{ marginTop: 3, fontSize: 12.5, fontWeight: '600', color: v.ink }}>{t(`lv_${lv}_short` as any)}</Text>
        </View>
        <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: v.c, alignItems: 'center', justifyContent: 'center' }}><Ico name={LV_ICON[lv]} size={18} color="#fff" /></View>
        {onDel ? (
          <Pressable onPress={(e: any) => { e?.stopPropagation?.(); onDel(); }} hitSlop={12} style={{ paddingLeft: 12, paddingVertical: 6 }}>
            <Ico name="trash-can-outline" size={20} color={C.mute} />
          </Pressable>
        ) : null}
      </View>
    </Pressable>
  );
};

export const Logo = ({ size = 96, light }: { size?: number; light?: boolean }) => (
  <Svg width={size} height={size} viewBox="0 0 100 100">
    <Path d="M50 30 C 62 12, 80 14, 82 16 C 82 30, 70 36, 50 30 Z" fill={light ? '#BDF0CF' : '#52C67E'} />
    <Path d="M50 30 C 38 22, 14 26, 14 52 C 14 76, 34 94, 50 88 C 66 94, 86 76, 86 52 C 86 26, 62 22, 50 30 Z" fill={light ? '#fff' : '#1E8E4E'} />
    <Path d="M26 56 H40 L46 44 L55 68 L61 52 H74" stroke={light ? '#1E8E4E' : '#fff'} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);
export const Hero = ({ children, style }: any) => (
  <LinearGradient colors={['#1E8E4E', '#0F5132']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ borderRadius: 24, padding: 20, overflow: 'hidden' }, style]}>{children}</LinearGradient>
);

export const ConfirmModal = ({
  visible,
  icon = 'alert-circle-outline',
  danger = true,
  title,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  visible: boolean;
  icon?: string;
  danger?: boolean;
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
    <Pressable
      onPress={onCancel}
      style={{ flex: 1, backgroundColor: '#0F172A88', alignItems: 'center', justifyContent: 'center', padding: 24 }}
    >
      <Pressable
        onPress={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 360,
          backgroundColor: C.surface,
          borderRadius: 24,
          padding: 22,
          borderWidth: 1,
          borderColor: C.line2,
          ...shadow,
        }}
      >
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: danger ? ST.bad.soft : C.brandSoft,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 14,
          }}
        >
          <Ico name={icon} size={26} color={danger ? ST.bad.c : C.brand} />
        </View>
        <Text style={T.title}>{title}</Text>
        <Text style={[T.sub, { marginTop: 6, lineHeight: 21 }]}>{message}</Text>
        <View style={[S.row, { gap: 10, marginTop: 22 }]}>
          <Btn kind="neutral" label={cancelLabel} onPress={onCancel} small style={{ flex: 1 }} />
          <Btn
            kind={danger ? 'danger' : 'primary'}
            label={confirmLabel}
            onPress={() => {
              onCancel();
              onConfirm();
            }}
            small
            style={{ flex: 1 }}
          />
        </View>
      </Pressable>
    </Pressable>
  </Modal>
);
