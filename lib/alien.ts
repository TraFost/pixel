// Rocky's sounds, made in the browser with Web Audio: short musical cues for his moods, and a wordless
// chord language he speaks in until his spoken voice is switched on.
// Every sound here is original and synthesised; nothing is sampled from the film or its soundtrack.

function note(a: BaseAudioContext, out: AudioNode, at: number, hz: number, seconds: number, volume: number, to = hz, type: OscillatorType = 'triangle') {
  const osc = a.createOscillator(), gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(hz, at);
  if (to !== hz) osc.frequency.exponentialRampToValueAtTime(to, at + seconds);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + Math.min(0.02, seconds / 4));
  gain.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  osc.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + seconds + 0.02);
}

// Rocky is rock on five legs, and thumps the floor as he talks: a low sine falling fast, with a quieter one
// an octave up so that small speakers still carry it.
function thump(a: BaseAudioContext, out: AudioNode, at: number) {
  note(a, out, at, 130, 0.1, 0.1, 55, 'sine');
  note(a, out, at, 260, 0.05, 0.03, 110);
}

const SCALE =[196, 220, 246.94, 293.66, 329.63, 392, 440, 493.88, 587.33, 659.25, 783.99]; // G major pentatonic, two octaves

// What Rocky sounds like in each mood, with no words. Each entry: [start in seconds, scale step, length, glide to step].
const CUES = {
  greeting: [[0, 0, 0.12], [0.1, 2, 0.12], [0.2, 5, 0.22]],
  curiosity: [[0, 3, 0.12], [0.11, 2, 0.1], [0.22, 5, 0.28, 7]],
  thinking: [[0, 0, 0.5], [0.05, 3, 0.5], [0.5, 1, 0.5], [0.55, 4, 0.5]],
  excitement: [[0, 5, 0.5], [0.03, 7, 0.5], [0.06, 8, 0.5], [0.09, 10, 0.45]],
  confusion: [[0, 6, 0.14], [0.13, 4, 0.14], [0.26, 1, 0.3, 0]],
  bump: [[0, 5, 0.07], [0.07, 7, 0.07], [0.14, 8, 0.07], [0.21, 10, 0.25]],
  goodbye: [[0, 7, 0.2], [0.18, 5, 0.2], [0.36, 3, 0.2], [0.54, 0, 0.5]],
} satisfies Record<string, number[][]>;

export type Cue = keyof typeof CUES;

const QUIET: Partial<Record<Cue, number>> = { thinking: 0.03 };
// When a mood is strong he taps the floor with it: the seconds at which each tap lands.
const TAPS: Partial<Record<Cue, number[]>> = { greeting: [0.2, 0.32], excitement: [0, 0.12, 0.24], confusion: [0.3], goodbye: [0.54] };

// Plays a mood at time `at` and returns how long it lasts.
export function cue(a: BaseAudioContext, out: AudioNode, at: number, name: Cue): number {
  for (const [start, step, seconds, glide] of CUES[name]) note(a, out, at + start, SCALE[step], seconds, QUIET[name] ?? 0.07, SCALE[glide ?? step]);
  for (const start of TAPS[name] ?? []) thump(a, out, at + start);
  return Math.max(...CUES[name].map(([start, , seconds]) => start + seconds));
}

function hash(text: string) {
  let h = 2166136261;
  for (const char of text) h = Math.imul(h ^ char.charCodeAt(0), 16777619);
  return h >>> 0;
}

// The notes of a word's chord, as steps of the scale, lowest first. The translator draws the same ones.
export function chord(word: string) {
  const letters = word.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!letters) return null;
  const h = hash(letters), low = h % 6;
  return { letters, h, steps: [low, low + 2 + ((h >> 4) % 2), low + 4 + ((h >> 6) % 2)].slice(0, 2 + ((h >> 8) % 2)) };
}

// Eridian: every word becomes a chord chosen by its letters, so the same word always sounds the same.
// A question rises at the end; an exclamation is brighter, quicker and starts with a tap. Returns when each word starts, for the subtitle.
export function eridian(a: BaseAudioContext, out: AudioNode, at: number, text: string): { seconds: number; words: { text: string; at: number }[] } {
  const words: { text: string; at: number }[] = [];
  let t = 0;
  for (const sentence of text.match(/[^.!?…]+[.!?…]*/g) ?? []) {
    const asks = sentence.trimEnd().endsWith('?'), shouts = sentence.trimEnd().endsWith('!');
    const list = sentence.trim().split(/\s+/).filter(Boolean), start = t;
    list.forEach((word, i) => {
      const made = chord(word);
      if (!made) return;
      const { letters, h, steps } = made, last = i === list.length - 1;
      const seconds = Math.min(0.3, 0.08 + 0.05 * Math.max(1, (letters.match(/[aeiouy]+/g) ?? []).length)) * (shouts ? 0.8 : 1);
      for (const step of steps) {
        const hz = SCALE[step] * (shouts ? 2 : 1);
        note(a, out, at + t, hz, seconds, shouts ? 0.07 : 0.05, asks && last ? hz * 1.5 : hz, h & 1 ? 'triangle' : 'sine');
      }
      if (shouts && t === start) thump(a, out, at + t);
      words.push({ text: word, at: t });
      t += seconds * 0.82 + (/[,;:]$/.test(word) ? 0.08 : 0);
    });
    t += 0.14;
  }
  return { seconds: Math.max(0, t - 0.14) + 0.1, words };
}
