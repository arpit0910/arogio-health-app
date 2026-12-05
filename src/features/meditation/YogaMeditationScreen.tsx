import { useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { AppScreen } from '../../components/app/AppScreen';
import { AppIcon } from '../../components/app/AppIcon';
import { DTabs } from '../../components/app/DesignUI';
import { AccessibleText as Text } from '../../components/ui/AccessibleText';
import { Button } from '../../components/ui/Button';
import { TouchTarget } from '../../components/ui/TouchTarget';
import { useTranslation } from '../../localization/LanguageProvider';
import { usePalette } from '../../theme/AppearanceProvider';
import { fonts, typeStyles } from '../../theme/tokens';
import { useAuth } from '../authentication/context/AuthContext';
import { type MeditationItem } from './catalog';
import { clockTime, exerciseDuration, exercises as builtinMeditations, extraMeditationExercises, extraYogaExercises, yogaExercises as builtinYoga, type Exercise } from './exercises';
import { useMeditationLibrary } from './useMeditationLibrary';
import { catalogCard, PracticeCardRow, type PracticeCardItem } from './PracticeCards';

const guidedPrograms = [
  { id: 'yoga-chair', title: 'Senior Chair Yoga', detail: 'Gentle seated stretches', icon: 'leaf' as const },
  { id: 'box-breathing', title: 'BP & Stress Relief', detail: 'Box breathing 4-4-4-4', icon: 'cloud' as const },
  { id: 'yoga-nidra', title: 'Better Sleep Yoga Nidra', detail: 'Deep evening rest', icon: 'moon' as const },
  { id: 'deep-belly-breathing', title: 'Kids Focus & Breathing', detail: 'Easy belly breath', icon: 'sparkles' as const },
];

const groups = [
  { title: 'Yoga postures & sessions', sections: ['yoga'] },
  { title: 'Breathing & grounding', sections: ['breathing', 'grounding'] },
  { title: 'Focus & awareness', sections: ['meditation', 'focus'] },
  { title: 'Rest & reflection', sections: ['rest'] },
  { title: 'Affirmations', sections: ['affirmations'] },
] as { title: string; sections: MeditationItem['section'][] }[];

function builtinToCard(ex: Exercise, fallbackSection: MeditationItem['section'], t: (k: string) => string): PracticeCardItem & { section: MeditationItem['section']; difficulty: 'gentle' | 'beginner' | 'intermediate'; isVideo: boolean } {
  const dur = exerciseDuration(ex);
  return {
    id: ex.id,
    title: t(ex.title),
    detail: `${t(ex.difficulty === 'beginner' ? 'Beginner' : ex.difficulty === 'intermediate' ? 'Intermediate' : 'Gentle')} · ${clockTime(dur)}`,
    section: (ex.section as MeditationItem['section']) ?? fallbackSection,
    imageUrl: ex.imageUrl,
    thumbnailVariant: ex.thumbnailVariant,
    difficulty: ex.difficulty ?? 'gentle',
    isVideo: false,
  };
}

export function YogaMeditationScreen({ section }: { section?: 'yoga' | 'meditation' }) {
  const router = useRouter(), colors = usePalette(), { t, language } = useTranslation(), { user } = useAuth();
  const { query, items } = useMeditationLibrary(section === 'yoga' ? 'yoga' : undefined);
  const yogaPreview = useMeditationLibrary('yoga', !section);
  const heading = !section ? 'Yoga & Meditation' : section === 'yoga' ? 'Yoga' : 'Meditation';
  const [filter, setFilter] = useState('All');

  const apiYoga = (!section && yogaPreview.query.data ? yogaPreview.items : items).filter(item => item.section === 'yoga');
  const apiMeditation = items.filter(item => item.section !== 'yoga');

  const mergedYoga = useMemo(() => {
    const apiCards = apiYoga.map(item => ({ ...catalogCard(item, language === 'hi', t('Video')), section: item.section, difficulty: item.difficulty ?? 'gentle', isVideo: item.kind === 'video' }));
    const seen = new Set(apiCards.map(c => c.id));
    const localCards = [...extraYogaExercises, ...builtinYoga].filter(ex => !seen.has(ex.id)).map(ex => builtinToCard(ex, 'yoga', t));
    return [...apiCards, ...localCards];
  }, [apiYoga, language, t]);

  const mergedMeditation = useMemo(() => {
    const apiCards = apiMeditation.map(item => ({ ...catalogCard(item, language === 'hi', t('Video')), section: item.section, difficulty: item.difficulty ?? 'gentle', isVideo: item.kind === 'video' }));
    const seen = new Set(apiCards.map(c => c.id));
    const localCards = [...extraMeditationExercises, ...builtinMeditations].filter(ex => !seen.has(ex.id)).map(ex => builtinToCard(ex, (ex.section as MeditationItem['section']) ?? 'meditation', t));
    return [...apiCards, ...localCards];
  }, [apiMeditation, language, t]);

  const baseVisible = section === 'yoga' ? mergedYoga : section === 'meditation' ? mergedMeditation : [...mergedYoga, ...mergedMeditation];
  const visible = baseVisible.filter(item => {
    if (filter === 'Videos') return item.isVideo;
    if (filter === 'Gentle') return item.difficulty === 'gentle';
    if (filter === 'Beginner') return item.difficulty === 'beginner';
    if (filter === 'Intermediate') return item.difficulty === 'intermediate';
    return true;
  });

  function open(item: PracticeCardItem) {
    if (item.videoId) {
      router.push({ pathname: '/meditation-video', params: { id: item.videoId, contentId: item.id, title: item.title, section: item.section } });
      return;
    }
    router.push({ pathname: '/meditation', params: { practice: item.id, origin: section ?? 'library' } });
  }
  const intro = !section ? 'Start a guided yoga flow, breathing timer, or calming meditation session.' : section === 'yoga'
    ? 'Follow step-by-step seated, standing, and floor postures with built-in timers.'
    : 'Choose a guided practice for breathing, focus, body scan, or a quieter evening.';
  return <AppScreen back title={t(heading)}
    refreshing={(query.isRefetching && !query.isFetchingNextPage) || (!section && yogaPreview.query.isRefetching)}
    onRefresh={() => { void query.refetch(); if (!section) void yogaPreview.query.refetch(); }}>
    <View style={{ gap: 22 }}>
      <Text style={[typeStyles.body, { color: colors.muted }]}>{t(intro)}</Text>

      {/* Instant Quick-Start bar so users can begin a session in 1 tap */}
      <View style={[s.quickBox, { backgroundColor: colors.mintSurface, borderColor: colors.border }]}>
        <View style={{ gap: 2 }}>
          <Text style={[typeStyles.title, { color: colors.ink, fontSize: 16 }]}>{t('Quick start right now')}</Text>
          <Text style={[typeStyles.detail, { color: colors.primaryPressed }]}>{t('Guided timers & voice cues work offline too')}</Text>
        </View>
        <View style={s.quickRow}>
          {section !== 'meditation' && (
            <TouchTarget
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/meditation', params: { practice: 'yoga-morning', origin: section ?? 'library' } })}
              style={[s.quickBtn, { backgroundColor: colors.primary }]}
            >
              <AppIcon name="leaf" size={16} color={colors.onPrimary} />
              <Text numberOfLines={1} style={[typeStyles.label, { color: colors.onPrimary }]}>{t('4-min Morning Yoga')}</Text>
            </TouchTarget>
          )}
          {section !== 'yoga' && (
            <TouchTarget
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/meditation', params: { practice: 'box-breathing', origin: section ?? 'library' } })}
              style={[s.quickBtn, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}
            >
              <AppIcon name="cloud" size={16} color={colors.primaryPressed} />
              <Text numberOfLines={1} style={[typeStyles.label, { color: colors.primaryPressed }]}>{t('2-min Box Breathing')}</Text>
            </TouchTarget>
          )}
        </View>
      </View>

      {Boolean(section) && (
        <DTabs options={['All', 'Gentle', 'Beginner', 'Intermediate', 'Videos']} value={filter} onChange={setFilter} grid columns={3} />
      )}
      {!section && (
        <View style={{ gap: 10 }}>
          <Text accessibilityRole="header" style={[typeStyles.heading, { color: colors.ink }]}>{t('Guided wellness programs')}</Text>
          <View style={s.programGrid}>
            {guidedPrograms.map(prog => (
              <TouchTarget
                key={prog.id}
                accessibilityRole="button"
                onPress={() => router.push({ pathname: '/meditation', params: { practice: prog.id, origin: 'library' } })}
                style={[s.programCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <AppIcon name={prog.icon} size={20} color={colors.primary} />
                <Text numberOfLines={1} style={[typeStyles.title, { fontSize: 15, color: colors.ink }]}>{t(prog.title)}</Text>
                <Text numberOfLines={1} style={[typeStyles.detail, { color: colors.muted }]}>{t(prog.detail)}</Text>
              </TouchTarget>
            ))}
          </View>
        </View>
      )}
      {query.isPending && <ActivityIndicator color={colors.primary} accessibilityLabel={t('Loading meditation library')} />}
      {section ? groups.map(group => (
        <PracticeCardRow key={group.title} title={t(group.title)} items={visible.filter(item => group.sections.includes(item.section))} onOpen={open} />
      )) : <>
        <PracticeCardRow title={t('Yoga')} items={mergedYoga.slice(0, 6)} onOpen={open} browseLabel={t('Browse yoga')} onBrowse={() => router.push('/yoga')} />
        <PracticeCardRow title={t('Meditation & Breathing')} items={mergedMeditation.slice(0, 6)} onOpen={open} browseLabel={t('Browse meditation')} onBrowse={() => router.push('/guided-meditation')} />
      </>}
      {query.hasNextPage && <Button title={t(query.isFetchNextPageError ? 'Retry library' : 'More practices & videos')} variant="secondary"
        loading={query.isFetchingNextPage} onPress={() => { if (!query.isFetching) void query.fetchNextPage({ cancelRefetch: false }); }} />}
      {section !== 'yoga' && <Button title={t('Browse guided collections')} variant="secondary" onPress={() => router.push('/wellness-collections')} />}
      {section === 'meditation' && <Button title={t('Open Calm Zone')} variant="secondary" onPress={() => router.navigate('/meditation')} />}
      {user && <Button title={t('Practice history')} variant="secondary" onPress={() => router.push('/practice-history')} />}
    </View>
  </AppScreen>;
}

const s = StyleSheet.create({
  quickBox: { padding: 16, borderRadius: 20, borderWidth: 1, gap: 12 },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 10, minHeight: 42, borderRadius: 22 },
  programGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  programCard: { flexBasis: '47%', flexGrow: 1, padding: 14, borderRadius: 16, borderWidth: 1, gap: 4, minHeight: 88, justifyContent: 'center' },
  label: { fontFamily: fonts.semibold },
});
