import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';

const C = {
  bg: '#000000', surface: '#0d0d0d', border: '#1c1c1c',
  text: '#ffffff', muted: '#555555', sub: '#888888',
  accent: '#ffffff', danger: '#ff4f4f', success: '#4caf50',
};

type Task = { id: string; text: string; done: boolean; priority: 'high' | 'normal' };

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', text: 'Review notes', done: false, priority: 'high' },
    { id: '2', text: 'Write summary', done: false, priority: 'normal' },
  ]);
  const [input, setInput]       = useState('');
  const [priority, setPriority] = useState<'high' | 'normal'>('normal');

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    setTasks(t => [...t, { id: Date.now().toString(), text, done: false, priority }]);
    setInput('');
  };

  const toggle = (id: string) =>
    setTasks(t => t.map(task => task.id === id ? { ...task, done: !task.done } : task));

  const remove = (id: string) =>
    setTasks(t => t.filter(task => task.id !== id));

  const pending = tasks.filter(t => !t.done).length;
  const done    = tasks.filter(t => t.done).length;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Tasks</Text>
          <Text style={styles.headerSub}>{pending} pending · {done} done</Text>
        </View>
        {/* Minimal list icon */}
        <View style={styles.headerIcon}>
          {[0, 1, 2].map(i => (
            <View key={i} style={[styles.headerIconLine, i === 0 && { width: 14 }]} />
          ))}
        </View>
      </View>

      <View style={styles.divider} />

      <FlatList
        data={tasks}
        keyExtractor={t => t.id}
        contentContainerStyle={{ paddingVertical: 12 }}
        renderItem={({ item }) => (
          <View style={[styles.taskRow, item.done && styles.taskRowDone]}>
            {/* Checkbox */}
            <TouchableOpacity
              style={[styles.checkbox, item.done && styles.checkboxDone]}
              onPress={() => toggle(item.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.done }}
              accessibilityLabel={item.text}>
              {item.done && (
                // Checkmark drawn with two Views (L-shape rotated)
                <View style={styles.checkmarkWrap}>
                  <View style={styles.checkmarkShort} />
                  <View style={styles.checkmarkLong} />
                </View>
              )}
            </TouchableOpacity>

            {/* Priority indicator */}
            <View style={[
              styles.priorityBar,
              { backgroundColor: item.priority === 'high' ? C.danger : C.border },
            ]} />

            <Text style={[styles.taskText, item.done && styles.taskTextDone]} numberOfLines={2}>
              {item.text}
            </Text>

            {/* Delete */}
            <TouchableOpacity
              onPress={() => remove(item.id)}
              style={styles.deleteBtn}
              accessibilityRole="button"
              accessibilityLabel="Delete task">
              <View style={styles.deleteX1} />
              <View style={styles.deleteX2} />
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Input area */}
      <View style={styles.inputArea}>
        <View style={styles.divider} />

        {/* Priority toggle */}
        <View style={styles.priorityRow}>
          <Text style={styles.priorityLabel}>Priority</Text>
          {(['normal', 'high'] as const).map(p => (
            <TouchableOpacity
              key={p}
              style={[styles.priorityChip, priority === p && styles.priorityChipActive,
                priority === p && p === 'high' && styles.priorityChipHigh]}
              onPress={() => setPriority(p)}
              accessibilityRole="button"
              accessibilityLabel={`${p} priority`}>
              <Text style={[
                styles.priorityChipText,
                priority === p && styles.priorityChipTextActive,
                priority === p && p === 'high' && { color: C.danger },
              ]}>
                {p === 'high' ? 'High' : 'Normal'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Text input + add */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="New task..."
            placeholderTextColor={C.muted}
            onSubmitEditing={addTask}
            returnKeyType="done"
            accessibilityLabel="New task input"
          />
          <TouchableOpacity
            style={styles.addBtn}
            onPress={addTask}
            accessibilityRole="button"
            accessibilityLabel="Add task">
            {/* Plus icon */}
            <View style={styles.plusH} />
            <View style={styles.plusV} />
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 20, paddingTop: 20 },

  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 },
  title: { fontSize: 32, fontWeight: '600', color: C.text, letterSpacing: 2, textTransform: 'uppercase' },
  headerSub: { fontSize: 14, color: C.sub, letterSpacing: 1, marginTop: 4 },
  headerIcon: { gap: 5, paddingTop: 6 },
  headerIconLine: { width: 20, height: 1.5, backgroundColor: C.border },

  divider: { height: 1, backgroundColor: C.border },

  taskRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, gap: 12,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  taskRowDone: { opacity: 0.4 },

  checkbox: {
    width: 20, height: 20, borderRadius: 2,
    borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
  },
  checkboxDone: { backgroundColor: C.accent, borderColor: C.accent },
  checkmarkWrap: { width: 12, height: 12, position: 'relative' },
  checkmarkShort: {
    position: 'absolute', bottom: 2, left: 0,
    width: 4, height: 1.5, backgroundColor: '#000',
    transform: [{ rotate: '45deg' }],
  },
  checkmarkLong: {
    position: 'absolute', bottom: 3, left: 2,
    width: 8, height: 1.5, backgroundColor: '#000',
    transform: [{ rotate: '-45deg' }],
  },

  priorityBar: { width: 2, height: 20, borderRadius: 1 },

  taskText: { flex: 1, color: C.text, fontSize: 17, fontWeight: '500', letterSpacing: 0.2 },
  taskTextDone: { color: C.muted, textDecorationLine: 'line-through' },

  deleteBtn: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  deleteX1: {
    position: 'absolute', width: 12, height: 1, backgroundColor: C.muted,
    transform: [{ rotate: '45deg' }],
  },
  deleteX2: {
    position: 'absolute', width: 12, height: 1, backgroundColor: C.muted,
    transform: [{ rotate: '-45deg' }],
  },

  inputArea: { paddingBottom: 20 },
  priorityRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 },
  priorityLabel: { color: C.sub, fontSize: 12, letterSpacing: 1.5, textTransform: 'uppercase', marginRight: 4 },
  priorityChip: {
    paddingVertical: 6, paddingHorizontal: 16,
    borderRadius: 2, borderWidth: 1, borderColor: C.border,
  },
  priorityChipActive: { borderColor: C.sub },
  priorityChipHigh: { borderColor: C.danger + '66' },
  priorityChipText: { color: C.muted, fontSize: 13, letterSpacing: 0.5 },
  priorityChipTextActive: { color: C.sub },

  inputRow: { flexDirection: 'row', gap: 10 },
  input: {
    flex: 1, backgroundColor: C.surface,
    borderWidth: 1, borderColor: C.border, borderRadius: 4,
    paddingHorizontal: 14, paddingVertical: 14,
    color: C.text, fontSize: 17, fontWeight: '500',
  },
  addBtn: {
    width: 48, backgroundColor: C.accent, borderRadius: 4,
    alignItems: 'center', justifyContent: 'center',
  },
  plusH: { position: 'absolute', width: 14, height: 1.5, backgroundColor: '#000', borderRadius: 1 },
  plusV: { position: 'absolute', width: 1.5, height: 14, backgroundColor: '#000', borderRadius: 1 },
});
