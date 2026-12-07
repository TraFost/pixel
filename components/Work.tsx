'use client';

import { useState, type KeyboardEvent } from 'react';
import { pad } from '@/components/sections';
import { Go } from '@/components/Travel';
import { minutes } from '@/content/blocks';
import { projects } from '@/content/projects';
import s from './Work.module.css';

export function WorkMenu() {
  const [active, setActive] = useState(0);

  const onKeyDown = (e: KeyboardEvent<HTMLOListElement>) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    const rows = [...e.currentTarget.querySelectorAll('a')];
    e.preventDefault();
    rows[(rows.indexOf(document.activeElement as HTMLAnchorElement) + step + rows.length) % rows.length].focus();
  };

  return (
    <div className={s.menu} data-fit="fill">
      <ol onKeyDown={onKeyDown}>
        {projects.map((p, i) => (
          <li key={p.slug}>
            <Go
              href={`/work/${p.slug}`}
              label={`Opening ${p.slug}.txt`}
              sfx="page"
              className={s.row}
              data-active={i === active || undefined}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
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
        ))}
      </ol>
    </div>
  );
}
