import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { AccessibleText as Text } from '../../components/ui/AccessibleText';
import { useTranslation } from '../../localization/LanguageProvider';
import { usePalette } from '../../theme/AppearanceProvider';
import { fonts } from '../../theme/tokens';

type PhaseKind = 'inhale' | 'hold-in' | 'exhale' | 'hold-out';

function detectPhase(stepTitle: string): PhaseKind {
  const lower = stepTitle.toLowerCase();
  if (lower.includes('empty') || lower.includes('खाली')) return 'hold-out';
  if (lower.includes('hold') || lower.includes('रोक')) return 'hold-in';
  if (lower.includes('out') || lower.includes('exhale') || lower.includes('छोड़') || lower.includes('hum')) return 'exhale';
  return 'inhale';
}

export function BreathingPacer({
  stepTitle,
  stepSeconds,
  remainingSeconds,
  running,
}: {
  stepTitle: string;
  stepSeconds: number;
  remainingSeconds: number;
  running: boolean;
}) {
  const { t } = useTranslation();
  const colors = usePalette();
  const phase = detectPhase(stepTitle);
  const [scale] = useState(() => new Animated.Value(phase === 'exhale' || phase === 'hold-in' ? 1 : 0.65));

  useEffect(() => {
    const target = phase === 'inhale' || phase === 'hold-in' ? 1 : 0.65;
    if (!running || phase === 'hold-in' || phase === 'hold-out') {
      scale.setValue(target);
      return;
    }
    const durationMs = Math.max(400, remainingSeconds * 1000);
    const anim = Animated.timing(scale, {
      toValue: target,
      duration: durationMs,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [phase, running, stepSeconds, scale, remainingSeconds]);

  const badgeColor =
    phase === 'inhale'
      ? colors.primary
      : phase === 'exhale'
        ? '#0D9488'
        : '#64748B';

  return (
    <View style={styles.wrap} accessibilityLabel={`${t(stepTitle)}: ${Math.max(1, Math.ceil(remainingSeconds))} ${t('seconds')}`}>
      <View style={[styles.outerRing, { borderColor: colors.subtle, backgroundColor: colors.surface }]}>
        <Animated.View
          style={[
            styles.circle,
            {
              backgroundColor: badgeColor,
              transform: [{ scale }],
            },
          ]}
        />
        <View style={styles.centerOverlay} pointerEvents="none">
          <Text style={[styles.seconds, { color: colors.onPrimary }]}>
            {Math.max(1, Math.ceil(remainingSeconds))}
          </Text>
          <Text style={[styles.phaseLabel, { color: colors.onPrimary }]}>
            {t(stepTitle)}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', marginVertical: 8 },
  outerRing: {
    width: 196,
    height: 196,
    borderRadius: 98,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 176,
    height: 176,
    borderRadius: 88,
    opacity: 0.92,
  },
  centerOverlay: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  seconds: {
    fontFamily: fonts.heading,
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '700',
  },
  phaseLabel: {
    fontFamily: fonts.body,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 2,
  },
});
