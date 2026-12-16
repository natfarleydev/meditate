import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, View } from 'react-native';
import { addFiveMinutes, bellDue, bellDueOnPress, timeLeft } from './src/session.ts';

const NO_SESSION = 0;

// Without this, the iPhone silent switch mutes the bells.
void setAudioModeAsync({ playsInSilentMode: true });

export default function App() {
  useKeepAwake();
  const bell = useAudioPlayer(require('./assets/bell.m4a'));
  const [endsAt, setEndsAt] = useState(NO_SESSION);
  const [lastTick, setLastTick] = useState(Date.now);
  const time = timeLeft(endsAt, lastTick);
  const running = time !== null;

  function ring() {
    void bell.seekTo(0);
    bell.play();
  }

  useEffect(() => {
    if (!running) return;
    const timeout = setTimeout(() => {
      const now = Date.now();
      if (bellDue(endsAt, lastTick, now)) ring();
      setLastTick(now);
    }, 250);
    return () => clearTimeout(timeout);
  });

  function press() {
    const now = Date.now();
    if (bellDueOnPress(endsAt, lastTick, now)) ring();
    // Reads the latest value, so a second press before the next render still counts.
    setEndsAt((latest) => addFiveMinutes(latest, now));
    setLastTick(now);
  }

  return (
    <ImageBackground
      source={require('./assets/forest.jpg')}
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
  },
  addText: { color: '#fff', fontSize: 32, fontWeight: '300' },
  stop: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 32,
    borderRadius: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  stopText: { color: '#fff', fontSize: 18 },
  pressed: { opacity: 0.7 },
});
