import { useRouter } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomTabs, GhostButton, GlassCard } from '@/components/ui';
import { palette, type, useResponsive } from '@/lib/theme';
import { DISCLAIMER, SAFETY_NOTE } from '@/lib/types';
const QA: { q: string; a: string }[] = [
  { q: 'How does RescuePlate work?', a: 'Shops list surplus food near closing time at a low price. Browse by category or search, reserve a bag, then show your pickup code at the shop inside the pickup window.' },
  { q: 'What is a surprise bag?', a: 'The shop packs what is left at the end of the day, so the exact mix can vary. The listing describes the kind of food to expect, and the price is far below the full value.' },
  { q: 'Is the food safe to eat?', a: SAFETY_NOTE },
  { q: 'What does DEMO mean?', a: 'Listings labelled DEMO were made on your device by the built in demo data, and listing drafts from rough notes are labelled DEMO when they come from the on-device demo helper. When the live service is configured, drafts are labelled LIVE AI instead.' },
  { q: 'I run a shop. How do I list food?', a: 'Open the Write tab, type rough notes like "6 croissants, 2 loaves, pick up by 8", and the helper writes a clear listing with a suggested rescue price. Review it, then add it to the board.' },
  { q: 'How is my impact worked out?', a: 'Each reserved bag adds its estimated weight. Meals rescued are about two meals per kilogram, and money saved is the full value minus what you paid. Cancelled reservations do not count.' },
  { q: 'Do my selections carry over?', a: 'No. Search, category and the listing writer start fresh every visit, while your history of reservations and listings is saved and shown in Settings and on the Impact screen. You can clear history in Settings at any time.' },
  { q: 'Is my data private?', a: 'Reservations and listings stay on your device. When accounts are set up, your data lives under your own account only, and nobody else can read it.' },
];
export default function HelpScreen() {
  const router = useRouter(); const { pad, contentMaxWidth } = useResponsive();
  return (<SafeAreaView style={styles.safe} edges={['top']}><ScrollView contentContainerStyle={[styles.content, { paddingHorizontal: pad, maxWidth: contentMaxWidth }]}><Text style={styles.title}>Help</Text><Text style={styles.body}>{DISCLAIMER}</Text>{QA.map((item) => (<View key={item.q} style={{ marginBottom: 12 }}><GlassCard><Text style={type.subtitle}>{item.q}</Text><Text style={styles.body}>{item.a}</Text></GlassCard></View>))}<GhostButton label="Back to Settings" onPress={() => router.replace('/settings')} /></ScrollView><BottomTabs current="/settings" /></SafeAreaView>);
}
const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: palette.ground }, content: { paddingTop: 24, paddingBottom: 32, alignSelf: 'center', width: '100%' }, title: { fontFamily: 'Lexend_800ExtraBold', fontSize: 34, lineHeight: 38, color: palette.ink, marginBottom: 16 }, body: { ...type.body, color: palette.body, marginTop: 6 } });
