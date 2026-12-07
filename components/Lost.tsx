'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { travel } from './Travel';
import { play } from '@/lib/sound';
import room from './room/room.json';
import s from './Lost.module.css';

const DISKS = 8;
const SPEED = 80;
const JUMP = 190;
const GRAVITY = 520;
const ROCKY = 12;
const SAY = {
  idle: 'Rocky came looking and is lost too. Press Space or tap, and hop him over the disks to get home.',
  hit: 'Bump! Sorry sorry. Press Space or tap to try again.',
  home: 'Home home home!',
};
const POSE = { idle: 'watch', run: 'run', hit: 'notice', home: 'wave' };

export function Lost() {
  const field = useRef<HTMLButtonElement>(null);
  const game = useRef({ far: 0, y: 0, vy: 0, disks: [] as number[], door: 0 });
  const [phase, setPhase] = useState<keyof typeof POSE>('idle');
  const [cleared, setCleared] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => setStill(matchMedia('(prefers-reduced-motion: reduce)').matches), []);

  useEffect(() => {
    const press = () => {
      const g = game.current;
      if (phase === 'run') {
        if (g.y) return;
        g.vy = JUMP;
        play('blip');
      } else if (phase !== 'home') {
        let x = 200;
        game.current = { far: 0, y: 0, vy: 0, disks: Array.from({ length: DISKS }, () => (x += 110 + Math.random() * 60)), door: x + 150 };
        setCleared(0);
        setPhase('run');
      }
    };
    const onKey = (e: KeyboardEvent) => {
      const at = e.target;
      if ((e.key !== ' ' && e.key !== 'ArrowUp') || e.repeat || (at instanceof HTMLElement && at !== field.current && at.matches('a, button, input, textarea'))) return;
      e.preventDefault();
      press();
    };
    const el = field.current;
    const onClick = (e: MouseEvent) => { if (!e.detail) press(); };
    addEventListener('keydown', onKey);
    el?.addEventListener('pointerdown', press);
    el?.addEventListener('click', onClick);
    return () => {
      removeEventListener('keydown', onKey);
      el?.removeEventListener('pointerdown', press);
      el?.removeEventListener('click', onClick);
    };
  }, [phase, still]);

  useEffect(() => {
    if (phase !== 'run') return;
    const el = field.current!, g = game.current, things = [...el.querySelectorAll<HTMLElement>('[data-at]')];
    let last = performance.now(), passed = 0, frame = requestAnimationFrame(function step(now) {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      g.far += SPEED * dt;
      g.vy -= GRAVITY * dt;
      g.y = Math.max(0, g.y + g.vy * dt);
      el.style.setProperty('--y', String(Math.round(g.y)));
      [...g.disks, g.door].forEach((x, n) => things[n].style.setProperty('--x', String(Math.round(x - g.far))));
      const count = g.disks.filter(x => x - g.far < ROCKY + 10).length;
      if (count !== passed) setCleared(passed = count);
      if (g.y < 9 && g.disks.some(x => x - g.far > ROCKY + 10 && x - g.far < ROCKY + 44)) {
        play('bump');
        return setPhase('hit');
      }
      if (g.door - g.far < ROCKY + 40) {
        play('chord');
        return setPhase('home');
      }
      frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'home') return;
    const box = field.current!.getBoundingClientRect();
    const timer = setTimeout(() => travel({ href: '/', label: 'Back to the room', night: true, x: box.x + box.width / 2, y: box.y + box.height / 2 }), 1400);
    return () => clearTimeout(timer);
  }, [phase]);

  if (still) return null;
  return (
    <div className={s.wrap}>
      <button ref={field} type="button" className={s.field} aria-label={phase === 'run' ? 'Hop' : 'Walk Rocky home'}>
        <span className={s.rocky} style={{ backgroundImage: `url(/art/rocky-${POSE[phase]}.png)`, animationDuration: `${room.ms}ms`, '--n': room.frames } as CSSProperties} />
        {Array.from({ length: DISKS }, (_, n) => <span key={n} data-at className={s.disk} />)}
        <span data-at className={s.door} />
      </button>
      <p className={s.say} role="status">{phase === 'run' ? `Disks: ${cleared} of ${DISKS}` : SAY[phase]}</p>
    </div>
  );
}
