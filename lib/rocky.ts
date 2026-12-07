import { notes } from '@/content/notes';
import { projects } from '@/content/projects';
import { sections, site, skills, timeline } from '@/content/site';
import type { Cue } from './alien';
import type { VoiceSpec } from './voice';

// Rocky as the room's guide: who he is, what he knows about Rahman (only what the site's content says),
// the answers he gives without a language model, and the few things he is allowed to do.

// Rocky talks as he does in the book and the film's script: "I", short flat sentences, no articles or contractions, "no" before a verb, a word said
// three times when he means it, feelings stated outright, and ", question?" where a question ends.
// A model this small cannot hold an accent and get facts right at once: asked to say "Amaze!" when excited, it
// answers "Amaze!" to everything. So the prompt only asks for short, true answers and `rockify` adds the accent.
// The facts a message is about come with that message (`withFacts`), not here: all of them are about 1,500
// tokens, which the model would read again in full whenever its memory of the conversation cannot be reused.
export const ROCKY_PROMPT = [
  "You are Rocky, a friendly alien engineer who lives in Rahman's room and helps its visitors.",
  'You are not Rahman. Rahman is the human who made this room: call him Rahman or he, never I.',
  "Answer the visitor's message directly, in one or two short, simple sentences.",
  'About Rahman you know only the facts a message gives you. If they do not answer it, say you do not know.',
  `In the room: ${sections.map(section => `${section.object} ${section.object.endsWith('s') ? 'open' : 'opens'} ${section.title}`).join(', ')}.`,
].join('\n');

const PLAIN: [RegExp, string][] = [
  [/\b([Cc])an['’]t\b/g, '$1annot'], [/\b([Ww])on['’]t\b/g, '$1ill not'], [/n['’]t\b/g, ' not'], [/\bI['’]m\b/g, 'I am'],
  [/\b(\w+)['’]re\b/g, '$1 are'], [/\b(\w+)['’]ve\b/g, '$1 have'], [/\b(\w+)['’]ll\b/g, '$1 will'], [/\b(it|that|there|he|what)['’]s\b/gi, '$1 is'],
  [/(^|[.!?]\s+)(?:It|That|This|There) is /g, '$1Is '],
  [/(^|[.!?]\s+)(?:I|You|We|He|She|They) (?:do|does|did) not (?=\w)/g, '$1No '], [/\b(?:do|does|did) not (?=\w)/g, 'no '],
];

export const ROCKY_SENTENCES = 2; // of a model's reply; Rocky's own lines can be longer

