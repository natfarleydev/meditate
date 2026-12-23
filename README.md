# Meditate

A simple meditation timer. One photo, one button, a bell every 5 minutes. It works without an internet connection.

**Development is piloted by Nathanael Farley.**

<p>
  <img src="docs/idle.jpg" width="240" alt="Before a session: a forest photo with a +5 min button in the middle">
  <img src="docs/running.jpg" width="240" alt="During a session: 20:00 left above the +5 min button, with a Stop button below">
</p>

## Get it

- **Web:** open [natfarleydev.github.io/meditate](https://natfarleydev.github.io/meditate/). After the first visit it works offline.
- **Android:** on your phone, download the `.apk` file from the [latest release](https://github.com/natfarleydev/meditate/releases/latest) and open it. Android will ask you to allow installing from your browser.

## Use it

1. Press **+5 min** to start. A bell rings.
2. Press it again for each extra 5 minutes.
3. The bell rings every 5 minutes. At the end it strikes three times.
4. Press **Stop** to finish early.

Keep the app open during a session. The screen stays on by itself.

## Develop it

You need [Node.js](https://nodejs.org) 24.

```bash
npm install
npm run web    # run it in a browser
npm test       # run the tests
```

Every push to `main` updates the website. To release a new Android version, raise `version` in `app.json` and push
to `main`. A release with the APK is then published automatically.

[CLAUDE.md](CLAUDE.md) explains the design and the rules for changing it.

## Licence

[CC0 1.0](LICENSE): public domain, so do what you like with it. These parts belong to others and keep their own terms:

- `assets/forest.jpg`, also seen in `docs/`: photo by [Sebastian Unrau](https://unsplash.com/photos/trees-on-forest-with-sun-rays-sp-p7uuT0tw), under the [Unsplash License](https://unsplash.com/license).
- `assets/photos/forest-2.jpg`: photo by [jplenio](https://unsplash.com/@jplenio) on [Unsplash](https://unsplash.com/photos/green-grass-field-with-trees-during-daytime-Z6E4rJemy24).
- `assets/photos/forest-3.jpg`: photo by [caspian_dahlstrom](https://unsplash.com/@caspian_dahlstrom) on [Unsplash](https://unsplash.com/photos/sunlight-on-mossy-forest-rocks-xXbaTOP31M4).
- `assets/photos/forest-4.jpg`: photo by [cherstve_pechivo](https://unsplash.com/@cherstve_pechivo) on [Unsplash](https://unsplash.com/photos/a-winding-path-through-a-lush-green-forest-ohRYyfLUt-A).
- `assets/photos/forest-6.jpg`: photo by [prphotography262](https://unsplash.com/@prphotography262) on [Unsplash](https://unsplash.com/photos/a-trail-in-the-middle-of-a-forest-with-lots-of-trees-_0QWCZdgYPg).
- `assets/photos/forest-7.jpg`: photo by [sokil](https://unsplash.com/@sokil) on [Unsplash](https://unsplash.com/photos/pine-trees-in-sunlit-forest-PJW6s4p4BJ4).
- `assets/photos/forest-8.jpg`: photo by [avrusov](https://unsplash.com/@avrusov) on [Unsplash](https://unsplash.com/photos/gravel-path-through-dense-forest-s9MloF4NHOw).
- `assets/photos/forest-10.jpg`: photo by [ospreyivy](https://unsplash.com/@ospreyivy) on [Unsplash](https://unsplash.com/photos/lush-green-forest-with-moss-covered-trees-and-ferns-P_DwX8uAEtc).
- `assets/photos/forest-11.jpg`: photo by [tom_66](https://unsplash.com/@tom_66) on [Unsplash](https://unsplash.com/photos/a-tranquil-stream-flows-through-a-sun-dappled-forest-FkxwAh8JAQ4).
- `assets/photos/forest-12.jpg`: photo by [joseportiz](https://unsplash.com/@joseportiz) on [Unsplash](https://unsplash.com/photos/a-dirt-path-winds-through-a-dense-forest-5C9TtB9MB0A).
- `assets/fonts/CaesarDressing.ttf`: font by Open Window, under the [SIL Open Font License](assets/fonts/LICENSE-CaesarDressing).
- The app icons in `assets/`: Expo's placeholder icons.
- `.claude/skills/`: MIT, by [Matt Pocock](.claude/skills/LICENSE-mattpocock) and [DietrichGebert](.claude/skills/LICENSE-ponytail).

<details>
<summary>How the bell was made</summary>

`assets/bell.m4a` was synthesised with ffmpeg:

```bash
ffmpeg -f lavfi -i "aevalsrc='0.9*(0.5*sin(2*PI*264*t)*exp(-0.55*t)+0.28*sin(2*PI*266*t)*exp(-0.6*t)+0.22*sin(2*PI*715*t)*exp(-1.1*t)+0.12*sin(2*PI*1370*t)*exp(-2*t)+0.06*sin(2*PI*2190*t)*exp(-3.5*t))*(1-exp(-120*t)):s=44100:d=9'" -af "afade=t=out:st=7:d=2" -c:a aac -b:a 96k assets/bell.m4a
```

</details>
