import type { ReactNode } from 'react';
import { Back } from '@/components/Travel';
import type { Block } from '@/content/blocks';
import { sections } from '@/content/site';

type SectionKey = (typeof sections)[number]['key'];

export const pad = (n: number) => String(n).padStart(2, '0');

export function Screen({ section, file, eyebrow, title, lede, facts, status, children }: {
  section?: SectionKey; file?: string; eyebrow?: string; title: string; lede?: string; facts?: [label: string, value: string][];
  status?: string; children: ReactNode;
}) {
  const sec = sections.find(s => s.key === section);
  return (
    <main className="screen">
      <article className="window paper">
        <header className="titlebar">
          <Back />
          <span className="file">{file ?? sec?.file}</span>
          <span className="dots" aria-hidden><i /><i /><i /></span>
        </header>
        <div className="pane">
          <div className="page-head">
            <div>
              {eyebrow && <p className="label">{eyebrow}</p>}
              <h1>{title}</h1>
              {lede && <p className="lede">{lede}</p>}
              {facts && (
                <dl className="facts">
                  {facts.map(([label, value]) => <div key={label}><dt className="label">{label}</dt><dd>{value}</dd></div>)}
                </dl>
              )}
            </div>
          </div>
          {children}
        </div>
        <footer className="statusbar">
          <span>{status}</span>
          <span>Esc: back to the room</span>
        </footer>
      </article>
    </main>
  );
}

export function Prose({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, i) => {
    if (typeof block === 'string') return <p key={i}>{block}</p>;
    if ('list' in block) return <ul key={i} className="squares">{block.list.map(item => <li key={item}>{item}</li>)}</ul>;
    if ('table' in block) {
      const [head, ...rows] = block.table;
      return (
        <figure key={i} className="code table">
          <div tabIndex={0}>
            <table>
              <thead><tr>{head.map(cell => <th key={cell} scope="col">{cell}</th>)}</tr></thead>
              <tbody>{rows.map(row => <tr key={row[0]}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <figcaption>{block.caption}</figcaption>
        </figure>
      );
    }
    return (
      <figure key={i} className="code">
        <pre tabIndex={0}><code>{block.code}</code></pre>
        <figcaption>{block.caption}</figcaption>
      </figure>
    );
  });
}
