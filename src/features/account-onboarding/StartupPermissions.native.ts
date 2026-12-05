import { useEffect } from 'react';
import { AppState } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as Location from 'expo-location';
import { Pedometer } from 'expo-sensors';
import { hasPhoneStepCounter } from '../activity/stepSensor.native';
import { getNotificationAccess, ensureReminderPermission } from '../personal-wellness/notifications.native';
import { createInitialAccessRunner } from './initialAccess';

const key = (name: string) => `arogio.launch-permission.v1.${name}`;

export function StartupPermissions() {
  useEffect(() => {
    let mounted = true;
    const run = createInitialAccessRunner({
      active: () => mounted && AppState.currentState === 'active',
      alreadyAsked: async name => (await SecureStore.getItemAsync(key(name)).catch(() => null)) === 'done',
      rememberAttempt: name => SecureStore.setItemAsync(key(name), 'done'),
      permissions: [
        {
          name: 'notifications',
          needsRequest: async () => (await getNotificationAccess()) === 'not-requested',
          request: () => ensureReminderPermission(true),
        },
        {
          name: 'motion',
          needsRequest: async () => {
            if (!(await hasPhoneStepCounter())) return false;
            const permission = await Pedometer.getPermissionsAsync();
            return permission.status === 'undetermined' && permission.canAskAgain;
          },
          request: () => Pedometer.requestPermissionsAsync(),
        },
        {
          name: 'location',
          needsRequest: async () => {
            const permission = await Location.getForegroundPermissionsAsync();
            return permission.status === 'undetermined' && permission.canAskAgain;
          },
          request: () => Location.requestForegroundPermissionsAsync(),
        },
      ],
    });
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') void run();
    });
    void run();
    return () => { mounted = false; subscription.remove(); };
  }, []);
  return null;
}
