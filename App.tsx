import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useFonts } from 'expo-font';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  ImageBackground,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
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

// NN/g: 100-500 ms, ease-out for things that enter. Opacity only, so nothing moves.
function FadeIn({ children }: { children: ReactNode }) {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.quad),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [opacity]);
  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}

// `top` is how far the button's top edge sits below the middle of the screen. It lines the blurred photo up with
// the sharp one behind it, so nothing has to be measured.
function GlassButton(props: { label: string; spokenLabel?: string; large?: boolean; top: number; onPress: () => void }) {
  const { width, height } = useWindowDimensions();
  const size = props.large ? styles.add : styles.stop;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.spokenLabel ?? props.label}
      onPress={props.onPress}
      style={({ pressed }) => [styles.button, size, pressed && styles.sunk]}
    >
      {({ pressed }) => (
        <>
          <Image
            source={photo}
            blurRadius={24}
            style={[styles.blurred, { width, height, top: -height / 2 - props.top }]}
          />
          <View style={[styles.glass, { borderRadius: size.borderRadius }, pressed && styles.glassPressed]} />
          <Text style={[styles.label, { fontSize: props.large ? 32 : 18 }]}>{props.label}</Text>
        </>
      )}
    </Pressable>
  );
}

export default function App() {
  useKeepAwake();
  const [fontLoaded, fontError] = useFonts({ CaesarDressing: require('./assets/fonts/CaesarDressing.ttf') });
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

  // If the font fails, the system font is used instead.
  if (!fontLoaded && !fontError) return null;

  return (
    <ImageBackground
      source={photo}
      style={styles.screen}
      imageStyle={styles.photo}
    >
      <StatusBar style="light" hidden />
      <View style={styles.above}>
        {running && (
          <FadeIn>
            <View accessible accessibilityRole="timer" accessibilityLabel={`${time} left`} style={styles.time}>
              {/* The font's digits differ in width. Equal spaces stop the time from shifting every second. */}
              {[...time].map((character, i) => (
                <Text key={i} allowFontScaling={false} style={[styles.character, character !== ':' && styles.digit]}>
                  {character}
                </Text>
              ))}
            </View>
          </FadeIn>
        )}
      </View>
      <GlassButton large label="+5 min" spokenLabel="Add 5 minutes" top={-42} onPress={press} />
      <View style={styles.below}>
        {running && (
          <FadeIn>
            <GlassButton
              label="Stop"
              top={42 + 32}
              onPress={() => {
                bell.pause();
                setEndsAt(NO_SESSION);
              }}
            />
          </FadeIn>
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
  time: { flexDirection: 'row' },
  // Already very large, so it ignores the system text size. Scaled up, it would run off a narrow screen.
  character: { color: '#fff', fontFamily: 'CaesarDressing', fontSize: 72 },
  digit: { width: 42, textAlign: 'center' },
  button: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', backgroundColor: '#14210f' },
  add: { minWidth: 176, minHeight: 84, paddingHorizontal: 24, borderRadius: 42 },
  stop: { minHeight: 48, paddingHorizontal: 32, borderRadius: 24 },
  // Centred by the button. Android puts `left: '50%'` with a negative margin in the wrong place.
  blurred: { position: 'absolute', opacity: 0.65 },
  // A glass slab seen from slightly above: lit top edge, thick dark lower edge for its depth.
  glass: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1.5,
    borderBottomWidth: 5,
    borderTopColor: 'rgba(255, 255, 255, 0.75)',
    borderLeftColor: 'rgba(255, 255, 255, 0.35)',
    borderRightColor: 'rgba(255, 255, 255, 0.35)',
    borderBottomColor: 'rgba(0, 0, 0, 0.4)',
  },
  // The shadow above each letter makes it look cut into the glass.
  label: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontFamily: 'CaesarDressing',
    textShadowColor: 'rgba(0, 0, 0, 0.55)',
    textShadowOffset: { width: 0, height: -1.2 },
    textShadowRadius: 1,
  },
  // Sinks by the depth of the lower edge and loses its lit top, so it sits flush. The size never changes.
  sunk: { transform: [{ translateY: 3.5 }] },
  glassPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderTopColor: 'rgba(0, 0, 0, 0.4)',
    borderBottomColor: 'transparent',
  },
});
