import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabs, BouncingDots, Chip, DemoBadge, Field, GhostButton, GlassCard, LiveBadge, PrimaryButton } from '@/components/ui';
import { fetchWrittenListing } from '@/lib/ai';
import { useApp } from '@/lib/store';
import { palette, type, useResponsive } from '@/lib/theme';
import { money, type ListingDraft } from '@/lib/types';

const EXAMPLES = [
  '6 croissants, 2 loaves, pick up by 8',
  '3 yogurts and cheese, pick up by 9',
  '5 cakes and 4 tarts, pick up by 7:30 pm',
];
export default function WriteScreen() {
  const { addListing } = useApp();
  const router = useRouter(); const r = useResponsive();
  const [shop, setShop] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<ListingDraft | null>(null);
  const [source, setSource] = useState<'live' | 'demo'>('demo');
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const runWrite = async () => {
    if (!notes.trim()) { setError('Write a few rough notes first, like the examples above.'); return; }
    setBusy(true); setError(null); setAdded(false);
    try { const out = await fetchWrittenListing(notes); setDraft(out.draft); setSource(out.source); }
    finally { setBusy(false); }
  };
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: r.pad, maxWidth: r.contentMaxWidth }]} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>FOR SHOPS</Text>
        <Text style={[r.display, styles.headline]}>Write my listing.</Text>
        <Text style={styles.body}>Closing time is busy. Type rough notes and the helper turns them into a clear listing with a fair rescue price and a pickup window. Notes start fresh every visit.</Text>
        <View style={{ height: 16 }} />
        <GlassCard>
          <Field label="Your shop name" placeholder="Sunrise Bakery" value={shop} onChangeText={setShop} autoCapitalize="words" />
          <Field label="Rough notes" placeholder="6 croissants, 2 loaves, pick up by 8" value={notes} onChangeText={setNotes} multiline />
          <Text style={styles.label}>Try an example</Text>
          <View style={styles.chipWrap}>{EXAMPLES.map((e) => (<Chip key={e} label={e} selected={notes === e} onPress={() => setNotes(e)} />))}</View>
          {busy ? <BouncingDots /> : <PrimaryButton label="Write my listing" onPress={runWrite} />}
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </GlassCard>
        {draft ? (
          <>
            <View style={{ height: 14 }} />
            <GlassCard>
              <View style={styles.badgeRow}>{source === 'live' ? <LiveBadge /> : <DemoBadge />}<Text style={styles.meta}>{draft.category} · {draft.bags} bags</Text></View>
              <Text style={[type.title, styles.draftTitle]}>{draft.title}</Text>
              <Text style={styles.body}>{draft.contents}</Text>
              <View style={styles.row}><Text style={styles.metaStrong}>Rescue price</Text><Text style={styles.price}>{money(draft.suggestedPrice)}</Text></View>
              <View style={styles.row}><Text style={styles.metaStrong}>Full value</Text><Text style={styles.metaStrong}>{money(draft.suggestedOriginalValue)}</Text></View>
              <View style={styles.row}><Text style={styles.metaStrong}>Pick up by</Text><Text style={styles.metaStrong}>{draft.pickupEnd}</Text></View>
              <View style={{ height: 12 }} />
              {added ? (
                <>
                  <Text style={styles.added}>Your listing is on the board now. People nearby can reserve it.</Text>
                  <View style={{ height: 10 }} />
                  <PrimaryButton label="View it on Browse" onPress={() => router.replace('/')} />
                </>
              ) : (
                <PrimaryButton label="Add this listing to the board" onPress={() => { addListing(shop, draft); setAdded(true); }} />
              )}
              <View style={{ height: 10 }} />
              <GhostButton label="Start over" onPress={() => { setDraft(null); setNotes(''); setAdded(false); }} />
            </GlassCard>
          </>
        ) : null}
      </ScrollView>
      <BottomTabs current="/write" />
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.ground },
  content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' },
  kicker: { ...type.label, color: palette.limeDeep, textTransform: 'uppercase' },
  headline: { color: palette.ink, marginTop: 6 },
  body: { ...type.body, color: palette.body, marginTop: 6 },
  label: { ...type.label, color: palette.inkLight, marginBottom: 6, textTransform: 'uppercase' },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  badgeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  meta: { ...type.body, color: palette.body },
  metaStrong: { ...type.bodyStrong, color: palette.inkSoft },
  draftTitle: { color: palette.ink, marginTop: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  price: { fontFamily: 'Lexend_800ExtraBold', fontSize: 22, color: palette.raspberry },
  added: { ...type.bodyStrong, color: palette.limeDeep },
  error: { ...type.bodyStrong, color: palette.error, marginTop: 12 },
});
