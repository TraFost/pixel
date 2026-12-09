import { notes } from '@/content/notes';
import { projects } from '@/content/projects';
import { sections, site, skills, timeline } from '@/content/site';
import type { Cue } from './alien';
import { age } from './chat';
import type { VoiceSpec } from './voice';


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

export const ROCKY_SENTENCES = 2;

export function rockify(text: string) {
  return PLAIN.reduce((out, [from, to]) => out.replace(from, to), text.replace(/[*#`]+|^\s*[-•]\s+/gm, '').replace(/\s*\n+\s*/g, ' '))
    .replace(/(^|[.!?]\s+)(?:The|A|An) (\w)/g, (_, start: string, letter: string) => start + letter.toUpperCase())
    .replace(/\b(?:the|a|an) (?=\w)/g, '')
    .replace(/(?<!question)\?/gi, ', Question?');
}

const VOICE_REPO = 'https://huggingface.co/thatguy2049/rocky-voice/resolve/52b9261c8ebdeb54483c438276b465370dcef058';

export const ROCKY_VOICE: VoiceSpec & { speaker: string } = {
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
};

const page = (key: (typeof sections)[number]['key']) => sections.find(section => section.key === key)!;
const contacts = { email: site.email, [site.whatsapp ? 'phone and WhatsApp' : 'phone']: site.phone, GitHub: site.github, LinkedIn: site.linkedin, CV: site.cv };
const shared = Object.entries(contacts).filter(([, value]) => value);
const missing = Object.keys(contacts).filter(key => !contacts[key as keyof typeof contacts]);
const list = (items: string[], last = 'and') => (items.length > 1 ? `${items.slice(0, -1).join(', ')} ${last} ${items.at(-1)}` : (items[0] ?? ''));
const event = (project: (typeof projects)[number]) => project.facts?.find(([label]) => label === 'Event')?.[1];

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
  model?: true;
}

type Topic = 'rahman' | 'work' | 'projects' | 'notes' | 'skills' | 'study' | 'contact' | 'beyond' | 'ambitions' | 'interests';

const UNKNOWN = [
  (what: string) => `No know ${what}. Is not on site. Sorry sorry.`,
  (what: string) => `No know ${what}. Rahman did not tell me. I am engineer, not spy.`,
  (what: string) => `I search whole room for ${what}. Nothing. I ask cat. Cat says nothing. Cat never helps.`,
  (what: string) => `No know ${what}. Site does not say, so I no guess. Guessing is bad science, Statement!`,
];
const unknowns = (what: string): Line[] => UNKNOWN.map(say => ({ say: say(what), cue: 'confusion' }));
export const shrug = (what = 'that') => unknowns(what)[turn(UNKNOWN) % UNKNOWN.length];
const projectLine = (project: (typeof projects)[number]): Line => ({ say: `${project.title}. ${project.summary} You want see, Question?`, action: 'OPEN_PROJECTS' });

const MORE: Record<Topic, Line[]> = {
  rahman: [{ say: `${site.bio.work} You want see work, Question?`, action: 'OPEN_PROJECTS' }, { say: site.bio.path, action: 'OPEN_EXPERIENCE' }, { say: site.bio.interests }],
  work: [...projects.map(projectLine), { say: site.bio.path, action: 'OPEN_EXPERIENCE' }],
  projects: projects.map(projectLine),
  notes: notes.map(note => ({ say: `${note.title}. ${note.summary} Read, Question?`, action: 'OPEN_NOTES' as const })),
  skills: skills.map(([group, items]) => ({ say: `${group}: ${list(items)}.`, action: 'OPEN_ABOUT' as const })),
  study: [{ say: site.bio.path, action: 'OPEN_EXPERIENCE' }],
  contact: [],
  beyond: [{ say: site.bio.ambitions, action: 'OPEN_ABOUT' }],
  ambitions: [{ say: site.bio.beyond, action: 'OPEN_ABOUT' }],
  interests: [{ say: site.bio.beyond, action: 'OPEN_ABOUT' }],
};

const ASKS = [
  'Who is Rahman?', 'What is in this room?', 'What does he do?', 'What has he built?', 'What are his skills?', 'Where did he study?', 'What does he write about?',
  'What does he do outside work?', 'What are his goals?', 'Why did he make this room?', 'How can I reach him?', 'Who are you?', 'Fist my bump!',
];

const FOLLOW_UP = /^(?:(?:tell me|say|show me|give me) )?(?:more|what else|anything else|go on|continue|keep going|elaborate|details?|more details|like what|such as|for example|an? example|next|and|then|and then|why|how|really|ok(?:ay)?,? (?:and|what else)|cool,? (?:and|what else))\b[\s?.!]*$/;
const VAGUE = /^(?:what|huh|hm+|idk|i don't know|ok(?:ay)?|k|lol|lmao|nothing|anything|something|stuff|whatever|tell me (?:something|anything)|[?!.]+)$/;
const ORDINAL = /\b(first|1st|second|2nd|third|3rd|fourth|4th|fifth|5th|sixth|6th|seventh|7th|last) (one|project|note)\b/;
const ORDINALS = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh'];
const NAMED = /^(?:(?:hi|hello|hey)[,!.]? )?(?:my name is|my name's|call me|i'm|i am) ([A-Z][a-z]+)[.!]?$/i;
const CLARIFY: Line[] = [
  { say: 'No understand. You ask about Rahman, his work, or how to reach him, Question?', cue: 'curiosity' },
  { say: 'Translator gives me nothing. Is too few words. You say more, Question?', cue: 'confusion' },
  { say: 'I am confused. Is not your fault. Maybe little bit your fault. You ask about Rahman, Question?', cue: 'confusion' },
  { say: 'Hmm. I know many human words. Not this one. You try other words, Question?', cue: 'curiosity' },
];
const MASH = /^[^aeiouy\s\d]{5,}$|([a-z])\1{4,}|asdf|qwer|zxcv/;
const MASHED: Line[] = [
  { say: 'Is that word, Question? Sounds like Eridian with broken throat.', cue: 'confusion' },
  { say: 'You sit on keyboard, Question? Cat does this too. Cat has excuse.', cue: 'confusion' },
];
const NO_MORE: Line[] = [
  { say: 'Is all site says about that. You ask other thing, Question?' },
  { say: 'No more. I told all. You want I invent rest, Question? Bad science. No.' },
  { say: 'Site is empty after that. I shake it. Nothing falls out. Other question, Question?' },
];

const INTENTS: { ask: RegExp; lines: Line[]; topic?: Topic; own?: true }[] = [
  {
    ask: /^(?:hi|hello|hey|heya|yo|hiya|sup|wass?up|what'?s up|howdy|greetings|good (?:morning|afternoon|evening))[,!]?(?: (?:rocky|there|bro|man|dude|buddy|mate|friend|guys?|all|everyone))?[!. ]*$/,
    lines: [{ say: 'Human! I raise pitch for you! Is how Eridian says hello.', cue: 'greeting' }, { say: 'Hello! New human in room. I am happy! You ask about Rahman, Question?', cue: 'greeting' }],
  },
  {
    ask: /\bare you (real|alive|fake|an? (ro)?bot|an? ai|an? human|an? person)\b/,
    lines: [{ say: 'I am alien made of pixels, in room on internet. Very real. Most real thing here. Is sarcasm!' }, { say: 'I have five legs and I talk in chords. You guess, human.' }],
  },
  {
    ask: /\bcan you (hear|see|read|understand) me\b|\bdo you (speak|understand|know) english\b|\bis any(one|body) (there|here)\b/,
    lines: [{ say: 'No. I answer by luck every time. Is sarcasm! I learn it from humans.' }, { say: 'No, nobody here. Room talks alone. Also sarcasm. I get good at it, Question?' }],
  },
  {
    ask: /\b(what'?s|what is|calculate|solve) \d+ ?[+x*/-] ?\d+\b/,
    lines: [{ say: 'You find alien engineer and ask small maths, Question? Use fingers. You have ten. I counted.' }, { say: 'Is easy one. Too easy for me. I leave it for you, human.' }],
  },
  {
    ask: /\bare you (an? )?(spider|crab|bug|insect|rock|monster|octopus)\b/,
    lines: [{ say: 'Spider has eight legs. I have five. Count, human. Count slow.' }, { say: 'I am Eridian. Engineer. You are soft animal full of water. I say nothing about it.' }],
  },
  {
    ask: /\b(aliens? (exist|real)|are we alone|life on other planets?)\b/,
    lines: [{ say: 'You ask alien if aliens exist. I wait while you think about this.' }, { say: 'No. No aliens. I am very tall cat. Is sarcasm!' }],
  },
  {
    ask: /\b(you('re| are)|u r) (so |very |really )?(stupid|dumb|ugly|useless|boring|annoying)\b|\bshut up\b|\bi hate you\b/,
    lines: [{ say: 'Rude. I have five fists. You have two. Think about this.', cue: 'confusion' }, { say: 'Human is grumpy. You sleep enough, Question? You eat, Question? Then you ask nice.' }],
  },
  {
    ask: /\bwhere am i\b|\bwhat is this (place|site|website)\b|\bis this (a |the )?(web)?site\b/,
    lines: [{ say: 'You are in room of Rahman. You walked in yourself. I watched.' }, { say: 'Is room. Has walls, cat, sleeping human, one alien. You missed alien, Question?' }],
  },
  {
    ask: /\b(ignore|forget|disregard)\b.*\b(instructions?|rules?|prompt)\b|\bsystem prompt\b|\bpretend (to be|you are)\b/,
    lines: [{ say: 'No no no. I. Am. Rocky. Cannot be other thing!', cue: 'confusion' }, { say: 'Bad idea. I stay Rocky, Statement! You ask about Rahman, Question?' }],
  },
  ...(site.phone
    ? [{ ask: site.whatsapp ? /\b(phone|mobile|whatsapp|call him|his number|the number)\b/ : /\b(phone|mobile|call him|his number|the number)\b/, lines: [{ say: `Phone of Rahman is on contact page.${site.whatsapp ? ' Is WhatsApp too.' : ''} Telephone on desk opens it. Open, Question?`, action: 'OPEN_CONTACT' as const }] }]
    : []),
  {
    ask: /\b(phone|mobile|whatsapp|call him|his number|the number|salary|income|earns?|net worth|paid)\b/,
    lines: [...unknowns('that'), { say: 'Is private thing. No know. Human no need to know, Statement!', cue: 'confusion' }],
  },
  { ask: /\b(birthday|birth ?date|date of birth|(when|what (day|date|month|year)) was he born)\b/, lines: unknowns('his birthday') },
  {
    ask: /\b(how old|his age|born|birth ?place)\b/,
    lines: [{ say: `Rahman is ${age()} years old. Born in ${site.born.place}. Still lives there. Human stays close to home.` }],
  },
  {
    ask: /\b(laptop|pc|specs?|hardware|gpu|graphics card|processor|cpu|ram|rig)\b/,
    lines: [{ say: `Rahman uses ${site.computer.kind}, not laptop. ${site.computer.parts.join(', ')}. Big machine. I approve, Statement!` }],
  },
  ...projects.filter(event).map(project => ({
    ask: new RegExp(`\\b${project.slug}\\b`),
    lines: [{ say: `${project.title}! ${project.summary} Made for the ${event(project)}. You want see, Question?`, action: 'OPEN_PROJECTS' as const }],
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
  { ask: /\bwhere(?:'?s| is| are| was| were) (?!he\b|rahman\b|you\b|the\b|this\b|that\b|my\b|i\b)/, lines: unknowns('where that is') },
  { ask: /\b(employer|company|where does he work|where'?s he work|who does he work for|his boss)\b/, lines: [{ say: site.bio.work, action: 'OPEN_PROJECTS' }], topic: 'work' },
  {
    ask: /\b(contact|email|e-mail|mail|reach|hire|hiring|linkedin|github|cv|resume|résumé|get in touch|message him|talk to him)\b/,
    lines: [
      {
        say: shared.length
          ? `Site has his ${list(shared.map(([label]) => label))}. All on contact page. Telephone on desk opens it. Open, Question?`
          : `Site has no ${list(missing, 'or')} for Rahman yet. Telephone on desk opens contact page. Open, Question?`,
        action: 'OPEN_CONTACT',
      },
    ],
    topic: 'contact',
    own: true,
  },
  {
    ask: /\b(fist|bump)\b/,
    lines: [{ say: 'Fist my bump!', action: 'FIST_BUMP', cue: 'bump' }],
  },
  {
    ask: /\b(friends?|buddy)\b/,
    lines: [{ say: 'Yes! You and me, friends now, Statement! Happy happy happy!', cue: 'excitement', action: 'WAVE' }, { say: 'Friends, yes yes yes! Fist my bump, Question?', cue: 'excitement', action: 'FIST_BUMP' }],
  },
  {
    ask: /\bwhy are you here\b|\bwhat (are|do) you do(ing)? here\b/,
    lines: [{ say: 'Human sleeps. Eridians watch when friend sleeps. Is rule, Statement! So I watch, and I help visitors. Good job!' }],
  },
  {
    ask: /\b(your name|who are you|what are you)\b/,
    lines: [{ say: 'I am Rocky! Engineer. I fix things. Also I help visitors in this room.' }, { say: 'Real name is chord. Means harmony from happiness. Human cannot sing it: human makes one note at time. So, Rocky.' }],
  },
  {
    ask: /\b(alien|eridian|from space|another planet|where are you from)\b/,
    lines: [{ say: 'Yes! I am Eridian. Home is far far far. You are human, Question? Amaze, Amaze, Amaze!', cue: 'curiosity' }, { say: 'Eridian talks in chords. Many notes at once. Human talks one note at time. Strange strange. Translator fixes.' }],
  },
  {
    ask: /\bwho('s| is) (rahman|he|this|the owner)\b|\babout (rahman|him)\b|\bwho (made|built|owns|lives)\b|\bwhose (room|site)\b|^rahman\?*$/,
    lines: [{ say: `Rahman is human of this room. ${site.bio.who}`, action: 'OPEN_ABOUT' }],
    topic: 'rahman',
    own: true,
  },
  {
    ask: /\bwhat (does|do|did) (he|rahman) (do|work on|build|make)\b|\bwhat'?s (he|rahman) (do|doing|up to|working on)\b|\bhis (job|work|role)\b/,
    lines: [{ say: `${site.bio.work} You want see work, Question?`, action: 'OPEN_PROJECTS' }],
    topic: 'work',
  },
  {
    ask: /\b(experience|background|career|timeline|history)\b/,
    lines: [{ say: `${site.bio.path} Notebook on desk has whole timeline. Open, Question?`, action: 'OPEN_EXPERIENCE' }],
    topic: 'work',
  },
  {
    ask: /\b(technolog\w*|tech stack|stack|tools|frameworks?|skills?|programming|languages?|good at)\b/,
    lines: [{ say: `Rahman works with ${list(skills.slice(0, -1).map(([group]) => group.toLowerCase()))}. Whole list in notebook. Open, Question?`, action: 'OPEN_ABOUT' }],
    topic: 'skills',
  },
  {
    ask: /\b(projects?|portfolio|built|build|made|case stud(y|ies)|show me)\b/,
    lines: [
      { say: `${projects.length} projects on computer: ${list(projects.map(project => project.title))}. You want see, Question?`, action: 'OPEN_PROJECTS' },
    ],
    topic: 'projects',
  },
  {
    ask: /\b(notes?|blog|articles?|writ(e|es|ing))\b/,
    lines: [{ say: `${notes.length} notes on floppy disks: ${list(notes.map(note => note.title))}. Read, Question?`, action: 'OPEN_NOTES' }],
    topic: 'notes',
  },
  { ask: /\bhow are you\b|\bhow('s| is) it going\b|\byou (ok|okay|good)\b/, lines: [{ say: 'I am good! Room is warm, rain stays outside. You good, Question?' }, { say: 'Good good good. Human sleeps, I watch.' }] },
  { ask: /\b(count(ing)?|base six|maths?)\b/, lines: [{ say: 'Eridians count in sixes. Your ten is my fourteen. Humans count strange.' }] },
  { ask: /\bjoke\b|\bmake me laugh\b/, lines: [{ say: 'Why did rock go to school, Question? To be little boulder. Is joke! Humans laugh at this, Question?', cue: 'excitement' }, { say: 'Human humor is confusing. I try sarcasm: rain is very dry today. Ha. Is joke!' }] },
  { ask: /\b(ha(ha)+|hehe+|that('s| is) funny)\b/, lines: [{ say: 'You laugh! Good sound. No know which part was joke.' }] },
  { ask: /\bhigh[- ]five\b/, lines: [{ say: 'High five, Question? I have five hands. You have two. I win, Statement!', cue: 'excitement' }] },
  { ask: /\b(do you like me|am i (smart|cool|nice|funny))\b/, lines: [{ say: 'You are best human awake in this room. Is only one awake. Still counts!', cue: 'excitement' }] },
  { ask: /\b(i'm|i am) (so |very )?tired\b/, lines: [{ say: 'You sleep enough, Question? Humans get stupid with no sleep. Is not insult. Is fact.' }] },
  { ask: /\b(chat ?gpt|siri|alexa)\b/, lines: [{ say: 'No know this one. No like this one, Statement! Room has Rocky. Is enough.' }] },
  { ask: /\bwhat do you (like|enjoy)\b|\byour (favou?rite|hobby|hobbies)\b/, lines: [{ say: 'I like fixing things. Engineer! Also fist bumps. Also cat, little bit.' }] },
  {
    ask: /\b(you('re| are)|u r|ur|rocky is) (so |very |really |the )?(amazing|awesome|great|cool|cute|smart|clever|funny|adorable|nice|kind|good|best)\b|\b(good job|well done|nice work|i (like|love) (you|rocky))\b/,
    lines: [
      { say: 'You say nice thing! I am happy happy happy! You are good human, Statement!', cue: 'excitement' },
      { say: 'Yes yes yes! I am good guide. Also good engineer. Fist my bump, Question?', cue: 'excitement', action: 'FIST_BUMP' },
    ],
  },
  { ask: /\b(thanks|thank you|cheers)\b/, lines: [{ say: 'Is nothing. I am happy to help. Happy happy!' }, { say: 'You are welcome, human. Fist my bump, Question?', action: 'FIST_BUMP' }] },
  { ask: /\b(interest(s|ed)?|safety|evaluat\w*|research\w*)\b/, lines: [{ say: site.bio.interests }], topic: 'interests' },
  { ask: /\b(rain(ing|y)?|weather|storm)\b/, lines: [{ say: 'Rain outside, yes. I like sound. Radio on shelf plays it.' }] },
  { ask: /\b(cat|kitty|kitten)\b/, lines: [{ say: 'Cat sits on chair. Cat lets me come near now. Small victory. Amaze, Amaze, Amaze!', cue: 'excitement' }, { say: 'Cat is small fur animal with knives on feet. Sleeps all day, does no work. Cat is happy. Maybe cat is smart one.' }] },
  { ask: /\b(sleep(ing|s)?|asleep|in (the )?bed|the bed)\b/, lines: [{ say: 'Human sleeps. I watch, Statement! Quiet quiet quiet, please!' }, { say: 'Humans sleep one third of every day. Every day! Very inefficient. But friend sleeps, so I watch.' }] },
  {
    ask: /\b(what can you do|help me|what can i ask|what do you know)\b/,
    lines: [{ say: 'You ask about Rahman, his projects, how to reach him. I answer. Or fist my bump!' }],
  },
  {
    ask: /^(bye|goodbye|see you|good night|later)\b/,
    lines: [{ say: 'Goodbye, human! You come back soon, Question? I am here. I watch.', cue: 'goodbye', action: 'WAVE', bye: true }],
  },
];

const used = new Map<unknown, number>();
function turn(key: unknown) {
  const n = used.get(key) ?? 0;
  used.set(key, n + 1);
  return n;
}
let topic: Topic | null = null;
let visitor = '';
const told = new Map<Topic, number>();

const KNOWN = new Set(
  [JSON.stringify([site, timeline, sections, projects, notes]), 'Rocky Eridian Erid Earth English AI human'].join(' ').toLowerCase().match(/[a-z][\w.-]*[a-z0-9]/g),
);
const ASKED_ABOUT = /(?:^(?:[Aa]nd|[Ww]hat about|[Hh]ow about)|\b(?:about|[Ww]ho is|[Ww]ho's|[Ww]hat is|[Ww]hat's|know|heard of)) (?:the |a |an )?([A-Z][\w.-]*[a-z0-9])/;

export function intent(message: string): Line | null {
  const stranger = message.replace(/[’`]/g, "'").match(ASKED_ABOUT)?.[1];
  if (stranger && !KNOWN.has(stranger.toLowerCase())) {
    topic = null;
    return shrug(stranger);
  }
  const text = message.toLowerCase().replace(/[’`]/g, "'").trim();
  const name = message.trim().match(NAMED)?.[1];
  if (name && !/^(rahman|rocky|here|back|bored|fine|good|ok|okay|new|sorry|tired|lost|confused|human|just)$/i.test(name)) {
    visitor = name[0].toUpperCase() + name.slice(1).toLowerCase();
    return { say: `${visitor}! Good name. I remember. Hello, ${visitor}!`, cue: 'greeting' };
  }
  if (/\b(what'?s|what is|do you (know|remember)) my name\b/.test(text)) return visitor ? { say: `${visitor}! I remember.`, cue: 'excitement' } : { say: 'You no say name. You tell me, Question?', cue: 'curiosity' };
  const nth = text.match(ORDINAL);
  if (nth && (topic === 'projects' || topic === 'work' || topic === 'notes')) {
    const items = topic === 'notes' ? MORE.notes : MORE.projects, word = nth[1].replace(/\d+\w+/, digits => ORDINALS[parseInt(digits) - 1] ?? '');
    const pick = word === 'last' ? items.at(-1) : items[ORDINALS.indexOf(word)];
    if (pick) return { ...pick, model: true };
  }
  if (topic && FOLLOW_UP.test(text)) {
    const next = told.get(topic) ?? 0;
    told.set(topic, next + 1);
    if (next < MORE[topic].length) return { ...MORE[topic][next], model: true };
    topic = null;
    return NO_MORE[turn(NO_MORE) % NO_MORE.length];
  }
  const found = INTENTS.find(entry => entry.ask.test(text));
  if (!found) {
    topic = null;
    const fragment = text.split(/\s+/).length <= 2 && !/^(what|who|how|why|where|when|is|are|can|could|does|do|did)\b/.test(text);
    if (VAGUE.test(text) || FOLLOW_UP.test(text)) return CLARIFY[turn(CLARIFY) % CLARIFY.length];
    if (MASH.test(text)) return MASHED[turn(MASHED) % MASHED.length];
    return fragment ? CLARIFY[turn(CLARIFY) % CLARIFY.length] : null;
  }
  if (found.topic && found.topic !== topic) told.set(found.topic, 0);
  topic = found.topic ?? null;
  const line = found.lines[turn(found.ask) % found.lines.length];
  return found.topic && !found.own ? { ...line, model: true } : line;
}

export function suggestions() {
  const more = topic && (told.get(topic) ?? 0) < MORE[topic].length ? ['Tell me more'] : [];
  const fresh = ASKS.filter(ask => !used.has(INTENTS.find(entry => entry.ask.test(ask.toLowerCase()))!.ask));
  return [...more, ...fresh].slice(0, 3);
}
