'use client';

import Image from 'next/image';
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Go } from '@/components/Travel';
import { guide, sections } from '@/content/site';
import { eridian } from '@/lib/alien';
import { play, playAlien, playVoice, PURR_SECONDS, setSound, SOUND_EVENT, soundOn, soundWanted, toggleSound } from '@/lib/sound';
import { minutesNow, skyFor, weather, type Weather } from '@/lib/weather';
import { hush, roomy, say, speech, startSpeech } from './brain';
import type { Gesture } from './RockyTalk';
import type { FromVoice } from './voice.worker';
import room from './room.json';
import s from './PixelRoom.module.css';

type Box = { x: number; y: number; w: number; h: number };
type Spot = (typeof sections)[number]['key'] | 'radio' | 'cat';

let met = false;

const RockyTalk = lazy(() => import('./RockyTalk').then(m => ({ default: m.RockyTalk })));

const WALK = 40;
const READ = 1100;
const HEAR = 1500;
const HOLD = 8000;
const POSES = ['run', 'wave', 'sleep', 'watch', 'talk', 'offer', 'bump', 'notice', 'tinker', 'cheer', 'think', 'droop'] as const;
type Pose = (typeof POSES)[number];
type Point = { x: number; y: number };
const wait = (ms: number) => new Promise<void>(done => setTimeout(done, ms));

const pct = (n: number, of: number) => `${(n / of) * 100}%`;
const place = (b: Box): CSSProperties => ({
  left: pct(b.x, room.w), top: pct(b.y, room.h), width: pct(b.w, room.w), height: pct(b.h, room.h),
});
const strip = (file: string) => ({ backgroundImage: `url(/art/${file}.png)`, animationDuration: `${room.ms}ms`, '--n': room.frames }) as CSSProperties;
const frame = (file: string, n: number) => ({ backgroundImage: `url(/art/${file}.png)`, backgroundPositionX: pct(n, room.frames - 1), '--n': room.frames }) as CSSProperties;
const outline = (b: Box): CSSProperties => ({
  backgroundSize: `${pct(room.w, b.w)} ${pct(room.h, b.h)}`,
  backgroundPosition: `${pct(b.x, room.w - b.w)} ${pct(b.y, room.h - b.h)}`,
});