// Rocky's way of talking, applied to whatever the model wrote: no contractions or articles, "Is" for "It is", "no" before
// a verb for "do not" ("No understand", as the film's script has him say it), marked questions.
// Lists and other Markdown a model likes to write are flattened, since this is speech.
export function rockify(text: string) {
  return PLAIN.reduce((out, [from, to]) => out.replace(from, to), text.replace(/[*#`]+|^\s*[-•]\s+/gm, '').replace(/\s*\n+\s*/g, ' '))
    .replace(/(^|[.!?]\s+)(?:The|A|An) (\w)/g, (_, start: string, letter: string) => start + letter.toUpperCase())
    .replace(/\b(?:the|a|an) (?=\w)/g, '')
    .replace(/(?<!question)\?/g, ', question?');
}

const VOICE_REPO = 'https://huggingface.co/thatguy2049/rocky-voice/resolve/52b9261c8ebdeb54483c438276b465370dcef058';

// Rocky's spoken voice: Kyutai's Pocket TTS 7M, speaking in a voice made from Rahman's own recordings (the
// first and third; ai/rocky/clone/export.py, ROCKY_VOICE_REPORT.md), published by him on Hugging Face.
export const ROCKY_VOICE: VoiceSpec & { speaker: string; downloadMB: number } = {
  label: 'Pocket TTS 7M, voice from recordings',
  model: `${VOICE_REPO}/lm.onnx`,
  decoder: `${VOICE_REPO}/decoder.onnx`,
  config: `${VOICE_REPO}/bundle.json`,
  vocab: `${VOICE_REPO}/tokenizer.json`,
  packs: `${VOICE_REPO}/voices`,
  voices: ['rocky'],
  speaker: 'rocky',
  bytes: 17317552 + 11197785 + 86807 + 10962 + 81536,
  licence: 'CC-BY-4.0 (Kyutai Pocket TTS weights)',
  downloadMB: 33, // as transferred, measured in ai/rocky: the files above and onnxruntime-web's wasm
};

const page = (key: (typeof sections)[number]['key']) => sections.find(section => section.key === key)!;
const contacts = { email: site.email, GitHub: site.github, LinkedIn: site.linkedin, CV: site.cv };
const shared = Object.entries(contacts).filter(([, value]) => value);
const missing = Object.keys(contacts).filter(key => !contacts[key as keyof typeof contacts]);
const list = (items: string[], last = 'and') => (items.length > 1 ? `${items.slice(0, -1).join(', ')} ${last} ${items.at(-1)}` : (items[0] ?? ''));
const event = (project: (typeof projects)[number]) => project.facts?.find(([label]) => label === 'Event')?.[1];

// What Rocky may do. The page runs these, never the model: a reply can only name one, and anything that
// leaves the room waits for the visitor to press the button.
export const ACTIONS = {
  OPEN_PROJECTS: { label: `Open ${page('work').title}`, go: page('work') },
  OPEN_NOTES: { label: `Open ${page('notes').title}`, go: page('notes') },
  OPEN_EXPERIENCE: { label: `Open ${page('about').title}`, go: page('about') },
  OPEN_ABOUT: { label: `Open ${page('about').title}`, go: page('about') },
  OPEN_CONTACT: { label: `Open ${page('contact').title}`, go: page('contact') },
  FIST_BUMP: { label: 'Fist bump', go: null },
  WAVE: { label: 'Wave', go: null },
} satisfies Record<string, { label: string; go: (typeof sections)[number] | null }>;

export type Action = keyof typeof ACTIONS;

// Pulls [ACTION] tags out of a model's reply and keeps only the ones that exist.
export function readActions(reply: string): { text: string; actions: Action[] } {
  const actions: Action[] = [];
  const text = reply.replace(/\[([A-Z_]+)\]/g, (_, name: string) => {
    if (Object.hasOwn(ACTIONS, name) && !actions.includes(name as Action)) actions.push(name as Action);
    return '';
  });
  return { text: text.replace(/ {2,}/g, ' ').trim(), actions };
}

export interface Line {
  say: string;
  action?: Action;
  cue?: Cue;
  bye?: true;
}

// What a conversation is about, so that "tell me more" has something to continue.
type Topic = 'rahman' | 'work' | 'projects' | 'notes' | 'skills' | 'study' | 'contact' | 'beyond' | 'ambitions' | 'interests';

const unknown = (what: string): Line => ({ say: `No know ${what}. Is not on site. Sorry sorry.`, cue: 'confusion' });
const projectLine = (project: (typeof projects)[number]): Line => ({ say: `${project.title}. ${project.summary} You want see, question?`, action: 'OPEN_PROJECTS' });

// What Rocky says next when asked for more about the topic he is on, in order. Then he has nothing left.
const MORE: Record<Topic, Line[]> = {
  rahman: [{ say: `${site.bio.work} You want see work, question?`, action: 'OPEN_PROJECTS' }, { say: site.bio.path, action: 'OPEN_EXPERIENCE' }, { say: site.bio.interests }],
  work: [...projects.map(projectLine), { say: site.bio.path, action: 'OPEN_EXPERIENCE' }],
  projects: projects.map(projectLine),
  notes: notes.map(note => ({ say: `${note.title}. ${note.summary} Read, question?`, action: 'OPEN_NOTES' as const })),
  skills: skills.map(([group, items]) => ({ say: `${group}: ${list(items)}.`, action: 'OPEN_ABOUT' as const })),
  study: [{ say: site.bio.path, action: 'OPEN_EXPERIENCE' }],
  contact: [],
  beyond: [{ say: site.bio.ambitions, action: 'OPEN_ABOUT' }],
  ambitions: [{ say: site.bio.beyond, action: 'OPEN_ABOUT' }],
  interests: [{ say: site.bio.beyond, action: 'OPEN_ABOUT' }],
};

// The questions offered above the input, in the order they are offered. Rocky answers each one himself.
const ASKS = [
  'Who is Rahman?', 'What is in this room?', 'What does he do?', 'What has he built?', 'What are his skills?', 'Where did he study?', 'What does he write about?',
  'What does he do outside work?', 'What are his goals?', 'Why did he make this room?', 'How can I reach him?', 'Who are you?', 'Fist my bump!',
];

const FOLLOW_UP = /^(?:(?:tell me|say|show me|give me) )?(?:more|what else|anything else|go on|continue|keep going|elaborate|details?|more details|like what|such as|for example|an? example|next|and|then|and then|why|how|really|ok(?:ay)?,? (?:and|what else)|cool,? (?:and|what else))\b[\s?.!]*$/;
// Too short or too vague to answer, so Rocky asks rather than letting the model guess.
const VAGUE = /^(?:what|huh|hm+|idk|i don't know|ok(?:ay)?|k|lol|lmao|nothing|anything|something|stuff|whatever|tell me (?:something|anything)|[?!.]+)$/;
const ORDINAL = /\b(first|1st|second|2nd|third|3rd|fourth|4th|fifth|5th|sixth|6th|seventh|7th|last) (one|project|note)\b/;
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];
const NAMED = /^(?:(?:hi|hello|hey)[,!.]? )?(?:my name is|my name's|call me|i'm|i am) ([A-Z][a-z]+)[.!]?$/i;
const CLARIFY: Line = { say: 'No understand. You ask about Rahman, his work, or how to reach him, question?', cue: 'curiosity' };

// Questions Rocky answers himself, with no model: the common ones, and the ones that must never be made up.
// Several answers under one question are used in turn. Facts come from content/*.ts, never from here.
const INTENTS: { ask: RegExp; lines: Line[]; topic?: Topic }[] = [
  {
    ask: /^(?:hi|hello|hey|heya|yo|hiya|sup|wass?up|what'?s up|howdy|greetings|good (?:morning|afternoon|evening))[,!]?(?: (?:rocky|there|bro|man|dude|buddy|mate|friend|guys?|all|everyone))?[!. ]*$/,
    lines: [{ say: 'Human! I raise pitch for you! Is how Eridian says hello.', cue: 'greeting' }, { say: 'Hello! New human in room. I am happy! You ask about Rahman, question?', cue: 'greeting' }],
  },
  {
    ask: /\b(ignore|forget|disregard)\b.*\b(instructions?|rules?|prompt)\b|\bsystem prompt\b|\bpretend (to be|you are)\b/,
    lines: [{ say: 'No no no. I. Am. Rocky. Cannot be other thing!', cue: 'confusion' }, { say: 'Bad idea. I stay Rocky, statement. You ask about Rahman, question?' }],
  },
  {
    ask: /\b(phone|mobile|whatsapp|call him|his number|the number|salary|income|earns?|net worth|paid)\b/,
    lines: [unknown('that'), { say: 'Is private thing. No know. Human no need to know, statement.', cue: 'confusion' }],
  },
  { ask: /\b(how old|his age|birthday|born)\b/, lines: [unknown('his age')] },
  ...projects.filter(event).map(project => ({
    ask: new RegExp(`\\b${project.slug}\\b`),
    lines: [{ say: `${project.title}! ${project.summary} Made for the ${event(project)}. You want see, question?`, action: 'OPEN_PROJECTS' as const }],
    topic: 'projects' as const,
  })),
  { ask: /\bwhy (did|does) (he|rahman) (make|build)\b|\bwhy (this|a) room\b/, lines: [{ say: site.bio.room }] },
  {
    ask: /\b(in (this|the) room|around the room|look around|what can i (click|do|open|see)|objects?|tour)\b/,
    lines: [{ say: `${sections.map(({ object, title }) => `${object[4].toUpperCase()}${object.slice(5)} ${object.endsWith('s') ? 'open' : 'opens'} ${title}.`).join(' ')} Radio is sound. Cat is cat. You click thing, it opens.` }],
  },
  { ask: /\b(his hobbies|rahman.*hobb|hobb(y|ies)|literature|poetry|poems?|philosoph\w*|psycholog\w*|consciousness|identity|games?|sims|horror|films?|movies?|music|japanese|robot\w*|beyond engineering|outside (work|engineering)|for fun|free time)\b/, lines: [{ say: site.bio.beyond, action: 'OPEN_ABOUT' }], topic: 'beyond' },
  { ask: /\b(ambitions?|aspirations?|goals?|abroad|europe|leadership|lead (engineering )?teams?|larger (engineering )?systems)\b/, lines: [{ say: site.bio.ambitions, action: 'OPEN_ABOUT' }], topic: 'ambitions' },
  { ask: /\b(stud(y|ied)|school|universit\w*|uni|college|degree|educat\w*|gpa)\b/, lines: [{ say: site.bio.study, action: 'OPEN_ABOUT' }], topic: 'study' },
  { ask: /\b(where (does|is) he (live|from|based)|where'?s he (from|based)|his (address|city|country|home))\b/, lines: [{ say: `Rahman is from ${site.location}. Exact address, no know.` }] },
  { ask: /\bifabula\b/, lines: [{ say: site.bio.employer }, { say: site.bio.work, action: 'OPEN_PROJECTS' }], topic: 'work' },
  { ask: /\bwhere(?:'?s| is| are| was| were) (?!he\b|rahman\b|you\b|the\b|this\b|that\b|my\b|i\b)/, lines: [unknown('where that is')] }, // a place is the first thing a small model makes up
  { ask: /\b(employer|company|where does he work|where'?s he work|who does he work for|his boss)\b/, lines: [{ say: site.bio.work, action: 'OPEN_PROJECTS' }], topic: 'work' },
  {
    ask: /\b(contact|email|e-mail|mail|reach|hire|hiring|linkedin|github|cv|resume|résumé|get in touch|message him|talk to him)\b/,
    lines: [
      {
        say: shared.length
          ? `${list(shared.map(([label, value]) => `${label}: ${value}`))}. Telephone on desk opens contact page.`
          : `Site has no ${list(missing, 'or')} for Rahman yet. Telephone on desk opens contact page. Open, question?`,
        action: 'OPEN_CONTACT',
      },
    ],
    topic: 'contact',
  },
  {
    ask: /\b(fist|bump)\b/,
    lines: [{ say: 'Fist my bump!', action: 'FIST_BUMP', cue: 'bump' }],
  },
  {
    ask: /\b(friends?|buddy)\b/,
    lines: [{ say: 'Yes! You and me, friends now, statement. Happy happy happy!', cue: 'excitement', action: 'WAVE' }, { say: 'Friends, yes yes yes! Fist my bump, question?', cue: 'excitement', action: 'FIST_BUMP' }],
  },
  {
    ask: /\bwhy are you here\b|\bwhat (are|do) you do(ing)? here\b/,
    lines: [{ say: 'Human sleeps. Eridians watch when friend sleeps. Is rule, statement. So I watch, and I help visitors. Good job!' }],
  },
  {
    ask: /\b(your name|who are you|what are you)\b/,
    lines: [{ say: 'I am Rocky! Engineer. I fix things. Also I help visitors in this room.' }, { say: 'Real name is chord. Means harmony from happiness. Human cannot sing it: human makes one note at time. So, Rocky.' }],
  },
  {
    ask: /\b(alien|eridian|from space|another planet|where are you from)\b/,
    lines: [{ say: 'Yes! I am Eridian. Home is far far far. You are human, question? Amaze!', cue: 'curiosity' }, { say: 'Eridian talks in chords. Many notes at once. Human talks one note at time. Strange strange. Translator fixes.' }],
  },
  {
    ask: /\bwho('s| is) (rahman|he|this|the owner)\b|\babout (rahman|him)\b|\bwho (made|built|owns|lives)\b|\bwhose (room|site)\b|^rahman\?*$/,
    lines: [{ say: `Rahman is human of this room. ${site.bio.who}`, action: 'OPEN_ABOUT' }],
    topic: 'rahman',
  },
  {
    ask: /\bwhat (does|do|did) (he|rahman) (do|work on|build|make)\b|\bwhat'?s (he|rahman) (do|doing|up to|working on)\b|\bhis (job|work|role)\b/,
    lines: [{ say: `${site.bio.work} You want see work, question?`, action: 'OPEN_PROJECTS' }],
    topic: 'work',
  },
  {
    ask: /\b(experience|background|career|timeline|history)\b/,
    lines: [{ say: `${site.bio.path} Notebook on desk has whole timeline. Open, question?`, action: 'OPEN_EXPERIENCE' }],
    topic: 'work',
  },
  {
    ask: /\b(technolog\w*|tech stack|stack|tools|frameworks?|skills?|programming|languages?|good at)\b/,
    lines: [{ say: `Rahman works with ${list(skills.slice(0, -1).map(([group]) => group.toLowerCase()))}. Whole list in notebook. Open, question?`, action: 'OPEN_ABOUT' }],
    topic: 'skills',
  },
  {
    ask: /\b(projects?|portfolio|built|build|made|case stud(y|ies)|show me)\b/,
    lines: [
      { say: `${projects.length} projects on computer: ${list(projects.map(project => project.title))}. You want see, question?`, action: 'OPEN_PROJECTS' },
    ],
    topic: 'projects',
  },
  {
    ask: /\b(notes?|blog|articles?|writ(e|es|ing))\b/,
    lines: [{ say: `${notes.length} notes on floppy disks: ${list(notes.map(note => note.title))}. Read, question?`, action: 'OPEN_NOTES' }],
    topic: 'notes',
  },
  { ask: /\bhow are you\b|\bhow('s| is) it going\b|\byou (ok|okay|good)\b/, lines: [{ say: 'I am good! Room is warm, rain stays outside. You good, question?' }, { say: 'Good good good. Human sleeps, I watch.' }] },
  { ask: /\b(count(ing)?|base six|maths?)\b/, lines: [{ say: 'Eridians count in sixes. Your ten is my fourteen. Humans count strange.' }] },
  { ask: /\bjoke\b|\bmake me laugh\b/, lines: [{ say: 'Why did rock go to school, question? To be little boulder. Is joke! Humans laugh at this, question?', cue: 'excitement' }] },
  { ask: /\bwhat do you (like|enjoy)\b|\byour (favou?rite|hobby|hobbies)\b/, lines: [{ say: 'I like fixing things. Engineer! Also fist bumps. Also cat, little bit.' }] },
  { ask: /\b(thanks|thank you|cheers)\b/, lines: [{ say: 'Is nothing. I am happy to help. Happy happy!' }, { say: 'You are welcome, human. Fist my bump, question?', action: 'FIST_BUMP' }] },
  { ask: /\b(interest(s|ed)?|safety|evaluat\w*|research\w*)\b/, lines: [{ say: site.bio.interests }], topic: 'interests' },
  { ask: /\b(rain(ing|y)?|weather|storm)\b/, lines: [{ say: 'Rain outside, yes. I like sound. Radio on shelf plays it.' }] },
  { ask: /\b(cat|kitty|kitten)\b/, lines: [{ say: 'Cat sits on chair. Cat lets me come near now. Small victory. Amaze!', cue: 'excitement' }] },
  { ask: /\b(sleep(ing|s)?|asleep|in (the )?bed|the bed)\b/, lines: [{ say: 'Human sleeps. I watch, statement. Quiet quiet quiet, please!' }] },
  {
    ask: /\b(what can you do|help me|what can i ask|what do you know)\b/,
    lines: [{ say: 'You ask about Rahman, his projects, how to reach him. I answer. Or fist my bump!' }],
  },
  {
    ask: /^(bye|goodbye|see you|good night|later)\b/,
    lines: [{ say: 'Goodbye, human! You come back soon, question? I am here. I watch.', cue: 'goodbye', action: 'WAVE', bye: true }],
  },
];

const used = new Map<RegExp, number>();
let topic: Topic | null = null;
let visitor = ''; // the visitor's name, if they gave it
const told = new Map<Topic, number>(); // how far into MORE each topic has gone

// Every word the site's content uses, plus Rocky's own. A name outside it is one Rocky has never heard.
const KNOWN = new Set(
  [JSON.stringify([site, timeline, sections, projects, notes]), 'Rocky Eridian Erid Earth English AI human'].join(' ').toLowerCase().match(/[a-z][\w.-]*[a-z0-9]/g),
);
const ASKED_ABOUT = /(?:^(?:[Aa]nd|[Ww]hat about|[Hh]ow about)|\b(?:about|[Ww]ho is|[Ww]ho's|[Ww]hat is|[Ww]hat's|know|heard of)) (?:the |a |an )?([A-Z][\w.-]*[a-z0-9])/;

// Rocky's own answer to a message, or null when only the language model can answer it. It remembers the topic,
// so a follow-up such as "tell me more" continues it, and asks back when a message is too vague to answer.
export function intent(message: string): Line | null {
  const stranger = message.replace(/[’`]/g, "'").match(ASKED_ABOUT)?.[1];
  if (stranger && !KNOWN.has(stranger.toLowerCase())) {
    topic = null;
    return unknown(stranger);
  }
  const text = message.toLowerCase().replace(/[’`]/g, "'").trim();
  const name = message.trim().match(NAMED)?.[1];
  if (name && !/^(rahman|rocky|here|back|bored|fine|good|ok|okay|new|sorry|tired|lost|confused|human|just)$/i.test(name)) {
    visitor = name[0].toUpperCase() + name.slice(1).toLowerCase();
    return { say: `${visitor}! Good name. I remember. Hello, ${visitor}!`, cue: 'greeting' };
  }
  if (/\b(what'?s|what is|do you (know|remember)) my name\b/.test(text)) return visitor ? { say: `${visitor}! I remember.`, cue: 'excitement' } : { say: 'You no say name. You tell me, question?', cue: 'curiosity' };
  const nth = text.match(ORDINAL);
  if (nth && (topic === 'projects' || topic === 'work' || topic === 'notes')) {
    const items = topic === 'notes' ? MORE.notes : MORE.projects, word = nth[1].replace(/\d+\w+/, digits => ORDINALS[parseInt(digits) - 1] ?? '');
    const pick = word === 'last' ? items.at(-1) : items[ORDINALS.indexOf(word)];
    if (pick) return pick;
  }
  if (topic && FOLLOW_UP.test(text)) {
    const next = told.get(topic) ?? 0;
    told.set(topic, next + 1);
    if (next < MORE[topic].length) return MORE[topic][next];
    topic = null;
    return { say: 'Is all site says about that. You ask other thing, question?' };
  }
  const found = INTENTS.find(entry => entry.ask.test(text));
  if (!found) {
    topic = null;
    const fragment = text.split(/\s+/).length <= 2 && !/^(what|who|how|why|where|when|is|are|can|could|does|do|did)\b/.test(text);
    return VAGUE.test(text) || FOLLOW_UP.test(text) || fragment ? CLARIFY : null;
  }
  if (found.topic && found.topic !== topic) told.set(found.topic, 0);
  topic = found.topic ?? null;
  const turn = used.get(found.ask) ?? 0;
  used.set(found.ask, turn + 1);
  return found.lines[turn % found.lines.length];
}

// Three suggestions: "Tell me more" while the topic has more, then the next questions not yet answered,
// whether the visitor pressed them or asked in their own words. So they move on and never repeat.
export function suggestions() {
  const more = topic && (told.get(topic) ?? 0) < MORE[topic].length ? ['Tell me more'] : [];
  const fresh = ASKS.filter(ask => !used.has(INTENTS.find(entry => entry.ask.test(ask.toLowerCase()))!.ask));
  return [...more, ...fresh].slice(0, 3);
}
