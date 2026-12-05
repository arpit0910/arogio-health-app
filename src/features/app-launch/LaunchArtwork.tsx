import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, PanResponder, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { AppIcon } from '../../components/app/AppIcon';
import { FigmaAsset } from '../../components/app/FigmaAsset';
import { AccessibleText as Text } from '../../components/ui/AccessibleText';
import { TouchTarget } from '../../components/ui/TouchTarget';
import { useTranslation } from '../../localization/LanguageProvider';
import { usePalette } from '../../theme/AppearanceProvider';
import { fonts } from '../../theme/tokens';
import { LaunchOrbit } from './LaunchOrbit';

export type LaunchStep = 0 | 1 | 2;
type Props = {
  motion?: boolean;
  step?: LaunchStep;
  onNext?: () => void;
  onSkip?: () => void;
  onSignIn?: () => void;
  onStepChange?: (step: LaunchStep) => void;
};

const scenes = [
  { screen: '3:462', foliage: 'imgSvg', wave: 'imgSvg1', title: 'Arogio', body: 'Your Health Companion' },
  { screen: '3:542', foliage: 'imgSvgTopLeftOrganicLeavesMotif', wave: 'imgSvgBottomAmbientWaveLayer', title: 'Find care near you', body: 'Browse doctors and hospitals, or find emergency contacts when you need them.' },
  { screen: '3:842', foliage: 'imgSvgTopLeftGentleBotanicalLeafCluster', wave: 'imgSvgBottomFlowingTranslucentOrganicCurves', title: 'Meet Jeeva AI & Daily Wellness', body: 'Explore health topics with Jeeva, and keep water, medicines, and daily activity together.' },
] as const;

export function LaunchArtwork({ motion = false, step = 0, onNext, onSkip, onSignIn, onStepChange }: Props) {
  const c = usePalette();
  const { t } = useTranslation();
  const { width, height, fontScale } = useWindowDimensions();
  const compact = height < 720 || fontScale > 1.3;
  const artSize = Math.max(120, Math.min(width - 48, height * (compact ? 0.33 : 0.39), 350));
  const scene = scenes[step];
  const [sway] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!motion) { sway.setValue(0); return; }
    const breathe = Animated.loop(Animated.timing(sway, {
      toValue: 1, duration: 4200, easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web', isInteraction: false,
    }));
    breathe.start();
    return () => breathe.stop();
  }, [motion, sway]);
  const gesture = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Boolean(onStepChange) && Math.abs(g.dx) > 35 && Math.abs(g.dy) < 25,
    onPanResponderRelease: (_, g) => {
      if (Math.abs(g.dx) > 45) onStepChange?.(Math.max(0, Math.min(2, step + (g.dx < 0 ? 1 : -1))) as LaunchStep);
    },
  }), [onStepChange, step]);
  const cycle = [0, 0.25, 0.5, 0.75, 1];
  const hero = step === 0;
  return <View style={[s.screen, { backgroundColor: c.background }]} {...gesture.panHandlers}>
    <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden>
      <Animated.View style={[s.foliage, {
        transform: [{ rotate: sway.interpolate({ inputRange: cycle, outputRange: ['0deg', '2deg', '3deg', '1deg', '0deg'] }) }],
      }]}>
        <FigmaAsset screen={scene.screen} name={scene.foliage} width={hero ? (compact ? 136 : 194) : 95} />
      </Animated.View>
      <Animated.View style={[s.waves, {
        opacity: hero ? 0.77 : 0.6,
        transform: [{ translateX: sway.interpolate({ inputRange: cycle, outputRange: [0, 6, 9, 3, 0] }) }],
      }]}>
        <FigmaAsset screen={scene.screen} name={scene.wave} width={width + 32} height={compact ? 96 : 148} />
      </Animated.View>
    </View>
    <View style={s.header}>
      {hero ? <View /> : <View style={s.brand}>
        <FigmaAsset screen="3:462" name="imgSvg2" width={32} />
        <Text style={[s.brandName, { color: c.ink }]}>Arogio</Text>
      </View>}
      {onSkip && <TouchTarget accessibilityRole="button" accessibilityLabel={t('Skip introduction')} onPress={onSkip} style={s.skip}>
        <Text style={[s.skipText, { color: c.primaryPressed }]}>{t('Skip')}</Text>
      </TouchTarget>}
    </View>
    <ScrollView key={step} bounces={false} showsVerticalScrollIndicator={false} contentContainerStyle={[s.content, compact && s.compactContent]}>
      {hero ? <Animated.View aria-hidden style={{ transform: [{ scale: sway.interpolate({ inputRange: cycle, outputRange: [1, 1.025, 1.035, 1.012, 1] }) }] }}>
        <FigmaAsset screen="3:462" name="imgSvg2" width={artSize * 0.55} />
      </Animated.View> : <LaunchOrbit step={step} size={artSize} motion={motion} />}
      <View style={[s.message, !hero && s.featureMessage]}>
        <Text accessibilityRole="header" style={[hero ? s.wordmark : s.headline, compact && !hero && s.compactHeading, { color: c.ink }]}>
          {hero ? 'Arogio' : t(scene.title)}
        </Text>
        <Text style={[s.body, hero && s.tagline, { color: hero ? c.primaryPressed : c.muted }]}>{t(scene.body)}</Text>
      </View>
    </ScrollView>
    <View style={s.footer}>
      <View accessibilityRole="radiogroup" accessibilityLabel={t('Introduction screens')} style={s.pages}>
        {([0, 1, 2] as const).map(index => <TouchTarget key={index} accessibilityRole="radio" accessibilityState={{ checked: step === index }}
          accessibilityLabel={t('Introduction screen') + ' ' + (index + 1)} onPress={() => onStepChange?.(index)} disabled={!onStepChange} style={s.dotButton}>
          <View style={[s.dot, { width: step === index ? 24 : 8, backgroundColor: step === index ? c.primary : c.muted, opacity: step === index ? 1 : 0.48 }]} />
        </TouchTarget>)}
      </View>
      {onNext && <TouchTarget accessibilityRole="button" onPress={onNext} style={({ pressed }) => [s.next, { backgroundColor: pressed ? c.primaryPressed : c.brandSurface }]}>
        <Text style={[s.nextText, { color: c.onBrand }]}>{t(step === 2 ? 'Get Started' : 'Next')}</Text>
        <AppIcon name="arrow" size={19} color={c.onBrand} />
      </TouchTarget>}
      {step === 2 && onSignIn && <TouchTarget accessibilityRole="button" onPress={onSignIn} style={s.signIn}>
        <Text style={[s.account, { color: c.ink }]}>{t('Already have an account?')}{'  '}<Text style={[s.link, { color: c.primaryPressed }]}>{t('Sign In')}</Text></Text>
      </TouchTarget>}
    </View>
  </View>;
}

