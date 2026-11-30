import type { Metadata } from 'next';
import room from '@/components/room/room.json';
import { Timeline } from '@/components/About';
import { Reader } from '@/components/Reader';
import { Screen, Sprite } from '@/components/sections';
import { site, skills } from '@/content/site';

export const metadata: Metadata = { title: 'About', description: `${site.fullName}: who is at the desk.` };

export default function About() {
  return (
    <Screen section="about" title="About" lede="A scrapbook, kept in the notebook on the desk." sprite={<Sprite box={room.hotspots.about} scale={3} />} status="3 pages">
      <Reader>
        <section className="chapter">
          <h2><span className="num" aria-hidden>01</span>At the desk</h2>
          <div className="prose">{site.about.map(p => <p key={p}>{p}</p>)}</div>
        </section>

        <section className="chapter">
          <h2><span className="num" aria-hidden>02</span>So far</h2>
          <Timeline />
        </section>

        <section className="chapter">
          <h2><span className="num" aria-hidden>03</span>What I work with</h2>
          <dl className="facts">
            {skills.map(([group, items]) => <div key={group}><dt className="label">{group}</dt><dd>{items.join(', ')}</dd></div>)}
          </dl>
        </section>
      </Reader>
    </Screen>
  );
}
