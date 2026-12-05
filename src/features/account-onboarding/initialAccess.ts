type LaunchPermission = {
  name: 'notifications' | 'motion' | 'location';
  needsRequest: () => Promise<boolean>;
  request: () => Promise<unknown>;
};

type InitialAccess = {
  active: () => boolean;
  alreadyAsked: (name: LaunchPermission['name']) => Promise<boolean>;
  rememberAttempt: (name: LaunchPermission['name']) => Promise<void>;
  permissions: LaunchPermission[];
};

export function createInitialAccessRunner(access: InitialAccess) {
  const handled = new Set<LaunchPermission['name']>();
  let running = false;

  return async function requestInitialAccess() {
    if (running || !access.active()) return;
    running = true;
    try {
      for (const permission of access.permissions) {
        if (!access.active()) return;
        if (handled.has(permission.name)) continue;
        try {
          if (await access.alreadyAsked(permission.name) || !(await permission.needsRequest())) {
            handled.add(permission.name);
            continue;
          }
          if (!access.active()) return;
          await permission.request();
          handled.add(permission.name);
          await access.rememberAttempt(permission.name);
        } catch {
          // One unavailable native module must not prevent the other dialogs.
        }
      }
    } finally {
      running = false;
    }
  };
}
