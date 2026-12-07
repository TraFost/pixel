import type { Wllama } from '@wllama/wllama';
import { MODEL, MODEL_URL } from '@/lib/chat';
import { stopVoice } from '@/lib/sound';
import type { SpeakOptions, VoiceSpec } from '@/lib/voice';
import type { FromVoice, ToVoice } from './voice.worker';

// Rocky's language model and voice, each loaded at most once per page, so closing and reopening the dialogue keeps them.
const WASM = new URL('@wllama/wllama/esm/wasm/wllama.wasm', import.meta.url).href;

// One line of a conversation. `sent` is exactly what the model read or wrote when that differs from what the
// visitor saw. The model's memory of a conversation is only reused if the next prompt continues it to the
// letter (LFM2.5 cannot rewind to an earlier point), so the model is always shown its own words back.
export interface Turn {
  role: 'user' | 'assistant';
  content: string;
  sent?: string;
}

export const forModel = (turns: Turn[]) => turns.map(turn => ({ role: turn.role, content: turn.sent ?? turn.content }));

let waking: Promise<{ model: Wllama; speed: number; opening: Turn[] }> | null = null;

export const brain = { loaded: 0, total: MODEL.bytes, ready: false, started: () => waking !== null };

export function wake(system: string, onProgress: () => void) {
  waking ??= (async () => {
    const { Wllama, LoggerWithoutDebug } = await import('@wllama/wllama');
    const model = new Wllama({ default: WASM }, { allowOffline: true, suppressNativeLog: true, logger: LoggerWithoutDebug });
    const threads = crossOriginIsolated ? Math.max(1, Math.min(4, Math.floor(navigator.hardwareConcurrency / 2))) : 1;
    await model.loadModelFromUrl(MODEL_URL, {
      n_ctx: 2048,
      n_threads: threads,
      n_gpu_layers: 0,
      progressCallback: ({ loaded, total }) => {
        Object.assign(brain, { loaded, total });
        onProgress();
      },
    });
    // Reads the system prompt once. Every conversation then starts with this same exchange (`opening`), so
    // the first real reply only has to read the visitor's words.
    const opening: Turn[] = [{ role: 'user', content: 'hi' }, { role: 'assistant', content: '' }];
    const warm = await model.createChatCompletion({
      messages: [{ role: 'system', content: system }, opening[0]],
      max_tokens: 16,
      temperature: 0,
      cache_prompt: true,
      stream: true,
    });
    let speed = Infinity;
    for await (const chunk of warm) {
      opening[1].content += chunk.choices[0]?.delta.content ?? '';
      if (chunk.timings) speed = chunk.timings.predicted_per_second;
    }
    brain.ready = true;
    return { model, speed, opening };
  })();
  waking.catch(() => { waking = null; });
  return waking;
}

let worker: Worker | null = null;

// `turn` numbers the reply being spoken: audio that arrives for an older one is dropped.
export const speech = { state: 'off' as 'off' | 'loading' | 'on', loaded: 0, total: 0, turn: 0, heard: (_: FromVoice) => {} };

export function startSpeech(spec: VoiceSpec) {
  speech.total = spec.bytes;
  if (!worker) {
    worker = new Worker(new URL('./voice.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<FromVoice>) => {
      if (data.type === 'progress') Object.assign(speech, { loaded: data.loaded, total: data.total });
      if (data.type === 'ready') speech.state = 'on';
      if (data.type === 'failed') speech.state = 'off';
      speech.heard(data);
    };
  }
  speech.state = 'loading';
  worker.postMessage({ type: 'load', spec } satisfies ToVoice);
}

export const say = (text: string, options?: SpeakOptions) => worker?.postMessage({ type: 'say', turn: speech.turn, text, options } satisfies ToVoice);

export function hush() {
  worker?.postMessage({ type: 'hush', turn: speech.turn } satisfies ToVoice);
  stopVoice();
}
