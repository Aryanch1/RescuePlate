import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabs, DemoBadge, GhostButton, GlassCard, PrimaryButton } from '@/components/ui';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { SAFETY_NOTE, categoryColor, categoryIcon, money, type Reservation } from '@/lib/types';

export default function ListingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { listings, reserve } = useApp();
  const router = useRouter(); const r = useResponsive();
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const listing = listings.find((l) => l.id === id);
  if (!listing) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]}>
          <Text style={styles.title}>Listing not found</Text>
          <GlassCard>
            <Text style={type.subtitle}>This bag is gone</Text>
            <Text style={styles.body}>It may have sold out or been cleared with the demo data. Browse the board for todays other rescue bags.</Text>
            <View style={styles.gap} />
            <PrimaryButton label="Back to Browse" onPress={() => router.replace('/')} />
          </GlassCard>
        </ScrollView>
        <BottomTabs current="/" />
      </SafeAreaView>
    );
  }
  const soldOut = listing.bagsLeft <= 0;
  const doReserve = () => {
    const res = reserve(listing);
    if (!res) { setError('Sorry, this bag just sold out. Pick another one from the board.'); return; }
    setError(null); setConfirmed(res);
  };
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]} showsVerticalScrollIndicator={false}>
        <GhostButton label="Back to Browse" onPress={() => router.replace('/')} />
        <View style={styles.gap} />
        <View style={[styles.catBand, { backgroundColor: categoryColor(listing.category) }]}>
          <MaterialCommunityIcons name={categoryIcon(listing.category) as keyof typeof MaterialCommunityIcons.glyphMap} size={26} color="#FFFFFF" />
          <Text style={styles.catBandText}>{listing.category.toUpperCase()}</Text>
          {listing.isDemo ? <DemoBadge /> : null}
        </View>
        <Text style={styles.shop}>{listing.shop}</Text>
        <Text style={[r.display, styles.headline]}>{listing.title}</Text>
        <Text style={styles.body}>{listing.contents}</Text>
        <View style={{ height: 14 }} />
        <GlassCard>
          <View style={styles.row}><Text style={styles.label}>Pickup window</Text><Text style={styles.value}>{listing.pickupStart} to {listing.pickupEnd} today</Text></View>
          <View style={styles.row}><Text style={styles.label}>Distance</Text><Text style={styles.value}>{listing.distanceKm.toFixed(1)} km away</Text></View>
          <View style={styles.row}><Text style={styles.label}>Bags left</Text><Text style={styles.value}>{soldOut ? 'Sold out' : `${listing.bagsLeft} left`}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Full value</Text><Text style={[styles.value, styles.was]}>{money(listing.originalValue)}</Text></View>
          <View style={styles.row}><Text style={styles.label}>Food in this bag</Text><Text style={styles.value}>About {listing.kgEstimate.toFixed(1)} kg</Text></View>
        </GlassCard>
        <Text style={styles.safety}>{SAFETY_NOTE}</Text>
        {confirmed ? (
          <GlassCard>
            <Text style={type.subtitle}>Reserved. See you at pickup.</Text>
            <Text style={styles.body}>Show this code at {confirmed.shop} between {confirmed.pickupStart} and {confirmed.pickupEnd}.</Text>
            <Text style={styles.code}>{confirmed.code}</Text>
            <PrimaryButton label="Open My Pickups" onPress={() => router.replace('/pickups')} />
          </GlassCard>
        ) : (
          <PrimaryButton label={soldOut ? 'Sold out' : `Reserve this bag · ${money(listing.price)}`} disabled={soldOut} onPress={doReserve} />
        )}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </ScrollView>
      <BottomTabs current="/" />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  title: { fontFamily: 'Lexend_800ExtraBold', fontSize: 34, lineHeight: 38, color: palette.ink, marginBottom: 16 },
  headline: { color: palette.ink, marginTop: 6 },
  shop: { ...type.caption, color: palette.raspberry, textTransform: 'uppercase', marginTop: 14 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  gap: { height: 12 },
  catBand: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 14 },
  catBandText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', letterSpacing: 1, flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 7, gap: 10 },
  label: { ...type.body, color: palette.body },
  value: { ...type.bodyStrong, color: palette.ink, textAlign: 'right' },
  was: { textDecorationLine: 'line-through', color: palette.muted },
  safety: { ...type.body, color: palette.warn, marginVertical: 16 },
  code: { fontFamily: 'Lexend_800ExtraBold', fontSize: 34, color: palette.raspberry, textAlign: 'center', marginVertical: 14, letterSpacing: 2 },
  error: { ...type.bodyStrong, color: palette.error, marginTop: 12 },
});
