import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BasketFill, BottomTabs, Chip, DemoBadge, Field, GlassCard } from '@/components/ui';
import { matchListings } from '@/lib/logic';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { CATEGORIES, categoryColor, categoryIcon, money, type Category, type Listing } from '@/lib/types';

function ListingCard({ listing, wide }: { listing: Listing; wide?: boolean }) {
  const router = useRouter();
  const soldOut = listing.bagsLeft <= 0;
  return (
    <View style={[styles.cardWrap, wide ? styles.cardWide : null]}>
      <GlassCard>
        <View style={[styles.catBand, { backgroundColor: categoryColor(listing.category) }]}>
          <MaterialCommunityIcons name={categoryIcon(listing.category) as keyof typeof MaterialCommunityIcons.glyphMap} size={22} color="#FFFFFF" />
          <Text style={styles.catBandText}>{listing.category.toUpperCase()}</Text>
          {listing.isDemo ? <DemoBadge /> : null}
        </View>
        <Text style={styles.shop}>{listing.shop}</Text>
        <Text style={type.subtitle}>{listing.title}</Text>
        <Text style={styles.meta} numberOfLines={2}>{listing.contents}</Text>
        <View style={styles.row}>
          <Text style={styles.metaStrong}>{listing.distanceKm.toFixed(1)} km away</Text>
          <Text style={styles.metaStrong}>Pickup {listing.pickupStart} to {listing.pickupEnd}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.left}>{soldOut ? 'Sold out' : `${listing.bagsLeft} bags left`}</Text>
          <Text style={styles.was}>was {money(listing.originalValue)}</Text>
        </View>
        <Pressable
          disabled={soldOut}
          onPress={() => router.push(`/listing/${listing.id}` as never)}
          accessibilityRole="button"
          style={[styles.cta, soldOut ? styles.ctaOff : null]}
        >
          <Text style={styles.ctaText}>{soldOut ? 'Sold out' : `Reserve · ${money(listing.price)}`}</Text>
        </Pressable>
      </GlassCard>
    </View>
  );
}

export default function HomeScreen() {
  const { listings, impact } = useApp();
  const router = useRouter(); const r = useResponsive();
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const results = useMemo(() => matchListings(listings, category, query), [listings, category, query]);
  const onRefresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 900); };
  const hero = (
    <View>
      <View style={styles.heroTop}>
        <Text style={styles.kicker}>RESCUEPLATE</Text>
        <Pressable onPress={onRefresh} accessibilityRole="button" accessibilityLabel="Refresh listings" style={styles.refreshBtn}>
          <BasketFill active={refreshing} />
        </Pressable>
      </View>
      <Text style={[r.display, styles.headline]}>Good food, rescued not wasted.</Text>
      <Text style={styles.intro}>Local bakeries, cafes and grocers list surplus food near closing time at a low price. Reserve a bag, pick it up in the window, and watch your impact grow.</Text>
      <Pressable onPress={() => router.push('/impact')} accessibilityRole="button">
        <View style={styles.impactStrip}>
          <View style={styles.impactCell}><Text style={styles.impactNum}>{impact.mealsRescued}</Text><Text style={styles.impactLabel}>meals rescued</Text></View>
          <View style={styles.impactCell}><Text style={styles.impactNum}>{money(impact.moneySaved)}</Text><Text style={styles.impactLabel}>money saved</Text></View>
          <View style={styles.impactCell}><Text style={styles.impactNum}>{impact.kgSaved.toFixed(1)} kg</Text><Text style={styles.impactLabel}>food saved</Text></View>
        </View>
      </Pressable>
    </View>
  );
  const board = (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        <Chip label="All" selected={category === 'All'} onPress={() => setCategory('All')} />
        {CATEGORIES.map((c) => (<Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />))}
      </ScrollView>
      <Field label="Search or craving" placeholder="Try croissants, veg, cake" value={query} onChangeText={setQuery} />
      <Text style={styles.meta}>Search and category start fresh every visit. Demo listings are labelled DEMO.</Text>
      <View style={{ height: 10 }} />
      {results.length === 0 ? (
        <GlassCard>
          <Text style={type.subtitle}>Nothing matches right now</Text>
          <Text style={styles.meta}>Try a different category or a shorter search. New surplus bags usually appear near closing time, so check back later today.</Text>
        </GlassCard>
      ) : (
        <View style={r.twoPane ? styles.grid : undefined}>
          {results.map((l) => (<ListingCard key={l.id} listing={l} wide={r.twoPane} />))}
        </View>
      )}
    </View>
  );
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={palette.raspberry} />}
        showsVerticalScrollIndicator={false}
      >
        {hero}
        <View style={{ height: 18 }} />
        {board}
      </ScrollView>
      <BottomTabs current="/" />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { ...type.label, color: palette.raspberry, textTransform: 'uppercase' },
  refreshBtn: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  headline: { color: palette.ink, marginTop: 8 },
  intro: { ...type.body, color: palette.body, marginTop: 10 },
  impactStrip: { flexDirection: 'row', backgroundColor: palette.limeSoft, borderRadius: 24, paddingVertical: 14, paddingHorizontal: 10, marginTop: 16 },
  impactCell: { flex: 1, alignItems: 'center' },
  impactNum: { fontFamily: 'Lexend_800ExtraBold', fontSize: 22, color: palette.limeDeep },
  impactLabel: { ...type.caption, color: palette.inkSoft, textAlign: 'center' },
  chipRow: { marginBottom: 4 },
  cardWrap: { marginBottom: 14 },
  cardWide: { width: '48%', flexGrow: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  catBand: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 16, paddingVertical: 8, paddingHorizontal: 12, marginBottom: 12 },
  catBandText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', letterSpacing: 1, flex: 1 },
  shop: { ...type.caption, color: palette.raspberry, textTransform: 'uppercase' },
  meta: { ...type.body, color: palette.body, marginTop: 6 },
  metaStrong: { ...type.bodyStrong, color: palette.inkSoft },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, gap: 8, flexWrap: 'wrap' },
  left: { ...type.bodyStrong, color: palette.limeDeep },
  was: { ...type.body, color: palette.muted, textDecorationLine: 'line-through' },
  cta: { backgroundColor: palette.raspberry, borderRadius: 999, paddingVertical: 13, alignItems: 'center', marginTop: 14 },
  ctaOff: { backgroundColor: palette.muted },
  ctaText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
