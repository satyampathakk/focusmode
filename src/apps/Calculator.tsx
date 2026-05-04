import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const C = {
  bg: '#000000', surface: '#0d0d0d', border: '#1c1c1c',
  text: '#ffffff', muted: '#555555', sub: '#888888',
  accent: '#ffffff',
};

const BUTTONS = [
  ['C', '±', '%', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '='],
];

const isOperator = (v: string) => ['÷', '×', '−', '+'].includes(v);
const isUtil     = (v: string) => ['C', '±', '%'].includes(v);

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [prev, setPrev]       = useState<number | null>(null);
  const [op, setOp]           = useState<string | null>(null);
  const [fresh, setFresh]     = useState(false);

  const handlePress = (val: string) => {
    if (val === 'C') { setDisplay('0'); setPrev(null); setOp(null); setFresh(false); return; }
    if (val === '±') { setDisplay(d => String(parseFloat(d) * -1)); return; }
    if (val === '%') { setDisplay(d => String(parseFloat(d) / 100)); return; }

    if (isOperator(val)) {
      setPrev(parseFloat(display)); setOp(val); setFresh(true); return;
    }

    if (val === '=') {
      if (prev === null || op === null) return;
      const cur = parseFloat(display);
      let r = 0;
      if (op === '+') r = prev + cur;
      if (op === '−') r = prev - cur;
      if (op === '×') r = prev * cur;
      if (op === '÷') r = cur !== 0 ? prev / cur : 0;
      setDisplay(String(parseFloat(r.toFixed(10))));
      setPrev(null); setOp(null); setFresh(false); return;
    }

    if (val === '.') {
      if (display.includes('.') && !fresh) return;
      setDisplay(d => fresh ? '0.' : d + '.');
      setFresh(false); return;
    }

    setDisplay(d => fresh || d === '0' ? val : d.length < 12 ? d + val : d);
    setFresh(false);
  };

  return (
    <View style={styles.container}>
      {/* Display */}
      <View style={styles.displayBox}>
        <Text style={styles.opIndicator}>
          {prev !== null && op ? `${prev}  ${op}` : ' '}
        </Text>
        <Text style={styles.displayText} numberOfLines={1} adjustsFontSizeToFit>
          {display}
        </Text>
      </View>

      {/* Divider */}
      <View style={styles.divider} />

      {/* Buttons */}
      <View style={styles.pad}>
        {BUTTONS.map((row, ri) => (
          <View key={ri} style={styles.row}>
            {row.map(btn => {
              const wide  = btn === '0' && row.length === 3;
              const eq    = btn === '=';
              const util  = isUtil(btn);
              const oper  = isOperator(btn);
              const activeOp = op === btn;
              return (
                <TouchableOpacity
                  key={btn}
                  style={[
                    styles.btn,
                    wide  && styles.btnWide,
                    eq    && styles.btnEq,
                    util  && styles.btnUtil,
                    oper  && styles.btnOp,
                    activeOp && styles.btnOpActive,
                  ]}
                  onPress={() => handlePress(btn)}
                  accessibilityRole="button"
                  accessibilityLabel={btn}>
                  <Text style={[
                    styles.btnText,
                    eq   && styles.btnTextEq,
                    util && styles.btnTextUtil,
                    oper && styles.btnTextOp,
                    activeOp && styles.btnTextOpActive,
                  ]}>
                    {btn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const BTN_SIZE = 72;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg, paddingHorizontal: 16, paddingBottom: 20, justifyContent: 'flex-end' },

  displayBox: { paddingHorizontal: 8, paddingVertical: 24, alignItems: 'flex-end' },
  opIndicator: { color: C.sub, fontSize: 20, fontWeight: '500', letterSpacing: 1, marginBottom: 6, height: 28 },
  displayText: { color: C.text, fontSize: 76, fontWeight: '400', letterSpacing: -2 },

  divider: { height: 1, backgroundColor: C.border, marginBottom: 20 },

  pad: { gap: 10 },
  row: { flexDirection: 'row', gap: 10 },

  btn: {
    flex: 1, height: BTN_SIZE, borderRadius: 4,
    backgroundColor: C.surface, borderWidth: 1, borderColor: C.border,
    alignItems: 'center', justifyContent: 'center',
  },
  btnWide: { flex: 2.15, height: BTN_SIZE },
  btnEq: { backgroundColor: C.accent, borderColor: C.accent },
  btnUtil: { backgroundColor: '#111', borderColor: '#222' },
  btnOp: { backgroundColor: 'transparent', borderColor: C.border },
  btnOpActive: { borderColor: C.accent },

  btnText: { color: C.text, fontSize: 24, fontWeight: '500' },
  btnTextEq: { color: '#000', fontWeight: '700' },
  btnTextUtil: { color: C.sub, fontWeight: '600' },
  btnTextOp: { color: C.sub, fontSize: 26 },
  btnTextOpActive: { color: C.accent },
});
