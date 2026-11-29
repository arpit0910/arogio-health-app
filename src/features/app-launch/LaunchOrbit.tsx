import { AccessibleText as Text } from '../../components/ui/AccessibleText';
import { useEffect, useState } from 'react';
import { Platform, Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop, SvgXml } from 'react-native-svg';
import { AppIcon, type AppIconName } from '../../components/app/AppIcon';
import { authAssets } from '../authentication/assets/authAssets';
import { usePalette } from '../../theme/AppearanceProvider';
import { fonts } from '../../theme/tokens';
import { useTranslation } from '../../localization/LanguageProvider';

export function LaunchLeaf({ size = 90, color = '#42CDA2' }: { size?: number; color?: string }) {
  return <Svg width={size} height={size} viewBox="0 0 100 100"><Defs><LinearGradient id="launch-leaf" x1="0" y1="0" x2="1" y2="1"><Stop stopColor="#B8F5D3" /><Stop offset="1" stopColor={color} /></LinearGradient></Defs><Path d="M12 8C56 6 88 48 91 91C47 83 7 53 12 8Z" fill="url(#launch-leaf)" /><Path d="M13 9 90 90" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={1} /></Svg>;
}

/** Clean, legible feature showcase cards for the onboarding splash screens. */
export function LaunchOrbit({ step, size, motion }: { step: number; size: number; motion: boolean }) {
  const c = usePalette(), { t } = useTranslation();
  const [float] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!motion) { float.setValue(0); return; }
    const drift = Animated.loop(Animated.sequence([
      Animated.timing(float, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web', isInteraction: false }),
      Animated.timing(float, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: Platform.OS !== 'web', isInteraction: false }),
    ]));
    drift.start();
    return () => drift.stop();
  }, [motion, float]);

  const items: { icon: AppIconName; title: string; detail: string; tint: string; color: string; badge?: string }[] = step === 1 ? [
    { icon: 'hospital', title: 'Hospitals & Clinics', detail: 'Verified nearby care & directions', tint: c.mintSurface, color: c.primary, badge: 'Nearby' },
    { icon: 'stethoscope', title: 'Trusted Specialists', detail: 'Doctors across departments', tint: c.secondarySurface, color: c.secondary, badge: 'Directory' },
    { icon: 'emergency', title: 'Emergency SOS', detail: '112 & 108 urgent contacts', tint: c.roseSurface, color: c.error, badge: '24×7' },
  ] : [
    { icon: 'robot', title: 'Jeeva AI Companion', detail: 'Ask everyday health questions', tint: c.mintSurface, color: c.primary, badge: 'AI Guide' },
    { icon: 'heart', title: 'Vitals & Steps Sync', detail: 'Track activity & health apps', tint: c.secondarySurface, color: c.secondary, badge: 'Auto Sync' },
    { icon: 'leaf', title: 'Yoga, Meds & Water', detail: 'Guided sessions & daily habits', tint: c.subtle, color: c.primaryPressed, badge: 'Wellness' },
  ];

  return (
    <View
      accessible={false}
      {...(Platform.OS === 'web' ? { 'aria-hidden': true } : { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' })}
      style={[s.showcase, { width: Math.max(size, 260) }]}
    >
      <Animated.View style={[s.heroRow, {
        backgroundColor: c.brandSurface,
        transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [0, -3] }) }],
      }]}>
        <View style={[s.heroIconBox, { backgroundColor: 'rgba(255,255,255,0.16)' }]}>
          <AppIcon name={step === 1 ? 'location' : 'robot'} size={24} color={c.onBrand} />
        </View>
        <View style={s.copy}>
          <Text numberOfLines={1} style={[s.heroTitle, { color: c.onBrand }]}>
            {step === 1 ? t('Care Directory') : t('Jeeva AI & Wellness')}
          </Text>
          <Text numberOfLines={1} style={[s.heroSub, { color: c.brandSoft }]}>
            {step === 1 ? t('Hospitals, doctors & urgent help') : t('Personalized daily care')}
          </Text>
        </View>
      </Animated.View>

      <View style={s.list}>
        {items.map((item) => (
          <View key={item.title} style={[s.rowCard, { backgroundColor: c.background, borderColor: c.border }]}>
            <View style={[s.rowIcon, { backgroundColor: item.tint }]}>
              <AppIcon name={item.icon} size={20} color={item.color} />
            </View>
            <View style={s.copy}>
              <Text numberOfLines={1} style={[s.rowTitle, { color: c.ink }]}>{t(item.title)}</Text>
              <Text numberOfLines={1} style={[s.rowDetail, { color: c.muted }]}>{t(item.detail)}</Text>
            </View>
            {item.badge && (
              <View style={[s.badge, { backgroundColor: item.tint }]}>
                <Text numberOfLines={1} style={[s.badgeText, { color: item.color }]}>{t(item.badge)}</Text>
              </View>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

export function LaunchLogo({ size = 100 }: { size?: number }) {
  return <SvgXml xml={authAssets.brand} width={size} height={size * 0.93} />;
}

const s = StyleSheet.create({
  showcase: { gap: 10 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18 },
  heroIconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22 },
  heroSub: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  list: { gap: 8 },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1 },
  rowIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  rowTitle: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 19 },
  rowDetail: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  badgeText: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14 },
});
