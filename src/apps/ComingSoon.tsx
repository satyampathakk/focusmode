import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

const COLORS = {
  bg: '#0f0f1a', card: '#1a1a2e', subtext: '#9090b0', text: '#ffffff',
};

type Props = { name: string; emoji: string; tagline: string; color: string };

export default function ComingSoon({ name, emoji, tagline, color }: Props) {
  const pulse = useRef(new Animated.Value(0.4)).current;
  const bar1  = useRef(new Animated.Value(0.3)).current;
  const bar2  = useRef(new Animated.Value(0.6)).current;
  const bar3  = useRef(new Animated.Value(0.2)).current;

  useEffect(() => {
    const anim = (val: Animated.Value, toValue: number, duration: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.timing(val, { toValue, duration, useNativeDriver: true }),
          Animated.timing(val, { toValue: 1 - toValue, duration, useNativeDriver: true }),
        ])
      );
    Animated.parallel([
      anim(pulse, 1, 1400),
      anim(bar1, 0.9, 900),
      anim(bar2, 0.3, 1100),
      anim(bar3, 0.8, 700),
    ]).start();
  }, []);

  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.emoji, { opacity: pulse }]}>{emoji}</Animated.Text>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.tagline}>{tagline}</Text>

      {/* Fake progress bars to suggest "building" */}
      <View style={styles.buildingBox}>
        <Text style={styles.buildingLabel}>In Development</Text>
        {[bar1, bar2, bar3].map((bar, i) => (
          <View key={i} style={styles.barTrack}>
            <Animated.View style={[styles.barFill, { backgroundColor: color, transform: [{ scaleX: bar }] }]} />
          </View>
        ))}
      </View>

      <View style={[styles.badge, { borderColor: color + '55', backgroundColor: color + '11' }]}>
        <Text style={[styles.badgeText, { color }]}>🚧  Coming Soon</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center', padding: 32 },
  emoji: { fontSize: 64, marginBottom: 16 },
  name: { fontSize: 28, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  tagline: { fontSize: 15, color: COLORS.subtext, textAlign: 'center', marginBottom: 40, lineHeight: 22 },
  buildingBox: {
    width: '100%', backgroundColor: COLORS.card,
    borderRadius: 16, padding: 20, marginBottom: 28,
  },
  buildingLabel: {
    color: COLORS.subtext, fontSize: 11, fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 14,
  },
  barTrack: {
    height: 6, backgroundColor: '#ffffff10', borderRadius: 3,
    marginBottom: 10, overflow: 'hidden',
  },
  barFill: { height: 6, borderRadius: 3, transformOrigin: 'left' },
  badge: {
    paddingVertical: 10, paddingHorizontal: 20,
    borderRadius: 24, borderWidth: 1.5,
  },
  badgeText: { fontSize: 14, fontWeight: '700' },
});
