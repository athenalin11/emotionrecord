// Morandi-style design tokens + mood color mapping.
// A calm, low-saturation palette meant to feel like a quiet counseling room.

export const colors = {
  bg: '#F2EEE8',          // warm paper
  card: '#FAF8F4',        // soft ivory
  border: '#E3DCD1',
  text: '#4A4642',
  textSoft: '#857F77',
  textFaint: '#ADA69C',
  primary: '#8C9E92',     // sage
  primaryText: '#FFFFFF',
  secondary: '#94A6B3',   // haze blue
  neutral: '#BDB3A3',     // oat
  danger: '#B97A6E',      // terracotta
  chip: '#E9E3DA',
};

// Five mood families. `color` is the accent, `soft` is a tinted background.
export const moods = {
  happy: {
    key: 'happy',
    label: 'Happy / Energized',
    emoji: '☀️',
    color: '#DDA25F',   // warm orange
    soft: '#F6EBCB',    // goose yellow
  },
  calm: {
    key: 'calm',
    label: 'Calm / Relaxed',
    emoji: '🌿',
    color: '#87A192',   // sage green
    soft: '#E2EAEC',    // haze blue tint
  },
  low: {
    key: 'low',
    label: 'Low / Blue',
    emoji: '🌊',
    color: '#5F7C93',   // deep sea / grey blue
    soft: '#DEE5EB',
  },
  anxious: {
    key: 'anxious',
    label: 'Anxious / Irritable',
    emoji: '🍂',
    color: '#C1766A',   // terracotta
    soft: '#F4DFDA',    // coral pink
  },
  tired: {
    key: 'tired',
    label: 'Tired / Spaced out',
    emoji: '🌾',
    color: '#B5A892',   // oat
    soft: '#EEEAE2',    // light warm grey
  },
};

// Map PAD scores (1-9) to a mood family.
//   valence  : unpleasant -> pleasant
//   arousal  : calm -> excited
export const getMood = (valence, arousal) => {
  const v = Number(valence);
  const a = Number(arousal);

  // Middle valence + low energy = drained / spaced out
  if (a <= 3 && v >= 4 && v <= 6) return moods.tired;

  if (v >= 6) return a >= 6 ? moods.happy : moods.calm;
  if (v <= 4) return a >= 6 ? moods.anxious : moods.low;

  // v === 5 (neutral)
  if (a >= 7) return moods.anxious;
  return moods.tired;
};

export const shadow = {
  shadowColor: '#6B6257',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.08,
  shadowRadius: 6,
  elevation: 2,
};
