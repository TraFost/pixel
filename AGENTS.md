# AGENTS.md

Guide for any agent working in this repo. Read it before changing files.

Design (look, layout, the art and its palette) is in `DESIGN.md`; read it before any visual change.
`.gitignore` excludes Markdown files other than this one, `DESIGN.md`, `README.md` and
`FINE_TUNING_PLAN.md` and `FINE_TUNING_SETUP.md`. Do not add other Markdown files. What the deployed site does not need stays on this
machine, git-ignored: `ai/` (the experiments, except the fine-tuning of Rocky's model: `ai/rocky/finetune/`
and `ai/rocky/dataset.ts`), the experiment reports in the root (`*_REPORT.md`) and `rocky/` (the Rocky
clips).

## Hard rules

1. **Keep the codebase clean.** No dead code, unused files, commented-out code, leftover debug output or
   temporary files. Delete what a change makes redundant, in the same change.
2. **Follow the conventions already in the code.** They are listed under "Conventions". Do not introduce
   a second way of doing something the repo already does one way.
3. **Never invent facts about Rahman**, his employers or his results.
4. **Never edit generated files by hand** (`public/art/*`, `components/room/room.json`).
5. **Never regenerate `room.aseprite` without the check** under "Changing the art safely".
6. **Do not change the behaviour under "How the site behaves"** or the decisions in `DESIGN.md` unless
   Rahman asks.

## Stack

Next.js 16 (App Router), React 19, TypeScript. Other runtime dependencies, both for Rocky:
`@wllama/wllama` runs his language model and `onnxruntime-web` runs his voice (`ai/` has its own
dependencies). Package manager: **Bun**, which also
runs the art scripts (`bun.lock` is committed; do not add `package-lock.json`, and do not use npm or call
`node`). Branch `main`; commit messages follow Conventional Commits (`feat:`, `chore:`). There are no
tests; do not add Playwright or a test suite.

```
bun install
bun run dev        # http://localhost:3000
bun run build      # needs network once: next/font fetches the fonts
bun run art        # rebuild public/art/* and components/room/room.json from the Aseprite file
bun run art:seed   # DANGER: regenerates the Aseprite file from a script. See "Changing the art safely".
```

## How the site behaves

**The room (`/`)**
- Four objects are links: computer → `/work`, floppy disks → `/notes`, notebook → `/about`,
  telephone → `/contact`.
- The radio switches sound on and off (so does the M key, on any page). Notes drift up from it while
  sound is on.
- The cat meows once when the mouse arrives, and not again until the mouse has been away for 1.5
  seconds. Clicking it makes it purr for 3.6 seconds with its own animation.
- The window and the wall clock follow Tangerang (`lib/weather.ts`). The clock shows the local time in
  five-minute steps. The sky in the window is one of six pictures, chosen by the local time (dawn from
  05:15, day from 06:15, dusk from 17:30, night from 18:30) and by the current weather from Open-Meteo,
  asked for once per page load from the visitor's browser: clear, overcast or rain. Rain falls in the
  window, and the rain sound plays, only while it is raining there. Until the weather has arrived the
  room is as drawn, a rainy night; if it cannot be fetched it counts as rain. The room's own light never
  changes.
- The person asleep in the bed is decoration: no click target. Rocky keeps guard beside them.
- Once per full page load Rocky is standing on the rug when the room appears (he does not walk in: a
  visitor should meet him at once). He waves and greets, stops by the chair to notice the cat (the cat answers with a meow and hearts), walks to the bed,
  hops up and keeps guard beside the person, then sleeps. About every 40 seconds after that he hops down
  and does one of two things in turn, then returns to bed: he climbs onto the desk and tinkers with the
  computer for a while, or he visits the cat again and cheers from the rug with three small hops. Coming back from a page
  he is found in bed; under reduced motion he stays asleep there.
- Hover Rocky while he walks and he stops to wave. A click on his body goes to him, even over an object.
  A "Talk" label shows under him on hover and focus, and always on a touch screen.

**Rocky as the guide**
- Rocky introduces the room himself, in a bubble above him (below him on a touch screen, where the
  object labels always show and would cover it). The lines are in `content/site.ts` (`guide`), one
  step each. Each object's line is a teaser of what is behind it, and may only repeat what `content/*.ts`
  says about Rahman.
