import { useEffect, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { AppIcon, type AppIconName } from '../../components/app/AppIcon';
import { FigmaAsset } from '../../components/app/FigmaAsset';
import { usePalette } from '../../theme/AppearanceProvider';
import { spiralMotion } from './spiralMotion';

const carePins: { icon: AppIconName; x: number; y: number }[] = [
  { icon: 'hospital', x: 0.26, y: 0.29 },
  { icon: 'stethoscope', x: 0.76, y: 0.38 },
  { icon: 'blood', x: 0.38, y: 0.78 },
];
const dailyIcons: AppIconName[] = ['drop', 'pill', 'heart'];

// Schematic streets and a walking route, independent of location permission.
function CareMap() {
  const c = usePalette();
  return <Svg width="100%" height="100%" viewBox="0 0 300 300">
    <Defs><ClipPath id="care-map"><Circle cx={150} cy={150} r={134} /></ClipPath></Defs>
    <G clipPath="url(#care-map)">
      <Rect width={300} height={300} fill={c.subtle} />
      <Path d="M0 0H108L92 65L36 100L0 84ZM200 187L268 154L305 213V300H224L190 249Z" fill={c.mintSurface} />
      <Path d="M-24 266C49 212 72 250 112 194S190 147 208 104S239 40 320 22" fill="none" stroke={c.brandSoft} strokeWidth={22} />
      <Path d="M-10 93L89 126L160 88L308 132M13 225L101 181L204 216L298 184M65 -8L94 79L82 154L124 304M155 -9L171 71L209 140L198 234L230 310M-10 154L56 171M171 71L246 40M101 181L127 110M209 140L299 94" fill="none" stroke={c.surface} strokeWidth={9} />
      <Path d="M78 87L93 125L127 107L151 146M151 146L196 159L228 114" fill="none" stroke={c.primary} strokeWidth={2.4} strokeDasharray="2 6" strokeLinecap="round" />
    </G>
    <Circle cx={150} cy={150} r={134} stroke={c.border} fill="none" />
  </Svg>;
}

function WellnessRings() {
  const c = usePalette();
  return <Svg width="100%" height="100%" viewBox="0 0 300 300">
    <Defs><LinearGradient id="daily-field" x1="0%" y1="0%" x2="100%" y2="100%">
      <Stop stopColor={c.surface} /><Stop offset="1" stopColor={c.mintSurface} />
    </LinearGradient></Defs>
    <Circle cx={150} cy={150} r={124} fill="url(#daily-field)" />
    <Circle cx={150} cy={150} r={134} fill="none" stroke={c.primary} strokeOpacity={0.28} strokeDasharray="2 6" />
    <Circle cx={150} cy={150} r={99} fill="none" stroke={c.primary} strokeOpacity={0.24} />
    <Path d="M150 79C202 79 238 129 223 173S162 236 117 216S61 148 88 109S173 55 213 86" fill="none" stroke={c.primary} strokeWidth={1.8} strokeOpacity={0.45} strokeLinecap="round" />
    <Circle cx={150} cy={51} r={3.5} fill={c.primary} />
    <Circle cx={150} cy={249} r={2.5} fill={c.secondary} />
  </Svg>;
}

export function LaunchOrbit({ step, size, motion }: { step: 1 | 2; size: number; motion: boolean }) {
  const c = usePalette();
  const [phase] = useState(() => new Animated.Value(0));
  useEffect(() => {
    phase.setValue(0);
    if (!motion) return;
    const loop = Animated.loop(Animated.timing(phase, {
      toValue: 1, duration: step === 1 ? 2200 : 14000, easing: Easing.linear,
      useNativeDriver: Platform.OS !== 'web', isInteraction: false,
    }));
    loop.start();
    return () => loop.stop();
  }, [motion, phase, step]);

  const pin = size * 0.14;
  const core = size * 0.26;
  const center = (diameter: number) => ({ top: (size - diameter) / 2, left: (size - diameter) / 2, width: diameter, height: diameter });
  return <View style={{ width: size, height: size }} pointerEvents="none" aria-hidden>
    {step === 1 ? <>
      <CareMap />
      <Animated.View style={[s.pulse, center(core * 1.6), {
        borderRadius: size, backgroundColor: c.primary,
        opacity: phase.interpolate({ inputRange: [0, 0.75, 1], outputRange: [0.15, 0.06, 0] }),
        transform: [{ scale: phase.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.5] }) }],
      }]} />
      {carePins.map(({ icon, x, y }) => <View key={icon} style={[s.marker, {
        width: pin, height: pin, borderRadius: pin / 2, left: size * x - pin / 2, top: size * y - pin / 2,
        backgroundColor: c.surface, borderColor: c.border,
      }]}><AppIcon name={icon} size={pin * 0.48} color={icon === 'blood' ? c.accent : c.primaryPressed} /></View>)}
      <View style={[s.core, center(core), { borderRadius: core / 2, backgroundColor: c.primaryPressed }]}>
        <AppIcon name="location" size={core * 0.55} color={c.onBrand} />
      </View>
    </> : <>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: phase.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]}>
        <WellnessRings />
      </Animated.View>
      <View style={[s.core, center(core), { borderRadius: core * 0.34, backgroundColor: c.primaryPressed }]}>
        <FigmaAsset screen="3:842" name="imgSvgJeevaAiStethoscopeBrainSparkIcon" width={core * 0.6} />
      </View>
      {dailyIcons.map((icon, index) => {
        const path = spiralMotion(size, -Math.PI / 2 + index * Math.PI * 2 / 3);
        return <Animated.View key={icon} style={[s.marker, center(pin), {
          borderRadius: pin / 2, backgroundColor: c.surface, borderColor: c.border,
          transform: [
            { translateX: phase.interpolate({ inputRange: path.inputRange, outputRange: path.x }) },
            { translateY: phase.interpolate({ inputRange: path.inputRange, outputRange: path.y }) },
          ],
        }]}><AppIcon name={icon} size={pin * 0.51} color={[c.secondary, c.primaryPressed, c.accent][index]} /></Animated.View>;
      })}
    </>}
  </View>;
}

const s = StyleSheet.create({
  marker: { position: 'absolute', alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  core: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  pulse: { position: 'absolute' },
});
