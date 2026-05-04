import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, ScrollView } from 'react-native';

const C = {
  bg: '#000000', surface: '#0d0d0d', border: '#1c1c1c',
  text: '#ffffff', muted: '#555555', sub: '#888888', accent: '#ffffff',
};

type Sound = { id: string; name: string; desc: string };

const SOUNDS: Sound[] = [
  { id: 'rain',   name: 'Rain',       desc: 'Steady rainfall' },
  { id: 'forest', name: 'Forest',     desc: 'Birds & wind' },
  { id: 'ocean',  name: 'Ocean',      desc: 'Rolling waves' },
  { id: 'fire',   name: 'Fireplace',  desc: 'Crackling wood' },
  { id: 'cafe',   name: 'Cafe',       desc: 'Soft chatter' },
  { id: 'space',  name: 'Deep Space', desc: 'Low frequency' },
];

function SoundIcon({ id, active }: { id: string; active: boolean }) {
  const col = active ? C.accent : C.muted;
  const s = 28;
  switch (id) {
    case 'rain':
      return (
        <View style={{ width: s, height: s, justifyContent: 'space-evenly', paddingVertical: 3 }}>
          {[0, 1, 2].map(i => (
            <View key={i} style={{
              width: s * 0.5, height: 2, backgroundColor: col, borderRadius: 1,
              alignSelf: i === 0 ? 'flex-start' : i === 1 ? 'center' : 'flex-end',
              transform: [{ rotate: '-15deg' }],
            }} />
          ))}
        </View>
      );
    case 'forest':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{
            width: 0, height: 0,
            borderLeftWidth: s * 0.38, borderRightWidth: s * 0.38, borderBottomWidth: s * 0.55,
            borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: col,
          }} />
          <View style={{ width: s * 0.16, height: s * 0.2, backgroundColor: col, marginTop: -1 }} />
        </View>
      );
    case 'ocean':
      return (
        <View style={{ width: s, height: s, justifyContent: 'center', gap: 5 }}>
          {[0, 1].map(row => (
            <View key={row} style={{ flexDirection: 'row', gap: 3, alignItems: 'flex-end' }}>
              {[0.4, 0.9, 1.0, 0.7, 0.3].map((h, j) => (
                <View key={j} style={{
                  width: 3, height: s * 0.16 * h,
                  backgroundColor: row === 0 ? col : C.border, borderRadius: 2,
                }} />
              ))}
            </View>
          ))}
        </View>
      );
    case 'fire':
      return (
        <View style={{ width: s, height: s, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 3 }}>
          <View style={{ width: 5, height: s * 0.44, backgroundColor: col, borderRadius: 3, borderTopLeftRadius: 8 }} />
          <View style={{ width: 7, height: s * 0.72, backgroundColor: col, borderRadius: 4, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} />
          <View style={{ width: 5, height: s * 0.5, backgroundColor: col, borderRadius: 3, borderTopRightRadius: 8 }} />
        </View>
      );
    case 'cafe':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', top: 2, left: s * 0.28, width: 2, height: s * 0.18, backgroundColor: col, borderRadius: 1 }} />
          <View style={{ position: 'absolute', top: 0, left: s * 0.46, width: 2, height: s * 0.22, backgroundColor: col, borderRadius: 1 }} />
          <View style={{ width: s * 0.54, height: s * 0.44, borderWidth: 2, borderColor: col, borderRadius: 2, borderTopWidth: 0, marginTop: s * 0.22 }} />
          <View style={{ width: s * 0.64, height: 2, backgroundColor: col, marginTop: 2 }} />
        </View>
      );
    case 'space':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: s * 0.7, height: s * 0.7, borderRadius: s * 0.35, borderWidth: 2, borderColor: col, alignItems: 'center', justifyContent: 'center' }}>
            <View style={{ width: s * 0.2, height: s * 0.2, borderRadius: s * 0.1, backgroundColor: col }} />
          </View>
        </View>
      );
    default:
      return <View style={{ width: s, height: s, borderWidth: 2, borderColor: col, borderRadius: 2 }} />;
  }
}

