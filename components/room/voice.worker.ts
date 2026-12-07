/// <reference lib="webworker" />
import * as ort from 'onnxruntime-web/wasm';
import { loadVoice, type SpeakOptions, type Voice, type VoiceSpec } from '@/lib/voice';

export type ToVoice =
  | { type: 'load'; spec: VoiceSpec }
  | { type: 'say'; turn: number; text: string; options?: SpeakOptions }
  | { type: 'hush'; turn: number };
export type FromVoice =
  | { type: 'progress'; loaded: number; total: number }
  | { type: 'ready' }
  | { type: 'audio'; turn: number; text: string; samples: Float32Array; rate: number }
  | { type: 'failed'; message: string };

ort.env.wasm.wasmPaths = { wasm: new URL('onnxruntime-web/ort-wasm-simd-threaded.wasm', import.meta.url).href };
ort.env.wasm.numThreads = 1; // the chat model is using the other cores

const post = (message: FromVoice, transfer: Transferable[] = []) => self.postMessage(message, transfer);

let total = 0, loaded = 0;

// Fetched once, then kept by the browser so the voice works offline.
async function read(url: string): Promise<ArrayBuffer> {
  const cache = await caches.open('rocky-voice');
  const hit = await cache.match(url);
  if (hit) return hit.arrayBuffer();
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error(`${response.status} for ${url}`);
  const chunks: Uint8Array[] = [], reader = response.body.getReader(); // a reader, not `for await`: not every browser can iterate a stream
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    chunks.push(part.value);
    loaded += part.value.length;
    post({ type: 'progress', loaded, total });
  }
  const body = new Blob(chunks as BlobPart[]);
  await cache.put(url, new Response(body, { headers: response.headers }));
  return body.arrayBuffer();
}

let ready: Promise<Voice> | null = null;
let queue = Promise.resolve();
let hushed = -1; // turns up to this one were stopped: their queued sentences are skipped

self.onmessage = ({ data }: MessageEvent<ToVoice>) => {
  if (data.type === 'hush') return void (hushed = data.turn);
  queue = queue.then(async () => { // one sentence at a time, in order
    try {
      if (data.type === 'load') {
        total = data.spec.bytes;
        ready ??= loadVoice(ort, data.spec, read);
        await ready;
        post({ type: 'ready' });
      } else if (ready && data.turn > hushed) {
        const voice = await ready, samples = await voice.speak(data.text, data.options);
        post({ type: 'audio', turn: data.turn, text: data.text, samples, rate: voice.rate }, [samples.buffer]);
      }
    } catch (error) {
      ready = null;
      post({ type: 'failed', message: error instanceof Error ? error.message : String(error) });
    }
  });
};
