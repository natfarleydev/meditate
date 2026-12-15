# Meditate

A meditation timer for Android, iOS and web. One full-screen nature photo, one central button.
Each press adds 5 minutes and the first press starts the session. A bell rings at the start and
every 5 minutes, including at the end.

## Non-negotiables

1. **Completely offline.** No backend, network requests, analytics, accounts, remote assets or
   over-the-air updates. Photos and audio are bundled. The web build makes itself available offline
   after the first visit.
2. **TDD exclusively.** Use `/tdd`: one failing test, the least code to pass, repeat. Never write
   logic before its failing test.
3. **Fast tests.** The whole suite stays under 2 seconds because it runs on every commit. Tests run
   on Node's built-in runner, with no Jest, simulator, real timers or network. If something is slow to test, move its
   decisions into the functional core.
4. **Smallest complete change.** Use `/ponytail` on every coding task.
5. **Commit often**: after every green cycle. Never use `--no-verify`.

## Architecture: functional core, thin shell

**The track is the timer.** `assets/bells.m4a` is 2 hours of silence with a bell every 5 minutes.
Time remaining is the distance from the playback position to the final bell. Adding 5 minutes seeks
back 5 minutes, which always keeps the bells in phase. The operating system's audio player keeps
time, so sessions survive a locked screen.

- Never use `setTimeout`, `setInterval`, `Date.now()` or notifications to keep session time.
- Never store time remaining. Derive it from the playback position.

| Where | What | Rules |
|---|---|---|
| `src/session.ts` | Functional core: all session rules and display text | No React, React Native or Expo imports |
| `App.tsx` | Shell: wires expo-audio to the core and renders | No decisions worth testing |
| `web/sw.js` | Service worker that serves the web build offline | Plain JS, no dependencies |
| `scripts/` | Build-time tools | Never imported by the app |

### Style

- Pure functions over plain, immutable data. No classes.
- Pass effects in as arguments. `session.ts` takes a player; it never creates one.
- Function components only. Derive during render; use `useEffect` only to sync with something
  outside React.
- No state library, router, styling library or context until a second screen truly needs one.
- `StyleSheet.create` for styles. Every control has an accessibility role and label.

### Test seams

Test only here:

1. **`src/session.ts`**, with a fake player. Catches wrong times, lost presses and out-of-phase bells.
2. **`web/sw.js`**, by sending it fetch events. Catches offline and audio-seeking failures.

Expected values are literals from the spec, never recomputed from the code. Rendering and real
audio are checked by running the app.

## Expo

- Expo changes every SDK. Read `https://docs.expo.dev/versions/v<major>.0.0/`, or the installed
  source, before using an API.
- Add packages with `npx expo install <package>`.
- `ios/` and `android/` are generated. Configure native behaviour in `app.json`, never by hand.

## Commands

```bash
npm test               # whole suite
npm run test:watch     # keep this running during TDD
npm run typecheck
npm start              # dev server
npm run build:web      # offline-capable web build in dist/
npm run build:bells    # regenerate the track (needs ffmpeg)
```

`npm install` enables the pre-commit hook in `.githooks/`, which runs the tests and typecheck.
