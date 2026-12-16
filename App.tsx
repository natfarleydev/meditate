import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { addFiveMinutes, bellDueOnPress, strikesDue, timeLeft } from './src/session.ts';

const NO_SESSION = 0;
// One photo is chosen when the app opens and stays for the whole run.
const photos = [
  require('./assets/forest.jpg'),
  require('./assets/photos/forest-2.jpg'),
  require('./assets/photos/forest-3.jpg'),
  require('./assets/photos/forest-4.jpg'),
  require('./assets/photos/forest-6.jpg'),
  require('./assets/photos/forest-7.jpg'),
  require('./assets/photos/forest-8.jpg'),
  require('./assets/photos/forest-10.jpg'),
  require('./assets/photos/forest-11.jpg'),
  require('./assets/photos/forest-12.jpg'),
];
const photo = photos[Math.floor(Math.random() * photos.length)];


// Without this, the iPhone silent switch mutes the bells.
void setAudioModeAsync({ playsInSilentMode: true });

export default function App() {
  useKeepAwake();
  const bell = useAudioPlayer(require('./assets/bell.m4a'));
  const [endsAt, setEndsAt] = useState(NO_SESSION);
  const [lastTick, setLastTick] = useState(Date.now);
  const time = timeLeft(endsAt, lastTick);
  const running = time !== null;

  // One sound holds three strikes at 0, 4 and 8 seconds. Seeking to 0 plays all three; 7.95 plays the last alone.
  function ring(strikes: 1 | 3) {
    void bell.seekTo(strikes === 3 ? 0 : 7.95, 0, 0).then(() => bell.play());
  }

  useEffect(() => {
    if (!running) return;
    const timeout = setTimeout(() => {
      const now = Date.now();
      const strikes = strikesDue(endsAt, lastTick, now);
      if (strikes) ring(strikes);
      setLastTick(now);
    }, 250);
    return () => clearTimeout(timeout);
  });

  function press() {
    const now = Date.now();
    if (bellDueOnPress(endsAt, lastTick, now)) ring(1);
    // Reads the latest value, so a second press before the next render still counts.
    setEndsAt((latest) => addFiveMinutes(latest, now));
    setLastTick(now);
  }

  return (
    <ImageBackground
      source={photo}
      style={styles.screen}
      imageStyle={styles.photo}
    >
      <StatusBar style="light" />
      <View style={styles.above}>
        {running && (
          <Text accessibilityRole="timer" accessibilityLabel={`${time} left`} style={styles.time}>
            {time}
          </Text>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Add 5 minutes"
        onPress={press}
        style={({ pressed }) => [styles.add, pressed && styles.pressed]}
      >
        <Text style={styles.addText}>+5 min</Text>
      </Pressable>
      <View style={styles.below}>
        {running && (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              bell.pause();
              setEndsAt(NO_SESSION);
            }}
            style={({ pressed }) => [styles.stop, pressed && styles.pressed]}
          >
            <Text style={styles.stopText}>Stop</Text>
          </Pressable>
        )}
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', backgroundColor: '#14210f' },
  // Web otherwise draws the photo at its full pixel size. Opacity darkens it so the time is readable.
  photo: { width: '100%', height: '100%', opacity: 0.65 },
  // Equal space above and below keeps the +5 button central whether or not a session is running.
  above: { flex: 1, justifyContent: 'flex-end', paddingBottom: 32 },
  below: { flex: 1, paddingTop: 32 },
  time: { color: '#fff', fontSize: 72, fontWeight: '200', fontVariant: ['tabular-nums'] },
  add: {
    minWidth: 176,
    minHeight: 84,
    paddingHorizontal: 24,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  addText: { color: '#fff', fontSize: 32, fontWeight: '300' },
  stop: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 32,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  stopText: { color: '#fff', fontSize: 18 },
  pressed: { opacity: 0.7, transform: [{ scale: 0.96 }] },
});
