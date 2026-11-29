import { AccessibleText as Text } from '../../components/ui/AccessibleText';
import { useCallback, useState } from 'react';
import { Image, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useFocusEffect, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../components/ui/Button';
import { AppScreen } from '../../components/app/AppScreen';
import { TouchTarget } from '../../components/ui/TouchTarget';
import { AppIcon } from '../../components/app/AppIcon';
import { useAuth } from '../authentication/context/AuthContext';
import { useWellness } from '../personal-wellness/WellnessContext';
import { useHealthSync } from '../health-connections/HealthSyncProvider';
import { AppSearchBar } from '../care-directory/CarePrimitives';
import { detectDirectoryCity } from '../care-directory/useDirectoryLocation';
import { usePalette } from '../../theme/AppearanceProvider';
import { useTranslation } from '../../localization/LanguageProvider';
import { fonts, typeStyles } from '../../theme/tokens';
import { loadDiscovery } from './discoveryApi';
import { HomeVitals } from './HomeVitals';
import { HomeRoutines } from './HomeRoutines';
import { HomeCareDiscovery, HomeGuides } from './HomeDiscovery';

const actions = [
  { title: 'Hospitals', subtitle: 'Nearby clinics', icon: 'hospital', path: '/hospitals', tone: 'mint' },
  { title: 'Doctors', subtitle: 'Specialists', icon: 'stethoscope', path: '/doctors', tone: 'blue' },
  { title: 'Blood Banks', subtitle: 'Urgent donors', icon: 'blood', path: '/blood-banks', tone: 'rose' },
  { title: 'Medicines', subtitle: 'Dose & info', icon: 'medicalCase', path: '/medicine-library', tone: 'pale' },
  { title: 'Jeeva AI', subtitle: 'Health Q&A', icon: 'robot', path: '/jeeva', tone: 'brand' },
  { title: 'Articles', subtitle: 'Health guides', icon: 'book', path: '/articles', tone: 'mint' },
  { title: 'Yoga & Calm', subtitle: 'Guided sessions', icon: 'leaf', path: '/yoga-meditation', tone: 'neutral' },
  { title: 'Activity', subtitle: 'Steps & vitals', icon: 'trend', path: '/activity', tone: 'blue' },
] as const;
const suggestions = [
  { title: 'SMS Hospital', search: 'SMS' },
  { title: 'Cardiologists', search: 'Cardiology' },
  { title: 'Blood banks', path: '/blood-banks' },
  { title: 'Medicines', path: '/medicine-library' },
] as const;

export function HomeScreen() {
  const router = useRouter(), colors = usePalette(), { t } = useTranslation(), { user } = useAuth();
  const wellness = useWellness(), health = useHealthSync(), { fontScale } = useWindowDimensions();
  const [search, setSearch] = useState('');
  const [city, setCity] = useState<string | null>(null);
  useFocusEffect(useCallback(() => {
    let active = true;
    void detectDirectoryCity().catch(() => '').then(value => { if (active) setCity(value); });
    return () => { active = false; };
  }, []));
  const discovery = useQuery({ queryKey: ['home-discovery', city], enabled: !!city, queryFn: ({ signal }) => loadDiscovery(signal, city ?? ''), staleTime: 60000 });
  const name = user?.fullName?.split(' ')[0] || user?.username;
  const tones = {
    mint: [colors.mintSurface, colors.primary], blue: [colors.secondarySurface, colors.secondary],
    rose: [colors.roseSurface, colors.error], pale: [colors.subtle, colors.secondary],
    brand: [colors.primary, colors.onPrimary], neutral: [colors.subtle, colors.primary],
  };
  const find = () => router.navigate({ pathname: '/find-care', params: { search } });
  return <AppScreen refreshing={wellness.loading || health.busy || discovery.isRefetching} onRefresh={() => void Promise.allSettled([wellness.refresh(), health.run(), ...(city ? [discovery.refetch()] : [])])}>
    <View style={s.page}>
      <View style={[s.welcome, { backgroundColor: colors.mintSurface }]}>
        <Text accessibilityRole="header" style={[s.welcomeTitle, { color: colors.ink }]}>
          {name ? t('Namaste') + ', ' + name : t('Namaste')}
        </Text>
        <Text style={[typeStyles.body, { color: colors.muted }]}>{t('How can we help your health today?')}</Text>
      </View>
      <View style={{ gap: 6 }}>
        <AppSearchBar value={search} onChange={setSearch} onSubmit={find} label="Search doctors, hospitals, medicines…" />
        <View style={s.quickActions}>
          <TouchTarget
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/find-care', params: { nearby: '1' } })}
            style={({ pressed }) => [s.quickPill, { backgroundColor: colors.mintSurface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}
          >
            <AppIcon name="location" size={16} color={colors.primaryPressed} />
            <Text style={[typeStyles.label, { color: colors.primaryPressed }]}>{t('Find care nearby')}</Text>
          </TouchTarget>
          <TouchTarget
            accessibilityRole="button"
            onPress={() => router.push('/yoga-meditation')}
            style={({ pressed }) => [s.quickPill, { backgroundColor: colors.secondarySurface, borderColor: colors.border, opacity: pressed ? 0.8 : 1 }]}
          >
            <AppIcon name="leaf" size={16} color={colors.secondary} />
            <Text style={[typeStyles.label, { color: colors.secondary }]}>{t('Yoga & Meditation')}</Text>
          </TouchTarget>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.suggestions}><View style={s.suggestionCaption}><AppIcon name="trend" size={13} color={colors.muted} /><Text style={[typeStyles.label, { color: colors.muted }]}>{t('Explore:')}</Text></View>{suggestions.map(item => <TouchTarget key={item.title} accessibilityRole="button" onPress={() => 'search' in item ? router.navigate({ pathname: '/find-care', params: { search: item.search } }) : router.push(item.path)} style={s.chipTarget}><View style={[s.chip, { backgroundColor: item.title === 'Blood banks' ? colors.errorSurface : colors.surface }]}><Text style={[typeStyles.label, { color: item.title === 'Blood banks' ? colors.error : colors.ink }]}>{t(item.title)}</Text></View></TouchTarget>)}</ScrollView>
      </View>
      <TouchTarget accessibilityRole="button" accessibilityLabel={t('Emergency help. Open emergency contacts')} onPress={() => router.push('/emergency')} style={({ pressed }) => [s.emergency, { backgroundColor: colors.errorSurface, opacity: pressed ? 0.8 : 1 }]}>
        <View style={[s.emergencyIcon, { backgroundColor: colors.error }]}><AppIcon name="emergency" size={26} color={colors.onError} /></View><View style={s.copy}><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}><Text style={[typeStyles.title, { color: colors.ink, fontFamily: fonts.bold }]}>{t('Emergency Help')}</Text><Text style={[s.emergencyBadge, { color: colors.onError, backgroundColor: colors.error }]}>24×7</Text></View><Text style={[typeStyles.detail, { color: colors.muted }]}>{t('112 emergency, 108 ambulance & urgent care contacts')}</Text></View><View style={[s.arrow, { backgroundColor: colors.surface }]}><AppIcon name="arrow" color={colors.error} size={18} /></View>
      </TouchTarget>
      <View style={{ gap: 12 }}>
        <Text accessibilityRole="header" style={[typeStyles.heading, { color: colors.ink }]}>{t('Your daily routine')}</Text>
        <HomeRoutines />
        {user && <Button title={t('View today’s routine')} variant="secondary" onPress={() => router.push('/today')} />}
      </View>
      <TouchTarget accessibilityRole="button" onPress={() => router.push('/guided-meditation')} style={[s.calm, { backgroundColor: colors.secondarySurface }]}>
        <View style={[s.shortcutIcon, { backgroundColor: colors.surface }]}><AppIcon name="leaf" size={27} color={colors.secondary} /></View>
        <View style={s.copy}>
          <Text style={[typeStyles.title, { color: colors.ink }]}>{t('Make time for a short reset')}</Text>
          <Text style={[typeStyles.body, { color: colors.muted }]}>{t('Browse meditation')}</Text>
        </View>
        <AppIcon name="right" size={20} color={colors.secondary} />
      </TouchTarget>
      <View style={{ gap: 12 }}>
        <View style={s.sectionHead}>
          <View style={s.copy}>
            <Text accessibilityRole="header" style={[typeStyles.heading, { color: colors.ink }]}>{t('Explore Arogio')}</Text>
            <Text style={[typeStyles.detail, { color: colors.muted }]}>{t('Quick access to care, wellness and tools')}</Text>
          </View>
          <TouchTarget accessibilityRole="button" onPress={() => router.navigate('/explore')} style={s.seeAll}>
            <Text style={[typeStyles.label, { color: colors.primary }]}>{t('See all')}</Text>
            <AppIcon name="right" size={13} color={colors.primary} />
          </TouchTarget>
        </View>
        <View style={s.actions}>
          {actions.map(action => {
            const isBrand = action.tone === 'brand';
            return (
              <TouchTarget key={action.title} accessibilityRole="button" onPress={() => router.navigate(action.path)}
                style={({ pressed }) => [
                  s.shortcut,
                  {
                    flexBasis: fontScale > 1.3 ? '100%' : '47%',
                    backgroundColor: isBrand ? colors.brandSurface : colors.surface,
                    borderColor: isBrand ? colors.brandSurface : colors.border,
                    opacity: pressed ? 0.78 : 1,
                  },
                ]}>
                <View style={[s.exploreIcon, { backgroundColor: isBrand ? 'rgba(255,255,255,0.18)' : tones[action.tone][0] }]}>
                  <AppIcon name={action.icon} size={20} color={isBrand ? colors.onBrand : tones[action.tone][1]} />
                </View>
                <View style={s.copy}>
                  <Text numberOfLines={1} style={[typeStyles.rowTitle, { fontSize: 15, lineHeight: 20, color: isBrand ? colors.onBrand : colors.ink }]}>{t(action.title)}</Text>
                  <Text numberOfLines={1} style={[typeStyles.detail, { color: isBrand ? colors.brandSoft : colors.muted }]}>{t(action.subtitle)}</Text>
                </View>
              </TouchTarget>
            );
          })}
        </View>
      </View>
      <HomeVitals />
      <View style={[s.jeeva, { backgroundColor: colors.brandSurface }]}>
        <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} preserveAspectRatio="none"><Defs><LinearGradient id="jeeva-home" x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor="#00624E" /><Stop offset="1" stopColor="#087D65" /></LinearGradient></Defs><Rect width="100%" height="100%" fill="url(#jeeva-home)" /><Circle cx="100%" cy="100%" r="92" fill={colors.brandSoft} opacity={0.12} /></Svg>
        <View style={s.jeevaContent}>
          <View style={s.greeting}>
            <View style={[s.copy, { gap: 6 }]}>
              <Text accessibilityRole="header" style={[typeStyles.heading, { color: colors.onBrand }]}>{t('Ask Jeeva AI')}</Text>
              <Text style={[typeStyles.body, { color: colors.onBrand }]}>{t('Explore health topics and learn how to use your Arogio trackers.')}</Text>
            </View>
            <Image source={require('../../../assets/home/robot.png')} resizeMode="contain" style={s.jeevaArt} accessible={false} />
          </View>
          <TouchTarget accessibilityRole="button" onPress={() => router.navigate('/jeeva')} style={[s.jeevaAction, { backgroundColor: colors.surface }]}>
            <Text style={[typeStyles.label, { color: colors.primaryPressed }]}>{t('Start with Jeeva')}</Text>
            <AppIcon name="arrow" color={colors.primaryPressed} size={18} />
          </TouchTarget>
        </View>
      </View>
      {city ? <HomeCareDiscovery city={city} data={discovery.data} pending={discovery.isPending} error={discovery.isError} retry={() => void discovery.refetch()} /> : city === '' ? <Button title={t('Choose a city to find care')} variant="secondary" onPress={() => router.push('/find-care')} /> : null}
      <HomeGuides />
      <View style={[s.trust, { backgroundColor: colors.subtle }]}><View style={[s.trustIcon, { backgroundColor: colors.surface }]}><AppIcon name="shield" size={27} color={colors.primary} /></View><Text accessibilityRole="header" style={[typeStyles.title, { color: colors.ink, textAlign: 'center' }]}>{t('Arogio Healthcare Discovery')}</Text><Text style={[typeStyles.body, { textAlign: 'center', color: colors.muted }]}>{t('Contact the provider to confirm details before travelling.')}</Text><View style={s.trustFooter}><AppIcon name="check" size={15} color={colors.primary} /><Text style={[typeStyles.label, { color: colors.muted }]}>{t('Free care discovery')}</Text><AppIcon name="shield" size={15} color={colors.primary} /><Text style={[typeStyles.label, { color: colors.muted }]}>{t('Provider contact details')}</Text></View></View>
    </View>
  </AppScreen>;
}
const s = StyleSheet.create({
  page: { gap: 28 }, copy: { flex: 1, minWidth: 0 }, greeting: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  suggestions: { alignItems: 'center', gap: 6 }, suggestionCaption: { flexDirection: 'row', alignItems: 'center', gap: 3 }, chipTarget: { justifyContent: 'center' }, chip: { borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5 },
  emergency: { padding: 16, minHeight: 106, borderRadius: 18, flexDirection: 'row', gap: 12, alignItems: 'center' }, emergencyIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' }, emergencyBadge: { fontFamily: fonts.bold, fontSize: 10, lineHeight: 15, paddingHorizontal: 6, borderRadius: 10 }, arrow: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  welcome: { padding: 22, borderRadius: 24, gap: 6 },
  welcomeTitle: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 38 },
  calm: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 20 },
  quickActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 2 },
  quickPill: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 14, paddingVertical: 10, minHeight: 42, borderRadius: 22, borderWidth: 1, alignSelf: 'flex-start' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 6, minHeight: 36 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  shortcut: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, minHeight: 68, borderRadius: 16, borderWidth: 1 },
  exploreIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  shortcutIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  jeeva: { borderRadius: 24, overflow: 'hidden' },
  jeevaContent: { padding: 20, gap: 16 },
  jeevaArt: { width: 58, height: 70, borderRadius: 16 }, jeevaAction: { alignSelf: 'flex-start', paddingHorizontal: 16, borderRadius: 28, flexDirection: 'row', alignItems: 'center', gap: 8 },
  trust: { padding: 20, borderRadius: 18, alignItems: 'center', gap: 10 }, trustIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }, trustFooter: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 6, paddingTop: 4 },
});
