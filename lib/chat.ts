import { notes } from '@/content/notes';
import { projects } from '@/content/projects';
import { site, skills } from '@/content/site';

export const MODEL = {
  label: 'LFM2.5 350M Q4_K_M',
  repo: 'LiquidAI/LFM2.5-350M-GGUF',
  revision: '657e078c94084481950a2d555a941481f715536b',
  file: 'LFM2.5-350M-Q4_K_M.gguf',
  bytes: 229312224,
  sha256: '7e6f72643caafc9a68256686638c4d7916f2cec76d1df478d4c3ddcd95a6aed4',
  licence: 'LFM Open License v1.0',
  template: 'https://huggingface.co/LiquidAI/LFM2.5-350M/resolve/9921cd4d82c0e3986887aa4b376f9446729ef8a3/chat_template.jinja',
};

export const MODEL_URL = `https://huggingface.co/${MODEL.repo}/resolve/${MODEL.revision}/${MODEL.file}`;

const EMOJI = /[\p{Extended_Pictographic}\u{1F3FB}-\u{1F3FF}\u200D\uFE0F]/gu;

export const stripEmoji = (text: string) => text.replace(EMOJI, '').replace(/ {2,}/g, ' ').replace(/ ([.,!?])/g, '$1');

// The last lines of a conversation to send with a reply: at most `keep`. The start moves half a window at a
// time, not every turn, so the model's cache of what it has already read survives most replies.
export const recent = <T>(lines: T[], keep: number) => lines.slice(Math.max(0, Math.ceil((lines.length - keep) / (keep / 2)) * (keep / 2)));

const BREAK = /([.!?…]+["')\]]*|[,;:—]|\n)(\s+|$)/g;
const ABBREVIATION = /(?:\b(?:e\.g|i\.e|mr|mrs|ms|dr|prof|vs|etc|st|no|inc|approx)|\b[A-Z])\.$/i;
const PHRASE_WORDS = 4; // a clause shorter than this is not worth speaking on its own

// Cuts streamed text into pieces a voice can start on: whole sentences, or with `phrases` also clauses
// at a comma, semicolon, colon or dash. It never cuts inside an abbreviation, a number, a URL or a list
// marker ("1." stays with its sentence), and Rocky's ", question?" stays with the question.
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
        if (!final && (!match[2] || short)) break; // wait: this word, number or ", question?" may not be whole yet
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

const CONTACTS = { email: site.email, GitHub: site.github, LinkedIn: site.linkedin, CV: site.cv };
const shared = Object.entries(CONTACTS).filter(([, value]) => value);
const missing = Object.keys(CONTACTS).filter(key => !CONTACTS[key as keyof typeof CONTACTS]);
const list = (items: string[]) => (items.length > 1 ? `${items.slice(0, -1).join(', ')} or ${items.at(-1)}` : items[0]);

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
    about: /\b(contact|email|e-mail|reach|hire|hiring|linkedin|github|cv|resume|résumé|phone|call)\b/i,
    facts: [
      ...shared.map(([label, value]) => `His ${label}: ${value}.`),
      missing.length ? `The site has no ${list(missing)} for him yet.` : '',
      'The telephone in the room opens the contact page.',
    ].filter(Boolean).join(' '),
  },
  {
    about: /\b(history|story|background|timeline|educat\w*|stud(y|ied)|school|universit\w*|degree|before|past|employers?|compan(y|ies)|age|old|where (is|does) he (live|from)|from where|indonesia)\b/i,
    facts: `${site.bio.path} ${site.bio.study} Anything else about his past is not on the site.`,
  },
  {
    about: /\b(site|website|room|pixel|cat|radio|rain|page|made this|built this)\b/i,
    facts: `This room is his portfolio. ${site.bio.room}`,
  },
];

export function withFacts(message: string) {
  const facts = FACTS.filter(entry => entry.about.test(message)).map(entry => entry.facts);
  if (!facts.length) return message;
  return `Facts about Rahman, from his site: ${facts.join(' ')}\nAnswer from these facts only. If they don't cover the question, say Rahman hasn't shared that on the site.\n\n${message}`;
}
