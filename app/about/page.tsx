import type { Metadata } from 'next';
import { AboutContents, Timeline } from '@/components/About';
import { Reader } from '@/components/Reader';
import { Screen } from '@/components/sections';
import { Go } from '@/components/Travel';
import { site, skills } from '@/content/site';
import s from '@/components/About.module.css';

export const metadata: Metadata = { title: 'About', description: `Meet ${site.fullName}, the engineer behind the room. A little background, a few detours, and the questions that keep him curious.` };

export default function About() {
  return (
    <Screen section="about" title="About" lede="Background, experience, and technical interests." status="4 sections">
      <div className={s.notebook}>
        <AboutContents />
        <Reader full>
          <section id="about-me" className="chapter" tabIndex={-1}>
            <h2><span className="num" aria-hidden>01</span>About me</h2>
            <p className={s.opening}>{site.about[0]}</p>
            {[
              { title: 'Engineering background', paragraphs: site.about.slice(1, 3) },
              { title: 'Questions I’m exploring', paragraphs: site.about.slice(3, 7) },
              {
                title: 'Independent project: Rocky',
                paragraphs: site.rocky,
                more: <p>More in the <Go href="/work/pixel-room" label="Opening pixel-room.txt" sfx="page">case study on how this site is built</Go> and the <Go href="/notes#rocky-voice" label="Reading disk A:" sfx="floppy">note on Rocky’s voice</Go>.</p>,
              },
              { title: 'Where I want to go', paragraphs: site.about.slice(7) },
            ].map(group => (
              <div key={group.title} className={s.essayGroup}>
                <h3>{group.title}</h3>
                <div className="prose">{group.paragraphs.map(p => <p key={p}>{p}</p>)}{group.more}</div>
              </div>
            ))}
          </section>

          <section id="beyond-engineering" className="chapter" tabIndex={-1}>
            <h2><span className="num" aria-hidden>02</span>Beyond engineering</h2>
            {site.beyond.map((text, i) => (
              <div key={text} className={s.essayGroup}>
                <h3>{['Literature', 'Philosophy', 'Games', 'Film & music', 'Robotics'][i]}</h3>
                <div className="prose"><p>{text}</p></div>
              </div>
            ))}
          </section>

          <section id="year-recap" className="chapter" tabIndex={-1}>
            <h2><span className="num" aria-hidden>03</span>Year recap</h2>
            <Timeline />
          </section>

          <section id="technical-skills" className="chapter" tabIndex={-1}>
            <h2><span className="num" aria-hidden>04</span>Technical skills</h2>
            <div className={s.skillSheet}>
              <div>
                <h3>Professional experience</h3>
                <dl className={s.skillRows}>
                  {skills.slice(0, -1).map(([group, items]) => <div key={group}><dt>{group}</dt><dd>{items.join(', ')}</dd></div>)}
                </dl>
              </div>
              <aside className={s.exploring}>
                <h3>{skills.at(-1)![0]}</h3>
                <ul>{skills.at(-1)![1].map(item => <li key={item}>{item}</li>)}</ul>
              </aside>
            </div>
          </section>
        </Reader>
      </div>
    </Screen>
  );
}