const s = StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  foliage: { position: 'absolute', top: -25, left: -28 },
  waves: { position: 'absolute', bottom: 0, left: -18 },
  header: { width: '100%', maxWidth: 500, minHeight: 56, alignSelf: 'center', paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  brandName: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 25 },
  skip: { alignItems: 'center', justifyContent: 'center' },
  skipText: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 21 },
  content: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', width: '100%', maxWidth: 500, alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 20, gap: 26 },
  compactContent: { paddingVertical: 10, gap: 12 },
  message: { alignItems: 'center', width: '100%', gap: 6 },
  featureMessage: { gap: 10 },
  wordmark: { fontFamily: fonts.bold, fontSize: 48, lineHeight: 60, letterSpacing: -1.6, textAlign: 'center' },
  headline: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 39, letterSpacing: -0.8, textAlign: 'center', maxWidth: 370 },
  compactHeading: { fontSize: 25, lineHeight: 32 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24, maxWidth: 345, textAlign: 'center' },
  tagline: { fontFamily: fonts.medium, fontSize: 18, lineHeight: 27 },
  footer: { width: '100%', maxWidth: 440, alignSelf: 'center', paddingHorizontal: 24, paddingBottom: 10 },
  pages: { flexDirection: 'row', justifyContent: 'center' },
  dotButton: { alignItems: 'center', justifyContent: 'center' },
  dot: { height: 6, borderRadius: 3 },
  next: { minHeight: 54, flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', borderRadius: 16 },
  nextText: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 24 },
  signIn: { alignItems: 'center', justifyContent: 'center' },
  account: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, textAlign: 'center' },
  link: { fontFamily: fonts.semibold, textDecorationLine: 'underline' },
});
