import { AccessibleText as Text } from '../../components/ui/AccessibleText';
import { useTranslation } from '../../localization/LanguageProvider';
import { Image, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppScreen } from '../../components/app/AppScreen';
import { CareGroup, CareRow, useCareStyles } from '../../components/app/CareUI';
import { PageIntro } from '../../components/app/PageIntro';
import { TouchTarget } from '../../components/ui/TouchTarget';
import { AppIcon, type AppIconName } from '../../components/app/AppIcon';
import { usePalette } from '../../theme/AppearanceProvider';
import { fonts, typeStyles } from '../../theme/tokens';

const quickModules: { title: string; detail: string; icon: AppIconName; path: '/yoga-meditation' | '/meditation' | '/medicine-library' | '/activity'; tone: 'mint' | 'secondary' | 'subtle' }[] = [
  { title: 'Yoga & Meditation', detail: 'Guided flows & breathing', icon: 'leaf', path: '/yoga-meditation', tone: 'mint' },
  { title: 'Calm Zone', detail: 'Sounds, focus & rest', icon: 'cloud', path: '/meditation', tone: 'secondary' },
  { title: 'Medicine Library', detail: 'Uses, safety & info', icon: 'medicalCase', path: '/medicine-library', tone: 'subtle' },
  { title: 'Activity & Vitals', detail: 'Steps, sleep & heart', icon: 'trend', path: '/activity', tone: 'mint' },
];

export default function ExploreRoute() {
  const router = useRouter();
  const { t: tr } = useTranslation(), c = useCareStyles(), colors = usePalette();
  const toneBg = { mint: colors.mintSurface, secondary: colors.secondarySurface, subtle: colors.subtle };
  const toneFg = { mint: colors.primary, secondary: colors.secondary, subtle: colors.primaryPressed };
  return <AppScreen>
    <PageIntro title="Explore Arogio" description="Guided wellness, trusted health articles, and urgent care tools in one place." icon="explore" tone="lavender" />
    <TouchTarget accessibilityRole="button" accessibilityLabel={tr('Explore health articles')} onPress={() => router.push('/articles')} style={({ pressed }) => [s.feature, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}>
      <Image source={require('../../../assets/articles/mindfulness.jpg')} accessible={false} style={s.image} />
      <View style={s.featureCopy}>
        <View style={[s.badge, { backgroundColor: colors.mintSurface }]}>
          <Text style={[typeStyles.label, { color: colors.primaryPressed }]}>{tr('Health Guides')}</Text>
        </View>
        <Text style={c.title}>{tr('A fresh perspective')}</Text>
        <Text style={c.text}>{tr('Explore articles on movement, rest, nutrition and everyday wellbeing.')}</Text>
        <View style={s.inline}><Text style={{ fontFamily: fonts.semibold, color: colors.primary }}>{tr('Browse articles')}</Text><AppIcon name="right" size={18} color={colors.primary} /></View>
      </View>
    </TouchTarget>
    <View style={s.grid}>
      {quickModules.map(item => (
        <TouchTarget
          key={item.title}
          accessibilityRole="button"
          onPress={() => router.push(item.path)}
          style={({ pressed }) => [s.tile, { backgroundColor: colors.surface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}
        >
          <View style={[s.tileIcon, { backgroundColor: toneBg[item.tone] }]}>
            <AppIcon name={item.icon} size={22} color={toneFg[item.tone]} />
          </View>
          <Text numberOfLines={1} style={[typeStyles.rowTitle, { color: colors.ink, fontSize: 15 }]}>{tr(item.title)}</Text>
          <Text numberOfLines={2} style={[typeStyles.detail, { color: colors.muted }]}>{tr(item.detail)}</Text>
        </TouchTarget>
      ))}
    </View>
    <CareGroup title="Make room for a pause">
      <CareRow icon="leaf" title={tr('Yoga postures & guided flows')} detail={tr('Seated, standing & gentle evening routines')} onPress={() => router.push('/yoga')} />
      <CareRow icon="cloud" title={tr('Guided meditation & breathing')} detail={tr('Breathing pacers, body scan & rest sessions')} onPress={() => router.push('/guided-meditation')} />
      <CareRow icon="book" title={tr('Guided wellness collections')} detail={tr('Curated playlists for calm and sleep')} onPress={() => router.push('/wellness-collections')} />
    </CareGroup>
    <CareGroup title="Help close at hand">
      <CareRow icon="bloodBank" title={tr('Blood banks')} detail={tr('Find nearby blood banks and contact details')} onPress={() => router.push('/blood-banks')} />
      <CareRow icon="phone" title={tr('Emergency contacts')} detail={tr('112 emergency, 108 ambulance & urgent numbers')} onPress={() => router.push('/emergency')} />
      <CareRow icon="shield" title={tr('Health records')} detail={tr('Keep prescriptions and lab reports together')} onPress={() => router.push('/health-records')} />
    </CareGroup>
  </AppScreen>;
}
const s = StyleSheet.create({
  feature: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  image: { width: '100%', height: 164 },
  featureCopy: { padding: 18, gap: 8 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexGrow: 1, flexBasis: '47%', padding: 14, borderRadius: 18, borderWidth: 1, gap: 6, minHeight: 118 },
  tileIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
});
