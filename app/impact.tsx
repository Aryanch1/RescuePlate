import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabs, GhostButton, GlassCard } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { money } from '@/lib/types';

export default function ImpactScreen() {
  const { impact, history, listings } = useApp();
  const router = useRouter(); const r = useResponsive();
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>YOUR IMPACT</Text>
        <Text style={[r.display, styles.headline]}>Every bag counts.</Text>
        <Text style={styles.body}>Impact is estimated from the bags you reserved: about two meals per kilogram of food, and the money you saved against full price.</Text>
        <View style={{ height: 16 }} />
        <GlassCard>
          <Text style={styles.bigNum}>{impact.mealsRescued}</Text>
          <Text style={styles.bigLabel}>meals rescued</Text>
          <View style={styles.row}><Text style={styles.metaStrong}>Bags rescued</Text><Text style={styles.metaStrong}>{impact.bagsRescued}</Text></View>
          <View style={styles.row}><Text style={styles.metaStrong}>Money saved</Text><Text style={styles.metaStrong}>{money(impact.moneySaved)}</Text></View>
          <View style={styles.row}><Text style={styles.metaStrong}>Food saved</Text><Text style={styles.metaStrong}>About {impact.kgSaved.toFixed(1)} kg</Text></View>
        </GlassCard>
        <View style={{ height: 16 }} />
        <Text style={[type.title, styles.section]}>History</Text>
        {history.length === 0 ? (
          <GlassCard><Text style={styles.body}>No history yet. Reservations and listings you make will appear here for one tap reuse.</Text></GlassCard>
        ) : history.map((h) => {
          const exists = h.listingId ? listings.some((l) => l.id === h.listingId) : false;
          return (
            <View key={h.id} style={{ marginBottom: 10 }}>
              <GlassCard>
                <View style={styles.row}>
                  <Text style={[styles.body, { flex: 1 }]}>{h.title}</Text>
                  {exists ? (<Pressable onPress={() => router.push(`/listing/${h.listingId}` as never)} accessibilityRole="button"><Text style={styles.reuse}>Reuse</Text></Pressable>) : null}
                </View>
                <Text style={styles.meta}>{new Date(h.at).toLocaleDateString()} {new Date(h.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</Text>
              </GlassCard>
            </View>
          );
        })}
        <View style={{ height: 8 }} />
        <GhostButton label="Back to Browse" onPress={() => router.replace('/')} />
      </ScrollView>
      <BottomTabs current="/" />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  kicker: { ...type.label, color: palette.limeDeep, textTransform: 'uppercase' },
  headline: { color: palette.ink, marginTop: 6 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  bigNum: { fontFamily: 'Lexend_800ExtraBold', fontSize: 56, color: palette.limeDeep, textAlign: 'center' },
  bigLabel: { ...type.caption, color: palette.inkSoft, textAlign: 'center', textTransform: 'uppercase', marginBottom: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6, gap: 10 },
  metaStrong: { ...type.bodyStrong, color: palette.inkSoft },
  meta: { ...type.caption, color: palette.muted, marginTop: 4 },
  section: { color: palette.ink, marginBottom: 12 },
  reuse: { ...type.bodyStrong, color: palette.raspberry },
});