function WaveBar({ delay }: { delay: number }) {
  const anim = useRef(new Animated.Value(0.2)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 350 + delay * 90, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0.2, duration: 350 + delay * 90, useNativeDriver: true }),
      ])
    );
    const t = setTimeout(() => loop.start(), delay * 80);
    return () => { clearTimeout(t); loop.stop(); };
  }, []);
  return <Animated.View style={[styles.waveBar, { transform: [{ scaleY: anim }] }]} />;
}

export default function AmbientSounds() {
  const [active, setActive] = useState<string | null>(null);
  const toggle = (id: string) => setActive(prev => prev === id ? null : id);
  const activeSound = SOUNDS.find(s => s.id === active);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Sounds</Text>
          <Text style={styles.headerSub}>Ambient audio for deep focus</Text>
        </View>
        <View style={styles.headerWave}>
          {[0.4, 0.9, 0.6, 1.0, 0.5, 0.8, 0.3].map((h, i) => (
            <View key={i} style={[styles.headerWaveBar, { height: 20 * h }]} />
          ))}
        </View>
      </View>

      <View style={styles.divider} />

      {active && activeSound ? (
        <View style={styles.nowPlaying}>
          <SoundIcon id={activeSound.id} active={true} />
          <View style={{ flex: 1 }}>
            <Text style={styles.nowPlayingLabel}>Now Playing</Text>
            <Text style={styles.nowPlayingName}>{activeSound.name}</Text>
          </View>
          <View style={styles.waveContainer}>
            {[0, 1, 2, 3, 4].map(i => <WaveBar key={i} delay={i} />)}
          </View>
          <TouchableOpacity style={styles.stopBtn} onPress={() => setActive(null)}
            accessibilityRole="button" accessibilityLabel="Stop sound">
            <View style={styles.stopSquare} />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.nowPlayingEmpty}>
          <Text style={styles.nowPlayingEmptyText}>No sound playing</Text>
        </View>
      )}

      <View style={styles.divider} />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.grid}>
        {SOUNDS.map(sound => {
          const isActive = active === sound.id;
          return (
            <TouchableOpacity
              key={sound.id}
              style={styles.soundCard}
              onPress={() => toggle(sound.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={`${sound.name} ambient sound`}>
              <SoundIcon id={sound.id} active={isActive} />
              <View style={styles.soundInfo}>
                <Text style={[styles.soundName, isActive && styles.soundNameActive]}>
                  {sound.name}
                </Text>
                <Text style={styles.soundDesc}>{sound.desc}</Text>
              </View>
              <View style={[styles.activeDot, isActive && styles.activeDotOn]} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 20, paddingTop: 20 },

  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 },
  title: { fontSize: 32, fontWeight: '600', color: C.text, letterSpacing: 2, textTransform: 'uppercase' },
  headerSub: { fontSize: 14, color: C.sub, letterSpacing: 1, marginTop: 4 },
  headerWave: { flexDirection: 'row', alignItems: 'center', gap: 3, paddingTop: 8 },
  headerWaveBar: { width: 2.5, backgroundColor: C.border, borderRadius: 2 },

  divider: { height: 1, backgroundColor: C.border },

  nowPlaying: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16, gap: 14 },
  nowPlayingLabel: { color: C.muted, fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase' },
  nowPlayingName: { color: C.text, fontSize: 20, fontWeight: '600', letterSpacing: 0.5, marginTop: 2 },
  nowPlayingEmpty: { paddingVertical: 16 },
  nowPlayingEmptyText: { color: C.sub, fontSize: 15, letterSpacing: 1 },

  waveContainer: { flexDirection: 'row', alignItems: 'center', gap: 3, height: 28 },
  waveBar: { width: 2.5, height: 20, backgroundColor: C.accent, borderRadius: 2 },

  stopBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.border, borderRadius: 4 },
  stopSquare: { width: 9, height: 9, backgroundColor: C.sub, borderRadius: 1 },

  grid: { paddingTop: 4, paddingBottom: 20 },
  soundCard: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 18, gap: 16,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  soundInfo: { flex: 1 },
  soundName: { color: C.sub, fontSize: 17, fontWeight: '600', letterSpacing: 0.3 },
  soundNameActive: { color: C.text },
  soundDesc: { color: C.muted, fontSize: 13, letterSpacing: 0.5, marginTop: 3 },

  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'transparent' },
  activeDotOn: { backgroundColor: C.accent },
});
