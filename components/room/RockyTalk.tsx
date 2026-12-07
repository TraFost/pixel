'use client';

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { travel } from '@/components/Travel';
import { chord, cue, eridian, type Cue } from '@/lib/alien';
import { MODEL, recent, sentenceBuffer, stripEmoji, withFacts } from '@/lib/chat';
import { ACTIONS, intent, readActions, ROCKY_PROMPT, ROCKY_SENTENCES, ROCKY_VOICE, rockify, suggestions, type Action, type Line } from '@/lib/rocky';
import { play, playAlien, playVoice, soundWanted } from '@/lib/sound';
import { brain, forModel, hush, say, speech, startSpeech, wake, type Turn } from './brain';
import s from './RockyTalk.module.css';

type Mood = 'listening' | 'noticing' | 'thinking' | 'talking' | 'excited' | 'confused' | 'loading' | 'goodbye';
export type TalkPose = 'watch' | 'notice' | 'tinker' | 'talk' | 'wave';
const POSE: Record<Mood, TalkPose> = { listening: 'watch', noticing: 'notice', thinking: 'tinker', talking: 'talk', excited: 'wave', confused: 'notice', loading: 'tinker', goodbye: 'wave' };

const KEEP = 12;
const MB = (bytes: number) => Math.round(bytes / 1e6);
const mark = (name: string) => performance.mark(`rocky:${name}`); // read by the benchmark in ai/rocky
const joined = (text: string, part: string) => (/\S$/.test(text) ? `${text} ${part}` : text + part);

type Clip = { samples: Float32Array; rate: number };

const history: Turn[] = [];
let voiceDeclined = false;
const dictionary = new Set<string>();

