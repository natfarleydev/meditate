# Meditate

A simple meditation timer. One photo, one button, a bell every 5 minutes. It works without an internet connection.

**Development is piloted by Nathanael Farley.**

<p>
  <img src="docs/idle.jpg" width="240" alt="Before a session: a forest photo with a +5 min button in the middle">
  <img src="docs/running.jpg" width="240" alt="During a session: 19:41 left above the +5 min button, with a Stop button below">
</p>

## Get it

- **Web:** open [natfarleydev.github.io/meditate](https://natfarleydev.github.io/meditate/). After the first visit it works offline.
- **Android:** on your phone, download the `.apk` file from the [latest release](https://github.com/natfarleydev/meditate/releases/latest) and open it. Android will ask you to allow installing from your browser.

## Use it

1. Press **+5 min** to start. A bell rings.
2. Press it again for each extra 5 minutes.
3. The bell rings every 5 minutes, and at the end.
4. Press **Stop** to finish early.

Keep the app open during a session. The screen stays on by itself.

## Develop it

You need [Node.js](https://nodejs.org) 24.

```bash
npm install
npm run web    # run it in a browser
npm test       # run the tests
```

Every push to `main` updates the website. To release a new Android version, raise `version` in `app.json`, push, then
[publish a release](https://github.com/natfarleydev/meditate/releases/new) with a matching tag such as `v0.1.0`.
The APK is built and attached to it automatically.

[CLAUDE.md](CLAUDE.md) explains the design and the rules for changing it.

## Licence

[CC0 1.0](LICENSE): public domain, so do what you like with it. These parts belong to others and keep their own terms:

- `assets/forest.jpg`, also seen in `docs/`: photo by [Sebastian Unrau](https://unsplash.com/photos/trees-on-forest-with-sun-rays-sp-p7uuT0tw), under the [Unsplash License](https://unsplash.com/license).
- The app icons in `assets/`: Expo's placeholder icons.
- `.claude/skills/`: MIT, by [Matt Pocock](.claude/skills/LICENSE-mattpocock) and [DietrichGebert](.claude/skills/LICENSE-ponytail).

<details>
<summary>How the bell was made</summary>

`assets/bell.m4a` was synthesised with ffmpeg:

```bash
ffmpeg -f lavfi -i "aevalsrc='0.9*(0.5*sin(2*PI*264*t)*exp(-0.55*t)+0.28*sin(2*PI*266*t)*exp(-0.6*t)+0.22*sin(2*PI*715*t)*exp(-1.1*t)+0.12*sin(2*PI*1370*t)*exp(-2*t)+0.06*sin(2*PI*2190*t)*exp(-3.5*t))*(1-exp(-120*t)):s=44100:d=9'" -af "afade=t=out:st=7:d=2" -c:a aac -b:a 96k assets/bell.m4a
```

</details>
