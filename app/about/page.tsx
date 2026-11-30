import type { Metadata } from 'next';
import { Timeline } from '@/components/About';
import { Reader } from '@/components/Reader';
import { Screen } from '@/components/sections';
import { site, skills } from '@/content/site';

export const metadata: Metadata = { title: 'About', description: `${site.fullName}: background, experience, and technical interests.` };

export default function About() {
  return (
    <Screen section="about" title="About" lede="Background, experience, and technical interests." status="4 sections">
      <Reader full chapters={[
        { id: 'about-me', title: 'About me' },
        { id: 'beyond-engineering', title: 'Beyond engineering' },
        { id: 'year-recap', title: 'Year recap' },
        { id: 'technical-skills', title: 'Technical skills' },
      ]}>
        <section id="about-me" className="chapter" tabIndex={-1}>
          <h2><span className="num" aria-hidden>01</span>About me</h2>
          <div className="prose">{site.about.map(p => <p key={p}>{p}</p>)}</div>
        </section>

        <section id="beyond-engineering" className="chapter" tabIndex={-1}>
          <h2><span className="num" aria-hidden>02</span>Beyond engineering</h2>
          <div className="prose">{site.beyond.map(p => <p key={p}>{p}</p>)}</div>
        </section>

        <section id="year-recap" className="chapter" tabIndex={-1}>
          <h2><span className="num" aria-hidden>03</span>Year recap</h2>
          <Timeline />
        </section>

        <section id="technical-skills" className="chapter" tabIndex={-1}>
          <h2><span className="num" aria-hidden>04</span>Technical skills</h2>
          <dl className="facts">
            {skills.map(([group, items]) => <div key={group}><dt className="label">{group}</dt><dd>{items.join(', ')}</dd></div>)}
          </dl>
        </section>
      </Reader>
    </Screen>
  );
}
