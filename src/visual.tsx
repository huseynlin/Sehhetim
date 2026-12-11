import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { C, ST, S, T } from './theme';
import type { St } from './engine';
import { useI18n } from './i18n';

export function Ring({ size = 92, stroke = 10, pct, color = C.brand, track = C.line2, children }: { size?: number; stroke?: number; pct: number; color?: string; track?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2, cir = 2 * Math.PI * r, p = Math.max(0, Math.min(1, pct)), c = size / 2;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={c} cy={c} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        {p > 0 && <Circle cx={c} cy={c} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={`${cir * p} ${cir}`} transform={`rotate(-90 ${c} ${c})`} />}
      </Svg>
      {children}
    </View>
  );
}

export function ZoneBar({ v, lo, hi, max }: { v: number; lo: number; hi: number; max?: number }) {
  const m = max ?? hi * 1.6;
  const pos = Math.max(0, Math.min(1, v / m));
  return (
    <View style={{ height: 18, justifyContent: 'center', marginHorizontal: 7 }}>
      <View style={{ flexDirection: 'row', height: 6, borderRadius: 3, overflow: 'hidden', gap: 2 }}>
        <View style={{ flex: Math.max(lo, 0.01), backgroundColor: ST.ok.c, opacity: 0.85 }} />
        <View style={{ flex: Math.max(hi - lo, 0.01), backgroundColor: '#F5B301', opacity: 0.9 }} />
        <View style={{ flex: Math.max(m - hi, 0.01), backgroundColor: ST.bad.c, opacity: 0.85 }} />
      </View>
      <View style={{ position: 'absolute', left: `${pos * 100}%`, marginLeft: -7, width: 14, height: 14, borderRadius: 7, backgroundColor: '#fff', borderWidth: 3, borderColor: C.deep }} />
    </View>
  );
}
export const zoneSt = (v: number, lo: number, hi: number): { st: St; key: 'zone_low' | 'zone_mid' | 'zone_high' } =>
  v <= lo ? { st: 'ok', key: 'zone_low' } : v <= hi ? { st: 'warn', key: 'zone_mid' } : { st: 'bad', key: 'zone_high' };

export const NS_COL: Record<string, string> = { a: '#1E8F4E', b: '#7AB534', c: '#F2C200', d: '#EA7D00', e: '#DB3B1A' };
export function NutriMark({ grade, size = 46 }: { grade: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: NS_COL[grade], alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: grade === 'c' ? '#3D3000' : '#fff', fontWeight: '800', fontSize: size * 0.5 }}>{grade.toUpperCase()}</Text></View>;
}
export function NutriScale({ grade }: { grade: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
      {['a', 'b', 'c', 'd', 'e'].map((g) => {
        const on = g === grade;
        return (
          <View key={g} style={{ flex: on ? 1.4 : 1, height: on ? 38 : 28, borderRadius: 8, backgroundColor: NS_COL[g], opacity: on ? 1 : 0.35, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: g === 'c' ? '#3D3000' : '#fff', fontWeight: '800', fontSize: on ? 17 : 12 }}>{g.toUpperCase()}</Text>
          </View>
        );
      })}
    </View>
  );
}
const NV_COL = ['#1E8F4E', '#7AB534', '#EA7D00', '#DB3B1A'];
export const NovaMark = ({ n, size = 46 }: { n: number; size?: number }) => <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: NV_COL[n - 1], alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontWeight: '800', fontSize: size * 0.48 }}>{n}</Text></View>;

export const MACRO_COL = { fat: '#F5A524', carbs: '#3B6CF0', protein: '#10B981' };
export function MacroBar({ fat, carbs, protein }: { fat: number; carbs: number; protein: number }) {
  const { t } = useI18n();
  const e = { fat: fat * 9, carbs: carbs * 4, protein: protein * 4 }; const tot = e.fat + e.carbs + e.protein; if (tot <= 0) return null;
  const keys = ['fat', 'carbs', 'protein'] as const;
  const labels = { fat: t('nut_fat'), carbs: t('nut_carbs'), protein: t('nut_protein') };
  return (
    <View>
      <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', gap: 2 }}>{keys.map((k) => <View key={k} style={{ flex: Math.max(e[k], 0.001), backgroundColor: MACRO_COL[k] }} />)}</View>
      <View style={[S.row, { marginTop: 8, flexWrap: 'wrap', columnGap: 14, rowGap: 4 }]}>
        {keys.map((k) => <View key={k} style={S.row}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: MACRO_COL[k], marginRight: 5 }} /><Text style={T.cap}>{labels[k]} {Math.round((e[k] / tot) * 100)}%</Text></View>)}
      </View>
    </View>
  );
}

export function HalalScale({ status }: { status: 'halal' | 'doubt' | 'haram' | 'unknown' }) {
  const { t } = useI18n();
  const items: [string, string, St][] = [['halal', t('halal_suitable'), 'ok'], ['doubt', t('halal_doubt_short'), 'warn'], ['haram', t('halal_haram_short'), 'bad']];
  return (
    <View style={[S.row, { gap: 6 }]}>
      {items.map(([k, l, st]) => {
        const on = status === k;
        return (
          <View key={k} style={{ flex: 1, minHeight: 38, paddingVertical: 8, paddingHorizontal: 4, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? ST[st].soft : C.line2, borderWidth: on ? 1.5 : 0, borderColor: ST[st].c }}>
            <Text style={{ fontWeight: '700', fontSize: 13, color: on ? ST[st].ink : C.mute, textAlign: 'center' }} numberOfLines={1}>{l}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function StatBar({ parts }: { parts: { v: number; c: string }[] }) {
  const live = parts.filter((x) => x.v > 0);
  return <View style={{ flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', gap: 2, backgroundColor: C.line2 }}>{live.map((x, i) => <View key={i} style={{ flex: x.v, backgroundColor: x.c }} />)}</View>;
}