- He does it once per full page load, from the rug (under reduced motion, from the bed, asleep): a
  hello that says whose room it is, then a line or two for each of the four objects that open a page (computer, floppy disks, notebook,
  telephone), and last how to open things and talk to him. While he names a thing its outline and
  label show, as on hover, the outline blinks twice and the thing makes its own sound. On a touch screen the last line says to tap, and where the room is wider
  than the screen he adds that it can be dragged. He stays on the rug until he has finished.
- Each line is said aloud in his spoken voice, not in chords, if the voice has loaded and the browser
  allows sound (after the first click or key press); a line that cannot be spoken is shown for long
  enough to read. Until the browser allows sound the hello waits, with a blinking ▼ in the corner of
  the bubble: a click on the bubble, or any click or key press, lets sound play and he says it aloud;
  after 8 seconds with neither he goes on in text. Where the voice may not load (data saving, 2G/3G)
  the lines are in chords. Opening the dialogue ends the introduction, and leaving the room stops him
  mid-line. Coming back from a page does not repeat it, even if he had not finished.
- Point at an object with the mouse, or move keyboard focus to it, and he turns to look (`notice`) if he
  is standing still or asleep. The cat does not count: pointing at it leaves him as he is. He says nothing: the object's label already says what it opens, and a
  bubble on every hover was annoying. What each object opens is a hand-written answer in the dialogue
  ("What is in this room?").

**Talking to Rocky**
- Click Rocky at any time, mid-walk included, and he stops and a dialogue box opens: a translator, as in
  the book, with no title bar: a × in the corner closes it. In it are the visitor's last message and his line. His line is three rows high: a longer one rolls up as he
  speaks and can be scrolled back afterwards. The words of the sentence he is saying that he has not said
  yet show as the notes of their chord (`chord` in `lib/alien.ts`, the same notes that are played), and
  each turns into English in step with the sound. Then the choices, as a game menu with
  a cursor, and a row to type something else.
- The choices are there while he is still answering, so the visitor never waits to ask the next thing.
  Skip, or a click on his line, shows a hand-written line at once without its sound, and stops a reply
  the model is still writing.
- The box sits along the bottom and moves to the top when Rocky stands where it would be and the top has
  room for it. Esc or Close
  ends the dialogue and he goes back to what he was doing. On a screen narrower than the room, the room
  scrolls to him, and back to where it was when the dialogue closes.
- Rocky talks as he does in the book and the film: "I", short flat sentences, no articles or contractions,
  "no" before a verb where English says "do not" ("No understand"), ", Statement!" after something he insists on, a word said
  three times for emphasis ("Amaze, Amaze, Amaze!"), feelings stated outright, and ", Question?" where a question ends.
  His jokes are the kinds he makes in the film: a human habit or gesture taken literally, a blunt verdict said
  flat, human humour found confusing, and taking a side at once. The lines are new, not quoted from the book or film.
- Once the language model is loaded it writes the answers about Rahman (his work, projects,
  notes, skills, study, interests, goals). The matching hand-written line from `lib/rocky.ts`,
  built from `content/*.ts`, is what it is given as the facts, and that line still decides which page can
  be offered. If the model answers that the site does not say, when the facts were in front of it, or its
  reply has an email address or a number that was not in the facts it was given, Rocky
  says the hand-written line instead. Until the model is loaded, or where it cannot run, the hand-written
  line is the answer. Small talk, greetings, the room, things the site does not say, private things and a
  name the site never mentions are always hand-written. So is how to contact him (`own` in `INTENTS`): Rocky names what the Contact page holds and offers to open it, and does not read the addresses or the phone number out. The model is not given them either: its contact facts only name what the Contact page holds. So is "Who is Rahman?" (also `own`): the
  untuned model called Rahman an alien engineer, and the tuned one has not been tried on it. Three suggested questions in the box are all
  ones he answers himself: "Tell me more" while the topic has more, then the next ones in a fixed order
  (`ASKS`) that have not been answered yet, so they move on and never repeat. He remembers the topic, so "tell me more", "what
  else?" or "the second one" continue it, and he remembers a name the visitor gives. A message too short
  or vague to answer gets a question back, not a guess. A silly question (is he real, can he hear, small sums,
  keyboard mashing, an insult) gets sarcasm, which he labels ("Is sarcasm!"). What he does not know or
  understand he says in several ways, in turn, so the same shrug does not come twice in a row; a reply in which
  the model says the site does not say, or invents an address or a number about Rahman, is swapped for one of
  them (`shrug`).
