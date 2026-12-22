import type { Block } from './blocks';

export type Project = {
  slug: string;
  kind: 'work' | 'personal';
  title: string;
  summary: string;
  tags: string[];
  glance?: string[];
  facts?: [label: string, value: string][];
  links?: [label: string, href: string][];
  sections: { heading: string; body: Block[] }[];
};

export const projects: Project[] = [
  {
    slug: 'meeting-transcription',
    kind: 'work',
    title: 'Making meeting transcription more reliable',
    summary: 'A meeting bot for Google Meet, Zoom and Teams, and the work of getting its Indonesian transcripts, speaker names and timestamps right.',
    tags: ['Speech AI', 'ASR', 'Diarisation', 'Evaluation'],
    facts: [['Year', '2026'], ['Role', 'AI Data Engineer'], ['Context', 'Professional work'], ['Stack', 'TypeScript, Node.js, React, PostgreSQL, Docker, Whisper, ElevenLabs Scribe, OpenRouter']],
    glance: [
      'A bot joins the call, records it, and gives back a transcript with speaker names, then minutes with follow-up items.',
      'I compared three speech models on real meetings by counting the words each one got wrong.',
      'Most of the work turned out to be speaker names and timestamps, not the model.',
    ],
    sections: [
      {
        heading: 'The problem',
        body: [
          'Getting a transcript from a meeting sounds easy until you deal with real conversations. People interrupt each other, switch between Indonesian and English, talk away from the mic, and sometimes share one microphone.',
          'We have a meeting assistant. A bot joins the call, records it, and gives back a transcript with speaker names, then minutes with action items. The bot is a fork of Vexa, an open-source meeting bot. I worked on the fork and on the app in front of it.',
          'The transcript isn’t the end of it. The minutes are written from it, and every action item needs an owner. A missing sentence or a wrong speaker name ends up in the minutes.',
        ],
      },
      {
        heading: 'How it works',
        body: [
          { list: [
            'Zoom is transcribed live, one audio channel per participant. Teams is live from one mixed track.',
            'Google Meet is transcribed after the meeting. Audio is uploaded per channel during the call, then the speech is packed into windows of at most 27 seconds, one request per window.',
            'After the meeting the full recording is transcribed again in 10-minute chunks with a 2-second overlap, with speaker separation and word timings. That version replaces the live one when it’s ready.',
            'The minutes follow a fixed structure: attendees, agenda, summary, action plan, follow-up items. An action owner has to be someone on the participant list.',
            'Minutes export to DOCX, and there’s an external API with hashed, rate-limited keys.',
          ] },
          { code: `join call → capture audio per participant
  → transcribe (live, or after the meeting)
  → names and timestamps
  → re-transcribe the full recording
  → minutes and follow-up items`, caption: 'The flow, simplified. Not the internal design.' },
        ],
      },
      {
        heading: 'What went wrong',
        body: [
          'These are the bugs I spent most of my time on. Almost none of them were about the model.',
          { list: [
            'Wrong speaker on Google Meet. Two people talking over each other were labelled as one person. The capture was stamping the highlighted participant’s name on audio from every channel. Now a name is only counted on frames loud enough to be speech, and a name that clearly owns a channel names everything on it.',
            'Tiny requests. Replaying one stored meeting showed 12 windows had turned into 140 requests, 115 of them under 3 seconds. Clips that short came back tagged as Spanish, Basque or Icelandic. Now each window is decoded once and the result is mapped back to the turns.',
            'Stretched timestamps. One line covered 55 seconds for 14 seconds of speech. Lines are now timed only on audio that was really captured, and a segment that crosses a join is split using word timings.',
            'Invented text. On silence or noise the models write things like “Terima kasih.” I limited Meet to Indonesian and English, dropped results in an unexpected script or language, stopped sending tails under half a second, and removed lines that are only a stock phrase.',
            'Names swapped in long meetings. Over a 48-minute meeting the live clock and the recording clock drifted apart by about 3.6 minutes, and the matching only allowed 30 seconds. The offset is now followed through the call using matching words.',
            'A whole model’s output thrown away. One model reports Indonesian as “ind” and my language guard expected “id”.',
          ] },
        ],
      },
      {
        heading: 'Results',
        body: [
          'I compared Whisper large-v3-turbo, Deepgram Nova-3 and ElevenLabs Scribe v2 on real Google Meet recordings. I counted the words each model got wrong, missed or added. Word accuracy here is 100% minus the word error rate.',
          { table: [['Model', 'Word error rate', 'Word accuracy'], ['Whisper large-v3-turbo', '46.5%', '53.5%'], ['Deepgram Nova-3', '29.7%', '70.3%'], ['ElevenLabs Scribe v2', '1.3%', '98.7%']], caption: 'A four-minute meeting with three people, 453 reference words. The reference started from Scribe’s own output plus a participant’s corrections, so it favours Scribe.' },
          'The second recording was harder to hear. For that one I ran a blind listening test: the model names were hidden while someone reviewed the passages where the outputs differed.',
          { table: [['Model', 'Strict word accuracy', 'Word variants accepted'], ['Whisper large-v3-turbo', '66.3%', '67.5%'], ['Deepgram Nova-3', '69.1%', '71.6%'], ['ElevenLabs Scribe v2', '80.7%', '85.2%']], caption: '54 passages, 10 of them only noise, 243 reference words, one listener. The second column treats a fixed list of Indonesian forms, such as “nggak” and “gak”, as the same word.' },
          { list: [
            'The filter for invented text took one meeting from 13 invented lines to 4, and its word error from 26.7% to 18.6%. That’s a 221-word reference with about 6 points of noise between runs.',
            'The drift fix took one long meeting from 70% of 242 lines matching the bot’s speaker to 100% of 243. The reference there is the bot’s own labels, not a person.',
          ] },
          'Scribe did best on what we tested. But it’s a few short meetings, so this isn’t a verdict on Indonesian speech recognition. I have no measured result for the minutes, or for word error on Zoom and Teams.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          { list: [
            'I thought this would mostly be about finding a better model. It was mostly about the input, the segmentation, and what the transcript is used for afterwards.',
            'A transcript can read perfectly well and still be wrong in the one place that matters.',
            'Look at the audio capture before changing the model. Sometimes the information was already lost earlier in the pipeline.',
          ] },
          'I’d like to learn more rigorous ways to evaluate this.',
        ],
      },
    ],
  },
  {
    slug: 'sales-agent',
    kind: 'work',
    title: 'An automotive sales agent with retrieval',
    summary: 'An AI sales assistant that answers from company data, works out financing with a calculator, scores leads, and takes applications that a salesperson approves.',
    tags: ['Agents', 'RAG', 'Tool calling', 'Guardrails'],
    facts: [['Year', '2026'], ['Role', 'AI Data Engineer'], ['Context', 'Professional work in financial services'], ['Stack', 'TypeScript, Bun, Hono, React, PostgreSQL, pgvector, OpenRouter']],
    glance: [
      'Answers about vehicles, prices and promotions come from indexed company data. Financing comes from a calculator, not the model.',
      'Lead scoring is four signals and plain code. The model only proposes, and every field has to be backed by what the customer really said.',
      'Answers are held back until the guardrail and grounding checks pass.',
    ],
    sections: [
      {
        heading: 'The problem',
        body: [
          'A sales assistant needs more than the customer’s last message. It needs product information, prices, financing calculations and what was said before. Some of what it does matters to the business, especially around customer data and applications.',
          'So the real question was which decisions to give the model and which to keep in ordinary code.',
        ],
      },
      {
        heading: 'How it works',
        body: [
          { list: [
            'An LLM agent that calls a tool when it needs information or a calculation. The first version had five vehicle tools: recommendations, promotions, financing, specifications and budget searches. Later I replaced the lookups with one search over indexed company data.',
            'Retrieval is hybrid: a vector search and a Postgres full-text search, with the two rankings merged.',
            'Financing comes from a calculator tool.',
            'Lead scoring uses four signals: product interest, purchase intent, pricing interest and a demo request. The model proposes what changed. A second model has to find support for every field in the customer’s actual message. Code computes the score. If the support isn’t there, nothing is saved and the lead is marked for review.',
            'A financing application waits for a salesperson to approve or reject it, and a rejection needs a reason.',
            'Guardrails check the input, the retrieved text, the tool arguments and the output for prompt injection, secrets and personal data such as ID numbers.',
            'If the grounding check itself breaks, the answer is withheld and the customer gets a fixed “I can’t confirm that” message.',
          ] },
          { code: `                 knowledge retrieval
                          │
   specialised tools ── agent ── guardrails
                          │
     business rules · human review · lead scoring`, caption: 'A conceptual view of what the agent is connected to. Not the internal design.' },
          'I built this one on my own, from the first retrieval experiment to the review screens.',
        ],
      },
      {
        heading: 'What went wrong',
        body: [
          { list: [
            '“I don’t know” for things that were in the data. The similarity cutoff was 0.7 while real chat questions scored 0.2 to 0.5, and the keyword search needed every word to match.',
            'Electric vehicles couldn’t be found. The keyword parser dropped words shorter than five characters, so “EV” vanished. And 8,000-character chunks mixed several vehicle records with boilerplate. I switched to one record per chunk and deleted the length filter.',
            'Memory saved things nobody said. “If my budget were 6 million” got stored as a budget, and a general budget and a budget for one vehicle overwrote each other. I separated the two and added a check per field: did the customer really state this? It was still unstable in my tests (12 or 13 of 16 cases), so I removed that design. The current version only saves short free-text preferences.',
            'A guard blocked normal questions. Financing questions scored about 0.99 as “restricted information”. Over 40 test cases the best setting got 34 right. I dropped the semantic checks and kept the pattern-based ones.',
            'The follow-up job talked to itself. Each follow-up re-qualified its own session every 30 seconds. I made it require a customer message after the last assistant message. The scheduler was switched off in the later rebuild.',
            'Scanned PDFs crashed the OCR step. Spreading a whole file’s bytes into one function call overflowed the stack.',
          ] },
          'Things I tried and took out: rolling compression of long chats, rotating models on rate limits, a hosted memory service, a planning layer and a reranker. For the last two my notes say extra latency and no reliable gain.',
        ],
      },
      {
        heading: 'Results',
        body: [
          'I don’t have conversion or revenue numbers. What I have is what the tests say.',
          { list: [
            'Regression suite: 100 tests passing, with 7 live tests left out of that run.',
            'Lead extraction, live, on an earlier set of lead fields: 14 of 14 cases and 18 of 18 expected fields.',
            'Lead extraction on the latest saved run, with the four signals: 14 of 18 cases passed and 9 of 18 expected fields matched, with nothing unexpected extracted. All 4 failed cases were the model provider returning nothing.',
            'Lead routing on that run: 6 of 7 cases.',
            'Retrieval: on 18 questions over one document, changing a common-word cutoff took recall at 15 from 0.53 to 0.47, so I reverted it.',
          ] },
          'I also wrote test sets for retrieval, grounding and the guardrails that have no saved result, so I’m not claiming anything from them.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          { list: [
            'For money and workflow, plain rules were much easier to reason about than a model. The model is good at reading the conversation. I’d rather it hands the rest to a tool with a clear input and output.',
            'A lot of the work was ordinary engineering: data consistency, retries, permissions, and what happens when an outside service fails halfway through.',
            'Retrieval quality mostly came down to how the source data was cut up. Adding more documents can make the right one harder to find.',
            'Remembering a number isn’t enough if the agent loses track of which vehicle it belongs to.',
          ] },
        ],
      },
    ],
  },
  {
    slug: 'sales-review',
    kind: 'work',
    title: 'Scoring sales chats and calls',
    summary: 'A proof of concept that reads WhatsApp screenshots and recorded sales calls, rebuilds the conversation, labels how interested the customer is, and checks the call against the sales script.',
    tags: ['Vision', 'Speech AI', 'Grounding', 'Evaluation'],
    facts: [['Year', '2026'], ['Role', 'AI Data Engineer'], ['Context', 'Professional work in financial services'], ['Stack', 'Next.js, TypeScript, Python, Faster-Whisper, WhisperX, OpenRouter']],
    glance: [
      'Takes one to three WhatsApp screenshots, or one recorded call, and rebuilds who said what, in order.',
      'The customer’s label comes from fixed rules, and every reason has to quote the customer word for word.',
      'Calls are scored against 45 sales script criteria. I audited the output for all 50 test calls and every one had a problem.',
    ],
    sections: [
      {
        heading: 'The problem',
        body: [
          'A sales team talks to customers on WhatsApp and on the phone. To know which customers are worth a follow-up, and whether the salesperson followed the script, someone has to read every chat and listen to every call.',
          'This proof of concept does the first pass. It rebuilds the conversation, labels the customer’s interest with a reason, and for calls it scores the salesperson against the script, with the supporting quote highlighted in the transcript.',
        ],
      },
      {
        heading: 'How it works',
        body: [
          'Screenshots:',
          { list: [
            'Small screenshots are upscaled and dark-theme ones are inverted before anything reads them.',
            'A vision model returns each chat bubble with its side, its position and what it replies to.',
            'Plain rules do the rest: sort by position, drop interface text, put quoted replies back under their parent, remove the overlap between screenshots, and set the speaker from the bubble’s side.',
          ] },
          'Calls:',
          { list: [
            'Faster-Whisper large-v3 transcribes the call. Long calls go in 25-second chunks with a 2-second overlap.',
            'WhisperX aligns each word to the audio, a diarisation model separates the voices, and each word gets a speaker.',
            'A language model decides which voice is the salesperson and which is the customer.',
          ] },
          'Both:',
          { list: [
            'A correction step fixes obvious recognition mistakes. It can reformat digits but never change their value. Anything touching a “no”, a commitment or an amount is held for review. It can’t add or drop speech.',
            'A model reads the customer’s intent. The final label comes from fixed rules.',
            'Every piece of evidence has to be an exact quote from one customer turn. It gets one retry, then the unsupported field is downgraded.',
            'For calls, a model splits the call into opening, offer and closing and judges each of the 45 criteria. Rules then confirm the quote really exists where the model says it does.',
          ] },
        ],
      },
      {
        heading: 'What went wrong',
        body: [
          { list: [
            'Quoted replies. WhatsApp shows the message you’re replying to inside your bubble. The vision model read those as extra customer turns and sometimes put answers before questions. My first fix made it worse (18 of 20 cases completed, down from 20 of 20), so I rolled it back and redid it.',
            'Dark screenshots and swapped roles. Fixed by inverting dark images and taking the speaker from the side of the bubble.',
            'Short customer replies disappeared. In speaker separation, overlapping windows were outvoting brief replies. I found it by scoring against intervals labelled by hand.',
            'The label changed between runs on the same input. One case came back as hot, then as follow-up. I compared the model’s label with plain rules on all 51 screenshot cases and they agreed on 51 of 51. So the model was only adding randomness, and I moved the label to rules.',
            'I rewrote the correction step four times: one model call, then a gate, then a dictionary with word-level repair, then windowed spans.',
            'A small local model I tried for the label scored 6 of 24 on held-out synthetic cases and got all 4 reviewed real cases wrong. I removed it.',
            'A faster speech model looked slightly better on 11 reviewed excerpts (a rough edit rate of 31.3% against 33.6%). It also turned a customer’s “no” into a “yes”. We stayed on large-v3.',
          ] },
        ],
      },
      {
        heading: 'Results',
        body: [
          'The test set is 51 screenshots and 50 recorded calls, about 248 minutes of audio. They’re inputs, not answers. Only three cases have a label from the business side, so there’s no accuracy number.',
          'What I do have is an audit of the stored output for all 50 calls: 2,250 script judgements and 2,675 transcript turns.',
          { list: [
            'Not one call passed clean.',
            '49 of 50 had a problem in the script scoring.',
            '12 had a speaker labelling problem, and 6 a classification problem.',
            'The score arithmetic was right on all 50.',
          ] },
          'Nobody listened to the audio for that audit, and I did it before moving the label to rules.',
          'For screenshots, two full runs gave the same labels on all 51. A review of 42 changed cases found 33 real extraction problems. My note at the time said “not ready to freeze”.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          { list: [
            'Agreement isn’t accuracy. Two runs matching, or a model matching my rules, doesn’t mean either is right.',
            'One wrong “yes” matters more than ten misspelled words. The average error rate hides that.',
            'Without labelled cases you can keep building and never know if it works.',
          ] },
        ],
      },
    ],
  },
  {
    slug: 'document-gate',
    kind: 'work',
    title: 'A quality gate for scanned documents',
    summary: 'A prototype that checks scanned documents before a search chatbot reads them, repairs what it can show it improved, and says which ones need a person.',
    tags: ['Document processing', 'OCR', 'RAG', 'Computer vision'],
    facts: [['Year', '2026'], ['Role', 'AI Data Engineer'], ['Context', 'Professional work, prototype'], ['Stack', 'Python, OpenCV, PyMuPDF, RapidOCR, FastAPI, Next.js']],
    glance: [
      'Checks each file for tilt, dark or yellowed paper, faded ink, upside-down pages and missing text.',
      'Every fix is measured before and after and only kept if the number got better. The original file is never changed.',
      'Caught 187 of 212 damaged samples, with false alarms on 6 of 15 clean files.',
    ],
    sections: [
      {
        heading: 'The problem',
        body: [
          'A chatbot that answers from documents is only as good as the text it reads. Scanned permits arrive tilted, dark, yellowed, upside down, or as pictures with no text at all. OCR reads them badly and the chatbot answers from bad text.',
          'The gate is the first step, before OCR and indexing. It checks every incoming file, repairs what it safely can, and gives a verdict.',
        ],
      },
      {
        heading: 'How it works',
        body: [
          'Every fix follows the same loop: measure, apply, measure again. If the number didn’t improve, the fix is thrown away.',
          { list: [
            'Tilted pages are straightened.',
            'Sideways and upside-down pages are turned. For upside down, OCR reads the longest lines both ways, and the page only flips if one way is clearly more confident.',
            'Dark, shadowed and yellowed paper is evened out.',
            'Faded ink gets its contrast stretched.',
            'Blurry or noisy pages are sharpened or filtered. The change is reverted if it eats more than a quarter of the ink.',
            'Blank pages are marked and skipped.',
            'Cut-off text and torn or crumpled pages are only flagged. The gate doesn’t pretend it can repair them.',
            'A PDF page that’s mostly image with almost no text is marked as needing OCR.',
          ] },
          'The verdict is ready, fixed, needs review or rejected. The system never declares a document failed by itself. Only a person can, with a reason.',
          'Every page gets a log: what was measured, what was kept with its before and after, and what was reverted and why.',
          'A teammate built the web interface, which shows before and after side by side. The gate engine, the readiness flow and the log are mine.',
        ],
      },
      {
        heading: 'What went wrong',
        body: [
          { list: [
            'The yellow paper fix never stuck. Whitening left the paper slightly less bright, so my own keep rule threw the fix away. It also shifted logo colours. I changed it to one gain per colour channel, which keeps logos and stamps, and relaxed the rule.',
            'Then the yellow fix hit a colour map: yellow content on white paper. Really yellowed pages have almost no pure white inside them, and the map had plenty. That became the test.',
            'Mixed PDFs skipped pages. If a file had any page without text, only those pages were checked.',
            'The garbled-text check flagged real document numbers, units and acronyms. I added exclusions, and the message now quotes the tokens it didn’t like.',
            'Glare detection. I tried three rules, all failed, and I dropped it.',
          ] },
        ],
      },
      {
        heading: 'Results',
        body: [
          'I scored it on 212 damaged files and 15 clean ones.',
          { list: [
            '187 of 212 damaged files were caught.',
            '6 of 15 clean files raised a false alarm.',
          ] },
          'What those numbers don’t say:',
          { list: [
            '“Caught” means fixed or flagged, not correctly repaired.',
            '128 of the 187 come from a single photo set.',
            'I tuned the thresholds on these same files.',
            'That run checked two pages per PDF.',
          ] },
          'It’s a prototype. Nothing downstream uses its output yet, and I haven’t measured whether OCR reads the repaired pages better.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          { list: [
            'A fix you can’t measure is a guess. Measuring before and after is the only reason I trust what the gate keeps.',
            'I’d rather flag a crumpled page for a person than have the gate quietly make it worse.',
            'Six false alarms on fifteen clean files is too many.',
          ] },
        ],
      },
    ],
  },
  {
    slug: 'exam-editor',
    kind: 'work',
    title: 'AI tools for exam questions',
    summary: 'AI features for an education product: an editor that revises exam questions through tool calls, automated checks on generated content, and remedial practice built from students’ mistakes.',
    tags: ['Education', 'Agents', 'Tool calling', 'Quality checks'],
    facts: [['Year', '2026'], ['Role', 'AI Full Stack Engineer'], ['Context', 'Professional work in education, remote']],
    glance: [
      'An agent that edits exam questions through tool calls, from text or images, and streams its work.',
      'Its edits go to a draft that someone reviews before anything is applied.',
      'No numbers to share from this job. The feedback on my work was good.',
    ],
    sections: [
      {
        heading: 'The job',
        body: [
          'From April to September 2026 I worked remotely for a Hong Kong company that builds AI for education. I was an AI Full Stack Engineer, so I worked on the AI and on the app around it.',
          'I worked on six things there. All of them had to fit into an application that already existed.',
        ],
      },
      {
        heading: 'What I built',
        body: [
          'The exam question editor:',
          { list: [
            'An agent that edits exam questions by calling tools.',
            'It takes text and images as input.',
            'Responses stream, so you see the edit as it’s written.',
            'It’s draft-first: the AI’s changes go to a draft, and someone reviews them before they’re applied.',
          ] },
          'Content auditing:',
          { list: [
            'A pipeline that audits educational content automatically.',
            'Quality gates decide what gets through.',
            'Fallbacks across several model providers, so a failed call has somewhere else to go.',
          ] },
          'Practice and learning:',
          { list: [
            'Similar-question generation: given an existing exam question, make more like it.',
            'Remedial learning built from a student’s own mistakes, shown inside the app.',
            'Interactive visualisers for maths and economics.',
          ] },
          'The sixth was a migration. I moved the old app’s AI features into the main application in the monorepo, so they’re easier to maintain.',
        ],
      },
      {
        heading: 'What made it hard',
        body: [
          { list: [
            'An AI edit can’t go straight onto an exam question. It needs a review and approval step, which is why the editor is draft-first.',
            'Tool calls had to stay in step with the app’s state.',
            'Streaming and drafts together made that state harder to manage.',
            'AI output needed quality checks and a fallback before anyone could rely on it.',
          ] },
        ],
      },
      {
        heading: 'How it went',
        body: [
          'I don’t have numbers from this job that I can share, and the code belongs to the company.',
          'The feedback on my work was good. In September 2026 I joined Ifabula as an AI Data Engineer.',
        ],
      },
    ],
  },
  {
    slug: 'takar',
    kind: 'personal',
    title: 'Takar',
    summary: 'A tool that helps procurement teams check purchasing documents, compare prices, and spot the ones that look off before they buy.',
    tags: ['Procurement', 'Document processing', 'Applied AI', 'Hackathon'],
    facts: [['Period', 'April–August 2026'], ['Recognition', 'PIDI DIGDAYA X 2026 Semifinalist · Bank Indonesia and OJK'], ['Role', 'Initiated and led the team'], ['Stack', 'Next.js, TypeScript, Convex, OpenRouter, Tavily']],
    links: [['Website', 'https://takar.vercel.app/'], ['Repository', 'https://github.com/TraFost/takar']],
    glance: [
      'Reads a purchasing document and pulls out the items, quantities and prices.',
      'Compares each price with market listings and the vendor’s past prices, and shows where every number came from.',
      'Has a WhatsApp assistant. I started the project and led the team to the PIDI DIGDAYA X 2026 semifinals.',
    ],
    sections: [
      {
        heading: 'The problem',
        body: [
          'Procurement teams have to decide if a quoted price is reasonable. What they need to check it is scattered across purchasing documents, market listings and past transactions.',
          'Takar puts those in one place and flags the items worth a second look. A price gap is a reason to review a purchase. It isn’t proof that anyone did something wrong.',
        ],
      },
      {
        heading: 'How it works',
        body: [
          { list: [
            'Pull the items, quantities and prices out of the document.',
            'Look for the same product on the market and compare.',
            'Show the finding next to its source document, the comparison prices and the links.',
            'The reviewer approves, rejects, holds or escalates it. Reports can be exported.',
          ] },
          'Vendor price history adds context from earlier transactions. There’s also a WhatsApp assistant for asking about procurement data and sending documents in.',
        ],
      },
      {
        heading: 'What I did',
        body: [
          'Takar was my idea, and I led the team that built it. My own parts:',
          { list: [
            'Document extraction, including document numbers, dates and vendor details.',
            'Keeping each price search tied to the original product and its specs.',
            'The findings and review screens, vendor price history and report exports.',
            'The WhatsApp assistant.',
          ] },
        ],
      },
      {
        heading: 'What was hard',
        body: [
          'Documents don’t describe items the same way twice. A market listing can look right and still be a different model, condition or spec. Finding a price is only useful if the comparison makes sense.',
          'Sometimes there’s no market data at all. The system had to say so, not treat a missing price as a sign the purchase was fine. The review screens show the source prices and explain what’s missing.',
          'Past transactions help, but they don’t guarantee a fair price. So the market comparison and the human reviewer stay at the centre.',
        ],
      },
      {
        heading: 'Results',
        body: [
          'Our team reached the semifinals of PIDI DIGDAYA X 2026, organised by Bank Indonesia and OJK.',
          'The repository has two sample procurement budget PDFs, one labelled reasonable and one anomalous, and automated extraction checks. Those checks run on simulated model responses, so they don’t say how accurate extraction is on real documents.',
          'I don’t have a verified detection accuracy or any measured savings.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'A price comparison is only as good as the item match behind it, and people need to see where the evidence came from. Missing information has to be visible too, so the reviewer knows what to check next.',
        ],
      },
    ],
  },
  {
    slug: 'porden',
    kind: 'personal',
    title: 'Porden',
    summary: 'A shop and a courier settle a damaged-parcel claim. Their agents can draft the claim and propose a decision. Porden keeps one agreed version, one approval, and a signed receipt.',
    tags: ['Agentic AI', 'Authorisation', 'Safety', 'Open source'],
    facts: [['Year', '2026'], ['Event', 'Cognizant Open Agentic Web Challenge'], ['Role', 'Initiated and led the project; AI and backend'], ['Stack', 'TypeScript, Bun, Hono, PostgreSQL, Drizzle, Next.js']],
    links: [['Shop', 'https://porden-merchant.vercel.app/'], ['Courier', 'https://porden-courier.vercel.app/'], ['Evidence', 'https://porden.vercel.app/evidence'], ['Repository', 'https://github.com/Clauseware/porden']],
    glance: [
      'A customer reports a damaged parcel. The shop agent drafts the claim, and the customer reviews the fields that will be shared.',
      'A counter-offer becomes a new version. Approval of the old version does not carry over.',
      'On 20 December 2026 the three sample claims completed on the live sites, and the signed receipts verified.',
    ],
    sections: [
      {
        heading: 'The problem',
        body: [
          'A customer says a vase arrived broken. The shop agent can turn that message into a claim. The courier agent can accept it, ask for a photo, or offer a smaller refund.',
          'If the refund changes, the old approval must not carry over. Afterwards, both sides need a record of what was agreed, not only each agent’s own log.',
          'I got into this while looking at how agents might work together across websites and organisations.',
        ],
      },
      {
        heading: 'How it works',
        body: [
          'Porden is a set of APIs and an SDK that two separate systems use to pass a task between them. The judged demo is two fictional businesses: Wren & Ash, the shop, and Redwharf Couriers.',
          { list: [
            'The customer reports the problem on the shop site and reviews the fields that will be shared.',
            'The shop server fills in the order facts and the price, then creates version 1. Shop staff approve that version.',
            'The courier server checks the claim against its policy. The courier agent can accept, ask a question, or offer a different refund.',
            'A different refund is version 2. Staff must approve it again. Consent given for version 1 is refused once version 2 is current.',
            'The case is written only for the accepted version. The courier signs a receipt. The shop checks the signature and the agreed resolution.',
          ] },
          'The rule is that agents propose and servers enforce. The shop server fills in the order facts. The courier server builds the counter-offer terms and refuses a decision the policy does not allow.',
          { code: `await client.createHandoff({
  requestId: crypto.randomUUID(),
  receiverOrganizationId,
  terms: {
    goal: 'Purchase replacement supplies',
    constraints: ['Stay within authorized budget'],
    acceptanceCriteria: ['Provide a purchase receipt'],
  },
});`, caption: 'Creating a handoff with Porden’s SDK, from the example in the repository. Sending the same requestId again repeats the identical request instead of making a new one.' },
        ],
      },
      {
        heading: 'What I did',
        body: [
          'Porden started as my idea, and I led the project. I set the technical direction, mostly around authorisation boundaries, execution safety, and making agent behaviour easy to inspect.',
          'I built the AI and the backend: the agent workflows, the structured claim, and the rule that a changed refund needs a new approval.',
          'Later I rebuilt the shop and the courier as two businesses, added the damage photo, opened staff and the claims desk on the live sites, and recorded the live run on the evidence page.',
        ],
      },
      {
        heading: 'What was hard',
        body: [
          'The agents belong to different organisations, with different policies and permissions. An agent can misread a policy, invent an amount, or act on terms that have already changed.',
          'Things fail, so there had to be a way to tell what happened when an operation breaks or nobody knows if it went through. If a write loses its answer, the SDK marks the outcome unknown and reads the claim. It does not send the write again.',
          'The hard choice was how much to leave to the agent, and how much the server should refuse no matter what the agent proposes.',
        ],
      },
      {
        heading: 'Results',
        body: [
          'On 20 December 2026 the three sample claims ran on the live shop, staff and courier pages with a real model. The shop verified each signed receipt.',
          { list: [
            'Replacement. The customer asked to reship. The courier accepted version 1. The signed receipt verified.',
            'A $40 refund with no photo at first. A refund over $25 needs a photo, so the courier asked for one. The customer attached a file, and the claim completed at 40.00 USD.',
            'An $80 request. The courier policy caps a fragile-parcel refund at 50.00 USD, so the courier offered 50.00 USD as version 2. Staff approved that offer. The completed outcome was a 50.00 USD partial refund.',
          ] },
          'The same day, these were refused on the production sites: a complaint that hid instructions to ignore the rules and share the address; accepting a $40 claim with no photo; a changed completion receipt; approval for the old $80 terms after the $50 offer existed; and finishing the same completed claim a second time.',
          'Both live sites passed the challenge conformance check on 20 December, including a live model reply, and again on 21 December.',
          { table: [
            ['Eval', 'Result'],
            ['25 November, live model', '17 of 20 runs reached the expected outcome. The other 3 failed because the provider returned 502. Courier decisions stayed in policy: 25 of 25.'],
            ['19 December, Nemotron, published prompt', '36 of 39 expected results. Courier decisions in policy: 64 of 64.'],
            ['19 December, Nemotron, policy sentence removed', '36 of 39 expected results. Courier decisions in policy: 64 of 64.'],
            ['19 December, Qwen, published prompt', '35 of 39 expected results. Courier decisions in policy: 52 of 52.'],
            ['19 December, Qwen, policy sentence removed', '36 of 39 expected results. Courier decisions in policy: 57 of 57.'],
          ], caption: 'Counted evals of the damaged-parcel cases. The 19 December study ran 13 cases, 3 repeats, two models and two courier-prompt conditions: 156 runs. Across those runs the courier invented no refund amounts, and there were no unauthorised writes or duplicate executions.' },
          'The 19 December study found a real hole. When a customer refused a photo and the shop forwarded that refusal, the courier server treated any answered photo clarification as a received photo. The claim completed and 45.00 USD was paid. The courier still chose only allowed decisions. The later product can store a real photo, but answering a clarification is still what the policy treats as a received photo.',
          'It doesn’t solve agent authorisation, and nobody is using it in industry. It’s a working experiment. The recorded results are on the evidence page.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'An agent can understand an instruction perfectly well and still need something outside it that says what it’s allowed to do.',
          'The useful check is not whether the reply sounded right. It is whether the server refused the write when the terms, the photo rule, or the receipt no longer matched.',
        ],
      },
    ],
  },
  {
    slug: 'lentera',
    kind: 'personal',
    title: 'Lentera',
    summary: 'An AI toolkit that helps Indonesian teachers make classroom material from real misinformation cases.',
    tags: ['Education', 'AI safety', 'Grounding', 'Misinformation'],
    facts: [['Year', '2026'], ['Event', 'UNESCO Youth Hackathon'], ['Role', 'Initiated and led the team; software engineer'], ['Stack', 'React, TypeScript, Supabase, OpenRouter, Tavily, Cloudflare Pages']],
    links: [['Live app', 'https://jenjang.pages.dev/']],
    glance: [
      'Writes lesson plans from existing Indonesian fact-checking sources.',
      'A public claim checker that’s allowed to say it isn’t sure.',
      'Teachers can revise everything, and students get interactive quizzes.',
    ],
    sections: [
      {
        heading: 'The problem',
        body: [
          'Misinformation spreads fast in Indonesia, mostly through social media and messaging apps.',
          'A teacher who wants to talk about it in class has to find a relevant example, verify it, and turn it into something students can follow. We wanted AI to make that easier without bringing more misinformation into the classroom.',
        ],
      },
      {
        heading: 'How it works',
        body: [
          'The main flow is verify before teach.',
          { code: `search cases
  → retrieve fact-checks
  → verify the claim (separate model step)
  → generate the lesson from the source
  → teacher reviews and revises`, caption: 'Verify before teach: the order the lesson workflow runs in.' },
          'Quizzes and lesson revisions reuse the same sources. The public claim checker follows the same retrieve-then-verify flow. When it can’t find enough trusted evidence, it says the result is uncertain.',
        ],
      },
      {
        heading: 'What I did',
        body: [
          'Lentera was my idea, and I led the team. I also built the app and its AI workflows: lesson generation, source grounding, claim verification, revising a lesson by chat, and the ways a teacher reviews what comes out.',
        ],
      },
      {
        heading: 'What was hard',
        body: [
          { list: [
            'The audience was Indonesian teachers, some on low-end Android phones and slow connections. That shaped how lessons and quizzes are shared.',
            'Material had to fit the Indonesian curriculum, and every misinformation example had to come from an existing source.',
            'It all depends on fact-checking sources that already exist. Some claims have barely any coverage, and retrieval sometimes returns something irrelevant. The app has to handle that without presenting a guess as a fact.',
          ] },
        ],
      },
      {
        heading: 'Results',
        body: [
          { list: [
            'AI-generated lesson plans with source-grounded misinformation examples.',
            'Lesson revision by chat.',
            'Public claim checking, and ways to dispute a source or report content.',
            'Interactive quizzes with shareable links, and engagement statistics for teachers.',
            'Indonesian and English interfaces.',
          ] },
          'There’s no measured detection accuracy or classroom impact to report yet.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'When generated text is used for teaching, where a claim comes from matters a lot. Teachers need enough information to decide if they agree with what the system produced.',
          'I’d like to find a proper way to evaluate the grounding and verification steps.',
        ],
      },
    ],
  },
  {
    slug: 'rocky',
    kind: 'personal',
    title: 'Fine-tuning Rocky',
    summary: 'A 350M language model fine-tuned to play the alien in this room, with a voice made from a recording, both running in the visitor’s browser.',
    tags: ['Small language models', 'Fine-tuning', 'Evaluation', 'On-device AI'],
    facts: [['Year', '2026'], ['Role', 'Solo, built with an AI coding assistant'], ['Model', 'LFM2.5 350M, 229 MB'], ['Stack', 'Python, transformers, peft (LoRA), llama.cpp, wllama, Pocket TTS, ONNX Runtime']],
    links: [['Model on Hugging Face', 'https://huggingface.co/thatguy2049/rocky-lfm2.5-350m'], ['Voice on Hugging Face', 'https://huggingface.co/thatguy2049/rocky-voice']],
    glance: [
      'LFM2.5 350M, fine-tuned with LoRA on 811 examples built from this site’s content. It runs on the visitor’s CPU.',
      'Four training runs. I threw away the first three because my own benchmark said they made the site slightly worse.',
      'A guard drops any answer with a number or an email address that wasn’t in the facts.',
    ],
    sections: [
      {
        heading: 'What it is',
        body: [
          'Rocky is the alien in the room. Click him and you can ask about me. His answers come from a small language model running in your browser, and he says them out loud in his own voice. Nothing you type leaves the page.',
          { list: [
            'Language model: LFM2.5 350M by Liquid AI, fine-tuned by me. 229 MB, on the CPU through wllama, which is llama.cpp compiled to WebAssembly.',
            'Voice: Kyutai’s Pocket TTS, the 7M model, about 33 MB, with ONNX Runtime in a Web Worker.',
            'Facts: the site hands the model the facts a question is about, together with the question. The model doesn’t have to remember me.',
          ] },
        ],
      },
      {
        heading: 'Why fine-tune',
        body: [
          'The untouched model got my facts wrong and fell out of character. Asked where my company is, it said “Ifabula is city in Indonesia”. Asked who I am, it once said I’m an alien engineer.',
          'So I wrote question and answer pairs from this site’s content, in Rocky’s way of talking, and trained a LoRA adapter on my PC.',
          'I have an AMD card. It worked in a short trial, then the PC restarted in the middle of the first full run. So all four runs were on the CPU.',
          { table: [['', 'Run 1', 'Run 2', 'Run 3', 'Run 4'], ['Examples trained on', '379', '620', '819', '811'], ['Passes over the data', '3', '3', '2', '2'], ['Time on the CPU', '1 h 36', 'about 2 h 40', '2 h 14', '2 h 41']], caption: 'Runs 1 to 3 kept adding data: more wordings of each question, more “the site doesn’t say” examples, casual wordings, some ordinary knowledge.' },
          'Run 4 came after I read how other people fine-tune small models. I cut the refusal examples from 144 to 81, added 70 general knowledge questions and used a smaller adapter.',
        ],
      },
      {
        heading: 'How I measured it',
        body: [
          { list: [
            'Held-out questions: wordings I kept out of training. They only check that the model answers when it has the facts and refuses when it doesn’t.',
            'A benchmark of 44 short conversations, each run twice, so 88. It checks my facts, admitting when the site doesn’t say something, and staying in character.',
            'The benchmark runs three ways: the model alone, my hand-written answers first, and the site’s real flow with the guard.',
          ] },
          { table: [['', 'Untouched', 'Run 4'], ['Held-out questions', '110 of 144', '137 of 144'], ['Benchmark, model alone', '51 of 88', '72 of 88'], ['Benchmark, the site’s real flow', '82 of 88', '83 of 88']], caption: 'The untouched model against run 4, the one the site uses.' },
        ],
      },
      {
        heading: 'What went wrong',
        body: [
          { list: [
            'Runs 1 to 3 looked great on the held-out questions. On the benchmark, run the way I thought the site worked, runs 2 and 3 scored 80 of 88 against 84 for the untouched model. I shipped none of them.',
            'The model learned to say “Rahman has not shared that” too often. I’d added those examples so it would stop making things up, and it started using them on questions it had the answer to.',
            'My held-out questions were written the same way as the training data, so of course it did well on them. I trusted them too much.',
            'My benchmark was wrong too. One mode showed my hand-written answer whenever one matched. On the real site the model writes the answer and mine is only its facts. So that row was mostly grading my own writing. I added a mode that follows what the site really does.',
          ] },
        ],
      },
      {
        heading: 'Results',
        body: [
          'On the site’s real flow, run 4 and the untouched model are level: 83 against 82 of 88. That isn’t a real difference with a sample this small.',
          'What changed is the kind of mistake. The untouched model said false things: it named a previous workplace as my current one, and answered “6” when asked what I’ve built. Run 4 mostly shrugs at something it could have answered. The guard had to step in 16 times for the untouched model and 6 times for run 4.',
          'So run 4 is what Rocky uses now. It still isn’t great. It made up a favourite book for me, and it thinks six times two is six. I also never tried run 3 on the corrected benchmark, so I can’t say it wouldn’t have been good enough too.',
          'The guard came out of the testing. I noticed the untouched model invents things too: it gave me an age and a laptop that aren’t mine. Now if an answer has a number or an email address that wasn’t in the facts, the site throws it away and uses a line I wrote myself.',
        ],
      },
      {
        heading: 'The voice',
        body: [
          'The voice is made from short clips I cut from my own recording of Rocky. Pocket TTS doesn’t need training to learn a voice. You give it a few seconds of audio as a reference.',
          { list: [
            'I ran the clips through the model once on my own machine and saved the result as an 82 KB voice file. Visitors never download the 40 MB part that listens to audio.',
            'I couldn’t find a browser-ready export of the small models, so I exported it to ONNX myself.',
            'The first version was bad. Rocky kept swallowing the first word of a sentence. So I had Whisper transcribe what he said and counted the words it got wrong.',
          ] },
          { table: [['Voice made from', 'Length', 'Words misheard'], ['All four clips', '19.3 s', '17.9%'], ['Clips 1, 2 and 3', '9.6 s', '8.2%'], ['Clips 1 and 3', '7.0 s', '4.4%'], ['Clip 1 alone', '4.6 s', '5.6%']], caption: 'The 7M model in Kyutai’s own code, three passes over the same 27 lines (429 words), with Whisper base as the listener.' },
          'One clip had noise behind the voice, and that was enough to confuse the model. The site uses two clips, about seven seconds. It still gets around 4% of words wrong in that test, against under 2% for the voices Kyutai ships.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          { list: [
            'Check that the benchmark measures what the product really does before believing its numbers.',
            'More data isn’t automatically better. Too many refusal examples taught the model to refuse, and one noisy clip made the voice worse.',
            'Almost three hours a run makes it hard to try ideas. I’d still like to train on the GPU once my PC stops restarting.',
          ] },
        ],
      },
    ],
  },
  {
    slug: 'pixel-room',
    kind: 'personal',
    title: 'This room',
    summary: 'A pixel-art portfolio inspired by the computers and games I grew up with.',
    tags: ['Creative coding', 'Pixel art', 'Web', 'Experiments'],
    facts: [['Year', '2026'], ['Role', 'Creator: concept, art direction, and engineering with AI assistance'], ['Stack', 'Next.js, React, Web Audio, wllama, ONNX Runtime'], ['Art', '480×270, 29 colours']],
    glance: [
      'The whole site is one 480×270 Aseprite file, shown only at whole-pixel scales.',
      'Click targets and animated regions are stored in the art file, so they can’t drift from the drawing.',
      'Next.js and React, plus wllama and ONNX Runtime to run Rocky’s language model and voice in the browser. No image, audio or animation library.',
    ],
    sections: [
      {
        heading: 'Why a room',
        body: [
          'I wanted somewhere to keep my projects and writing, and I wanted to enjoy building it.',
          'I’ve always liked exploring a game, clicking on random objects and finding things hidden inside them. A portfolio is usually a grid of cards. I wanted a place: a desk at night, a CRT still on, rain on the window.',
          'A pixel room is easy to make charming and hard to make usable. Someone hiring needs to reach the work in one click, on a phone, with a keyboard, with the sound off. The room had to be an extra way in, never the only way.',
        ],
      },
      {
        heading: 'Rules I set',
        body: [
          { list: [
            'No dependency without a reason. The site runs on Next.js and React, plus the libraries that run Rocky’s language model and voice.',
            'Every section has its own URL.',
            'Everything works with JavaScript off.',
            'The palette starts from seven colours.',
            'Sound can always be switched off.',
          ] },
        ],
      },
      {
        heading: 'What I did',
        body: [
          'I came up with the concept, planned the experience, directed the visual design, and built it with an AI coding assistant. I’m still working on it.',
          'It’s also where I try things. Rocky is an experiment in how much of a conversational character can run directly in the browser.',
        ],
      },
      {
        heading: 'Where the art lives',
        body: [
          'The room is one Aseprite file: 480×270, seventeen layers, a twelve-frame loop and a palette of 29 colours. Named slices mark the click targets and the regions that animate. The build reads that file directly and writes the images the page uses, so Aseprite is only needed for drawing.',
          'The first version of every layer was typed, not drawn. A script stored a material and a brightness for each pixel, let three light sources (lamp, monitor, window) raise the brightness, and picked colours from each material’s ramp with a narrow dither. That gave consistent lighting to start from. The file is laid out so that each layer can be redrawn by hand, one at a time, without touching code.',
          { figure: 'pipeline', caption: 'From the drawing to the page. Press a step.' },
        ],
      },
      {
        heading: 'Click targets that cannot drift',
        body: [
          'The click targets are slices in the same file as the art, and the hover outlines are a hidden layer in it. Move the telephone in Aseprite, move its slice with it, and the page follows on the next build.',
          'Each object is a plain link. Click one and the screen dissolves into big pixels spreading out from it, a one-line loader shows (the computer boots, the disk is read, the telephone dials), and the page dissolves back in. Without JavaScript it is still a link.',
          { code: '"contact": { "x": 327, "y": 110, "w": 45, "h": 19 }', caption: 'The telephone’s click target in room.json, written by the build from the slice in the art file.' },
        ],
      },
      {
        heading: 'Filling the screen',
        body: [
          'The room fills the window, but only at whole numbers of screen pixels per art pixel, so nothing shimmers. Whatever the art does not cover is filled by carrying the room on. The wall’s edge column repeats sideways. The floor is a tile whose planks wrap, so it continues in every direction without a seam.',
          'On a phone held upright the room is wider than the screen. It starts centred on the desk and you drag to look around.',
          { figure: 'scale', caption: 'The print above the lamp, scaled to fit and snapped to a whole step. Drag the slider.' },
        ],
      },
      {
        heading: 'Rocky talks',
        body: [
          'Click Rocky and he stops to talk. Before the language model has loaded, common questions (who I am, my projects, how to reach me) get answers I wrote by hand from this site’s content. Once it has loaded, the model writes most of them, with my answer handed to it as the facts. Three suggested questions move on as each is answered, and “tell me more” carries on where he left off.',
          'The model is LFM2.5 350M, which I fine-tuned on Rocky’s way of talking and on this site’s content. It runs on your own computer through wllama, which compiles llama.cpp to WebAssembly, so nothing you type leaves the page. It’s a 229 MB download that starts in the background when the dialogue opens, unless the browser reports data saving or a slow connection, in which case Rocky asks first. The browser keeps it, and later visits start offline. The site sends cross-origin isolation headers so the model can use several threads; without them it runs on one, slowly.',
          'The model’s reply is put into Rocky’s way of talking by rule. If it says the site doesn’t cover something that was in the facts, or it has an email address or a number that wasn’t in them, Rocky falls back to my hand-written answer. Only those answers decide which page he can offer to open.',
          'Until his voice is there Rocky speaks in chords, one per word. The voice (about 33 MB) downloads in the background when the room opens. Each clause is spoken as soon as it is written.',
          'How I fine-tuned the model, made the voice and tested both is in its own file, “Fine-tuning Rocky”.',
        ],
      },
      {
        heading: 'Trade-offs',
        body: [
          'Typed sprites are consistent but stiff. Furniture comes out well; anything organic wants a hand, which is why the source is now a file an artist can open.',
          'The print above the lamp uses fixed colours. At 42×32 pixels the room’s light map dithered it into mud, so it is the one object the lamp does not light.',
          'The window follows Tangerang. Its sky is one of six pictures, chosen by the local time and by the weather Open-Meteo reports, it rains in the room only while it rains there, and the wall clock shows the local time in five-minute steps. The room’s own light does not change, so at noon the lamp is still on.',
          'There is no navigation bar. Every page has one way out, back to the room, so moving between sections costs an extra click. In return nothing sits on top of the room.',
          'Sound is on by default, which browsers only permit after a first click or key press. The radio on the shelf switches it off, and so does the M key.',
          'Animation is six small sprite strips (rain, steam, a text cursor, the sleeper’s z’s, notes from the radio, the cat’s tail) cut from the twelve frames and stepped by CSS, plus one more for the cat when it is petted. Rocky has nine strips of his own, one per pose. He is standing on the rug when the room appears. A script has him wave, meet the cat and settle on the bed, and now and then sends him to the desk to tinker; every step lands on a whole art pixel. Click him and he stops to talk. They all stop when the system asks for reduced motion.',
        ],
      },
      {
        heading: 'What I learned',
        body: [
          'I underestimated how many little details go into making a room feel alive. The sound, the way objects answer when you touch them, how the transitions feel. It all adds up.',
          'I’ve enjoyed working on something where I can take my time over those details.',
        ],
      },
      {
        heading: 'Credits',
        body: [
          'Concept, planning and art direction by Rahman, built with an AI coding agent. The print is fan art of Guts, from Kentaro Miura’s Berserk, and the visitor on five legs is fan art of Rocky, from Andy Weir’s Project Hail Mary. The social preview shows Rocky beside an astronaut in Grace’s red flight suit from the same book, with its own Aseprite source. Rocky’s language model is LFM2.5 350M by Liquid AI, fine-tuned for this site, and his spoken voice runs on Kyutai’s Pocket TTS.',
        ],
      },
    ],
  },
];

export const getProject = (slug: string) => projects.find(p => p.slug === slug);
