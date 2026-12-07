import type { InferenceSession, Tensor } from 'onnxruntime-web';
import { prepare, tokenizer, type TextRules } from './pocket';

// Rocky's spoken voice: Kyutai's Pocket TTS run with onnxruntime-web. It reads spelling, not phonemes, and
// takes its voice from a recording that was encoded beforehand (ai/rocky/clone/export.py).
export interface VoiceSpec {
  label: string;
  model: string; // the half that writes speech as latent frames
  decoder: string; // the half that turns those frames into sound
  config: string; // bundle.json: sample rate, sampling, text rules and the shapes of the models' state
  vocab: string; // the SentencePiece pieces, as JSON
  packs: string; // a folder of <voice>.bin
  voices: string[];
  bytes: number; // the models and the files above, as stored
  licence: string;
}

export interface SpeakOptions {
  voice?: string;
}

export interface Voice {
  rate: number;
  voices: string[];
  speak(text: string, options?: SpeakOptions): Promise<Float32Array>;
}

export type Ort = {
  InferenceSession: { create(model: Uint8Array): Promise<InferenceSession> };
  Tensor: new (type: 'int64' | 'float32', data: BigInt64Array | Float32Array, dims: number[]) => Tensor;
};
export type Read = (url: string) => Promise<ArrayBuffer>;

export const json = async (read: Read, url: string) => JSON.parse(new TextDecoder().decode(await read(url)));

export function joinable(samples: Float32Array): Float32Array {
  const fade = Math.min(120, samples.length >> 3); // 5 ms, so sentences join without a click
  for (let i = 0; i < fade; i++) {
    samples[i] *= i / fade;
    samples[samples.length - 1 - i] *= i / fade;
  }
  return samples.map(sample => Math.max(-1, Math.min(1, sample)));
}

type State = Record<string, Tensor>;
interface Bundle {
  sampleRate: number;
  frameSamples: number;
  dim: number;
  latent: number;
  temperature: number;
  eosThreshold: number;
  minFramesBeforeEos: number;
  tokensPerSecond: number;
  paddingSeconds: number;
  framesAfterEos: number | null;
  text: TextRules;
  lm: { state: { shape: number[]; type: 'int64' | 'float32' }[] };
  decoder: { state: { shape: number[]; type: 'int64' | 'float32' }[] };
}

// Pocket TTS writes speech one 80 ms frame at a time, each from the frames before it, the line and the
// voice. Both models keep what they have seen in tensors that go in and come back with every call.
export async function loadVoice(ort: Ort, spec: VoiceSpec, read: Read): Promise<Voice> {
  const bundle: Bundle = await json(read, spec.config), encode = tokenizer(await json(read, spec.vocab));
  const lm = await ort.InferenceSession.create(new Uint8Array(await read(spec.model)));
  const decoder = await ort.InferenceSession.create(new Uint8Array(await read(spec.decoder)));
  const { latent, dim } = bundle;
  const floats = (data: Float32Array, dims: number[]) => new ort.Tensor('float32', data, dims);
  const fresh = (part: Bundle['lm']): State =>
    Object.fromEntries(
      part.state.map(({ shape, type }, i) => {
        const size = shape.reduce((all, n) => all * n, 1);
        return [`state_${i}`, new ort.Tensor(type, type === 'int64' ? new BigInt64Array(size) : new Float32Array(size), shape)];
      }),
    );
  const kept = (state: State, output: State): State => Object.fromEntries(Object.keys(state).map(name => [name, output[`new_${name}`]]));
  const nothing = {
    tokens: new ort.Tensor('int64', new BigInt64Array(0), [1, 0]),
    voice: floats(new Float32Array(0), [1, 0, dim]),
    sequence: floats(new Float32Array(0), [1, 0, latent]),
    noise: floats(new Float32Array(latent), [1, latent]),
  };
  const heard = new Map<string, Promise<State>>(); // the model after listening to each voice: where every line starts
  const listenedTo = (name: string) => {
    if (!heard.has(name)) {
      heard.set(name, (async () => {
        const voice = new Float32Array(await read(`${spec.packs}/${name}.bin`)), start = fresh(bundle.lm);
        return kept(start, await lm.run({ ...nothing, ...start, voice: floats(voice, [1, voice.length / dim, dim]) }));
      })());
    }
    return heard.get(name)!;
  };
  const gaussian = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  return {
    rate: bundle.sampleRate,
    voices: spec.voices,
    async speak(text, { voice = spec.voices[0] } = {}) {
      const { line, trailing } = prepare(text, bundle.text), ids = encode(line), start = await listenedTo(voice);
      let state = kept(start, await lm.run({ ...nothing, ...start, tokens: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]) }));
      const limit = Math.ceil((ids.length / bundle.tokensPerSecond + bundle.paddingSeconds) * (bundle.sampleRate / bundle.frameSamples));
      const after = bundle.framesAfterEos ?? trailing, spread = Math.sqrt(bundle.temperature), frames: Float32Array[] = [];
      let last: Float32Array = new Float32Array(latent).fill(NaN), ended = -1; // not a number: the mark for "nothing said yet"
      for (let frame = 0; frame < limit; frame++) {
        const output = await lm.run({ ...nothing, ...state, sequence: floats(last, [1, 1, latent]), noise: floats(Float32Array.from({ length: latent }, () => gaussian() * spread), [1, latent]) });
        if (ended < 0 && frame >= bundle.minFramesBeforeEos && (output.eos.data as Float32Array)[0] > bundle.eosThreshold) ended = frame;
        if (ended >= 0 && frame >= ended + after) break;
        state = kept(state, output);
        frames.push((last = output.latent.data as Float32Array));
      }
      const all = new Float32Array(frames.length * latent);
      frames.forEach((frame, i) => all.set(frame, i * latent));
      const { audio } = await decoder.run({ ...fresh(bundle.decoder), latents: floats(all, [1, frames.length, latent]) });
      return joinable(audio.data as Float32Array);
    },
  };
}