- Anything else needs the language model (LFM2.5 350M, fine-tuned by Rahman and hosted on his Hugging Face
  account as `thatguy2049/rocky-lfm2.5-350m`, pinned in `lib/chat.ts`), run on the visitor's CPU
  through wllama. It is 229 MB and starts downloading in the background when the dialogue
  opens; the model is not fetched before that. Where the browser reports data
  saving or a 2G/3G connection, Rocky asks first instead. A question that needs the model while it loads
  is answered once it is there. The browser
  caches the model, so later visits work offline, and it stays loaded until the page is left. Its prompt
  is short and says Rocky is not Rahman; the facts a message is about are added to that message only
  (`withFacts`), with an instruction to say Rahman has not shared anything else. The model's replies are
  stopped at the first sentence that is wrong or that the token limit cut short, stripped of emoji and put into Rocky's way of talking by rule (`rockify`); the
  prompt does not ask the model for an accent.
- Every response carries cross-origin isolation headers (`next.config.ts`), so the model can use up to
  four threads. Without them it falls back to one.
- Rocky "speaks" in synthesised chords by default (`lib/alien.ts`), one per word, with a short sound for
  each mood. Strong moods and exclamations come with a thump on the floor (`thump`).
  His spoken voice (about 33 MB) downloads in the background when the room first appears (or when the
  dialogue opens, if it has not started), under the same conditions and only while sound is on. There is
  no switch for it: with sound on he speaks in it. It is Kyutai's Pocket TTS 7M
  speaking in a voice made from short clips Rahman cut from his own recording of Rocky (pinned in `lib/rocky.ts`, hosted on his Hugging
  Face account as `thatguy2049/rocky-voice`, made by `ai/rocky/clone/export.py`), played with no effects,
  in a Web Worker on one thread, cached for offline use. It is given a clause at a time, each asked for as
  soon as it is written, so speech starts sooner and one piece follows the next without a gap. Sound off
  silences both, and the words are then written out without waiting for any sound. Stop, Close and a new
  message cut it off. The clips themselves (`rocky/`, git-ignored) are never published.
- Poses: `watch` while listening, `notice` when a message arrives, `think` while thinking or loading,
  `talk` while speaking (he thumps one leg on the floor for as long as he does), `cheer` when excited, `droop` when confused or when he does not know, `wave` when saying goodbye. `tinker` is only for the computer on the desk. On top of the pose his whole body makes a gesture, in whole art
  pixels (`data-gesture` in `PixelRoom.module.css`, none under reduced motion): one hop when a message arrives, when he says goodbye, when he meets the cat, at his hello and
  at each new object he introduces; three quick hops when excited and after a fist bump; a shake from side to side when confused or when
  he does not know. Typing "fist my bump" (or the suggestion)
  makes him hold out a fist under a "Fist my bump" label; click him within 8 seconds to bump it.
- Only the hand-written lines can offer to open a page (also when the model writes the words), as the first choice (or the visitor typing "yes"). Nothing
  the model writes is ever run.

**Moving between pages**
- Every navigation goes through `travel()` in `components/Travel.tsx`. Skipped entirely under
  `prefers-reduced-motion`.

**Pages**
- Each page is a `Screen` (`components/sections.tsx`). Back, and Esc, always go to the room. Never add
  links from one section to another. `/work` → `/work/[slug]` is the only page-to-page link.
- Reading pages use `Reader`; full-screen ones (case studies, an open note, About) mark it `full`. About is one scrollable page with a single-row section index for About me, Beyond engineering, Year recap, and Technical skills. The index appears only inside the blue title bar after scrolling past the introduction; there is no index below the About title. It marks the current section, scrolls horizontally on narrow screens, and replaces the file label while preserving Back, the window dots, and progress underneath. Personal interests are visible without extra controls.
- Work, Notes and Contact mark their content `data-fit`: with a mouse, on a screen at least 56rem wide
  and 36rem tall, their window fits the screen and the page does not scroll (`styles/global.css`).
  `data-fit="fill"` (the two lists) also makes the window as tall as the screen.
