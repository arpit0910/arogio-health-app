import { it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { createInitialAccessRunner } from '../src/features/account-onboarding/initialAccess.ts';

const names = ['notifications', 'motion', 'location'] as const;
type Name = (typeof names)[number];

function harness(request: (name: Name) => Promise<unknown>, needsRequest = (_name: Name) => true) {
  let active = true;
  const saved = new Set<Name>();
  const create = () => createInitialAccessRunner({
    active: () => active,
    alreadyAsked: async name => saved.has(name),
    rememberAttempt: async name => { saved.add(name); },
    permissions: names.map(name => ({
      name,
      needsRequest: async () => needsRequest(name),
      request: () => request(name),
    })),
  });
  return { create, saved, setActive: (value: boolean) => { active = value; } };
}

it('requests device permissions in order and remembers decisions across cold starts', async () => {
  const calls: Name[] = [];
  const h = harness(async name => { calls.push(name); return { granted: false }; });
  await h.create()();
  await h.create()();
  assert.deepEqual(calls, names);
});

it('resumes pending permissions after backgrounding without overlapping native dialogs', async () => {
  const calls: Name[] = [];
  const prompt = Promise.withResolvers<void>();
  const opened = Promise.withResolvers<void>();
  const h = harness(async name => {
    calls.push(name);
    if (name === 'notifications') { opened.resolve(); await prompt.promise; }
  });
  const run = h.create();
  const first = run();
  await opened.promise;
  await run();
  h.setActive(false);
  prompt.resolve();
  await first;
  assert.deepEqual(calls, ['notifications']);
  assert.deepEqual([...h.saved], ['notifications']);
  h.setActive(true);
  await run();
  assert.deepEqual(calls, names);
});

it('skips unsupported or previously decided permissions and continues after a native error', async () => {
  const calls: Name[] = [];
  const h = harness(async name => {
    calls.push(name);
    if (name === 'notifications') throw new Error('Module unavailable');
  }, name => name !== 'motion');
  await h.create()();
  assert.deepEqual(calls, ['notifications', 'location']);
  assert.deepEqual([...h.saved], ['location']);
});

it('asks for physical activity on supported phones when the OS has no prior decision', async () => {
  const code = ts.transpileModule(readFileSync('src/features/account-onboarding/StartupPermissions.native.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  for (const [supported, status, expected] of [
    [true, 'undetermined', 1], [true, 'denied', 0], [true, 'granted', 0], [false, 'undetermined', 0],
  ] as const) {
    let motionRequests = 0;
    const modules: Record<string, unknown> = {
      react: { useEffect: (effect: () => void) => effect() },
      'react-native': { AppState: { currentState: 'active', addEventListener: () => ({ remove() {} }) } },
      'expo-secure-store': { getItemAsync: async () => null, setItemAsync: async () => {} },
      'expo-location': { getForegroundPermissionsAsync: async () => ({ status: 'granted' }) },
      'expo-sensors': { Pedometer: {
        getPermissionsAsync: async () => ({ status, canAskAgain: true }),
        requestPermissionsAsync: async () => { motionRequests++; },
      } },
      '../activity/stepSensor.native': { hasPhoneStepCounter: async () => supported },
      '../personal-wellness/notifications.native': { getNotificationAccess: async () => 'allowed' },
      './initialAccess': { createInitialAccessRunner },
    };
    const exports = { StartupPermissions: () => {} };
    vm.runInNewContext(code, { exports, require: (id: string) => modules[id] });
    exports.StartupPermissions();
    await new Promise<void>(resolve => setImmediate(resolve));
    assert.equal(motionRequests, expected, `supported=${supported}, status=${status}`);
  }
});
