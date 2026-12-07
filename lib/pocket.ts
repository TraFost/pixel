// Text for Kyutai's Pocket TTS, which reads spelling, not phonemes: the tidying its own code does to a
// line, and its SentencePiece vocabulary without the SentencePiece runtime. ai/rocky/clone/export.py
// writes the vocabulary and, in bundle.json, the ids Python gives a few lines, to check this against.

export interface TextRules {
  padShort: boolean;
  removeSemicolons: boolean;
  endWithPunctuation: boolean;
  capitalise: boolean;
  replace: Record<string, string>;
}

export interface Vocabulary {
  pieces: string[];
  scores: number[];
  types: number[]; // SentencePiece's: 1 is an ordinary piece, 6 a single byte
}

// A line as the model was trained to read it, and how many frames to let it run on after it signals the end.
export function prepare(text: string, rules: TextRules): { line: string; trailing: number } {
  let line = text.trim();
  if (Object.keys(rules.replace).length) {
    line = Array.from(line, char => rules.replace[char] ?? char).join('').split(/\s+/).filter(Boolean).join(' ').replace(/([.!?…])\s*[,;:]/g, '$1');
  }
  line = line.replace(/[\n\r]/g, ' ').replaceAll('  ', ' ');
  if (rules.removeSemicolons) line = line.replaceAll(';', ',');
  const words = line.split(/\s+/).filter(Boolean).length;
  if (rules.capitalise) line = line.charAt(0).toUpperCase() + line.slice(1);
  if (rules.endWithPunctuation) {
    const core = line.replace(/["'”’)\]» ]+$/, ''), closers = line.slice(core.length).trim();
    if (/[,;:\-–—]$/.test(core)) line = `${core.replace(/[,;:\-–— ]+$/, '')}.${closers}`;
    else if (core && !/[.!?…]$/.test(core)) line += '.';
  }
  if (rules.padShort && words < 5) line = ' '.repeat(8) + line;
  return { line, trailing: (words <= 4 ? 3 : 1) + 2 };
}

// The most likely split of a line into pieces (a unigram model). A character the vocabulary lacks is
// spelt out in bytes, as SentencePiece does.
export function tokenizer({ pieces, scores, types }: Vocabulary): (line: string) => number[] {
  const ids = new Map<string, number>(), bytes: number[] = [];
  let longest = 1, lowest = 0;
  pieces.forEach((piece, id) => {
    if (types[id] === 6) bytes[parseInt(piece.slice(3, 5), 16)] = id;
    if (types[id] !== 1) return;
    ids.set(piece, id);
    longest = Math.max(longest, [...piece].length);
    lowest = Math.min(lowest, scores[id]);
  });
  return line => {
    const chars = [...`▁${line.replaceAll(' ', '▁')}`];
    const best = new Float64Array(chars.length + 1).fill(-Infinity), starts = new Int32Array(chars.length + 1), chosen = new Int32Array(chars.length + 1);
    best[0] = 0;
    for (let end = 1; end <= chars.length; end++) {
      for (let start = Math.max(0, end - longest); start < end; start++) {
        const id = ids.get(chars.slice(start, end).join('')) ?? -1;
        if (id < 0 && end - start > 1) continue;
        const score = best[start] + (id < 0 ? lowest - 10 : scores[id]);
        if (score > best[end]) [best[end], starts[end], chosen[end]] = [score, start, id];
      }
    }
    const out: number[] = [];
    for (let end = chars.length; end > 0; end = starts[end]) {
      out.unshift(...(chosen[end] < 0 ? Array.from(new TextEncoder().encode(chars[end - 1]), byte => bytes[byte]) : [chosen[end]]));
    }
    return out;
  };
}
