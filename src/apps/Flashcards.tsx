import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, ScrollView, TextInput, Alert,
} from 'react-native';

const COLORS = {
  bg: '#0f0f1a', card: '#1a1a2e', accent: '#f0a500',
  text: '#ffffff', subtext: '#9090b0', success: '#4caf50',
  danger: '#ff4f4f', cardFront: '#1e1e3a', cardBack: '#1a2e1a',
};

type Card = { id: string; front: string; back: string };
type Mode = 'deck' | 'study' | 'add';

const DEFAULT_CARDS: Card[] = [
  { id: '1', front: 'What is Deep Work?', back: 'Focused, uninterrupted work on cognitively demanding tasks.' },
  { id: '2', front: 'Pomodoro Technique', back: '25 min focused work + 5 min break, repeated in cycles.' },
  { id: '3', front: 'Flow State', back: 'A mental state of complete absorption and energized focus.' },
  { id: '4', front: 'Parkinson\'s Law', back: 'Work expands to fill the time available for its completion.' },
];

function FlipCard({ card, onNext, onPrev, index, total }: {
  card: Card; onNext: () => void; onPrev: () => void; index: number; total: number;
}) {
  const flipAnim = useRef(new Animated.Value(0)).current;
  const [flipped, setFlipped] = useState(false);

  const flip = () => {
    Animated.spring(flipAnim, {
      toValue: flipped ? 0 : 1,
      useNativeDriver: true,
      friction: 8,
    }).start();
    setFlipped(f => !f);
  };

  const frontRotate = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const backRotate  = flipAnim.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });

  return (
    <View style={styles.flipWrapper}>
      <Text style={styles.cardCounter}>{index + 1} / {total}</Text>

      <TouchableOpacity onPress={flip} activeOpacity={0.9} accessibilityRole="button" accessibilityLabel="Flip card">
        {/* Front */}
        <Animated.View style={[styles.flashCard, styles.cardFront, { transform: [{ rotateY: frontRotate }] },
          flipped && styles.hidden]}>
          <Text style={styles.cardSide}>QUESTION</Text>
          <Text style={styles.cardText}>{card.front}</Text>
          <Text style={styles.tapHint}>Tap to reveal</Text>
        </Animated.View>
        {/* Back */}
        <Animated.View style={[styles.flashCard, styles.cardBack, { transform: [{ rotateY: backRotate }] },
          !flipped && styles.hidden]}>
          <Text style={[styles.cardSide, { color: COLORS.success }]}>ANSWER</Text>
          <Text style={styles.cardText}>{card.back}</Text>
        </Animated.View>
      </TouchableOpacity>

      <View style={styles.navRow}>
        <TouchableOpacity style={styles.navCardBtn} onPress={onPrev}
          accessibilityRole="button" accessibilityLabel="Previous card">
          <Text style={styles.navCardBtnText}>← Prev</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.navCardBtn, { backgroundColor: COLORS.accent + '33', borderColor: COLORS.accent }]}
          onPress={onNext} accessibilityRole="button" accessibilityLabel="Next card">
          <Text style={[styles.navCardBtnText, { color: COLORS.accent }]}>Next →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function Flashcards() {
  const [cards, setCards]   = useState<Card[]>(DEFAULT_CARDS);
  const [mode, setMode]     = useState<Mode>('deck');
  const [current, setCurrent] = useState(0);
  const [front, setFront]   = useState('');
  const [back, setBack]     = useState('');

  const addCard = () => {
    if (!front.trim() || !back.trim()) {
      Alert.alert('Both fields required');
      return;
    }
    setCards(c => [...c, { id: Date.now().toString(), front: front.trim(), back: back.trim() }]);
    setFront(''); setBack('');
    Alert.alert('Card added!');
  };

  const removeCard = (id: string) => {
    setCards(c => c.filter(card => card.id !== id));
    if (current >= cards.length - 1) setCurrent(Math.max(0, cards.length - 2));
  };

  if (mode === 'study') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => { setMode('deck'); setCurrent(0); }}
            accessibilityRole="button" accessibilityLabel="Back to deck">
            <Text style={styles.backLink}>← Deck</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Study</Text>
        </View>
        {cards.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No cards yet. Add some first!</Text>
          </View>
        ) : (
          <FlipCard
            card={cards[current]}
            index={current}
            total={cards.length}
            onNext={() => setCurrent(i => (i + 1) % cards.length)}
            onPrev={() => setCurrent(i => (i - 1 + cards.length) % cards.length)}
          />
        )}
      </View>
    );
  }

  if (mode === 'add') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setMode('deck')}
            accessibilityRole="button" accessibilityLabel="Back to deck">
            <Text style={styles.backLink}>← Deck</Text>
          </TouchableOpacity>
          <Text style={styles.title}>New Card</Text>
        </View>
        <View style={styles.addForm}>
          <Text style={styles.fieldLabel}>Question</Text>
          <TextInput
            style={styles.textArea} value={front} onChangeText={setFront}
            placeholder="Enter question..." placeholderTextColor={COLORS.subtext}
            multiline numberOfLines={3} accessibilityLabel="Card question"
          />
          <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Answer</Text>
          <TextInput
            style={styles.textArea} value={back} onChangeText={setBack}
            placeholder="Enter answer..." placeholderTextColor={COLORS.subtext}
            multiline numberOfLines={3} accessibilityLabel="Card answer"
          />
          <TouchableOpacity style={styles.addCardBtn} onPress={addCard}
            accessibilityRole="button" accessibilityLabel="Save card">
            <Text style={styles.addCardBtnText}>Save Card</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // Deck view
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Flashcards</Text>
        <Text style={styles.deckCount}>{cards.length} cards</Text>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.studyBtn} onPress={() => setMode('study')}
          accessibilityRole="button" accessibilityLabel="Start studying">
          <Text style={styles.studyBtnText}>▶  Study Now</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.addBtn} onPress={() => setMode('add')}
          accessibilityRole="button" accessibilityLabel="Add new card">
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {cards.map((card, i) => (
          <View key={card.id} style={styles.deckRow}>
            <View style={styles.deckIndex}>
              <Text style={styles.deckIndexText}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.deckFront} numberOfLines={1}>{card.front}</Text>
              <Text style={styles.deckBack} numberOfLines={1}>{card.back}</Text>
            </View>
            <TouchableOpacity onPress={() => removeCard(card.id)}
              accessibilityRole="button" accessibilityLabel="Delete card">
              <Text style={styles.deleteBtn}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 10 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.text, flex: 1 },
  deckCount: { color: COLORS.subtext, fontSize: 13 },
  backLink: { color: COLORS.accent, fontSize: 14, fontWeight: '600' },

  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  studyBtn: {
    flex: 1, backgroundColor: COLORS.accent, borderRadius: 12,
    paddingVertical: 13, alignItems: 'center',
  },
  studyBtnText: { color: '#000', fontSize: 15, fontWeight: '700' },
  addBtn: {
    backgroundColor: COLORS.card, borderRadius: 12, paddingVertical: 13,
    paddingHorizontal: 20, alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.subtext,
  },
  addBtnText: { color: COLORS.text, fontSize: 15, fontWeight: '600' },

  deckRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.card, borderRadius: 12,
    padding: 12, marginBottom: 8, gap: 10,
  },
  deckIndex: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: COLORS.accent + '22', alignItems: 'center', justifyContent: 'center',
  },
  deckIndexText: { color: COLORS.accent, fontSize: 12, fontWeight: '700' },
  deckFront: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  deckBack: { color: COLORS.subtext, fontSize: 12, marginTop: 2 },
  deleteBtn: { color: COLORS.subtext, fontSize: 16, paddingHorizontal: 4 },

  // Study mode
  flipWrapper: { flex: 1, alignItems: 'center', paddingTop: 16 },
  cardCounter: { color: COLORS.subtext, fontSize: 13, marginBottom: 20 },
  flashCard: {
    width: 300, minHeight: 200, borderRadius: 20, padding: 28,
    alignItems: 'center', justifyContent: 'center',
    backfaceVisibility: 'hidden',
  },
  cardFront: { backgroundColor: COLORS.cardFront, borderWidth: 1.5, borderColor: COLORS.accent + '44' },
  cardBack:  { backgroundColor: COLORS.cardBack,  borderWidth: 1.5, borderColor: COLORS.success + '44',
    position: 'absolute', top: 0 },
  hidden: { opacity: 0 },
  cardSide: { color: COLORS.accent, fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginBottom: 16 },
  cardText: { color: COLORS.text, fontSize: 18, fontWeight: '600', textAlign: 'center', lineHeight: 26 },
  tapHint: { color: COLORS.subtext, fontSize: 12, marginTop: 20 },
  navRow: { flexDirection: 'row', gap: 12, marginTop: 28 },
  navCardBtn: {
    paddingVertical: 10, paddingHorizontal: 24, borderRadius: 12,
    backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.subtext,
  },
  navCardBtnText: { color: COLORS.subtext, fontSize: 14, fontWeight: '600' },

  // Add form
  addForm: { flex: 1 },
  fieldLabel: { color: COLORS.subtext, fontSize: 12, fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 },
  textArea: {
    backgroundColor: COLORS.card, borderRadius: 12, padding: 14,
    color: COLORS.text, fontSize: 15, minHeight: 90, textAlignVertical: 'top',
  },
  addCardBtn: {
    backgroundColor: COLORS.accent, borderRadius: 12,
    paddingVertical: 14, alignItems: 'center', marginTop: 24,
  },
  addCardBtnText: { color: '#000', fontSize: 16, fontWeight: '700' },

  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { color: COLORS.subtext, fontSize: 15 },
});
