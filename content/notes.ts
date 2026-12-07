import type { Block } from './blocks';

export type Note = { slug: string; title: string; tag: string; date: string; summary: string; body: Block[] };

export const notes: Note[] = [
  {
    slug: 'readable-transcript',
    tag: 'Speech AI',
    title: 'A readable transcript can still be wrong',
    date: '2026-11-28',
    summary: 'Some observations from comparing speech recognition models on Indonesian meeting recordings.',
    body: [
      'I’ve been spending quite a lot of time on meeting transcription lately.',
      'One thing I noticed is how easy it is to look at a transcript and assume it’s accurate because the sentences make sense.',
      'In one of our experiments, we compared Whisper large-v3-turbo, Deepgram Nova-3, and ElevenLabs Scribe v2 against a transcript reviewed by someone who was in the meeting. The difference between them was surprisingly large.',
      'The original strict scores corresponded to 53.5% word accuracy for Whisper, 70.3% for Deepgram, and 98.7% for Scribe. I counted wrong, missing, and extra words against the reference. The reference began with Scribe’s output and the participant’s corrections, so it was not independent of that model.',
      'We also tested a more difficult recording through a blind listening review. Scribe scored 80.7–85.2%, Deepgram 69.1–71.6%, and Whisper 66.3–67.5%. The lower figures used strict word matching; the higher figures accepted a fixed list of Indonesian word variants as equivalent. These ranges describe scoring choices, not statistical confidence intervals.',
      'That second recording was useful because it showed how differently the models could behave once the input got harder.',
      'There’s also the question of what happens after transcription. In our case, another AI system used the transcript to assess whether certain procedures had been followed during the meeting. A missing sentence could change the outcome of that assessment.',
      'So I’ve started paying more attention to individual errors, especially the ones that change the meaning of a conversation or drop information another system depends on.',
      'I’d like to spend more time learning how to design better experiments around this.',
    ],
  },
  {
    slug: 'who-said-what',
    tag: 'Speech AI',
    title: 'Who said what?',
    date: '2026-11-28',
    summary: 'What I’ve been learning about speaker attribution, and why a good transcript is only part of the problem.',
    body: [
      'Speaker attribution has probably been one of the more frustrating things I’ve worked on recently.',
      'Imagine two people in the same room, joining a meeting through one microphone. The audio capture may put everything from that microphone down to a single participant.',
      'Both people are speaking, and now the system has to figure out how to separate them.',
      'Speaker diarisation can help find the different voices in a recording. Mapping those voices back to the actual people in the meeting is another problem.',
      'Then there are timestamps. A small difference in timing can attach a word or a sentence to the wrong speaker.',
      'I’ve been experimenting with voice activity detection, diarisation, and word-level alignment to understand how these pieces behave together.',
      'Something I’ve learned from debugging these cases: look at the audio capture itself before changing the model or adding another processing step. Sometimes the information you need was already lost earlier in the pipeline.',
      'I’m still exploring this. There are quite a few edge cases I want to understand better.',
    ],
  },
  {
    slug: 'outside-the-agent',
    tag: 'Applied AI',
    title: 'Some things I prefer to keep outside the agent',
    date: '2026-11-28',
    summary: 'Thoughts from building a sales agent that has to work with real business workflows.',
    body: [
      'While working on an AI sales agent, I kept running into decisions the model was making that could just as well be ordinary application logic.',
      'Lead scoring was one of them. We had a small set of signals for different stages of customer interest. Once those signals were available, the application could calculate the score and decide the workflow state itself.',
      'Having those rules in code made it much easier to understand what happened when a customer moved from one stage to another.',
      'The same went for financing calculations, customer applications, and follow-ups.',
      'The model is useful for understanding conversations and deciding when it needs more information. For some operations, I’d rather have a tool with a clear input and output contract.',
      'I’ve also become more interested in what happens when a tool call fails, especially when the operation might have succeeded on the other side but the agent never got the response.',
      'That problem eventually became one of the things I explored while building Porden.',
    ],
  },
  {
    slug: 'little-ai-character',
    tag: 'Experiments',
    title: 'Can I fit a little AI character inside my website?',
    date: '2026-11-28',
    summary: 'An ongoing experiment with small language models and speech synthesis for a character who lives in this room.',
    body: [
      'While building this portfolio, I thought it would be fun to have a character in the room you could talk to. That’s how Rocky ended up with a voice of his own, or at least the start of one.',
      'The conversations I wanted Rocky to handle are fairly simple: asking about my projects, what I’m working on now, or just talking about the room.',
      'So I started wondering how small a language model could be and still handle those reasonably well.',
      'I’ve also been looking at lightweight text-to-speech models, running models in the browser, and different ways of running them on a CPU.',
      'There are quite a few practical things to weigh: download size, startup time, memory use, generation speed, and how long it takes before you hear the first spoken word.',
      'I’m particularly interested in whether a voice can keep the character of a reference recording without an expensive hosted inference service.',
      'Rocky is now the one you can talk to in the room, and his spoken voice is made from my own recordings.',
      'This is still an ongoing experiment. I’ll probably write a longer post once I have enough results to compare.',
    ],
  },
  {
    slug: 'square-pixels',
    tag: 'CSS',
    title: 'Keeping pixels square',
    date: '2026-11-21',
    summary: 'Why the room fills the screen without ever scaling to fit.',
    body: [
      'The room is drawn at 480×270. Scale it by 3 and every art pixel becomes a clean 3×3 block. Scale it by 3.3 to fill a laptop screen exactly, and some columns come out four screen pixels wide and others three. The window frame shimmers whenever anything moves.',
      { figure: 'scale', caption: 'The print above the lamp at any scale, beside the same print snapped down to a whole step. Drag the slider.' },
      'So the room never scales to fit. Its height is round(down, 100cqh, 270px): the largest whole multiple of 270px the screen allows. On screens with two or three device pixels per CSS pixel, halves and thirds are safe too, so the step shrinks to 135px or 90px.',
      { code: `.scene {
  --rh: max(270px, min(
    round(down, 100cqh, var(--sy)),
    round(down, var(--wide), var(--sx)) * 9 / 16));
}`, caption: 'The rule that sizes the room. --sy and --sx are one whole step of scale: 270px and 480px, halved or cut in three on sharper screens.' },
      'That leaves gaps, and the gaps are filled with more room. The wall’s edge column repeats sideways. The floor is a tile whose planks wrap around, so it carries on left, right and down without a seam. The art stays the same size; the room around it grows.',
      'On a phone held upright the room is wider than the screen, so it scrolls sideways and starts centred on the desk. Offsets are rounded to whole pixels as well: half a pixel of offset brings the blur straight back.',
      'Known gap: at a device pixel ratio of 1.25 or 1.5, common on Windows laptops, no CSS size lands on whole device pixels. This site leaves that alone.',
    ],
  },
  {
    slug: 'contrast',
    tag: 'Design',
    title: 'The palette failed its own contrast test',
    date: '2026-11-21',
    summary: 'Two of seven colours could not be used for text.',
    body: [
      'The palette began as seven colours: paper, ink, shadow, dusty blue, sage, warm amber and night. Before anything was drawn, each was measured as text on the two backgrounds.',
      'On paper, ink scores 11.97 to 1 and shadow 6.27. Dusty blue manages 3.11, enough for large text only. Sage and amber score 2.56 and 2.54, which is decoration, not text.',
      { figure: 'contrast', caption: 'The seven colours as text, measured live. Switch the background.' },
      'On night the picture flips. Amber reaches 4.87 and sage 4.85, both fine for body text. Shadow drops to 1.98.',
      'So the accent changes with the background. Night pages use the original amber. Paper pages use a darker one, #8A5A2B, at 5.07 to 1. The pretty amber still appears on paper, but only as a fill.',
    ],
  },
  {
    slug: 'no-audio-files',
    tag: 'Audio',
    title: 'Eleven sounds, no audio files',
    date: '2026-11-21',
    summary: 'Every sound on this site is synthesised when it plays.',
    body: [
      'The click is 40 milliseconds of white noise through a band-pass filter at 2.4 kHz. The floppy is two of those plus a 110 Hz thump. The monitor is a 60 Hz thud, a short hiss and a faint high whine that fades over half a second. The telephone dials three touch-tone digits, each a low and a high sine wave together. The notebook is a puff of high-passed noise, and the dialogue box ticks with a 30 millisecond tone.',
      { figure: 'sounds', caption: 'Every effect on the site. Nothing is downloaded when you press one.' },
      'The cat has two. Its meow is a sawtooth that slides from 520 Hz up to 820 and back down, pushed through a band-pass filter that opens and closes like a mouth. Its purr is low rumble chopped 25 times a second.',
      'Rocky has two as well. He speaks in a chord, three sine notes sliding up together, and his fist bump is a low thud under a click.',
      { code: `osc.type = 'sawtooth';
osc.frequency.setValueAtTime(520, t);
osc.frequency.linearRampToValueAtTime(820, t + 0.12);
osc.frequency.exponentialRampToValueAtTime(430, t + 0.55);`, caption: 'The pitch of the meow: up for an eighth of a second, then a long slide down.' },
      'The rain is looped noise, band-passed around 1.8 kHz, with a slow wobble on the volume. It sits at about a fifth of the level of the effects, and everything pauses when the tab is hidden.',
      'There is nothing to license and nothing to download. Sound is on by default, but browsers only allow audio after a click or a key press, so the rain starts with your first one, and only while it is raining in Tangerang. The radio on the shelf switches it off.',
      'The trade-off: synthesised rain sounds like rain heard through a wall. For this room, that is close enough.',
    ],
  },
];
