import { AccessibleText as Text } from '../../components/ui/AccessibleText';
import { useCallback, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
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
import { HomeCareDiscovery } from './HomeDiscovery';

const primaryTiles = [
  { title: 'Medicines', subtitle: 'Reminders & doses', icon: 'medicalCase', path: '/medicines', tone: 'mint' },
  { title: 'Yoga & Calm', subtitle: 'Poses, music & breath', icon: 'leaf', path: '/yoga-meditation', tone: 'blue' },
  { title: 'My Family', subtitle: 'Care & tracking', icon: 'user', path: '/family', tone: 'mint' },
  { title: 'Find Care', subtitle: 'Hospitals & doctors', icon: 'hospital', path: '/find-care', tone: 'blue' },
] as const;

const secondaryTiles = [
  { title: 'Activity & Water', subtitle: 'Steps & hydration', icon: 'trend', path: '/activity', tone: 'blue' },
  { title: 'Blood Banks', subtitle: 'Urgent donors', icon: 'blood', path: '/blood-banks', tone: 'rose' },
  { title: 'Jeeva AI', subtitle: 'Ask health questions', icon: 'robot', path: '/jeeva', tone: 'brand' },
  { title: 'Health Guides', subtitle: 'Simple articles', icon: 'book', path: '/articles', tone: 'mint' },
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
    mint: [colors.mintSurface, colors.primary],
    blue: [colors.secondarySurface, colors.secondary],
    rose: [colors.roseSurface, colors.error],
    brand: [colors.primary, colors.onPrimary],
  };
  const find = () => router.navigate({ pathname: '/find-care', params: { search } });

  return (
    <AppScreen
      refreshing={wellness.loading || health.busy || discovery.isRefetching}
      onRefresh={() => void Promise.allSettled([wellness.refresh(), health.run(), ...(city ? [discovery.refetch()] : [])])}
    >
      <View style={s.page}>
        <View style={[s.welcome, { backgroundColor: colors.mintSurface }]}>
          <View style={s.welcomeTop}>
            <View style={s.copy}>
              <Text accessibilityRole="header" style={[s.welcomeTitle, { color: colors.ink }]}>
                {name ? `${t('Namaste')}, ${name}` : t('Namaste')}
              </Text>
              <Text style={[typeStyles.body, { color: colors.muted }]}>
                {t('Everything you need for daily care in one simple place.')}
              </Text>
            </View>
            {user && (
              <TouchTarget
                accessibilityRole="button"
                accessibilityLabel={t('My Family')}
                onPress={() => router.push('/family')}
                style={[s.familyPill, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <AppIcon name="user" size={16} color={colors.primary} />
                <Text style={[typeStyles.label, { color: colors.primary }]}>{t('My Family')}</Text>
              </TouchTarget>
            )}
          </View>
        </View>

        <View style={s.section}>
          <Text accessibilityRole="header" style={[typeStyles.heading, { color: colors.ink }]}>
            {t('Your daily routine')}
          </Text>
          <HomeRoutines />
          {user && (
            <Button title={t('View today’s routine')} variant="secondary" onPress={() => router.push('/today')} />
          )}
        </View>

        <View style={s.section}>
          <Text accessibilityRole="header" style={[typeStyles.heading, { color: colors.ink }]}>
            {t('Quick actions')}
          </Text>
          <View style={s.actions}>
            {primaryTiles.map((tile) => {
              const target = tile.path === '/family' && !user ? '/login' : tile.path;
              return (
                <TouchTarget
                  key={tile.title}
                  accessibilityRole="button"
                  onPress={() => router.navigate(target)}
                  style={({ pressed }) => [
                    s.bigTile,
                    {
                      flexBasis: fontScale > 1.25 ? '100%' : '47%',
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View style={[s.bigTileIcon, { backgroundColor: tones[tile.tone][0] }]}>
                    <AppIcon name={tile.icon} size={24} color={tones[tile.tone][1]} />
                  </View>
                  <View style={s.copy}>
                    <Text numberOfLines={1} style={[typeStyles.title, { fontSize: 16, lineHeight: 22, color: colors.ink }]}>
                      {t(tile.title)}
                    </Text>
                    <Text numberOfLines={2} style={[typeStyles.detail, { color: colors.muted }]}>
                      {t(tile.subtitle)}
                    </Text>
                  </View>
                </TouchTarget>
              );
            })}
          </View>
        </View>

        <TouchTarget
          accessibilityRole="button"
          accessibilityLabel={t('Emergency help. Open emergency contacts')}
          onPress={() => router.push('/emergency')}
          style={({ pressed }) => [s.emergency, { backgroundColor: colors.errorSurface, opacity: pressed ? 0.85 : 1 }]}
        >
          <View style={[s.emergencyIcon, { backgroundColor: colors.error }]}>
            <AppIcon name="emergency" size={26} color={colors.onError} />
          </View>
          <View style={s.copy}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <Text style={[typeStyles.title, { color: colors.ink, fontFamily: fonts.bold }]}>{t('Emergency Help')}</Text>
              <Text style={[s.emergencyBadge, { color: colors.onError, backgroundColor: colors.error }]}>24×7</Text>
            </View>
            <Text style={[typeStyles.detail, { color: colors.muted }]}>
              {t('112 emergency, 108 ambulance & urgent care contacts')}
            </Text>
          </View>
          <View style={[s.arrow, { backgroundColor: colors.surface }]}>
            <AppIcon name="arrow" color={colors.error} size={18} />
          </View>
        </TouchTarget>

        <View style={s.section}>
          <AppSearchBar value={search} onChange={setSearch} onSubmit={find} label="Search doctors, hospitals, medicines…" />
          <View style={s.actions}>
            {secondaryTiles.map((tile) => {
              const isBrand = tile.tone === 'brand';
              return (
                <TouchTarget
                  key={tile.title}
                  accessibilityRole="button"
                  onPress={() => router.navigate(tile.path)}
                  style={({ pressed }) => [
                    s.shortcut,
                    {
                      flexBasis: fontScale > 1.3 ? '100%' : '47%',
                      backgroundColor: isBrand ? colors.brandSurface : colors.surface,
                      borderColor: isBrand ? colors.brandSurface : colors.border,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <View style={[s.exploreIcon, { backgroundColor: isBrand ? 'rgba(255,255,255,0.18)' : tones[tile.tone][0] }]}>
                    <AppIcon name={tile.icon} size={20} color={isBrand ? colors.onBrand : tones[tile.tone][1]} />
                  </View>
                  <View style={s.copy}>
                    <Text numberOfLines={1} style={[typeStyles.rowTitle, { fontSize: 15, lineHeight: 20, color: isBrand ? colors.onBrand : colors.ink }]}>
                      {t(tile.title)}
                    </Text>
                    <Text numberOfLines={1} style={[typeStyles.detail, { color: isBrand ? colors.brandSoft : colors.muted }]}>
                      {t(tile.subtitle)}
                    </Text>
                  </View>
                </TouchTarget>
              );
            })}
          </View>
        </View>

        <HomeVitals />
        {city ? (
          <HomeCareDiscovery city={city} data={discovery.data} pending={discovery.isPending} error={discovery.isError} retry={() => void discovery.refetch()} />
        ) : city === '' ? (
          <Button title={t('Choose a city to find care')} variant="secondary" onPress={() => router.push('/find-care')} />
        ) : null}
      </View>
    </AppScreen>
  );
}

const s = StyleSheet.create({
  page: { gap: 22 },
  section: { gap: 12 },
  copy: { flex: 1, minWidth: 0 },
  welcome: { padding: 20, borderRadius: 24 },
  welcomeTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' },
  welcomeTitle: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 36 },
  familyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 22,
    borderWidth: 1,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  bigTile: {
    flexGrow: 1,
    gap: 10,
    padding: 16,
    minHeight: 108,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'space-between',
  },
  bigTileIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  shortcut: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    minHeight: 68,
    borderRadius: 16,
    borderWidth: 1,
  },
  exploreIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  emergency: { padding: 16, minHeight: 96, borderRadius: 18, flexDirection: 'row', gap: 12, alignItems: 'center' },
  emergencyIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  emergencyBadge: { fontFamily: fonts.bold, fontSize: 10, lineHeight: 15, paddingHorizontal: 6, borderRadius: 10 },
  arrow: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
