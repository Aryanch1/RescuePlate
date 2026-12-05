import React from 'react';
import { View } from 'react-native';
import { palette } from './theme';
/**
 * RescuePlate mark: a shopping basket seen from the front — two handles,
 * a raspberry rim and a body that FILLS with lime as `fill` (0 to 1)
 * grows. This is also the refresh motif: the basket fills while data
 * refreshes, and on web the header refresh button replays it.
 */
export function BasketMark({ size = 30, fill = 0.55, color = palette.raspberry }: { size?: number; fill?: number; color?: string }) {
  const w = size; const h = size * 0.82;
  const bodyH = h * 0.58; const fillH = Math.max(0, Math.min(1, fill)) * bodyH;
  return (
    <View style={{ width: w, height: h }}>
      <View style={{ position: 'absolute', left: w * 0.22, top: 0, width: 3, height: h * 0.34, borderRadius: 2, backgroundColor: color, transform: [{ rotate: '24deg' }] }} />
      <View style={{ position: 'absolute', right: w * 0.22, top: 0, width: 3, height: h * 0.34, borderRadius: 2, backgroundColor: color, transform: [{ rotate: '-24deg' }] }} />
      <View style={{ position: 'absolute', left: 0, right: 0, top: h * 0.3, height: 5, borderRadius: 3, backgroundColor: color }} />
      <View style={{ position: 'absolute', left: w * 0.08, right: w * 0.08, top: h * 0.38, height: bodyH, borderRadius: 6, backgroundColor: palette.raspberrySoft, overflow: 'hidden' }}>
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: fillH, backgroundColor: palette.lime }} />
      </View>
    </View>
  );
}
