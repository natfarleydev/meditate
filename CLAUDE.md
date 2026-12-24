# Meditate

A meditation timer for Android, iOS and web. One full-screen nature photo with a central
"+5 min" button. Each press adds 5 minutes and the first press starts the session. While a session
runs, the time left shows above the button and a Stop button shows below it. A bell rings at the
start and every 5 minutes, including at the end.

## Principles

1. **Simple, bulletproof code.** This outranks everything below except the user's instructions.
   Prefer fewer moving parts over more features. If it can break and nobody asked for it, remove it.
2. **Always use `/ponytail`**, on every task, at its default level.
3. **Rejected unless everyone agrees.** The feature set is intentionally limited. The panel below
   exists to keep things out, not to find a way to let them in.
4. **Completely offline.** No backend, network requests, analytics, accounts, remote assets or
   over-the-air updates. Photos and audio are bundled.
5. **TDD exclusively.** Use `/tdd`: one failing test, the least code to pass, repeat. Never write
   logic before its failing test.
6. **Fast tests.** The whole suite stays under 2 seconds because it runs on every commit. Tests run
   on Node's built-in runner, with no Jest, simulator, real timers or network.
7. **Commit often, straight to `main`**: after every green cycle. This is trunk-based development, so
   no feature branches. A git hook refuses them. Never use `--no-verify`.

## The panel

Before acting on any decision about behaviour, architecture, dependencies or tooling, put it to
five subagents, launched in parallel so they cannot influence each other:

- **Skeptic**: assumes it is unnecessary or will break. Looks for what to delete.
- **Go man**: wants to ship. Looks for what is blocking a working app.
- **Moderate**: weighs both against what the user actually asked for.
- **NN/g advisor**: judges usability by Nielsen Norman Group's published heuristics, such as visible
  status, user control, error prevention and accessibility. Names the heuristic behind each point.
- **Robustness QA**: prefers architectures that minimise error states, making a failure impossible
  rather than handling it. Asks what states exist and which could be removed.

Give all five the same neutral proposal, including the option of doing nothing. Each answers YES or
NO with a reason. **One NO rejects it.** Doubt counts as a NO, and "cheap to add" is not a reason for
YES. Do not reword a rejected feature to win votes. List it under Rejected and do not raise it again
unless the user does.

**They also propose.** Each may suggest ideas to the others from their own point of view. A suggestion
needs the same unanimous yes.

**They debate with `/grill-with-docs`**, grilling each other instead of the user:

- Anyone can add a question. Questions are shared with all five.
- One question at a time, even though the skill normally asks several per round. Settle it before
  opening the next.
- All five answer. If they disagree, each sees the others' reasons and answers once more. Anything
  short of five YES votes is then rejected.
- Write settled terms into `GLOSSARY.md`, and an ADR in `docs/adr/` only when the skill calls for one.

The user's explicit instructions are already decided and are not put to a vote. Neither are the
steps that carry out an approved decision, such as naming, individual tests and commits.

## Scope

Decided by the user: the screen stays on during a session. The status bar is always hidden, like a full-screen app. The buttons look like raised glass and sink
when pressed. A blurred copy of the photo behind the letters gives the contrast, not a dark fill. The letters look
cut into the glass, even where that lowers contrast. All text is in Caesar Dressing, bundled in `assets/fonts/`. The time left and Stop fade in over 300 ms without moving (NN/g: 100–500 ms, ease-out).
There is no background playback, media notification or handling of interruptions such as phone calls.

**Rejected.** Do not add:

- Holding the +5 min button to end the session.
- Loading the bell with `downloadFirst`. It leaves the player empty at first, so the start bell can be missed.
- Keeping the screen awake only during a session. Switching it on and off can fail and lose bells.
- A backing behind the time left. It would look like a third button. Choose photos that are dark
  enough behind the time for white text instead.
- Asking the browser to keep the screen on again after a tab switch. Known limit: reload the page
  before a session if the tab was hidden.
- Dimming the photo between bells.
- A different screen reader label on the +5 min button when idle. "Add 5 minutes" is true in both states.
- A highlight while a button is pressed. The user chose a raised glass slab that sinks when pressed (2026-12-16).
- `boxShadow` for the glass look. Not checked on iOS or Android. The look uses plain borders only.
- Fading the time and Stop out when a session ends. A fading Stop could still be pressed.
- Skipping the fade-in when the system asks for reduced motion. An opacity fade does not move anything.
- `expo-blur` for the glass. It needs a wrapper on Android and gives only a flat tint below Android 12.
- Embedding the font at build time on phones. It would need a second way to load the font on the web.
- Scaling the time left with the system text size. It is already very large and would run off a narrow screen.
- Hiding the status bar only during a session. It would come and go at every start and Stop.
- Hiding Android's navigation bar. It needs a package and hides Back and Home, and the user named only the status bar.
- Checking for a published release instead of the tag before releasing. Tags are made only by the release workflow.

