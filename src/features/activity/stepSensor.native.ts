import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

export async function hasPhoneStepCounter() {
  // The hardware feature can be checked before Android grants access to sensor readings.
  if (Platform.OS === 'android') {
    const hardware = requireOptionalNativeModule<{ hasStepCounterFeature?: () => boolean }>('ArogioHealthSources');
    if (hardware?.hasStepCounterFeature?.()) return true;
  }
  const { Pedometer } = await import('expo-sensors');
  return Pedometer.isAvailableAsync();
}

export async function phoneSensorState(request = false) {
  if (!(await hasPhoneStepCounter())) return { available: false, granted: false };
  const { Pedometer } = await import('expo-sensors');
  const permission = request ? await Pedometer.requestPermissionsAsync() : await Pedometer.getPermissionsAsync();
  return { available: true, granted: permission.granted };
}
export async function watchPhoneSteps(callback: (steps: number) => void) {
  const { Pedometer } = await import('expo-sensors');
  return Pedometer.watchStepCount((result) => callback(result.steps));
}
