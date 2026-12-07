'use client';

import { useEffect, useState } from 'react';
import { Reader } from '@/components/Reader';
import { pad, Prose } from '@/components/sections';
import { minutes } from '@/content/blocks';
import { notes } from '@/content/notes';
import { play } from '@/lib/sound';
import s from './Notes.module.css';
import menu from './Work.module.css';

const TAGS = [...new Set(notes.map(n => n.tag))];
const day = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const preview = (text: string) => (text.length > 170 ? `${text.slice(0, text.lastIndexOf(' ', 170))}…` : text);

export function NotesDesk() {
  const [tag, setTag] = useState<string>();
  const [open, setOpen] = useState<string | null>();
  const [active, setActive] = useState<string>();
  const listed = notes.filter(n => !tag || n.tag === tag);
  const current = listed.find(n => n.slug === active) ?? listed[0];

  useEffect(() => {
    const sync = () => setOpen(notes.find(n => n.slug === location.hash.slice(1))?.slug ?? null);
    sync();
    addEventListener('hashchange', sync);
    addEventListener('popstate', sync);
    return () => {
      removeEventListener('hashchange', sync);
      removeEventListener('popstate', sync);
    };
  }, []);

  useEffect(() => {
    if (open) document.getElementById(open)!.scrollIntoView();
    else if (open === null) scrollTo(0, 0);
  }, [open]);

  const toIndex = () => {
    history.pushState(null, '', location.pathname);
    setOpen(null);
    play('click');
  };

  return (
    <Reader full={!!open}>
      <div className={s.front} hidden={!!open} data-fit="fill">
        <div className={s.tabs} role="group" aria-label="Categories">
          {[undefined, ...TAGS].map(t => (
            <button key={t ?? 'all'} type="button" aria-pressed={tag === t} onClick={() => setTag(t)}>
              {t ?? 'All'} <span>{notes.filter(n => !t || n.tag === t).length}</span>
            </button>
          ))}
        </div>
        <div className={`${menu.menu} ${s.desk}`}>
          <ol>
            {listed.map((n, i) => (
              <li key={n.slug}>
                <a
                  href={`#${n.slug}`}
                  className={menu.row}
                  data-active={n === current || undefined}
                  onMouseEnter={() => setActive(n.slug)}
                  onFocus={() => setActive(n.slug)}
                  onClick={() => play('floppy')}
                >
                  <span className={menu.n} aria-hidden>{pad(i + 1)}</span>
                  <strong>{n.title}</strong>
                  <span className={menu.more}>
                    <span className={menu.big} aria-hidden>{n.title}</span>
                    <span className={menu.summary}>{n.summary}</span>
                    <span className={s.preview}>{preview(n.body.find(b => typeof b === 'string') as string)}</span>
                    <span className={menu.state}>{n.tag} · {day(n.date)} · {minutes(n.body)} min read</span>
                    <span className={`btn ${menu.open}`} aria-hidden>Read note ▶</span>
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {notes.map((n, i) => (
        <article key={n.slug} id={n.slug} className={s.note} hidden={open !== undefined && open !== n.slug} data-open={open === n.slug || undefined}>
          <header>
            <button type="button" className="btn" onClick={toIndex}>◀ All notes</button>
            <p className="label">{n.tag} · {day(n.date)} · {minutes(n.body)} min read</p>
            <h2>{n.title}</h2>
            <p className="lede">{n.summary}</p>
          </header>
          <div className="prose"><Prose blocks={n.body} /></div>
          <footer>
            <span className="label">Next disk</span>
            <a href={`#${notes[(i + 1) % notes.length].slug}`} onClick={() => play('floppy')}>{notes[(i + 1) % notes.length].title} ▶</a>
          </footer>
        </article>
      ))}
    </Reader>
  );
}