export function RockyTalk({ pose, bump, onClose }: { pose: (pose: TalkPose) => void; bump: () => Promise<boolean>; onClose: () => void }) {
  const [mood, setMood] = useState<Mood>('listening');
  const [asked, setAsked] = useState('');
  const [shown, setShown] = useState('Human! Hello hello! You ask about Rahman, question?');
  const [full, setFull] = useState(shown);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [mind, setMind] = useState<'none' | 'asked' | 'warming' | 'loading' | 'ready' | 'failed'>(brain.ready ? 'ready' : 'none');
  const [voice, setVoice] = useState(speech.state);
  const [offer, setOffer] = useState<Action | null>(null);
  const [ideas, setIdeas] = useState(suggestions);
  const [, setTick] = useState(0);
  const [top, setTop] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null), box = useRef<HTMLFormElement>(null), line = useRef<HTMLParagraphElement>(null), input = useRef<HTMLInputElement>(null);
  const run = useRef({ turn: 0, rush: -1, streaming: false, stop: null as AbortController | null, pending: '', until: 0, timers: new Map<ReturnType<typeof setTimeout>, () => void>(), audio: [] as ((clip: Clip | null) => void)[] });

  useEffect(() => {
    pose(POSE[mood]);
  }, [mood]);

  const cancel = () => {
    const now = run.current;
    now.turn++;
    now.stop?.abort();
    now.timers.forEach((_, timer) => clearTimeout(timer));
    now.timers.clear();
    now.until = 0;
    now.audio.splice(0).forEach(heard => heard(null));
    hush();
    speech.turn++;
  };
  const later = (ms: number, act: () => void) => {
    const now = run.current, timer = setTimeout(() => {
      now.timers.delete(timer);
      act();
    }, ms);
    now.timers.set(timer, act);
  };

  const voiced = (piece: string) =>
    speech.state === 'on' && soundWanted()
      ? new Promise<Clip | null>(heard => {
          run.current.audio.push(heard);
          say(piece, { voice: ROCKY_VOICE.speaker });
        })
      : null;

  const utter = async (piece: string, clip: Promise<Clip | null> | null, turn: number) => {
    const now = run.current;
    let queued: number | undefined, seconds = Math.min(0.9, piece.length * 0.02), words: { at: number }[] | undefined;
    if (soundWanted() && now.rush !== turn) {
      const made = await clip;
      if (now.turn !== turn) return;
      if (now.rush !== turn) {
        mark('audio');
        const played = made ? playVoice(made.samples, made.rate) : undefined;
        const sung = played ? undefined : playAlien((a, out, at) => eridian(a, out, at, piece));
        queued = played?.starts ?? sung?.starts;
        seconds = played?.seconds ?? sung?.made.seconds ?? seconds;
        words = sung?.made.words;
      }
    }
    if (now.rush === turn) return setShown(text => joined(text, piece));
    const starts = queued ?? Math.max(0, now.until - performance.now()) / 1000;
    now.until = performance.now() + (starts + seconds) * 1000;
    performance.mark('rocky:play', { startTime: performance.now() + starts * 1000 });
    const parts = matchMedia('(prefers-reduced-motion: reduce)').matches ? [piece] : piece.split(/(?<=\s)/);
    parts.forEach((part, i) => later((starts + (words?.[i]?.at ?? (seconds * i) / parts.length)) * 1000, () => setShown(text => joined(text, part))));
    await new Promise<void>(done => later(Math.max(0, starts + seconds - 0.15) * 1000, done));
  };

  const respond = async (text: string) => {
    if (offer && /^(yes|yeah|yep|sure|ok(ay)?|please|go|open|show me)\b/i.test(text)) return act(offer);
    cancel();
    const turn = run.current.turn;
    mark('send');
    setBusy(true);
    setOffer(null);
    setAsked(text);
    setShown('');
    setFull('');
    setMood('noticing');
    let said = '', raw = '', saying = Promise.resolve(), first = true, feeling: Cue | undefined, hum: (() => void) | undefined;
    const clauses = speech.state === 'on' && soundWanted();
    const speak = (piece: string) => {
      if (!/[\p{L}\p{N}]/u.test(piece)) return;
      said += `${piece} `;
      setFull(said);
      mark('phrase');
      const clip = voiced(piece);
      saying = saying.then(() => {
        if (run.current.turn !== turn) return;
        if (first) {
          first = false;
          hum?.();
          setMood(feeling === 'excitement' ? 'excited' : feeling === 'confusion' ? 'confused' : feeling === 'goodbye' ? 'goodbye' : 'talking');
          if (feeling && soundWanted() && run.current.rush !== turn) playAlien((a, out, at) => cue(a, out, at, feeling!));
        }
        return utter(piece, clip, turn);
      });
    };

    let line: Line | null = intent(text), action: Action | undefined;
    setIdeas(suggestions());
    const told = line?.model && brain.ready ? line : null;
    if (told) line = null;
    const waiting = !line && !brain.ready;
    if (waiting) {
      run.current.pending = text;
      line = brain.started()
        ? { say: 'Brain still loading. Wait wait wait, human.' }
        : { say: `Hmm. I need bigger brain for that. Is ${MB(MODEL.bytes)} megabyte download. Okay, question?`, cue: 'curiosity' };
      if (!brain.started()) setMind('asked');
    }
    if (line) {
      feeling = line.cue;
      action = line.action;
      if (action && ACTIONS[action].go) setOffer(action);
      const lines = sentenceBuffer(speak, clauses);
      lines.push(line.say);
      lines.flush();
    } else {
      action = told?.action;
      if (action && ACTIONS[action].go) setOffer(action);
      setMood('thinking');
      if (soundWanted()) hum = playAlien((a, out, at) => cue(a, out, at, 'thinking'), true)?.hush;
      run.current.stop = new AbortController();
      run.current.streaming = true;
      try {
        const { model, opening } = await wake(ROCKY_PROMPT, () => {});
        const stream = await model.createChatCompletion({
          messages: [{ role: 'system', content: ROCKY_PROMPT }, ...forModel([...opening, ...recent(history, KEEP)]), { role: 'user', content: withFacts(text, told?.say) }],
          max_tokens: 48,
          temperature: 0.4,
          top_p: 0.9,
          cache_prompt: true,
          stream: true,
          abortSignal: run.current.stop.signal,
        });
        // Rocky says only the model's first sentences (a small model rambles). The model still finishes, and
        // `raw` keeps all of it, so the next prompt continues exactly what it has in memory.
        let sentences = 0, held: string[] | null = told ? [] : null;
        const voice = (piece: string) => speak(rockify(readActions(piece).text));
        const settle = () => {
          if (!held) return;
          if (/(\bnot|n['’]t)\s+(shared|know|say|mention)|\bno information\b/i.test(held.join(' '))) {
            const own = sentenceBuffer(speak, clauses);
            own.push(told!.say);
            own.flush();
          } else held.forEach(voice);
          held = null;
          sentences = ROCKY_SENTENCES;
        };
        const pieces = sentenceBuffer(piece => {
          const ends = /[.!?…]["')\]]*\s*$/.test(piece);
          if (held) {
            held.push(piece);
            if (ends) settle();
            return;
          }
          if (sentences < ROCKY_SENTENCES) voice(piece);
          if (ends) sentences++;
        }, clauses);
        for await (const chunk of stream) {
          const delta = chunk.choices[0]?.delta.content ?? '';
          if (delta && !raw) mark('token');
          raw += delta;
          pieces.push(stripEmoji(delta));
        }
        pieces.flush();
        settle();
      } catch (error) {
        if (!run.current.stop.signal.aborted) {
          feeling = 'confusion';
          speak('Brain broke. Bad bad bad. Sorry, human.');
        }
      }
      if (run.current.turn === turn) run.current.streaming = false;
    }
    await saying;
    await new Promise<void>(done => later(Math.max(0, run.current.until - performance.now()), done));
    if (run.current.turn !== turn) return;
    mark('end');
    if (!waiting) history.push({ role: 'user', content: text }, { role: 'assistant', content: said.trim(), sent: raw || undefined });
    setBusy(false);
    if (action === 'FIST_BUMP') {
      setShown('');
      setFull('');
      const bumped = await bump();
      if (run.current.turn !== turn) return;
      setShown(bumped ? 'Amaze!' : '');
      setFull(bumped ? 'Amaze!' : '');
      if (bumped && soundWanted()) playAlien((a, out, at) => cue(a, out, at, 'excitement'));
    } else if (action === 'WAVE') {
      setMood('excited');
      await new Promise(resolve => later(1600, () => resolve(null)));
    }
    if (run.current.turn !== turn) return;
    if (line?.bye) return close();
    setMood('listening');
  };

  const skip = () => {
    const now = run.current;
    if (now.streaming) {
      cancel();
      now.streaming = false;
      setBusy(false);
      setShown(full);
      return setMood('listening');
    }
    now.rush = now.turn;
    now.until = 0;
    now.audio.splice(0).forEach(heard => heard(null));
    hush();
    const due = [...now.timers];
    now.timers.clear();
    due.forEach(([timer, act]) => {
      clearTimeout(timer);
      act();
    });
  };

  const fetchBrain = (quiet = false) => {
    setMind(quiet ? 'warming' : 'loading');
    if (!quiet) {
      setMood('loading');
      setOffer(null);
      setShown('');
      setFull('');
    }
    wake(ROCKY_PROMPT, () => setTick(t => t + 1)).then(
      () => {
        setMind('ready');
        const waited = run.current.pending;
        run.current.pending = '';
        if (waited) respond(waited);
        else if (!quiet) setMood('listening');
      },
      () => {
        if (quiet) return setMind('none');
        setMind('failed');
        setMood('confused');
        setShown('This browser cannot run my brain. Sad. I still know some answers!');
        setFull('This browser cannot run my brain. Sad. I still know some answers!');
      },
    );
  };

  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const roomy = !net?.saveData && !/2g|3g/.test(net?.effectiveType ?? '');
    if (!brain.ready && (brain.started() || roomy)) fetchBrain(true);
    if (speech.state === 'off' && roomy && soundWanted() && !voiceDeclined) {
      startSpeech(ROCKY_VOICE);
      setVoice(speech.state);
    }
    speech.heard = message => {
      if (message.type === 'audio' && message.turn === speech.turn) run.current.audio.shift()?.(message);
      if (message.type === 'failed') run.current.audio.splice(0).forEach(heard => heard(null));
      setVoice(speech.state);
      setTick(t => t + 1);
    };
    if (soundWanted()) playAlien((a, out, at) => cue(a, out, at, 'greeting'));
    input.current?.focus({ preventScroll: true });
    return cancel;
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  });

  useLayoutEffect(() => {
    const rocky = anchor.current!.parentElement!, was: [Element, number, number][] = [];
    for (let el = rocky.parentElement; el; el = el.parentElement) was.push([el, el.scrollLeft, el.scrollTop]);
    rocky.scrollIntoView({ inline: 'center', block: 'nearest' });
    return () => was.forEach(([el, left, top]) => el.scrollTo(left, top));
  }, []);

  useLayoutEffect(() => {
    const place = () => {
      const rocky = anchor.current!.parentElement!.getBoundingClientRect(), tall = box.current!.offsetHeight + 16;
      setTop(rocky.bottom > innerHeight - tall && rocky.top > tall);
    };
    place();
    addEventListener('resize', place);
    return () => removeEventListener('resize', place);
  }, [full, mind, ideas, offer]);

  useLayoutEffect(() => {
    line.current!.scrollTop = run.current.rush === run.current.turn ? 0 : line.current!.scrollHeight;
  }, [shown]);

  const close = () => {
    cancel();
    onClose();
  };

  const act = (action: Action) => {
    const { go } = ACTIONS[action];
    if (!go) return;
    cancel();
    const from = box.current!.getBoundingClientRect();
    travel({ href: go.href, label: go.loading, x: from.x + from.width / 2, y: from.y });
  };

  const toggleVoice = () => {
    if (speech.state !== 'off') {
      speech.state = 'off';
      voiceDeclined = true;
      hush();
      speech.turn++;
      run.current.audio.splice(0).forEach(heard => heard(null));
    } else startSpeech(ROCKY_VOICE);
    setVoice(speech.state);
  };

  const choice = (label: string, pick: () => void, go = false) => (
    <button key={label} type="button" className={s.choice} data-go={go || undefined} onPointerEnter={() => play('blip')} onFocus={() => play('blip')} onClick={pick}>
      {label}
    </button>
  );

  for (const word of shown.toLowerCase().match(/[a-z0-9']+/g) ?? []) dictionary.add(word);
  const untranslated = (word: string, i: number) => {
    const notes = chord(word)?.steps;
    return notes ? <span key={i} className={s.chord}>{word}{notes.map(note => <i key={note} style={{ '--n': note } as CSSProperties} />)}</span> : word;
  };
  const loading = mind === 'loading' && !full;
  return (
    <>
      <span ref={anchor} hidden />
      <span className="sr-only" role="status">{full}</span>
      {createPortal(
        <form ref={box} className={s.box} data-top={top || undefined} aria-label="Talk to Rocky" onSubmit={event => { event.preventDefault(); const text = draft.trim(); if (text) { setDraft(''); respond(text); } }}>
          <button type="button" className={s.close} aria-label="Close" onClick={close}>×</button>
          <div className={s.said} data-busy={busy || undefined} onClick={busy ? skip : undefined}>
            {asked && <><span className={s.who}>You</span><p className={s.you}>{asked}</p></>}
            <span className={s.who} data-rocky>Rocky</span>
            <p ref={line} className={s.line} aria-hidden>
              {loading ? `Loading brain… ${MB(brain.loaded)} of ${MB(brain.total)} MB` : busy && !full ? '…' : <>{shown}{full.slice(shown.length).match(/^[^.!?…]*[.!?…]*/)![0].split(/(\s+)/).map(untranslated)}</>}
            </p>
            {loading && <progress className={s.bar} value={brain.loaded} max={brain.total} aria-label="Download progress" />}
          </div>
          <div className={s.choices} role="group" aria-label="Things to say to Rocky">
            {mind === 'asked'
              ? <>{choice(`Yes, download ${MB(MODEL.bytes)} MB`, fetchBrain)}{choice('Not now', () => { setMind('none'); run.current.pending = ''; })}</>
              : mind !== 'loading' && <>{offer && choice(ACTIONS[offer].label, () => act(offer), true)}{ideas.map(idea => choice(idea, () => respond(idea)))}</>}
          </div>
          <div className={s.row}>
            <span aria-hidden className={s.prompt}>&gt;</span>
            <input ref={input} value={draft} onChange={event => setDraft(event.target.value)} placeholder="Say something else" aria-label="Your message to Rocky" maxLength={200} enterKeyHint="send" />
            {busy && !draft.trim()
              ? <button type="button" className="btn" onClick={skip}>Skip</button>
              : <button type="submit" className="btn" disabled={!draft.trim()}>Say</button>}
          </div>
          <footer className="statusbar">
            <span>{mind === 'warming' ? `Brain: ${Math.round((100 * brain.loaded) / brain.total)}%` : `Dictionary: ${dictionary.size} ${dictionary.size === 1 ? 'word' : 'words'}`}</span>
            <button type="button" className={s.voice} aria-pressed={voice === 'on'} onClick={toggleVoice}>
              {voice === 'loading' ? `Human voice: ${Math.round((100 * speech.loaded) / speech.total)}%` : voice === 'on' ? 'Human voice: on' : speech.loaded ? 'Human voice: off' : `Human voice: ${ROCKY_VOICE.downloadMB} MB`}
            </button>
          </footer>
        </form>,
        document.body,
      )}
    </>
  );
}
