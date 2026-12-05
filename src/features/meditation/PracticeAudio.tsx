import { AccessibleText as Text } from '../../components/ui/AccessibleText';
import { useEffect, useState } from 'react';
import { Switch, View } from 'react-native';
import { useAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { useAppStyles } from '../../components/app/AppScreen';
import { TouchTarget } from '../../components/ui/TouchTarget';
import { usePalette } from '../../theme/AppearanceProvider';
import { useTranslation } from '../../localization/LanguageProvider';

const ambientAsset = require('../../../assets/sounds/meditation_ambient.wav');
const rainAsset = require('../../../assets/sounds/soft_noise.wav');
const chimeAsset = require('../../../assets/sounds/water_drop.wav');

type SoundTrack = 'ambient' | 'rain' | 'chime';

const TRACKS: { id: SoundTrack; label: string }[] = [
  { id: 'ambient', label: 'Ambient Calm' },
  { id: 'rain', label: 'Soft Rain' },
  { id: 'chime', label: 'Water Chime' },
];

export function PracticeAudio({ running, audioUrl }: { running: boolean; cue: string; language: string; audioUrl?: string }) {
  const { t } = useTranslation(), s = useAppStyles(), colors = usePalette();
  const [ambient, setAmbient] = useState(true);
  const [track, setTrack] = useState<SoundTrack>('ambient');
  const [error, setError] = useState('');
  const source = audioUrl
    ? { uri: audioUrl }
    : track === 'rain'
      ? rainAsset
      : track === 'chime'
        ? chimeAsset
        : ambientAsset;
  const player = useAudioPlayer(source);
  useEffect(() => {
    let cancelled = false;
    // Expo Audio exposes native player properties as mutable setters.
    // eslint-disable-next-line react-hooks/immutability
    player.loop = true;
    player.volume = 0.22;
    if (running && ambient) {
      void setAudioModeAsync({
        playsInSilentMode: true,
        shouldPlayInBackground: true,
        interruptionMode: 'mixWithOthers',
      })
        .then(() => { if (!cancelled) player.play(); })
        .catch(() => { if (!cancelled) setError('Sound could not start. Try turning sound off and on.'); });
    } else {
      player.pause();
    }
    return () => { cancelled = true; player.pause(); };
  }, [running, ambient, track, player]);
  return (
    <View style={{ gap: 12, marginVertical: 16 }}>
      <Text accessibilityRole="header" style={s.sectionTitle}>{t('Background music & sound')}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <Text style={[s.subtitle, { flex: 1 }]}>{t('Play calming audio')}</Text>
        <Switch
          accessibilityLabel={t('Play calming audio')}
          value={ambient}
          onValueChange={value => { setError(''); setAmbient(value); }}
          trackColor={{ true: colors.primary }}
        />
      </View>
      {ambient && !audioUrl && (
        <View accessibilityRole="radiogroup" accessibilityLabel={t('Choose calming music')} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {TRACKS.map(item => {
            const active = track === item.id;
            return (
              <TouchTarget
                key={item.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => { setError(''); setTrack(item.id); }}
                style={{
                  paddingHorizontal: 14,
                  justifyContent: 'center',
                  borderRadius: 12,
                  backgroundColor: active ? colors.primary : colors.subtle,
                }}
              >
                <Text style={[s.subtitle, { color: active ? colors.onPrimary : colors.ink, fontWeight: active ? '700' : '500' }]}>
                  {t(item.label)}
                </Text>
              </TouchTarget>
            );
          })}
        </View>
      )}
      {!!error && <Text accessibilityRole="alert" style={s.subtitle}>{t(error)}</Text>}
    </View>
  );
}
