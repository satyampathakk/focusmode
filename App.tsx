import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, SafeAreaView,
  StatusBar, TextInput, Alert, Animated, AppState, AppStateStatus,
} from 'react-native';
import FocusNative from './src/NativeFocusModule';
import Calculator from './src/apps/Calculator';
import TaskManager from './src/apps/TaskManager';
import AmbientSounds from './src/apps/AmbientSounds';
import Flashcards from './src/apps/Flashcards';
import ComingSoon from './src/apps/ComingSoon';

type Screen = 'idle' | 'permissions' | 'setup' | 'active';
type AppRoute = 'home' | 'calculator' | 'tasks' | 'ambient' | 'flashcards' | 'masterly' | 'vaani';

const COLORS = {
  bg: '#000000', card: '#0d0d0d', accent: '#ffffff',
  text: '#ffffff', subtext: '#888888', danger: '#ff4f4f',
  success: '#4caf50', warn: '#f0a500', ring: '#ffffff18',
};

type PermState = { accessibility: boolean; overlay: boolean; usageStats: boolean };

// ── App icons config ───────────────────────────────────────────────────────────
const APPS: { id: AppRoute; label: string; color: string; comingSoon?: boolean }[] = [
  { id: 'calculator',  label: 'Calculator', color: '#ffffff' },
  { id: 'tasks',       label: 'Tasks',      color: '#ffffff' },
  { id: 'ambient',     label: 'Sounds',     color: '#ffffff' },
  { id: 'flashcards',  label: 'Flashcards', color: '#ffffff' },
  { id: 'masterly',    label: 'Masterly',   color: '#ffffff', comingSoon: true },
  { id: 'vaani',       label: 'Vaani',      color: '#ffffff', comingSoon: true },
];

// ── Minimal View-drawn icons ───────────────────────────────────────────────────
function AppIcon({ id, size = 26 }: { id: AppRoute; size?: number }) {
  const s = size;
  const t = Math.max(1, Math.round(s * 0.06)); // stroke thickness

  switch (id) {
    case 'calculator':
      // 2×2 grid of squares
      return (
        <View style={{ width: s, height: s, flexWrap: 'wrap', flexDirection: 'row', gap: s * 0.12 }}>
          {[0,1,2,3].map(i => (
            <View key={i} style={{
              width: s * 0.42, height: s * 0.42,
              borderWidth: t, borderColor: '#ffffff', borderRadius: 1,
            }} />
          ))}
        </View>
      );

    case 'tasks':
      // Three horizontal lines with a small square check on the left
      return (
        <View style={{ width: s, height: s, justifyContent: 'space-evenly' }}>
          {[0,1,2].map(i => (
            <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: s * 0.14 }}>
              <View style={{ width: s * 0.22, height: s * 0.22, borderWidth: t, borderColor: '#ffffff', borderRadius: 1 }} />
              <View style={{ flex: 1, height: t, backgroundColor: '#ffffff', borderRadius: 1 }} />
            </View>
          ))}
        </View>
      );

    case 'ambient':
      // Three vertical bars of different heights (waveform)
      return (
        <View style={{ width: s, height: s, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' }}>
          {[0.45, 0.85, 0.6, 1.0, 0.5].map((h, i) => (
            <View key={i} style={{
              width: Math.max(2, s * 0.1), height: s * h,
              backgroundColor: '#ffffff', borderRadius: 2,
            }} />
          ))}
        </View>
      );

    case 'flashcards':
      // Two overlapping rectangles (cards)
      return (
        <View style={{ width: s, height: s }}>
          <View style={{
            position: 'absolute', top: s * 0.12, left: s * 0.12,
            width: s * 0.72, height: s * 0.56,
            borderWidth: t, borderColor: '#555', borderRadius: 2,
          }} />
          <View style={{
            position: 'absolute', top: s * 0.28, left: s * 0.18,
            width: s * 0.72, height: s * 0.56,
            borderWidth: t, borderColor: '#ffffff', borderRadius: 2,
            backgroundColor: '#000',
          }} />
          <View style={{
            position: 'absolute', top: s * 0.44, left: s * 0.3,
            width: s * 0.4, height: t, backgroundColor: '#ffffff',
          }} />
          <View style={{
            position: 'absolute', top: s * 0.56, left: s * 0.3,
            width: s * 0.28, height: t, backgroundColor: '#555',
          }} />
        </View>
      );

    case 'masterly':
      // Graduation cap: square top + horizontal brim line
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{
            width: s * 0.5, height: s * 0.5,
            borderWidth: t, borderColor: '#555', borderRadius: 1,
            transform: [{ rotate: '45deg' }],
          }} />
          <View style={{
            position: 'absolute', top: s * 0.52,
            width: s * 0.78, height: t, backgroundColor: '#555',
          }} />
        </View>
      );

    case 'vaani':
      // Microphone: rounded rect body + stand arc suggestion
      return (
        <View style={{ width: s, height: s, alignItems: 'center' }}>
          <View style={{
            width: s * 0.36, height: s * 0.52,
            borderWidth: t, borderColor: '#555',
            borderRadius: s * 0.18, marginTop: s * 0.06,
          }} />
          <View style={{
            width: s * 0.56, height: t, backgroundColor: '#555', marginTop: s * 0.08,
          }} />
          <View style={{
            width: t, height: s * 0.14, backgroundColor: '#555',
          }} />
        </View>
      );

    default:
      return <View style={{ width: s, height: s, borderWidth: t, borderColor: '#555', borderRadius: 2 }} />;
  }
}