- **Work**: three tabs, as Notes' filters: Work projects and Personal projects (`kind` in `content/projects.ts`; each row opens `/work/[slug]`) and Experience
  (`experience` in `content/site.ts`, Rahman's jobs from his CV; its rows open nothing). ↑ ↓ move between rows. Hovering or focusing a row shows that project in the panel beside the
  list; on a phone or touch screen each row shows its own summary.
- **Notes** has no per-note routes. `/notes` shows an index with category filters, laid out like Work
  (rows, and a panel for the hovered or focused note); `/notes#slug` shows
  that note alone, in the same window. "All notes" returns to the index, the browser's back button
  works, and Back or Esc still go to the room. Without JavaScript every note is listed under the index.
- **About**: the timeline has one tab per year (entries sharing a year share a tab). ← → Home End and the ◀ ▶ buttons move between years, the wheel scrolls the row sideways, and the chosen year scrolls to the middle. The skills list is `skills` in `content/site.ts`.
- **Contact**: the envelope's letter has a button that copies the address.
- **404**: a small game under the message (`components/Lost.tsx`). Space, ↑, Enter or a tap starts it and
  makes Rocky hop; he runs past eight floppy disks to a lit doorway, and reaching it travels to the room.
  Touching a disk stops the run until the next press. It is not shown under reduced motion.

**Sound**
- Everything is synthesised in `lib/sound.ts` with Web Audio. There are no audio files.
- Browsers block audio until the first click or key press. "On by default" means it starts then.
- The rain is the one ambient sound, on every page, and plays only while it is raining in Tangerang.

## Where things are

| Path | What |
|---|---|
| `content/site.ts` | Name, contact details, about text, bio for the chatbots, skills, timeline, the four sections, what Rocky says about the room (`guide`) |
| `content/projects.ts`, `content/notes.ts` | Case studies and notes, as typed data |
| `content/blocks.ts` | What a chapter or note body is made of: paragraphs, code, tables, figures |
| `app/` | Routes. `layout.tsx` loads fonts and mounts the transition overlay |
| `components/room/PixelRoom.tsx` (+ `.module.css`) | The room, hotspots, radio, cat, Rocky, his greeting and what he says about each object |
| `components/room/room.json` | **Generated.** Sizes and boxes for hotspots, loops and crops |
| `components/Travel.tsx` (+ `.module.css`) | Page transition, `Go` link, `Back` button, sound boot, M key |
| `components/sections.tsx` | Page window (`Screen`), art crops (`Sprite`), body renderer (`Prose`) |
| `components/Reader.tsx` | Reading progress, chapter list, reveal on scroll |
| `components/Figure.tsx` | The interactive figures, by name |
| `components/Work.tsx`, `Notes.tsx`, `About.tsx`, `Contact.tsx` | The interactive part of each page (each with its CSS Module) |
| `components/Lost.tsx` (+ `.module.css`) | The game on the 404 page |
| `lib/weather.ts` | The time and weather in Tangerang, and which sky the window shows |
| `lib/sound.ts` | All sounds and the on/off state, and the queue that spoken sentences and Rocky's chords play through |
| `lib/chat.ts` | Rocky's language model: model pin, facts from `content/*.ts` for each message, emoji stripping, sentence and phrase splitting. `ai/` imports it too |
| `lib/voice.ts`, `lib/pocket.ts` | Rocky's spoken voice: the Pocket TTS engine, and its text tidying and tokenizer. The voices the experiments compare it with, and the presets they tried, live in `ai/` |
| `lib/rocky.ts`, `lib/alien.ts` | Rocky as the guide: his prompt, voice pin, hand-written answers, topics and suggestions, accent and actions; his mood sounds and chord language |
| `components/room/RockyTalk.tsx` (+ `.module.css`) | Rocky's dialogue box: his line, the choices, the input row, download progress and consent, the voice toggle, moods |
| `components/room/brain.ts` | Rocky's language model and the voice worker, each loaded once per page |
| `components/room/voice.worker.ts` | Downloads, caches and runs a voice off the main thread |
| `styles/tokens.css`, `styles/global.css` | Colours and page styles |
| `assets/source/room.aseprite` | **The art source** (layers and slices: `DESIGN.md`) |
| `assets/source/grace.aseprite` | Social preview art: an astronaut in Grace’s red flight suit, and Rocky, separate from the room |
| `assets/source/export.mjs` | `bun run art`: Aseprite sources → PNGs and `room.json` |
| `assets/source/ase.mjs` | Small `.aseprite` reader/writer and PNG writer. RGB colour mode and Normal blending only |
| `assets/source/seed.mjs` | Script that generated the Aseprite file |
| `public/art/*` | **Generated** by `bun run art` |
| `app/icon.png`, `app/favicon.ico` | **Generated.** Rocky favicon, 192px (search engines want a multiple of 48), from the room’s waving Rocky layer by `bun run art` |
| `licenses/` | Licence texts for the four fonts (all SIL OFL 1.1) |
| `ai/rocky/finetune/`, `ai/rocky/dataset.ts`, `FINE_TUNING_PLAN.md`, `FINE_TUNING_SETUP.md` | Fine-tuning Rocky's language model: the script that builds the training data from `content/*.ts`, the data, the training script for this PC (`train.py`), the Colab notebook, the benchmark questions, the plan, and the start-to-end setup guide |
| `ai/` | **Local only, git-ignored** but for the row above. Model experiments, kept apart from the site: own `package.json`, excluded from the site's `tsconfig.json`. `ai/text-generation/` is the chat model, `ai/tts/` compares voices, `ai/rocky/` is Rocky as the guide. Downloads go to `ai/.cache`, audio samples to `ai/rocky/samples` and results to `ai/*/results`; those and `ai/rocky/playground` are git-ignored |

## Conventions

Match these. If you are unsure how to do something, find where the repo already does it and copy that.

**Structure**
- Content is typed data in `content/*.ts`. No MDX, no CMS, no database.
- Server components by default. Add `'use client'` only to a file that needs state, effects or events.
- Components use named exports. Only Next.js route files (`page.tsx`, `layout.tsx`, `not-found.tsx`,
  `sitemap.ts`, `robots.ts`) use a default export.
- Import across folders with the `@/` alias, within a folder with `./`.
- One component file per concern, not per component: small helpers live beside what uses them.

**Navigation**
- Links to another page use the `Go` component. Never a bare `<a href="/…">` and never `next/link`: both
  skip the transition. Links within a page (`#chapter`, `#note`) are plain anchors.

**Content blocks**
- A chapter or note body is a list of blocks (`content/blocks.ts`): a string is a paragraph,
  `{ code, caption }` is a snippet, `{ table, caption }` is a table (first row is the header),
  `{ figure, caption }` is an interactive figure.
- A new figure is a new name in `FigureName` and a component in `Figure.tsx`. A figure must show
  something true about the site, work from the keyboard, and announce its result in text.

**Styling**
- A component with its own behaviour gets a CSS Module next to it (`PixelRoom`, `Travel`). Page styling
  goes in `styles/global.css` as plain class names. No Tailwind, no CSS-in-JS. Inline styles only for
  values worked out at run time (positions from `room.json`, the cycling icon colours).
- Do not write a hex colour outside `styles/tokens.css`. The two exceptions are places CSS variables
  cannot reach: the transition canvas in `Travel.tsx` and `themeColor` in `app/layout.tsx`.

**Code style**
- TypeScript, strict. Two-space indent, single quotes, semicolons.
- No comments above a function or component unless the signature cannot express the constraint. No
  labels like `// Handle click`, no boilerplate JSDoc. Comment only non-obvious constraints,
  workarounds or contracts, on the line that needs it.
- Smallest change that fully does the job. No new dependency for a few lines of code, and no
  abstraction for a single use.
- Copy and comments use British spelling (colour, synthesised).

**Accessibility**
- Everything interactive is a real link or button with an accessible name, and works from the keyboard.
- Small click targets get their 44px minimum from CSS, not from padding the art.

## Changing the art safely

`bun run art:seed -- --force` rebuilds the Aseprite file from `seed.mjs` and destroys anything drawn in
Aseprite. Before running it:

1. Copy `room.aseprite` aside.
2. Run the seed from the *unchanged* `seed.mjs` and compare bytes with the copy. Use Bun for this: Node
   compresses differently, so its output never matches byte for byte even when nothing changed.
3. If they differ, find out why before going further. Either the file was edited in Aseprite (do not
   overwrite it), or `seed.mjs` was edited by hand (keep that edit: Rahman has changed it himself).
4. Only then change `seed.mjs`, seed, and run `bun run art`.

Once Rahman starts drawing in Aseprite, stop using the seed script.

## Content rules

- Change `content/*.ts` only with Rahman's input.
- The two employer case studies keep clients, internal product names, customer data and proprietary
  details out.
- Rocky's answers repeat `content/*.ts`. Never add facts about Rahman to
  `lib/chat.ts` or `lib/rocky.ts` that the site does not show.
- Text on the site about how it was built must stay true. When behaviour changes, update the "This room"
  case study and the notes in the same change.

## Checking your work

Before reporting a change as done:

1. `bun run build` must pass.
2. Run the production build (`bunx next start -p 3210`) and exercise the change in a real browser, at a
   desktop size and a phone size, with throwaway scripts kept outside the repo.
3. Report what you checked and what you could not.
4. Update this file (or `DESIGN.md`) if the change makes any line of it untrue.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
