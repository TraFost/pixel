import { notes } from '@/content/notes';
import { projects } from '@/content/projects';
import { site, skills } from '@/content/site';

export const MODEL = {
  label: 'LFM2.5 350M Q4_K_M, fine-tuned',
  repo: 'thatguy2049/rocky-lfm2.5-350m',
  revision: '6e71494af6b91fd994bad9bcf11b378519aa3447',
  file: 'rocky-Q4_K_M.gguf',
  bytes: 229314592,
  sha256: 'f96ed8eaa5f525a98c350761d60ba644095a4e5d7bf8986dfac7db881580eb33',
  licence: 'LFM Open License v1.0',
  template: 'https://huggingface.co/LiquidAI/LFM2.5-350M/resolve/9921cd4d82c0e3986887aa4b376f9446729ef8a3/chat_template.jinja',
};

export const MODEL_URL = `https://huggingface.co/${MODEL.repo}/resolve/${MODEL.revision}/${MODEL.file}`;

const EMOJI = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u200D\uFE0F]/gu;

export const stripEmoji = (text: string) => text.replace(EMOJI, '').replace(/ {2,}/g, ' ').replace(/ ([.,!?])/g, '$1');

export const recent = <T>(lines: T[], keep: number) => lines.slice(Math.max(0, Math.ceil((lines.length - keep) / (keep / 2)) * (keep / 2)));

const BREAK = /([.!?…]+["')\]]*|[,;:—]|\n)(\s+|$)/g;
const ABBREVIATION = /(?:\b(?:e\.g|i\.e|mr|mrs|ms|dr|prof|vs|etc|st|no|inc|approx)|\b[A-Z])\.$/i;
const PHRASE_WORDS = 4;

export function sentenceBuffer(onSentence: (sentence: string) => void, phrases = false) {
  let pending = '';
  const emit = (text: string) => {
    if (/[\p{L}\p{N}]/u.test(text)) onSentence(text.trim());
  };
  const cut = (final: boolean) => {
    for (;;) {
      BREAK.lastIndex = 0;
      let at = -1;
      for (let match = BREAK.exec(pending); match; match = BREAK.exec(pending)) {
        const end = match.index + match[1].length, head = pending.slice(0, end), clause = /^[,;:—]$/.test(match[1]), short = clause && pending.length - end < 10;
        if (!final && (!match[2] || short)) break;
        if (/^\s*\d+[.)]$/.test(head) || (match[1] === '.' && ABBREVIATION.test(head))) continue;
        if (clause && (!phrases || short || head.trim().split(/\s+/).length < PHRASE_WORDS || /^\s*question\b/i.test(pending.slice(end)))) continue;
        at = end;
        break;
      }
      if (at < 0) return;
      emit(pending.slice(0, at));
      pending = pending.slice(at).trimStart();
    }
  };
  return {
    push(text: string) {
      pending += text;
      cut(false);
    },
    flush() {
      cut(true);
      emit(pending);
      pending = '';
    },
  };
}

const CONTACTS = { email: site.email, [site.whatsapp ? 'phone and WhatsApp' : 'phone']: site.phone, GitHub: site.github, LinkedIn: site.linkedin, CV: site.cv };
const shared = Object.entries(CONTACTS).filter(([, value]) => value);
const missing = Object.keys(CONTACTS).filter(key => !CONTACTS[key as keyof typeof CONTACTS]);
const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} or ${items.at(-1)}` : items[0]);

// Counted from the month after his birth month: the site holds no day, so the date itself is never published.
export const age = (now = new Date()) => now.getFullYear() - site.born.year - (now.getMonth() < site.born.month ? 1 : 0);

const FACTS: { about: RegExp; facts: string }[] = [
  {
    about: /\brahman\b|\b(he|his|him)\b|who (made|built|owns|runs|designed)|\b(owner|author|portfolio)\b/i,
    facts: site.bio.who,
  },
  {
    about: /\b(work|works|worked|project|projects|built|build|job|career|experience|skills?|case stud(y|ies)|porden|lentera|hackathons?)\b/i,
    facts: `${site.bio.employer} ${site.bio.work} His projects: ${projects
      .map(project => `${project.title} (${[project.summary.replace(/\.$/, ''), ...(project.facts ?? []).filter(([label]) => label === 'Event' || label === 'Role').map(([label, value]) => `${label.toLowerCase()}: ${value}`)].join('; ')})`)
      .join('; ')}. What he works with: ${skills.map(([group, items]) => `${group}: ${items.join(', ')}`).join('; ')}.`,
  },
  {
    about: /\b(interest(s|ed)?|safety|evaluat\w*|research\w*|hobb(y|ies)|fun|free time|learn\w*)\b/i,
    facts: site.bio.interests,
  },
  {
    about: /\b(hobb(y|ies)|fun|free time|outside (work|engineering)|beyond engineering|literature|poetry|poems?|fiction|books?|read(ing)?|philosoph\w*|psycholog\w*|consciousness|identity|games?|sims|horror|films?|movies?|music|japanese|rock|robot\w*)\b/i,
    facts: site.bio.beyond,
  },
  {
    about: /\b(ambitions?|aspirations?|goals?|future|abroad|europe|leadership|lead (engineering )?teams?|larger (engineering )?systems)\b/i,
    facts: site.bio.ambitions,
  },
  {
    about: /\b(notes?|write|writes|wrote|writing|blog|articles?)\b/i,
    facts: `His notes on the site: ${notes.map(note => `${note.title} (${note.summary.replace(/\.$/, '')})`).join('; ')}.`,
  },
  {
    about: /\b(contact|email|e-mail|reach|hire|hiring|linkedin|github|cv|resume|résumé|phone|whatsapp|call)\b/i,
    facts: [
      shared.length ? `The contact page has his ${shared.map(([label]) => label).join(', ')}.` : '',
      missing.length ? `The site has no ${list(missing)} for him yet.` : '',
      'The telephone in the room opens the contact page.',
    ].filter(Boolean).join(' '),
  },
  {
    about: /\b(history|story|background|timeline|educat\w*|stud(y|ied)|school|universit\w*|degree|before|past|employers?|compan(y|ies)|age|old|born|birth\w*|where (is|does) he (live|from)|from where|indonesia)\b/i,
    facts: `He is ${age()} years old and was born in ${site.born.place}. ${site.bio.path} ${site.bio.study} Anything else about his past is not on the site.`,
  },
  {
    about: /\b(laptop|pc|specs?|hardware|gpu|graphics card|processor|cpu|ram|rig)\b/i,
    facts: `He uses a ${site.computer.kind}: ${site.computer.parts.join(', ')}.`,
  },
  {
    about: /\b(site|website|room|pixel|cat|radio|rain|page|made this|built this)\b/i,
    facts: `This room is his portfolio. ${site.bio.room}`,
  },
];

export function withFacts(message: string, known = '') {
  const facts = known ? [known] : FACTS.filter(entry => entry.about.test(message)).map(entry => entry.facts);
  if (!facts.length) return message;
  return `Facts about Rahman, from his site: ${facts.join(' ')}\nAnswer from these facts only. If they don't cover the question, say Rahman hasn't shared that on the site.\n\n${message}`;
}