export default function App() {
  const [screen, setScreen]     = useState<Screen>('idle');
  const [minutes, setMinutes]   = useState('25');
  const [remaining, setRemaining] = useState(0);
  const [total, setTotal]       = useState(0);
  const [pinned, setPinned]     = useState(false);
  const [appRoute, setAppRoute] = useState<AppRoute>('home');
  const [perms, setPerms]       = useState<PermState>({
    accessibility: false, overlay: false, usageStats: false,
  });

  const intervalRef   = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseAnim     = useRef(new Animated.Value(1)).current;
  const appStateRef   = useRef<AppStateStatus>(AppState.currentState);
  const isActiveSession = useRef(false);

  useEffect(() => { checkAllPerms(); }, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', async (next: AppStateStatus) => {
      const prev = appStateRef.current;
      appStateRef.current = next;
      if (isActiveSession.current && prev === 'active' && next === 'background') {
        try { await FocusNative.bringToForeground(); } catch (_) {}
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (screen === 'active') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.06, duration: 1200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,    duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [screen]);

  const checkAllPerms = async () => {
    try {
      const [accessibility, overlay, usageStats] = await Promise.all([
        FocusNative.isAccessibilityServiceEnabled(),
        FocusNative.hasOverlayPermission(),
        FocusNative.hasUsageStatsPermission(),
      ]);
      setPerms({ accessibility, overlay, usageStats });
    } catch (_) {}
  };

  const startFocus = async () => {
    const mins = parseInt(minutes, 10);
    if (isNaN(mins) || mins <= 0 || mins > 180) {
      Alert.alert('Invalid time', 'Enter a value between 1 and 180 minutes.');
      return;
    }
    const secs = mins * 60;
    setTotal(secs);
    setRemaining(secs);
    isActiveSession.current = true;
    setAppRoute('home');
    setScreen('active');

    try { await FocusNative.startFocusService(); }    catch (_) {}
    try { await FocusNative.startScreenPinning(); setPinned(true); } catch (_) {}

    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          handleFocusComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleFocusComplete = useCallback(async () => {
    isActiveSession.current = false;
    try { await FocusNative.stopScreenPinning(); } catch (_) {}
    try { await FocusNative.stopFocusService();  } catch (_) {}
    setPinned(false);
    setScreen('idle');
    Alert.alert('🎉 Focus Complete', 'Great work! Session done.');
  }, []);

  const stopFocus = () => {
    Alert.alert('End Session?', 'Are you sure you want to stop?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Stop', style: 'destructive', onPress: async () => {
          if (intervalRef.current) clearInterval(intervalRef.current);
          isActiveSession.current = false;
          try { await FocusNative.stopScreenPinning(); } catch (_) {}
          try { await FocusNative.stopFocusService();  } catch (_) {}
          setPinned(false);
          setScreen('idle');
        },
      },
    ]);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const progressPercent = total > 0 ? ((total - remaining) / total) * 100 : 0;
  const allPermsGranted = perms.accessibility && perms.overlay && perms.usageStats;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} />

      {/* ── Pre-session screens ── */}
      {screen === 'idle' && (
        <IdleScreen
          allPermsGranted={allPermsGranted}
          perms={perms}
          onStart={() => setScreen('setup')}
          onSetupPerms={() => setScreen('permissions')}
        />
      )}
      {screen === 'permissions' && (
        <PermissionsScreen perms={perms} onRefresh={checkAllPerms} onBack={() => setScreen('idle')} />
      )}
      {screen === 'setup' && (
        <SetupScreen
          minutes={minutes}
          onChangeMinutes={setMinutes}
          onStart={startFocus}
          onBack={() => setScreen('idle')}
        />
      )}

      {/* ── Active session: top bar + launcher/app content ── */}
      {screen === 'active' && (
        <View style={styles.activeWrapper}>
          {/* Sticky top bar */}
          <FocusTopBar
            remaining={remaining}
            progressPercent={progressPercent}
            pinned={pinned}
            pulseAnim={pulseAnim}
            formatTime={formatTime}
            onStop={stopFocus}
          />

          {/* Pomodoro cycle strip */}
          <PomodoroCycle total={total} remaining={remaining} />

          {/* App content area */}
          <View style={styles.appArea}>
            {appRoute === 'home'       && <LauncherHome onOpen={setAppRoute} />}
            {appRoute === 'calculator' && <Calculator />}
            {appRoute === 'tasks'      && <TaskManager />}
            {appRoute === 'ambient'    && <AmbientSounds />}
          </View>

          {/* Bottom nav bar — only show back button when inside an app */}
          {appRoute !== 'home' && (
            <View style={styles.bottomNav}>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={() => setAppRoute('home')}
                accessibilityRole="button"
                accessibilityLabel="Go to home">
                <Text style={styles.navBtnText}>⌂  Home</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

// ── Pomodoro Cycle Strip ───────────────────────────────────────────────────────
// Standard cycle: 25 min focus → 5 min break, repeated.
// We derive how many cycles fit in the total session and show them as dots.

const FOCUS_BLOCK = 25 * 60;  // 25 min
const BREAK_BLOCK = 5 * 60;   // 5 min
const CYCLE_LEN   = FOCUS_BLOCK + BREAK_BLOCK;

function PomodoroCycle({ total, remaining }: { total: number; remaining: number }) {
  const elapsed = total - remaining;

  // Build cycle segments from total duration
  const segments: { type: 'focus' | 'break'; start: number; end: number }[] = [];
  let t = 0;
  while (t < total) {
    const focusEnd = Math.min(t + FOCUS_BLOCK, total);
    segments.push({ type: 'focus', start: t, end: focusEnd });
    t = focusEnd;
    if (t < total) {
      const breakEnd = Math.min(t + BREAK_BLOCK, total);
      segments.push({ type: 'break', start: t, end: breakEnd });
      t = breakEnd;
    }
  }

  // Current segment
  const currentIdx = segments.findIndex(s => elapsed >= s.start && elapsed < s.end);
  const current = segments[currentIdx] ?? segments[segments.length - 1];
  const isFocus = current?.type === 'focus';

  // Progress within current segment
  const segElapsed  = elapsed - (current?.start ?? 0);
  const segDuration = (current?.end ?? 1) - (current?.start ?? 0);
  const segProgress = Math.min(segElapsed / segDuration, 1);

  const phaseMinutes = Math.ceil(((current?.end ?? 0) - elapsed) / 60);

  return (
    <View style={styles.pomodoroStrip}>
      {/* Phase label + countdown */}
      <View style={styles.pomodoroLeft}>
        <View style={[styles.phaseDot, { backgroundColor: isFocus ? C.accent : C.warn }]} />
        <Text style={styles.phaseLabel}>{isFocus ? 'Focus' : 'Break'}</Text>
        <Text style={styles.phaseTime}>{phaseMinutes}m left</Text>
      </View>

      {/* Cycle dots */}
      <View style={styles.cycleDots}>
        {segments.map((seg, i) => {
          const isDone    = elapsed >= seg.end;
          const isActive  = i === currentIdx;
          const isFocusSeg = seg.type === 'focus';
          return (
            <View
              key={i}
              style={[
                styles.cycleDot,
                isFocusSeg ? styles.cycleDotFocus : styles.cycleDotBreak,
                isDone   && styles.cycleDotDone,
                isActive && styles.cycleDotActive,
              ]}>
              {isActive && (
                <View style={[
                  styles.cycleDotFill,
                  { width: `${segProgress * 100}%` as any,
                    backgroundColor: isFocusSeg ? C.accent : C.warn },
                ]} />
              )}
            </View>
          );
        })}
      </View>

      {/* Cycle count */}
      <Text style={styles.cycleCount}>
        {Math.floor(elapsed / CYCLE_LEN) + 1}/{Math.ceil(total / CYCLE_LEN)}
      </Text>
    </View>
  );
}

// ── Focus Top Bar ──────────────────────────────────────────────────────────────

function FocusTopBar({ remaining, progressPercent, pinned, pulseAnim, formatTime, onStop }: {
  remaining: number; progressPercent: number; pinned: boolean;
  pulseAnim: Animated.Value; formatTime: (s: number) => string; onStop: () => void;
}) {
  return (
    <View style={styles.topBar}>
      <Animated.View style={[styles.timerPill, { transform: [{ scale: pulseAnim }] }]}>
        <Text style={styles.timerPillText}>{formatTime(remaining)}</Text>
        {pinned && <Text style={styles.lockIcon}>🔒</Text>}
      </Animated.View>

      <View style={styles.progressBarBg}>
        <View style={[styles.progressBarFill, { width: `${progressPercent}%` as any }]} />
      </View>

      <TouchableOpacity style={styles.endBtn} onPress={onStop}
        accessibilityRole="button" accessibilityLabel="End focus session">
        <Text style={styles.endBtnText}>End</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Launcher Home ──────────────────────────────────────────────────────────────

function LauncherHome({ onOpen }: { onOpen: (r: AppRoute) => void }) {
  return (
    <View style={styles.launcher}>
      <Text style={styles.launcherGreeting}>Focus Environment</Text>
      <Text style={styles.launcherSub}>Only approved apps available</Text>

      <View style={styles.iconGrid}>
        {APPS.map(app => (
          <TouchableOpacity
            key={app.id}
            style={styles.iconWrapper}
            onPress={() => onOpen(app.id)}
            accessibilityRole="button"
            accessibilityLabel={`Open ${app.label}`}>
            <View style={[
              styles.iconBox,
              app.comingSoon && styles.iconBoxDim,
            ]}>
              <AppIcon id={app.id} size={28} />
              {app.comingSoon && (
                <View style={styles.iconSoonDot} />
              )}
            </View>
            <Text style={[styles.iconLabel, app.comingSoon && styles.iconLabelDim]}>
              {app.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.launcherHint}>
        <Text style={styles.launcherHintText}>Focus mode active — stay locked in</Text>
      </View>
    </View>
  );
}

// ── Idle ───────────────────────────────────────────────────────────────────────

function IdleScreen({ allPermsGranted, perms, onStart, onSetupPerms }: {
  allPermsGranted: boolean; perms: PermState;
  onStart: () => void; onSetupPerms: () => void;
}) {
  const grantedCount = Object.values(perms).filter(Boolean).length;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
  }, []);

  return (
    <Animated.View style={[styles.idleRoot, { opacity: fadeAnim }]}>
      {/* Geometric icon — two concentric rings */}
      <View style={styles.idleIconWrap}>
        <View style={styles.idleRingOuter} />
        <View style={styles.idleRingInner} />
        <View style={styles.idleDot} />
      </View>

      <Text style={styles.idleTitle}>Focus</Text>
      <Text style={styles.idleTagline}>Deep work. No distractions.</Text>

      <View style={styles.idleDivider} />

      <TouchableOpacity
        style={styles.idleStartBtn}
        onPress={onStart}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Start Focus Mode">
        <Text style={styles.idleStartBtnText}>Begin Session</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.idlePermBtn}
        onPress={onSetupPerms}
        accessibilityRole="button"
        accessibilityLabel="Manage permissions">
        {/* Minimal shield icon */}
        <View style={styles.shieldIcon}>
          <View style={styles.shieldTop} />
          <View style={styles.shieldBottom} />
          <View style={[styles.shieldDot, {
            backgroundColor: allPermsGranted ? COLORS.success : COLORS.warn,
          }]} />
        </View>
        <Text style={styles.idlePermBtnText}>Permissions</Text>
        <Text style={[styles.idlePermCount, {
          color: allPermsGranted ? COLORS.success : COLORS.warn,
        }]}>{grantedCount}/3</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Permissions ────────────────────────────────────────────────────────────────

function PermissionsScreen({ perms, onRefresh, onBack }: {
  perms: PermState; onRefresh: () => void; onBack: () => void;
}) {
  const items: { key: keyof PermState; label: string; desc: string; onRequest: () => Promise<any> }[] = [
    {
      key: 'accessibility', label: 'Accessibility Service',
      desc: 'Detects when you leave the app and brings it back.',
      onRequest: () => FocusNative.openAccessibilitySettings(),
    },
    {
      key: 'overlay', label: 'Draw Over Other Apps',
      desc: 'Lets Focus Mode appear on top of any screen.',
      onRequest: () => FocusNative.requestOverlayPermission(),
    },
    {
      key: 'usageStats', label: 'Usage Access',
      desc: 'Monitors which app is in the foreground.',
      onRequest: () => FocusNative.requestUsageStatsPermission(),
    },
  ];

  return (
    <View style={styles.center}>
      <Text style={styles.emoji}>🔐</Text>
      <Text style={styles.title}>Permissions</Text>
      <Text style={styles.subtitle}>Grant these for the strongest focus lock.</Text>

      {items.map(item => (
        <View key={item.key} style={styles.permRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.permLabel}>{item.label}</Text>
            <Text style={styles.permDesc}>{item.desc}</Text>
          </View>
          {perms[item.key] ? (
            <Text style={styles.granted}>✓</Text>
          ) : (
            <TouchableOpacity
              style={styles.grantBtn}
              onPress={async () => { await item.onRequest(); setTimeout(onRefresh, 1500); }}
              accessibilityRole="button"
              accessibilityLabel={`Grant ${item.label}`}>
              <Text style={styles.grantBtnText}>Grant</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      <TouchableOpacity style={[styles.primaryBtn, { marginTop: 24 }]} onPress={onRefresh}
        accessibilityRole="button" accessibilityLabel="Refresh permission status">
        <Text style={styles.primaryBtnText}>Refresh Status</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onBack} accessibilityRole="button" accessibilityLabel="Go back">
        <Text style={[styles.link, { marginTop: 16 }]}>← Back</Text>
      </TouchableOpacity>
    </View>
  );
}

// ── Setup ──────────────────────────────────────────────────────────────────────

const PRESETS = [
  { label: '15', sub: 'Quick' },
  { label: '25', sub: 'Pomodoro' },
  { label: '45', sub: 'Deep' },
  { label: '60', sub: 'Flow' },
];

function SetupScreen({ minutes, onChangeMinutes, onStart, onBack }: {
  minutes: string; onChangeMinutes: (v: string) => void;
  onStart: () => void; onBack: () => void;
}) {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, []);

  return (
    <Animated.View style={[styles.setupRoot, { opacity: fadeAnim }]}>
      {/* Back */}
      <TouchableOpacity style={styles.setupBack} onPress={onBack}
        accessibilityRole="button" accessibilityLabel="Go back">
        {/* Chevron left drawn with two lines */}
        <View style={styles.chevronLeft} />
        <Text style={styles.setupBackText}>Back</Text>
      </TouchableOpacity>

      <Text style={styles.setupTitle}>Duration</Text>
      <Text style={styles.setupSub}>Session will lock once started</Text>

      {/* Preset tiles */}
      <View style={styles.presetGrid}>
        {PRESETS.map(p => {
          const active = minutes === p.label;
          return (
            <TouchableOpacity
              key={p.label}
              style={[styles.presetTile, active && styles.presetTileActive]}
              onPress={() => onChangeMinutes(p.label)}
              accessibilityRole="button"
              accessibilityLabel={`${p.label} minutes, ${p.sub}`}>
              <Text style={[styles.presetMin, active && styles.presetMinActive]}>{p.label}</Text>
              <Text style={[styles.presetSub, active && styles.presetSubActive]}>{p.sub}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Custom input */}
      <View style={styles.customRow}>
        <View style={styles.customInputWrap}>
          <TextInput
            style={styles.customInput}
            value={minutes}
            onChangeText={onChangeMinutes}
            keyboardType="number-pad"
            maxLength={3}
            placeholderTextColor="#333"
            accessibilityLabel="Custom minutes input"
          />
        </View>
        <Text style={styles.customLabel}>min  custom</Text>
      </View>

      {/* Start button */}
      <TouchableOpacity
        style={styles.setupStartBtn}
        onPress={onStart}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel="Begin focus session">
        {/* Play icon drawn with a triangle */}
        <View style={styles.playIcon} />
        <Text style={styles.setupStartBtnText}>Start  {minutes}m</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Styles ─────────────────────────────────────────────────────────────────────

const C = {
  bg:      '#000000',
  surface: '#0d0d0d',
  border:  '#1c1c1c',
  accent:  '#ffffff',
  accentDim: '#ffffff18',
  text:    '#ffffff',
  muted:   '#555555',
  sub:     '#888888',
  success: '#4caf50',
  warn:    '#f0a500',
  danger:  '#ff4f4f',
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },

  // ── Idle ──
  idleRoot: {
    flex: 1, backgroundColor: C.bg,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32,
  },
  idleIconWrap: { width: 80, height: 80, alignItems: 'center', justifyContent: 'center', marginBottom: 40 },
  idleRingOuter: {
    position: 'absolute', width: 80, height: 80, borderRadius: 40,
    borderWidth: 1, borderColor: '#2a2a2a',
  },
  idleRingInner: {
    position: 'absolute', width: 52, height: 52, borderRadius: 26,
    borderWidth: 1, borderColor: '#3a3a3a',
  },
  idleDot: {
    width: 10, height: 10, borderRadius: 5, backgroundColor: C.accent,
  },
  idleTitle: {
    fontSize: 46, fontWeight: '500', color: C.text,
    letterSpacing: 8, textTransform: 'uppercase', marginBottom: 10,
  },
  idleTagline: { fontSize: 15, color: C.sub, letterSpacing: 2, marginBottom: 52 },
  idleDivider: { width: 32, height: 1, backgroundColor: C.border, marginBottom: 52 },
  idleStartBtn: {
    width: '100%', paddingVertical: 18,
    backgroundColor: C.accent, borderRadius: 4,
    alignItems: 'center', marginBottom: 16,
  },
  idleStartBtnText: { color: '#000', fontSize: 16, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' },
  idlePermBtn: {
    width: '100%', paddingVertical: 16,
    backgroundColor: 'transparent', borderRadius: 4,
    borderWidth: 1, borderColor: C.border,
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, gap: 10,
  },
  // Minimal shield icon (View-based)
  shieldIcon: { width: 16, height: 18, alignItems: 'center' },
  shieldTop: {
    width: 16, height: 10, borderTopLeftRadius: 8, borderTopRightRadius: 8,
    borderWidth: 1.5, borderColor: C.muted, borderBottomWidth: 0,
  },
  shieldBottom: {
    width: 16, height: 8, borderBottomLeftRadius: 8, borderBottomRightRadius: 8,
    borderWidth: 1.5, borderColor: C.muted, borderTopWidth: 0, marginTop: -1,
  },
  shieldDot: { position: 'absolute', bottom: 3, width: 4, height: 4, borderRadius: 2 },
  idlePermBtnText: { flex: 1, color: C.sub, fontSize: 15, letterSpacing: 1 },
  idlePermCount: { fontSize: 15, fontWeight: '700' },

  // ── Setup ──
  setupRoot: {
    flex: 1, backgroundColor: C.bg, paddingHorizontal: 28, paddingTop: 20, paddingBottom: 32,
  },
  setupBack: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 48, alignSelf: 'flex-start' },
  chevronLeft: {
    width: 8, height: 8, borderLeftWidth: 1.5, borderBottomWidth: 1.5,
    borderColor: C.sub, transform: [{ rotate: '45deg' }],
  },
  setupBackText: { color: C.sub, fontSize: 15, letterSpacing: 1 },
  setupTitle: { fontSize: 36, fontWeight: '600', color: C.text, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 8 },
  setupSub: { fontSize: 14, color: C.sub, letterSpacing: 1.5, marginBottom: 40 },

  presetGrid: { flexDirection: 'row', gap: 10, marginBottom: 32 },
  presetTile: {
    flex: 1, paddingVertical: 20, borderRadius: 4,
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border,
    alignItems: 'center',
  },
  presetTileActive: { backgroundColor: C.accentDim, borderColor: C.accent },
  presetMin: { fontSize: 26, fontWeight: '500', color: C.muted, marginBottom: 4 },
  presetMinActive: { color: C.text },
  presetSub: { fontSize: 11, color: C.muted, letterSpacing: 1, textTransform: 'uppercase' },
  presetSubActive: { color: C.sub },

  customRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 40 },
  customInputWrap: {
    width: 72, height: 52, borderRadius: 4,
    borderWidth: 1, borderColor: C.border, backgroundColor: C.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  customInput: { color: C.text, fontSize: 26, fontWeight: '500', textAlign: 'center', width: '100%' },
  customLabel: { color: C.sub, fontSize: 14, letterSpacing: 1.5 },

  setupStartBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 12, paddingVertical: 18, borderRadius: 4,
    backgroundColor: C.accent, marginTop: 'auto',
  },
  playIcon: {
    width: 0, height: 0,
    borderTopWidth: 6, borderBottomWidth: 6, borderLeftWidth: 10,
    borderTopColor: 'transparent', borderBottomColor: 'transparent', borderLeftColor: '#000',
  },
  setupStartBtnText: { color: '#000', fontSize: 16, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' },

  // ── Active layout ──
  activeWrapper: { flex: 1 },
  appArea: { flex: 1 },

  // Pomodoro strip
  pomodoroStrip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#050505',
    paddingHorizontal: 14, paddingVertical: 8, gap: 10,
    borderBottomWidth: 1, borderBottomColor: '#1a1a1a',
  },
  pomodoroLeft: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: 90 },
  phaseDot: { width: 6, height: 6, borderRadius: 3 },
  phaseLabel: { color: C.sub, fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
  phaseTime: { color: C.sub, fontSize: 12 },
  cycleDots: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  cycleDot: {
    height: 4, flex: 1, minWidth: 8, maxWidth: 28,
    borderRadius: 2, backgroundColor: '#1a1a1a',
    overflow: 'hidden',
  },
  cycleDotFocus: { backgroundColor: '#1a1a1a' },
  cycleDotBreak: { backgroundColor: '#111' },
  cycleDotDone: { backgroundColor: '#2a2a2a' },
  cycleDotActive: { backgroundColor: '#1a1a1a', borderWidth: 1, borderColor: '#333' },
  cycleDotFill: { height: '100%', borderRadius: 2 },
  cycleCount: { color: C.muted, fontSize: 11, letterSpacing: 0.5, minWidth: 28, textAlign: 'right' },

  // Top bar
  topBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#050505', paddingHorizontal: 14,
    paddingVertical: 10, gap: 10,
    borderBottomWidth: 1, borderBottomColor: '#1a1a1a',
  },
  timerPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#ffffff0d', paddingHorizontal: 12,
    paddingVertical: 5, borderRadius: 4,
    borderWidth: 1, borderColor: '#ffffff1a',
  },
  timerPillText: { color: C.text, fontSize: 17, fontWeight: '700', fontVariant: ['tabular-nums'] },
  lockIcon: { fontSize: 10, color: C.sub },
  progressBarBg: {
    flex: 1, height: 2, backgroundColor: '#1a1a1a',
    borderRadius: 1, overflow: 'hidden',
  },
  progressBarFill: { height: 2, backgroundColor: C.accent, borderRadius: 1 },
  endBtn: {
    backgroundColor: 'transparent', paddingHorizontal: 14,
    paddingVertical: 6, borderRadius: 4,
    borderWidth: 1, borderColor: '#ff4f4f44',
  },
  endBtnText: { color: C.danger, fontSize: 13, fontWeight: '700', letterSpacing: 1 },

  // Launcher
  launcher: { flex: 1, paddingHorizontal: 24, paddingTop: 32, backgroundColor: C.bg },
  launcherGreeting: { color: C.text, fontSize: 20, fontWeight: '600', letterSpacing: 3, textTransform: 'uppercase', marginBottom: 4 },
  launcherSub: { color: C.sub, fontSize: 13, letterSpacing: 1.5, marginBottom: 36 },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  iconWrapper: { alignItems: 'center', width: 72 },
  iconBox: {
    width: 60, height: 60, borderRadius: 4,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: C.border,
    backgroundColor: C.surface, marginBottom: 6,
  },
  iconBoxDim: { borderColor: '#111', backgroundColor: '#080808' },
  iconSoonDot: {
    position: 'absolute', top: 6, right: 6,
    width: 5, height: 5, borderRadius: 3,
    backgroundColor: C.muted,
  },
  iconEmoji: { fontSize: 26 },
  iconLabel: { color: C.sub, fontSize: 12, fontWeight: '500', textAlign: 'center', letterSpacing: 0.5 },
  iconLabelDim: { color: C.muted },
  launcherHint: { marginTop: 'auto', paddingVertical: 16, alignItems: 'center' },
  launcherHintText: { color: C.muted, fontSize: 11, letterSpacing: 1 },

  // Bottom nav
  bottomNav: {
    backgroundColor: '#050505', borderTopWidth: 1,
    borderTopColor: '#1a1a1a', paddingVertical: 10,
    paddingHorizontal: 20, alignItems: 'center',
  },
  navBtn: {
    paddingVertical: 8, paddingHorizontal: 28,
    borderRadius: 4, borderWidth: 1, borderColor: C.border,
  },
  navBtnText: { color: C.sub, fontSize: 13, letterSpacing: 1 },

  // Shared buttons (used by Permissions screen)
  primaryBtn: {
    backgroundColor: C.accent, paddingVertical: 16,
    borderRadius: 4, marginBottom: 14, width: '100%', alignItems: 'center',
  },
  primaryBtnText: { color: '#000', fontSize: 14, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' },
  secondaryBtn: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: C.border,
    paddingVertical: 13, paddingHorizontal: 24,
    borderRadius: 4, width: '100%', justifyContent: 'center',
  },
  secondaryBtnText: { color: C.sub, fontSize: 13, letterSpacing: 1 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  link: { color: C.sub, fontSize: 13, letterSpacing: 1 },

  // Permissions
  permRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.surface, borderRadius: 4,
    borderWidth: 1, borderColor: C.border,
    padding: 14, marginBottom: 8, width: '100%',
  },
  permLabel: { color: C.text, fontSize: 15, fontWeight: '600', marginBottom: 2, letterSpacing: 0.5 },
  permDesc: { color: C.sub, fontSize: 13 },
  granted: { color: C.success, fontSize: 18, fontWeight: '700', marginLeft: 8 },
  grantBtn: {
    backgroundColor: 'transparent', paddingVertical: 7,
    paddingHorizontal: 14, borderRadius: 4, marginLeft: 8,
    borderWidth: 1, borderColor: C.border,
  },
  grantBtnText: { color: C.sub, fontSize: 13, letterSpacing: 1 },

  // Legacy (kept for PermissionsScreen center layout)
  emoji: { fontSize: 0 },
  title: { fontSize: 32, fontWeight: '600', color: C.text, letterSpacing: 4, textTransform: 'uppercase', marginBottom: 8 },
  subtitle: { fontSize: 14, color: C.sub, letterSpacing: 1.5, marginBottom: 36, textAlign: 'center' },
  inputRow: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  chip: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 4, borderWidth: 1, borderColor: C.border },
  chipActive: { borderColor: C.accent, backgroundColor: C.accentDim },
  chipText: { color: C.muted, fontWeight: '400', fontSize: 13 },
  chipTextActive: { color: C.text },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', marginBottom: 28 },
  input: {
    borderWidth: 1, borderColor: C.border, borderRadius: 4,
    color: C.text, fontSize: 22, fontWeight: '300',
    width: 80, textAlign: 'center', paddingVertical: 10,
    backgroundColor: C.surface,
  },
  inputLabel: { color: C.muted, fontSize: 13, marginLeft: 10, letterSpacing: 1 },
  subtext: { color: C.muted, fontSize: 12 },

  // COLORS alias for PermissionsScreen
  success: C.success,
  warn: C.warn,
  danger: C.danger,
});