export function PixelRoom() {
  const stage = useRef<HTMLDivElement>(null);
  const [sound, setSound] = useState(true);
  const [purring, setPurring] = useState(false);
  const [pointed, setPointed] = useState<Spot | null>(null);
  const [shown, setShown] = useState<Spot | null>(null);
  const leftCat = useRef(-Infinity);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [outside, setOutside] = useState<Weather | null>(null);

  const point = (spot: Spot) => ({
    onPointerEnter: (e: PointerEvent) => { if (e.pointerType === 'mouse') setPointed(spot); },
    onPointerLeave: () => setPointed(null),
    onFocus: () => setPointed(spot),
    onBlur: () => setPointed(null),
  });

  useLayoutEffect(() => {
    const el = stage.current!, boxes = sections.map(sec => room.hotspots[sec.key]);
    const mid = (Math.min(...boxes.map(b => b.x)) + Math.max(...boxes.map(b => b.x + b.w))) / 2;
    el.scrollLeft = (mid / room.w) * el.scrollWidth - el.clientWidth / 2;
  }, []);

  useEffect(() => {
    const tick = () => setMinutes(minutesNow());
    tick();
    const timer = setInterval(tick, 20_000);
    weather().then(setOutside);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!purring) return;
    const timer = setTimeout(() => setPurring(false), PURR_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [purring]);

  useEffect(() => {
    setSound(soundWanted());
    const onSound = (e: Event) => setSound((e as CustomEvent<boolean>).detail);
    addEventListener(SOUND_EVENT, onSound);
    return () => removeEventListener(SOUND_EVENT, onSound);
  }, []);

  return (
    <div ref={stage} className={s.stage} style={{ background: room.wall }}>
      <div className={s.scene}>
        <div className={s.room} style={{ '--floor': room.floor.y / room.h, '--px': 1 / room.h } as CSSProperties}>
          <Image
            className={s.base}
            src="/art/room.png"
            width={room.w}
            height={room.h}
            unoptimized
            priority
            alt="A pixel-art room lit by a desk lamp, with the sky over Tangerang in the window. Someone asleep in the bed under the window, a desk with a glowing CRT computer, floppy disks, a notebook and a telephone, an orange cat sitting on the chair, a print of Guts from Berserk above the lamp, a bookshelf with a radio on top, and Rocky from Project Hail Mary, who waves from the rug, then keeps guard on the bed."
          />
          {minutes !== null && outside && <span aria-hidden className={s.still} style={{ ...place(room.states.sky), backgroundImage: `url(/art/sky-${skyFor(minutes, outside)}.png)` }} />}
          {(outside ?? 'rain') === 'rain' && <span aria-hidden className={s.loop} style={{ ...place(room.states.sky), ...strip('sky-rain') }} />}
          {minutes !== null && (
            <>
              <span aria-hidden className={s.still} style={{ ...place(room.states.clock), ...frame('clock-hour', Math.round(minutes / 60) % 12) }} />
              <span aria-hidden className={s.still} style={{ ...place(room.states.clock), ...frame('clock-minute', Math.floor((minutes % 60) / 5)) }} />
            </>
          )}
          {room.loops.filter(a => sound || a.name !== 'notes').map(a => (
            <span
              key={a.name}
              aria-hidden
              className={s.loop}
              style={{ ...place(a), ...strip(a.name) }}
            />
          ))}
          <Rocky pointed={pointed} onShow={setShown} wide={() => stage.current!.scrollWidth > stage.current!.clientWidth} onMeetCat={() => { play('meow'); setPurring(true); }} />
          {sections.map(spot => {
            const b = room.hotspots[spot.key];
            return (
              <Go key={spot.key} href={spot.href} label={spot.loading} sfx={spot.sfx} className={s.spot} style={place(b)} data-shown={shown === spot.key || undefined} {...point(spot.key)}>
                <span aria-hidden className={s.hi} style={outline(b)} />
                <span className={s.tip}>{spot.title}<span className="sr-only"> ({spot.object})</span></span>
              </Go>
            );
          })}
          <button
            type="button"
            className={s.spot}
            style={place(room.hotspots.radio)}
            aria-pressed={sound}
            onClick={() => { toggleSound(); play('click'); }}
            {...point('radio')}
          >
            <span aria-hidden className={s.hi} style={outline(room.hotspots.radio)} />
            <span className={s.tip}><span className="sr-only">Sound (the radio): </span><span aria-hidden>Radio: </span>{sound ? 'on' : 'off'}</span>
          </button>
          <button
            type="button"
            className={s.spot}
            style={place(room.hotspots.cat)}
            aria-label="Pet the cat"
            {...point('cat')}
            onPointerEnter={e => {
              if (e.pointerType !== 'mouse') return;
              setPointed('cat');
              if (performance.now() - leftCat.current > 1500) play('meow');
            }}
            onPointerLeave={() => { setPointed(null); leftCat.current = performance.now(); }}
            onClick={() => { play('purr'); setPurring(true); }}
          >
            <span aria-hidden className={s.hi} style={outline(room.hotspots.cat)} />
            {purring && <span aria-hidden className={s.loop} style={strip('cat-alt')} />}
          </button>
        </div>
      </div>
    </div>
  );
}

function Rocky({ pointed, wide, onShow, onMeetCat }: { pointed: Spot | null; wide: () => boolean; onShow: (spot: Spot | null) => void; onMeetCat: () => void }) {
  const el = useRef<HTMLSpanElement>(null), bubble = useRef<HTMLSpanElement>(null);
  const [pose, setPose] = useState<Pose>('run');
  const [hello, setHello] = useState('');
  const [line, setLine] = useState('');
  const [talking, setTalking] = useState(false);
  const [cue, setCue] = useState(false);
  const [gesture, setGesture] = useState<Gesture>();
  const walk = useRef<Animation[]>([]);
  const me = useRef<{ busy: boolean; held: boolean; pose: Pose; bump?: () => void }>({ busy: false, held: false, pose: 'run' });
  const rocky = room.actors.rocky;

  useEffect(() => {
    const node = el.current!, { rug, cat, bed, desk } = rocky.stops, floor = rug.y, self = me.current;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let at = bed, alive = true;
    const put = (to: Point) => {
      node.style.setProperty('--at-x', String(to.x));
      node.style.setProperty('--at-y', String(to.y));
    };
    const pause = async (ms: number) => {
      await wait(ms);
      while (self.busy) await wait(100);
      if (!alive) throw new Error('left the room');
    };
    const act = (as: Pose) => {
      self.pose = as;
      if (!self.busy) setPose(as);
    };
    const go = async (to: Point, ms = (Math.hypot(to.x - at.x, to.y - at.y) / WALK) * 1000, rise = 'linear') => {
      walk.current = [
        node.animate({ '--at-x': [at.x, to.x] }, { duration: ms, fill: 'forwards' }),
        node.animate({ '--at-y': [at.y, to.y] }, { duration: ms, fill: 'forwards', easing: rise }),
      ];
      await Promise.all(walk.current.map(a => a.finished));
      put(at = to);
      walk.current.forEach(a => a.cancel());
      walk.current = [];
    };
    const hop = (to: Point) => go(to, 450 + Math.abs(to.y - at.y) * 3, to.y < at.y ? 'cubic-bezier(0.3, 1.5, 0.6, 1)' : 'cubic-bezier(0.4, -0.5, 0.7, 0)');
    const intro = async (moving: boolean) => {
      await wait(0); // Strict Mode unmounts the first mount at once: only a mount that lives counts as met
      if (!alive) return;
      met = true;
      const touch = matchMedia('(hover: none)').matches, last = guide.steps.length - 1;
      const steps: { say: string; touch?: string; spot?: Spot }[] = [...guide.steps.slice(0, last), ...(wide() ? [{ say: guide.pan }] : []), guide.steps[last]];
      const lines = steps.map(step => (touch && step.touch) || step.say);
      const turn = speech.turn, clips = new Map<string, Extract<FromVoice, { type: 'audio' }>>();
      const voiced = soundWanted() && roomy();
      if (voiced) {
        const pin = import('@/lib/rocky').then(m => m.ROCKY_VOICE);
        const ask = async () => {
          const { speaker } = await pin;
          if (!alive || speech.turn !== turn) return;
          lines.forEach(line => say(line, { voice: speaker }));
        };
        speech.heard = message => {
          if (!alive) return;
          if (message.type === 'ready') ask();
          if (message.type === 'audio' && message.turn === turn) clips.set(message.text, message);
        };
        if (speech.state === 'on') ask();
        else if (speech.state === 'off') pin.then(spec => { if (alive) startSpeech(spec); });
      }
      const unlocked = async () => {
        setCue(true);
        const heard = await new Promise<boolean>(done => {
          const go = () => {
            removeEventListener(SOUND_EVENT, go);
            clearTimeout(timer);
            done(soundOn());
          };
          const timer = setTimeout(go, HOLD);
          addEventListener(SOUND_EVENT, go);
        });
        setCue(false);
        return heard;
      };
      for (const [n, said] of lines.entries()) {
        setHello(said);
        const spot = steps[n].spot;
        onShow(spot ?? null);
        if (spot && spot !== steps[n - 1]?.spot) play(sections.find(section => section.key === spot)!.sfx);
        if (moving) act(n && n < lines.length - 1 ? 'talk' : 'wave');
        if (moving && (!n || (spot && spot !== steps[n - 1]?.spot))) setGesture('hop');
        if (n || soundOn() || !soundWanted() || await unlocked()) {
          if (!alive) throw new Error('left the room');
          const coming = () => (n ? speech.state === 'on' : speech.state !== 'off'); // the hello waits for the voice to load too
          for (let waited = 0; voiced && coming() && !clips.has(said) && waited < (n ? HEAR : HOLD); waited += 100) {
            await wait(100);
            if (!alive) throw new Error('left the room');
          }
          if (!alive || speech.turn !== turn) throw new Error('left the room');
          const clip = clips.get(said), spoken = clip && playVoice(clip.samples, clip.rate);
          const sung = !voiced && soundWanted() ? playAlien((a, out, now) => eridian(a, out, now, said)) : undefined;
          const heard = spoken ? spoken.starts + spoken.seconds : sung ? sung.starts + sung.made.seconds : 0;
          await wait(Math.max(heard * 1000 + 250, READ + said.length * 45));
        }
        if (!alive) throw new Error('left the room');
        if (self.busy || speech.turn !== turn) return onShow(null);
      }
      setHello('');
      onShow(null);
    };
    const settle = async () => {
      act('watch');
      await pause(7000);
      act('sleep');
    };
    const greetCat = async () => {
      await go(cat);
      act('notice');
      setGesture('hop');
      onMeetCat();
      await pause(1800);
      act('run');
    };
    const rounds = async () => {
      for (let round = 0; ; round++) {
        await pause(40000);
        act('run');
        await hop({ x: bed.x + 18, y: floor });
        if (round % 2) {
          await greetCat();
          await go(rug);
          act('cheer');
          setGesture('bounce');
          await pause(2400);
          act('run');
        } else {
          await go({ x: desk.x, y: floor });
          await hop(desk);
          act('tinker');
          await pause(9000);
          act('run');
          await hop({ x: desk.x, y: floor });
        }
        await go({ x: bed.x + 18, y: floor });
        await hop(bed);
        await settle();
      }
    };
    const arrive = async () => {
      put(at = rug);
      await intro(true);
      await pause(300);
      act('run');
      await greetCat();
      await go({ x: bed.x + 18, y: floor });
      await hop(bed);
      await settle();
    };

    const back = met;
    if (back || still) {
      put(bed);
      act('sleep');
      if (!back) intro(false).catch(() => {});
    }
    (still ? Promise.resolve() : back ? rounds() : arrive().then(rounds)).catch(() => {}); // leaving the room rejects whatever he was waiting on
    return () => {
      alive = false;
      walk.current.forEach(a => a.cancel());
      speech.heard = () => {};
      hush();
    };
  }, []);

  const text = talking ? line : hello || line;
  const face: Pose = pointed && pointed !== 'cat' && !talking && (pose === 'sleep' || pose === 'watch' || pose === 'tinker') ? 'notice' : pose;

  useLayoutEffect(() => {
    const node = bubble.current;
    if (!node) return;
    node.style.setProperty('--nudge', '0px');
    const box = node.getBoundingClientRect();
    node.style.setProperty('--nudge', `${Math.max(8 - box.left, 0) + Math.min(innerWidth - 8 - box.right, 0)}px`);
  }, [text]);

  const hold = (held: boolean) => {
    me.current.held = held;
    if (me.current.busy || !walk.current.length) return;
    walk.current.forEach(a => (held ? a.pause() : a.play()));
    setPose(held ? 'wave' : 'run');
  };

  const wake = async () => {
    const self = me.current;
    if (self.bump) return self.bump();
    if (self.busy) return;
    self.busy = true;
    walk.current.forEach(a => a.pause());
    hush();
    setHello('');
    setTalking(true);
  };

  const offerFist = async () => {
    const self = me.current;
    setPose('offer');
    setLine('Fist my bump');
    const bumped = await new Promise<boolean>(done => {
      self.bump = () => done(true);
      setTimeout(() => done(false), 8000);
    });
    self.bump = undefined;
    setLine('');
    if (bumped) {
      setPose('bump');
      setGesture('bounce');
      play('bump');
      await wait(900);
    }
    return bumped;
  };

  const rest = () => {
    const self = me.current;
    setTalking(false);
    self.busy = false;
    setPose(self.pose);
    hold(self.held);
  };

  return (
    <span ref={el} className={s.actor} style={{ '--w': rocky.w, '--h': rocky.h } as CSSProperties}>
      <span className={s.body} data-thump={face === 'talk' || undefined} data-gesture={gesture} onAnimationEnd={e => { if (e.target === e.currentTarget) setGesture(undefined); }}>
        {POSES.map(p => <span key={p} aria-hidden className={s.loop} style={{ ...strip(`rocky-${p}`), visibility: p === face ? 'visible' : 'hidden' }} />)}
        <span aria-hidden className={s.leg}><span className={s.loop} style={strip('rocky-talk')} /></span>
      </span>
      {text && (
        <span ref={bubble} className={s.bubble} role="status">
          {text}
          {cue && !talking && (
            <button type="button" className={s.cue} aria-label="Hear Rocky" onPointerDown={e => e.stopPropagation()} onClick={() => setSound(true)}>
              <span aria-hidden>▼</span>
            </button>
          )}
        </span>
      )}
      {talking && <Suspense><RockyTalk pose={(as, move) => { setPose(as); if (move) setGesture(move); }} bump={offerFist} onClose={rest} /></Suspense>}
      <button
        type="button"
        aria-label={pose === 'offer' ? 'Bump Rocky’s fist' : 'Talk to Rocky'}
        onPointerEnter={e => { if (e.pointerType === 'mouse') hold(true); }}
        onPointerLeave={() => hold(false)}
        onClick={wake}
      >
        {!talking && <span aria-hidden className={s.tip}>Talk</span>}
      </button>
    </span>
  );
}
