# Animated launch screens

On a cold start, Android shows the same Arogio mark as the first animated scene. The native splash image is a transparent PNG export of `assets/figma/3-462-004.svg`. The system holds it until the app has loaded the opening assets and laid out the introduction, then hands off without superimposing the two logos.

| Scene | Motion | Automatic advance |
| --- | --- | --- |
| Arogio | The mark breathes while the leaves and waves sway. | 2.4 seconds |
| Find care near you | A location pulse expands among the doctor, hospital and blood-service markers. The schematic map works offline without location permission. | 3.6 seconds |
| Meet Jeeva AI & Daily Wellness | Hydration, medicine and activity icons orbit Jeeva while staying upright. | 4.2 seconds |

Skip is available on every scene. Next, the page indicators, horizontal swipes and Android Back allow manual navigation. On the last scene, Get Started reveals the underlying route and Sign In opens `/login`. Completing the sequence once prevents it from replaying during navigation or provider remounts in the same app process.

The artwork uses the original visual references in `.impeccable/references/splash-upload/`. Startup preloads the three SVGs used in the first scene. Later scenes load their own art. The animation uses the native driver for transforms and opacity on Android.

## First-launch permissions

After the introduction finishes or is skipped, the native app requests notifications, physical activity on phones with a step counter, and foreground location. The OS presents eligible prompts one at a time, even before sign-in. Arogio remembers each answered prompt on the device. If the app is interrupted, remaining prompts resume in the foreground. Granting location here does not read or save coordinates.

## Accessibility

Reduce Motion stops the spatial effects. Screen-reader users advance manually. Backgrounding pauses the current scene and restarts its timer on return. The overlay keeps the underlying route out of the touch and accessibility order. Compact screens and large text use a scrollable content area with the controls outside it.

## Android verification

Local signed build 63 was cold-launched on an Android API 34 emulator. The recording shows the native mark, all three animated scenes and moving wellness icons. After the introduction, Android UI inspection found the login heading and Continue with Google button. Lint, TypeScript and all 206 tests passed.

Build 64 was installed over build 63 on the same emulator. Android showed the notification and foreground location prompts before sign-in. Denying notifications still allowed the location prompt and sign-in screen to appear. The next cold launch went straight from the introduction to sign-in. The emulator lacked a step counter, so the physical activity prompt was covered separately by an automated test.