**Photos come only from unsplash.com**, under the free Unsplash License. No other source, even a freely licensed one, and no
Unsplash+ photos, which have a different licence. Credit each one in `README.md`.

## Architecture: functional core, thin shell

Approved by the panel on 2026-12-15.

**The only session state is `endsAt`, a timestamp.** A press sets it to `max(now, endsAt)` plus
5 minutes. Everything else is derived from `endsAt` and the current time, so a late tick can never
make the timer drift. Never store time remaining or count ticks.

| Where | What | Rules |
|---|---|---|
| `src/session.ts` | Functional core: all session rules and display text | Pure. No imports from React, React Native or Expo, and no `Date.now()` |
| `App.tsx` | Shell: clock, bell, keep-awake and rendering | As few decisions as possible |
| `web/sw.js` | Service worker that serves the web build offline | Plain JS, no dependencies |
| `scripts/` | Build-time tools | Never imported by the app |

### Style

- Pure functions over plain, immutable data. No classes.
- Pass the current time in as an argument.
- Function components only. Derive during render; use `useEffect` only to sync with something
  outside React.
- No state library, router, styling library or context until a second screen truly needs one.
- `StyleSheet.create` for styles. Every control has an accessibility role and label.

### Test seams

Test only here:

1. **`src/session.ts`**. Catches wrong times, lost presses and missed or repeated bells.
2. **`web/sw.js`**, by sending it fetch events. Catches offline and audio-seeking failures.

Expected values are literals from the spec, never recomputed from the code. Rendering and real
audio are checked by running the app.

## Expo

- Expo changes every SDK. Read `https://docs.expo.dev/versions/v<major>.0.0/`, or the installed
  source, before using an API.
- Add packages with `npx expo install <package>`. If it adds `expo-audio` to `plugins` in `app.json`,
  remove it: the plugin only adds microphone and background-audio permissions. If Apple rejects an
  upload over a missing microphone message, restore that message alone.
- `ios/` and `android/` are generated. Configure native behaviour in `app.json`, never by hand.

## Commands

```bash
npm test               # whole suite
npm run test:watch     # keep this running during TDD
npm run typecheck
npm start              # dev server
npm run build:web      # offline-capable web build in dist/
```

`npm install` enables the hooks in `.githooks/`. `pre-commit` runs the tests and typecheck, and
`reference-transaction` refuses any local branch except `main`.

## Releasing

Pushing a new version to `main` publishes it: `.github/workflows/release.yml` builds the APK and creates the release
and its tag. Claude sessions cannot create releases or push tags themselves.

**Before the push:**

1. Set the same new `version` in `app.json`, `package.json` and `package-lock.json` (twice there).
2. Run `npm run build:web` and use the build in a browser: start, press +5 min again, Stop, then reload offline.
3. If anything visible or native changed, run a release APK on Android and look at screenshots: idle, running, pressed,
   and at least three photos. The browser does not prove Android: 0.5.0 looked right on the web and had its blur
   230 px out of place on Android.

**After the push, the release is done only when every line is true.** Report each one with what you saw:

- The `Pages` and `Release APK` runs for this commit both ended in `success`.
- `git ls-remote --tags origin vX.Y.Z` gives this commit.
- `gh api repos/{owner}/{repo}/releases/latest` gives `vX.Y.Z`, with one uploaded APK, and it is not a draft.
- The APK, downloaded from its public link, matches the release's `digest`, passes `apksigner verify`, and
  `aapt2 dump badging` shows `versionName` X.Y.Z, `armeabi-v7a` and `arm64-v8a`.
- The live `sw.js` has the same first line as `dist/sw.js` built from this commit, and lists every photo, the font and
  the bell. A cloud session needs `natfarleydev.github.io` allowed for this.

If any line is false, fix it and check all of them again. Say plainly which platforms were not tested.

- `Pages` fails with "No artifacts named github-pages": start a new run with `workflow_dispatch`. Re-running the failed
  job finds two uploads and fails again.
- Android emulator without `/dev/kvm`: set `ANDROID_I_WANT_MY_TCG=yes` and use `-accel off`. After boot, run `adb root`,
  `setprop ro.hw_timeout_multiplier 50`, then `stop` and `start`, or Android kills its own slow services and the screen
  stays black.
