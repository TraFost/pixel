'use client';

import { useState, type KeyboardEvent } from 'react';
import { pad } from '@/components/sections';
import { Go } from '@/components/Travel';
import { minutes } from '@/content/blocks';
import { projects } from '@/content/projects';
import { experience } from '@/content/site';
import desk from './Notes.module.css';
import s from './Work.module.css';

const work = projects.filter(p => p.kind === 'work');
const personal = projects.filter(p => p.kind === 'personal');
const VIEWS = [['work', 'Work projects', work.length], ['personal', 'Personal projects', personal.length], ['jobs', 'Experience', experience.length]] as const;

export function WorkMenu() {
  const [view, setView] = useState<(typeof VIEWS)[number][0]>('work');
  const [active, setActive] = useState(0);

  const onKeyDown = (e: KeyboardEvent<HTMLOListElement>) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    const rows = [...e.currentTarget.querySelectorAll<HTMLElement>(':scope > li > :first-child')];
    e.preventDefault();
    rows[(rows.indexOf(document.activeElement as HTMLElement) + step + rows.length) % rows.length].focus();
  };

  const row = (i: number) => ({
    className: s.row,
    'data-active': i === active || undefined,
    onMouseEnter: () => setActive(i),
    onFocus: () => setActive(i),
  });

  return (
    <div className={desk.front} data-fit="fill">
      <div className={desk.tabs} role="group" aria-label="Show">
        {VIEWS.map(([key, title, count]) => (
          <button key={key} type="button" aria-pressed={view === key} onClick={() => { setView(key); setActive(0); }}>
            {title} <span>{count}</span>
          </button>
        ))}
      </div>
      <div className={`${s.menu} ${desk.desk}`}>
        <ol onKeyDown={onKeyDown}>
          {view !== 'jobs'
            ? (view === 'work' ? work : personal).map((p, i) => (
              <li key={p.slug}>
                <Go href={`/work/${p.slug}`} label={`Opening ${p.slug}.txt`} sfx="page" {...row(i)}>
                  <span className={s.n} aria-hidden>{pad(i + 1)}</span>
                  <strong>{p.title}</strong>
                  <span className={s.more}>
                    <span className="label" aria-hidden>{p.slug}.txt</span>
                    <span className={s.big} aria-hidden>{p.title}</span>
                    <span className={s.summary}>{p.summary}</span>
                    <span className={s.tags}>{p.tags.map(tag => <i key={tag}>{tag}</i>)}</span>
                    <span className={s.state}>{minutes(p.sections.flatMap(sec => sec.body))} min read</span>
                    <span className={`btn ${s.open}`} aria-hidden>Open file ▶</span>
                  </span>
                </Go>
              </li>
            ))
            : experience.map((job, i) => (
              <li key={job.company}>
                <button type="button" onClick={() => setActive(i)} {...row(i)}>
                  <span className={s.n} aria-hidden>{pad(i + 1)}</span>
                  <strong>{job.company}</strong>
                  <span className={s.more}>
                    <span className={s.big} aria-hidden>{job.company}</span>
                    <span className={s.summary}>{job.role} · {job.place} · {job.when}</span>
                    <span className={s.points}>{job.points.map(point => <span key={point}>{point}</span>)}</span>
                  </span>
                </button>
              </li>
            ))}
        </ol>
      </div>
    </div>
  );
}
