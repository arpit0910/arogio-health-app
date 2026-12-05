import { AccessibleText as Text } from '../../components/ui/AccessibleText';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Image, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Button } from '../../components/ui/Button';
import { TouchTarget } from '../../components/ui/TouchTarget';
import { useCareStyles } from '../../components/app/CareUI';
import { usePalette } from '../../theme/AppearanceProvider';
import { useTranslation } from '../../localization/LanguageProvider';
import { clockTime } from './exercises';

type SoundKind = 'music' | 'noise' | 'water';

/** One focused sound session; it never plays alongside a guided practice. */
export function SoundBreak() {
  const c = useCareStyles(), colors = usePalette(), { t } = useTranslation();
  const [sound, setSound] = useState<SoundKind>('music');
  const audioSource =
    sound === 'music'
      ? require('../../../assets/sounds/meditation_ambient.wav')
      : sound === 'noise'
        ? require('../../../assets/sounds/soft_noise.wav')
        : require('../../../assets/sounds/water_drop.wav');
  const player = useAudioPlayer(audioSource);
  const status = useAudioPlayerStatus(player);
  const [minutes, setMinutes] = useState(5), [remaining, setRemaining] = useState(300), [running, setRunning] = useState(false), [error, setError] = useState('');
  const [loadFailed, setLoadFailed] = useState(false), [loadAttempt, setLoadAttempt] = useState(0);
  const deadline = useRef(0), request = useRef(0);
  const pause = useCallback(() => { ++request.current; player.pause(); if (deadline.current) setRemaining(Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000))); deadline.current = 0; setRunning(false); }, [player]);
  useFocusEffect(useCallback(() => () => pause(), [pause]));
  useEffect(() => { const sub = AppState.addEventListener('change', state => { if (state === 'active' && deadline.current && running) { const left = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)); setRemaining(left); if (!left) pause(); } }); return () => sub.remove(); }, [pause, running]);
  useEffect(() => {
    if (status.isLoaded) return;
    const timeout = setTimeout(() => setLoadFailed(true), 10000);
    return () => clearTimeout(timeout);
  }, [status.isLoaded, sound, loadAttempt]);
  function retry() {
    setLoadFailed(false); setError('');
    try { player.replace(audioSource); setLoadAttempt(value => value + 1); }
    catch { setLoadFailed(true); }
  }
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)); setRemaining(left);
      if (!left) pause();
    }, 250);
    return () => clearInterval(timer);
  }, [running, pause]);
  async function play() {
    const current = ++request.current;
    setError('');
    try {
      await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' });
      if (current !== request.current) return;
      // eslint-disable-next-line react-hooks/immutability
      player.loop = true; player.volume = 0.28;
      player.play(); deadline.current = Date.now() + (remaining || minutes * 60) * 1000; setRunning(true);
    } catch { if (current === request.current) setError('Sound could not start. Please try again.'); }
  }
  const soundOptions: { id: SoundKind; label: string }[] = [
    { id: 'music', label: 'Ambient music' },
    { id: 'noise', label: 'Soft rain' },
    { id: 'water', label: 'Water chime' },
  ];
  return <View style={{ marginTop: 24, gap: 14 }}>
    <Text accessibilityRole="header" style={c.title}>{t('Sound & stillness')}</Text>
    <Image source={require('../../../assets/articles/mindfulness.jpg')} accessibilityLabel={t('A quiet moment in warm morning light')} resizeMode="cover" style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 16 }} />
    <Text style={c.text}>{t('Calming meditation music and nature sounds with a sleep timer. Works offline and continues if your screen turns off.')}</Text>
    <View accessibilityRole="radiogroup" accessibilityLabel={t('Choose a sound')} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {soundOptions.map(option => <TouchTarget key={option.id} accessibilityRole="radio" accessibilityState={{ checked: sound === option.id }} onPress={() => { if (option.id === sound) { if (loadFailed) retry(); return; } pause(); setLoadFailed(false); setError(''); setSound(option.id); }} style={{ paddingHorizontal: 16, justifyContent: 'center', borderRadius: 12, backgroundColor: sound === option.id ? colors.primary : colors.subtle }}><Text style={[c.text, { color: sound === option.id ? colors.onPrimary : colors.ink }]}>{t(option.label)}</Text></TouchTarget>)}
    </View>
    <View accessibilityRole="radiogroup" accessibilityLabel={t('Sound timer')} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {[2, 5, 10, 20, 30].map(value => <TouchTarget key={value} accessibilityRole="radio" accessibilityLabel={`${value} ${t('minutes')}`} accessibilityState={{ checked: minutes === value }} onPress={() => { pause(); setMinutes(value); setRemaining(value * 60); }} style={{ paddingHorizontal: 16, justifyContent: 'center', borderRadius: 12, backgroundColor: minutes === value ? colors.primary : colors.subtle }}><Text style={[c.text, { color: minutes === value ? colors.onPrimary : colors.ink }]}>{value} {t('min')}</Text></TouchTarget>)}
    </View>
    <Text style={c.title}>{clockTime(remaining)}</Text>
    <Button title={t(!status.isLoaded ? loadFailed ? 'Retry sound' : 'Loading sound...' : running ? 'Pause sound' : remaining === 0 ? 'Listen again' : 'Play sound')} onPress={!status.isLoaded ? retry : running ? pause : () => void play()} disabled={!status.isLoaded && !loadFailed} />
    {!status.isLoaded && loadFailed && <Text accessibilityRole="alert" style={c.text}>{t('Sound could not load. Tap Retry sound or choose another sound.')}</Text>}
    {!!error && <Text accessibilityRole="alert" style={c.text}>{t(error)}</Text>}
    <Text style={[c.text, { fontSize: 12 }]}>{t('Audio continues gently if your screen locks, and pauses when you leave this page. Keep volume comfortable.')}</Text>
  </View>;
}
