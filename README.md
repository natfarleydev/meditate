# meditate

An offline meditation timer for Android, iOS and web. See [CLAUDE.md](CLAUDE.md) for the design and commands.

## Assets

- `assets/forest.jpg`: photo by [Sebastian Unrau](https://unsplash.com/photos/trees-on-forest-with-sun-rays-sp-p7uuT0tw) on Unsplash.
- `assets/bell.m4a`: synthesised with ffmpeg:

  ```bash
  ffmpeg -f lavfi -i "aevalsrc='0.9*(0.5*sin(2*PI*264*t)*exp(-0.55*t)+0.28*sin(2*PI*266*t)*exp(-0.6*t)+0.22*sin(2*PI*715*t)*exp(-1.1*t)+0.12*sin(2*PI*1370*t)*exp(-2*t)+0.06*sin(2*PI*2190*t)*exp(-3.5*t))*(1-exp(-120*t)):s=44100:d=9'" -af "afade=t=out:st=7:d=2" -c:a aac -b:a 96k assets/bell.m4a
  ```
