'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { timeline } from '@/content/site';
import { play } from '@/lib/sound';
import s from './About.module.css';

const YEARS = [...new Set(timeline.map(t => t.when))].map(when => ({ when, entries: timeline.filter(t => t.when === when) }));
const CONTENTS = [
  { id: 'about-me', title: 'About me' },
  { id: 'beyond-engineering', title: 'Beyond engineering' },
  { id: 'year-recap', title: 'Year recap' },
  { id: 'technical-skills', title: 'Technical skills' },
];

export function AboutContents() {
  const [at, setAt] = useState(0);
  const [docked, setDocked] = useState(false);
  const slot = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = CONTENTS.map(section => document.getElementById(section.id)!);
    const header = nav.current!.closest('.window')!.querySelector('.titlebar')!;
    const sync = () => {
      setDocked(slot.current!.getBoundingClientRect().top <= header.getBoundingClientRect().bottom);
      let current = 0;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= innerHeight * 0.25) current = i;
      });
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) current = sections.length - 1;
      setAt(current);
    };
    sync();
    addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    return () => {
      removeEventListener('scroll', sync);
      removeEventListener('resize', sync);
    };
  }, []);

  useEffect(() => {
    const el = nav.current!;
    const link = el.children[at] as HTMLAnchorElement;
    el.scrollTo({ left: link.offsetLeft - (el.clientWidth - link.offsetWidth) / 2 });
  }, [at, docked]);

  return (
    <div ref={slot}>
      <nav ref={nav} className={s.contents} data-docked={docked || undefined} aria-label="On this page">
        {CONTENTS.map((section, i) => (
          <a key={section.id} href={`#${section.id}`} aria-current={at === i ? 'location' : undefined} onClick={() => play('page')}>{section.title}</a>
        ))}
      </nav>
    </div>
  );
}

export function Timeline() {
  const [at, setAt] = useState(YEARS.length - 1);
  const track = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const year = YEARS[at];

  useEffect(() => {
    const el = track.current!;
    const tab = el.children[at] as HTMLElement;
    const smooth = !first.current && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    first.current = false;
    el.scrollTo({ left: tab.offsetLeft - (el.clientWidth - tab.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' });
  }, [at]);

  useEffect(() => {
    const el = track.current!;
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const room = e.deltaY > 0 ? el.scrollWidth - el.clientWidth - el.scrollLeft : el.scrollLeft;
      if (room < 1) return; // at the end: let the page scroll on
      e.preventDefault();
      el.scrollLeft += e.deltaY;
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const go = (next: number, focus = false) => {
    if (next < 0 || next >= YEARS.length || next === at) return;
    setAt(next);
    play('page');
    if (focus) (track.current!.children[next] as HTMLElement).focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: YEARS.length - 1 };
    if (!(e.key in keys)) return;
    e.preventDefault();
    go(keys[e.key], true);
  };

  return (
    <div className={s.timeline}>
      <div className={s.bar}>
        <button type="button" className={s.step} aria-label="Earlier year" disabled={at === 0} onClick={() => go(at - 1)}>◀</button>
        <div ref={track} className={s.track} role="tablist" aria-label="Timeline" onKeyDown={onKeyDown}>
          {YEARS.map((y, i) => (
            <button key={y.when} type="button" role="tab" id={`when-${i}`} aria-selected={i === at} aria-controls="memory" tabIndex={i === at ? 0 : -1} onClick={() => go(i)}>
              <i aria-hidden />
              {y.when}
              {y.entries.length > 1 && <small> {y.entries.length} pages</small>}
            </button>
          ))}
        </div>
        <button type="button" className={s.step} aria-label="Later year" disabled={at === YEARS.length - 1} onClick={() => go(at + 1)}>▶</button>
      </div>
      <div key={at} id="memory" className={s.memory} role="tabpanel" aria-labelledby={`when-${at}`}>
        <p className={s.when}>{year.when}</p>
        {year.entries.map(entry => (
          <section key={entry.title}>
            <h3>{entry.title}</h3>
            <p>{entry.text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
