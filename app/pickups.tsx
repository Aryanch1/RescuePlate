import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabs, GhostButton, GlassCard, PrimaryButton, StatusBadge } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { money } from '@/lib/types';

export default function PickupsScreen() {
  const { reservations, impact, cancelReservation, markPickedUp } = useApp();
  const router = useRouter(); const r = useResponsive();
  const visible = reservations.filter((x) => x.status !== 'cancelled');
  const cancelled = reservations.filter((x) => x.status === 'cancelled');
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>MY PICKUPS</Text>
        <Text style={[r.display, styles.headline]}>Your rescue bags.</Text>
        <View style={styles.impactStrip}>
          <View style={styles.impactCell}><Text style={styles.impactNum}>{impact.bagsRescued}</Text><Text style={styles.impactLabel}>bags rescued</Text></View>
          <View style={styles.impactCell}><Text style={styles.impactNum}>{money(impact.moneySaved)}</Text><Text style={styles.impactLabel}>money saved</Text></View>
          <View style={styles.impactCell}><Text style={styles.impactNum}>{impact.kgSaved.toFixed(1)} kg</Text><Text style={styles.impactLabel}>food saved</Text></View>
        </View>
        <View style={{ height: 16 }} />
        {visible.length === 0 ? (
          <GlassCard>
            <Text style={type.subtitle}>No pickups yet</Text>
            <Text style={styles.body}>Reserve a surplus bag from the board and it will wait for you here with its pickup window and code.</Text>
            <View style={{ height: 12 }} />
            <PrimaryButton label="Browse todays bags" onPress={() => router.replace('/')} />
          </GlassCard>
        ) : visible.map((res) => (
          <View key={res.id} style={{ marginBottom: 14 }}>
            <GlassCard>
              <View style={styles.row}><Text style={styles.shop}>{res.shop}</Text><StatusBadge status={res.status} /></View>
              <Text style={[type.subtitle, { marginTop: 8 }]}>{res.title}</Text>
              <Text style={styles.body}>Pickup today between {res.pickupStart} and {res.pickupEnd}. You paid {money(res.price)}, full value {money(res.originalValue)}.</Text>
              <Text style={styles.code}>{res.code}</Text>
              <Text style={styles.hint}>Show this code at the counter.</Text>
              {res.status === 'reserved' ? (
                <>
                  <PrimaryButton label="I picked it up" onPress={() => markPickedUp(res.id)} />
                  <View style={{ height: 10 }} />
                  <GhostButton label="Cancel reservation" onPress={() => cancelReservation(res.id)} />
                </>
              ) : null}
            </GlassCard>
          </View>
        ))}
        {cancelled.length > 0 ? (
          <>
            <Text style={[type.subtitle, { marginTop: 8, marginBottom: 10 }]}>Cancelled</Text>
            {cancelled.map((res) => (
              <View key={res.id} style={{ marginBottom: 12 }}>
                <GlassCard>
                  <View style={styles.row}><Text style={styles.shop}>{res.shop}</Text><StatusBadge status={res.status} /></View>
                  <Text style={styles.body}>{res.title}. This bag went back on the board for someone else.</Text>
                </GlassCard>
              </View>
            ))}
          </>
        ) : null}
      </ScrollView>
      <BottomTabs current="/pickups" />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  kicker: { ...type.label, color: palette.raspberry, textTransform: 'uppercase' },
  headline: { color: palette.ink, marginTop: 6 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  impactStrip: { flexDirection: 'row', backgroundColor: palette.raspberrySoft, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 10, marginTop: 16 },
  impactCell: { flex: 1, alignItems: 'center' },
  impactNum: { fontFamily: 'Lexend_800ExtraBold', fontSize: 22, color: palette.raspberry },
  impactLabel: { ...type.caption, color: palette.inkSoft, textAlign: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  shop: { ...type.caption, color: palette.raspberry, textTransform: 'uppercase', flex: 1 },
  code: { fontFamily: 'Lexend_800ExtraBold', fontSize: 32, color: palette.raspberry, textAlign: 'center', marginTop: 14, letterSpacing: 2 },
  hint: { ...type.caption, color: palette.inkLight, textAlign: 'center', marginBottom: 14 },
});
