/// <reference lib="webworker" />
import * as ort from 'onnxruntime-web/wasm';
import { loadVoice, type SpeakOptions, type Voice, type VoiceSpec } from '@/lib/voice';

export type ToVoice =
  | { type: 'load'; spec: VoiceSpec }
  | { type: 'say'; turn: number; text: string; options?: SpeakOptions }
  | { type: 'hush'; turn: number };
export type FromVoice =
  | { type: 'ready' }
  | { type: 'audio'; turn: number; text: string; samples: Float32Array; rate: number }
  | { type: 'failed'; message: string };

ort.env.wasm.wasmPaths = { wasm: new URL('onnxruntime-web/ort-wasm-simd-threaded.wasm', import.meta.url).href };
ort.env.wasm.numThreads = 1;

const post = (message: FromVoice, transfer: Transferable[] = []) => self.postMessage(message, transfer);

async function read(url: string): Promise<ArrayBuffer> {
  const cache = await caches.open('rocky-voice');
  const hit = await cache.match(url);
  if (hit) return hit.arrayBuffer();
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  const body = await response.blob();
  await cache.put(url, new Response(body, { headers: response.headers }));
  return body.arrayBuffer();
}

let ready: Promise<Voice> | null = null;
let queue = Promise.resolve();
let hushed = -1;
const gap = new MessageChannel();
const breathe = () => new Promise(done => { gap.port1.onmessage = done; gap.port2.postMessage(null); }); // the model's runs never let a message in on their own

self.onmessage = ({ data }: MessageEvent<ToVoice>) => {
  if (data.type === 'hush') return void (hushed = data.turn);
  queue = queue.then(async () => {
    try {
      if (data.type === 'load') {
        ready ??= loadVoice(ort, data.spec, read);
        await ready;
        post({ type: 'ready' });
      } else if (ready && data.turn > hushed) {
        const voice = await ready, samples = await voice.speak(data.text, data.options, async () => { await breathe(); return data.turn <= hushed; });
        if (data.turn > hushed) post({ type: 'audio', turn: data.turn, text: data.text, samples, rate: voice.rate }, [samples.buffer]);
      }
    } catch (error) {
      ready = null;
      post({ type: 'failed', message: error instanceof Error ? error.message : String(error) });
    }
  });
};
