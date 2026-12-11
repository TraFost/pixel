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
    summary: 'Investigating how to make Indonesian meeting transcription more accurate, especially when several people are talking and the recording quality is unpredictable.',
    tags: ['Speech AI', 'ASR', 'Diarisation', 'Evaluation'],
    facts: [['Year', '2026'], ['Role', 'AI Data Engineer'], ['Context', 'Professional work'], ['Stack', 'Python, TypeScript, Whisper, Faster-Whisper, WhisperX, OpenRouter, Docker']],
    glance: [
      'Compared three speech recognition models on real meeting recordings.',
      'Experimented with voice activity detection, speaker diarisation, and word-level alignment.',
      'Investigated transcription errors and how they affect a downstream sales compliance assessment.',
    ],
    sections: [
      {
        heading: 'Problem',
        body: [
          'Getting a transcript from a meeting recording sounds straightforward until you start dealing with actual conversations.',
          'People interrupt each other, switch between Indonesian and English, speak away from their microphones, and sometimes share the same audio input. Background noise makes things even more complicated.',
          'The transcript was also being used by another AI system to assess whether certain sales procedures had been followed. A missing sentence or a wrongly attributed speaker could change the final assessment.',
        ],
      },
      {
        heading: 'Constraints',
        body: [
          'The system had to handle Indonesian conversations with occasional English terminology. Audio quality varied between meetings, and the recordings we had were imperfect.',
          'We also had to think about processing cost, latency, and how much complexity we were adding to the pipeline.',
        ],
      },
      {
        heading: 'Architecture',
        body: [
          'The processing flow collects meeting audio, finds the parts with speech, transcribes them, and ties the resulting text to speakers and timestamps.',
          'I explored approaches involving voice activity detection to find speech, automatic speech recognition for the transcript, speaker diarisation to find speaker changes, forced alignment for more precise word timestamps, and the downstream step that runs the sales compliance assessment.',
          { code: `audio capture
  → speech segmentation
  → transcription
  → speaker attribution and alignment
  → downstream assessment`, caption: 'A conceptual processing flow. These pieces were tried in separate experiments; this is not one finished production architecture.' },
        ],
      },
      {
        heading: 'My part',
        body: [
          'I investigated transcription quality, compared models, worked on speech segmentation and alignment experiments, and debugged cases where speakers or timestamps came out wrong.',
          'I replayed actual Google Meet recordings through different speech recognition models, completing 71 successful API requests during the comparison.',
          'I also investigated speech being assigned to the wrong meeting participant, several speech segments being combined into long recordings, timing differences between audio and speaker detection, and missing recordings or transcription results.',
          'I changed the batch processing to preserve the boundaries between separate speech clips and map transcript timestamps back to the original recording. I also worked on assigning transcripts to the participant associated with an audio channel, rather than relying only on a changing speaker indicator.',
        ],
      },
      {
        heading: 'Trade-offs',
        body: [
          'A more accurate model can cost more to run. Smaller audio segments make processing easier, but they can also remove context the model needs to recognise a sentence correctly.',
          'Diarisation adds another layer of uncertainty, particularly when several speakers come through the same microphone.',
          'A lot of the work was figuring out which component was responsible for a particular error before deciding what to change.',
        ],
      },
      {
        heading: 'Results',
        body: [
          'I compared Whisper large-v3-turbo, Deepgram Nova-3 and ElevenLabs Scribe v2 using actual Google Meet recordings. For the first comparison, I used a transcript reviewed by a meeting participant.',
          'I counted words each model got wrong, missed, or added incorrectly. The original scorer used 458 words after cleaning the text and splitting it into words. Word accuracy here means 100% minus the word error rate: the number of errors divided by the number of reference words.',
          { table: [['Model', 'Word error rate', 'Word accuracy'], ['Whisper large-v3-turbo', '46.5%', '53.5%'], ['Deepgram Nova-3', '29.7%', '70.3%'], ['ElevenLabs Scribe v2', '1.3%', '98.7%']], caption: 'Original strict scores and their corresponding word accuracy. The reference started from Scribe’s output and included the participant’s corrections, so it was not an independent reference.' },
          'The second recording was harder to understand. A blind listening test hid the model names while passages with different outputs were reviewed. The scoring also included passages where the outputs already agreed.',
          { table: [['Model', 'Strict word accuracy', 'Word variants accepted'], ['Whisper large-v3-turbo', '66.3%', '67.5%'], ['Deepgram Nova-3', '69.1%', '71.6%'], ['ElevenLabs Scribe v2', '80.7%', '85.2%']], caption: 'Converted from the original strict and lenient word error rates. The listening review scored 54 passages, including 10 containing only noise, against 243 reference words.' },
          'The ranges come from two scoring rules. Strict scoring compares the cleaned words directly. The more forgiving version treats a fixed list of Indonesian forms, such as “nggak” and “gak” or “tau” and “tahu”, as equivalent. These are differences in scoring, not statistical confidence intervals.',
          'Scribe performed best on the recordings we evaluated. The number of reviewed recordings was limited, and successful API requests are not the same as independently reviewed recordings. These results are not a general verdict on Indonesian speech recognition.',
        ],
      },
      {
        heading: 'Lessons',
        body: [
          'I first thought improving transcription would mostly come down to finding a better model. After working with real recordings, I started paying more attention to the quality of the input, the segmentation, and how the transcript would eventually be used.',
          'A transcript can look perfectly readable and still contain errors that matter to the system downstream.',
          'I’d like to explore more rigorous ways to evaluate these systems.',
        ],
      },
    ],
  },
  {
    slug: 'sales-agent',
    kind: 'work',
    title: 'An automotive sales agent with retrieval',
    summary: 'Building an AI sales assistant that can retrieve product information, calculate financing options, and keep context throughout customer conversations.',
    tags: ['Agents', 'RAG', 'Tool calling', 'Backend'],
    facts: [['Year', '2026'], ['Role', 'AI Data Engineer'], ['Context', 'Professional work in financial services'], ['Stack', 'TypeScript, Bun, PostgreSQL, Redis, OpenRouter, Groq, hybrid RAG']],
    glance: [
      'Five tools for vehicle recommendations, promotions, financing, specifications, and budget-based searches.',
      'Separate general and vehicle-specific customer preferences, used across conversations and in follow-ups.',
      'Deterministic rules for lead scoring, and human approval for selected actions.',
    ],
    sections: [
      {
        heading: 'Problem',
        body: [
          'A sales assistant needs to understand more than the customer’s latest message.',
          'It needs product information, pricing, financing calculations, and previous conversations. Some of its actions also have consequences for the business, particularly when customer information or applications are involved.',
          'The challenge was working out which decisions the model should make and which ones needed explicit application logic.',
        ],
      },
      {
        heading: 'Constraints',
        body: [
          'Product information could change over time. Financial calculations had to be consistent, and customer context had to survive across conversations.',
          'Certain actions needed human review. Model providers could also go down or hit rate limits.',
        ],
      },
      {
        heading: 'Architecture',
        body: [
          'The system combines an LLM-based agent with retrieval, specialised tools, persistent customer memory, and backend workflows.',
          'Product knowledge comes from hybrid retrieval. The agent calls tools when it needs information or a calculation.',
          'Lead scoring and some workflow transitions are explicit application rules. Follow-up jobs run separately from the conversational agent.',
          'Customer memory kept the customer’s name and phone number, general budget, and budgets and preferred financing periods for individual vehicles. This information also supported customer follow-ups.',
          'I used the phone number to find the customer record and link it to a conversation. When the conversation concerned one vehicle, the memory tool could return that vehicle’s preferences together with the general customer details.',
          { code: `                 knowledge retrieval
                          │
   specialised tools ── agent ── customer memory
                          │
     business rules · human review · background jobs`, caption: 'A conceptual view of what the agent is connected to. Not the internal design.' },
        ],
      },
      {
        heading: 'My part',
        body: [
          'I worked on the agent’s tools, retrieval, customer memory, lead scoring, automated follow-ups, fallback between model providers, and backend integration.',
          'I also wrote evaluation cases to see how the agent behaved in different conversation scenarios.',
          'One problem I handled was separating a customer’s general preferences from the details of a particular vehicle. Someone might have a general monthly budget of Rp5 million but only want to spend Rp4 million per month on one vehicle. I stored those preferences separately so one did not replace the other.',
          'I made the memory instructions distinguish a budget stated by the customer from a price or payment produced by a financing calculation. A calculated payment should not become a customer preference just because it appeared in the conversation.',
          'The implementation allowed an existing vehicle preference to be updated or removed. Updating its budget did not require replacing its financing period. For follow-ups, I loaded the saved preferences and the latest application details so the message could refer to what the customer had discussed.',
          'The five vehicle tools covered recommendations, promotions, financing, specifications, and budget-based searches. I also worked on financing calculations, retrieval testing, and follow-up automation.',
        ],
      },
      {
        heading: 'Trade-offs',
        body: [
          'Giving an agent more tools increases what it can do, but it also gives it more chances to pick the wrong tool or do something unexpected.',
          'Retrieval quality depends on how the source information is represented. Adding more documents can make the relevant one harder to find.',
          'For financial calculations and workflow decisions, explicit application logic made the behaviour easier to reason about.',
        ],
      },
      {
        heading: 'Results',
        body: [
          'What got built: five specialised agent tools, four deterministic lead-scoring signals, persistent customer memory, automated follow-up workflows, human review for selected customer application actions, and fallback handling between model providers.',
          'Those are capabilities, not outcomes. I don’t have conversion or revenue figures to share.',
          'During retrieval testing, I investigated electric-vehicle information that existed in the source documents but was not being found. Short terms such as “EV” were dropped from keyword searches, and repeated background text mixed several vehicle records into large chunks. I changed the document processing to keep smaller records with their vehicle details. The saved notes still called for another check of the vehicle searches after reprocessing.',
          'A later validation record reports 100 passing automated tests covering areas including financing, scoring, permissions, and submission review, with seven live tests excluded. The financing test checked that the calculation used the retrieved vehicle price and recognised a payment target that was not met. A separate live lead-extraction evaluation recorded 14 out of 14 cases and 18 out of 18 expected fields, with no unexpected extractions.',
          'Those checks covered different parts of the application at different stages. They do not prove the earlier customer-memory implementation worked across conversations: the memory test document records what to check, but has no saved pass or fail result.',
        ],
      },
      {
        heading: 'Lessons',
        body: [
          'This project made me more interested in the boundary between probabilistic model behaviour and deterministic software.',
          'I spent quite a lot of time on ordinary engineering problems: data consistency, retries, permissions, and what happens when an external service fails halfway through an operation.',
          'The memory work made the scope of a preference important: remembering a number is not enough if the agent loses which vehicle it belongs to.',
        ],
      },
    ],
  },
  {
    slug: 'takar',
    kind: 'personal',
    title: 'Takar',
    summary: 'Helping procurement teams review purchasing documents, compare prices, and inspect potential pricing irregularities before committing to a purchase.',
    tags: ['Procurement', 'Document processing', 'Applied AI', 'Hackathon'],
    facts: [['Period', 'April–August 2026'], ['Recognition', 'PIDI DIGDAYA X 2026 Semifinalist · Bank Indonesia and OJK'], ['Context', 'Team project'], ['Stack', 'Next.js, TypeScript, Convex, OpenRouter, Tavily']],
    links: [['Website', 'https://takar.vercel.app/'], ['Repository', 'https://github.com/TraFost/takar']],
    glance: [
      'Extracts purchasing items and compares proposed prices with available market information.',
      'Lets users inspect sources, vendor price history, and findings before making a decision.',
      'Includes a WhatsApp AI assistant. Our team reached the PIDI DIGDAYA X 2026 semifinals.',
    ],
    sections: [
      {
        heading: 'Problem',
        body: [
          'Procurement teams need to decide whether proposed prices are reasonable. The information they need can be spread across purchasing documents, market listings, and previous transactions.',
          'We built Takar to bring that information together and flag items that needed a closer look. A price difference is a reason to review a purchase, not proof of wrongdoing.',
        ],
      },
      {
        heading: 'Constraints',
        body: [
          'Documents do not always describe items consistently. A useful price comparison needs to refer to the right product, including its model and specifications.',
          'Market information is not always available. The system needed to say when it had insufficient data rather than present a missing price as evidence that a purchase was reasonable.',
        ],
      },
      {
        heading: 'Architecture',
        body: [
          'The workflow extracts items, quantities, and prices from a document, looks for market comparisons, and presents findings for review. External market information provides the benchmark; vendor price history gives the reviewer additional context from previous transactions.',
          'Users can inspect the source document, comparison prices, and source links, then approve, reject, hold, or escalate a finding. Reports can be exported for further review.',
          'The WhatsApp assistant provides another way to ask about procurement information and submit documents for analysis.',
        ],
      },
      {
        heading: 'My part',
        body: [
          'I worked on document extraction, including document numbers, dates, and vendor details, and on keeping price searches tied to the original product and its specifications.',
          'I also worked on the findings and review screens, vendor price history, report exports, and the WhatsApp assistant. The review screens made source prices and missing-data explanations available for users to inspect.',
        ],
      },
      {
        heading: 'Trade-offs',
        body: [
          'A market listing can look relevant while describing a different model, condition, or specification. Finding a price is only useful when the comparison itself makes sense.',
          'Previous transactions can provide context, but they are not an independent guarantee of a fair price. We kept external market comparisons and human review central to the workflow.',
        ],
      },
      {
        heading: 'Results',
        body: [
          'The project includes document processing, market price comparisons, findings and review screens, vendor price history, report exports, and a WhatsApp assistant. Our team reached the semifinals of PIDI DIGDAYA X 2026, organised by Bank Indonesia and OJK.',
          'The repository includes two sample procurement budget PDFs, labelled as reasonable and anomalous, and automated extraction checks using example purchasing documents. Those checks use simulated model responses, including purchase-order details and product identity. They do not establish extraction accuracy on real documents.',
          'I do not have a verified detection-accuracy result or measured procurement savings to report.',
        ],
      },
      {
        heading: 'Lessons',
        body: [
          'This work made it clear how much a price comparison depends on identifying the right item and showing where the evidence came from. Missing information also needs to be visible so the person reviewing the purchase can decide what to check next.',
        ],
      },
    ],
  },
  {
    slug: 'porden',
    kind: 'personal',
    title: 'Porden',
    summary: 'Exploring how independent AI agents can hand tasks over to each other while keeping constraints, authorisation, and accountability intact.',
    tags: ['Agentic AI', 'Authorisation', 'Safety', 'Open source'],
    facts: [['Year', '2026'], ['Event', 'Cognizant Open Agentic Web Challenge'], ['Role', 'AI development'], ['Stack', 'TypeScript, Bun, Hono, PostgreSQL, Drizzle, Next.js']],
    links: [['Repository', 'https://github.com/Clauseware/porden'], ['Hackathon', 'https://cognizant-agenticweb.devpost.com/']],
    glance: [
      'Structured task handoffs between independent agents.',
      'Explicit acceptance criteria, versioned terms, and approval requirements.',
      'Signed receipts, and ways to handle execution outcomes nobody is sure about.',
    ],
    sections: [
      {
        heading: 'Problem',
        body: [
          'Imagine an AI agent working for a merchant that needs another agent to arrange a delivery.',
          'The merchant authorises a delivery costing $500. During the handoff, the receiving agent finds out that fulfilling the request would cost $550.',
          'What happens next? Can it go ahead? Who needs to approve the new terms? How do both organisations know what was originally agreed?',
          'I got interested in this while exploring how agents might work together across websites and organisations.',
        ],
      },
      {
        heading: 'Constraints',
        body: [
          'The agents may belong to different organisations, follow different policies, and have different permissions.',
          'The receiving agent needs enough context to understand the task, including its constraints and acceptance criteria. Changes to the agreed terms have to be handled explicitly.',
          'There also has to be a way to understand what happened when an operation fails or its outcome becomes uncertain.',
        ],
      },
      {
        heading: 'Architecture',
        body: [
          'Porden explores these problems with structured handoff packets, explicit lifecycle states, approval records, and signed receipts.',
          'It provides APIs and an SDK that independent systems can use to exchange task information.',
          'The receiving side can inspect the request, restate its understanding, accept or refuse the task, and ask for changes where needed.',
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
        heading: 'My part',
        body: [
          'I was responsible for the AI development side of Porden: the agent workflows, the structured interactions, and how agents read task constraints and respond to changes in a handoff.',
          'I also helped set the technical direction, particularly around authorisation boundaries, execution safety, and making agent behaviour easier to inspect.',
        ],
      },
      {
        heading: 'Trade-offs',
        body: [
          'We wanted it to be useful across different industries, which made it tempting to design something very broad. For the hackathon, we focused on a small set of handoff scenarios that show the underlying problem.',
          'Another challenge was deciding how much responsibility belongs to the agent and how much should be enforced by the protocol and the application.',
        ],
      },
      {
        heading: 'Results',
        body: [
          'The project has structured task proposals, versioned terms and acceptance criteria, approval and refusal, signed execution receipts, and handling for cancellation and uncertain outcomes.',
          'It doesn’t solve agent authorisation, and nobody is using it in industry. It’s a working exploration of the problem.',
        ],
      },
      {
        heading: 'Lessons',
        body: [
          'This project made me curious about how much of agent reliability can be improved through better system design.',
          'An agent may understand an instruction perfectly well and still need something outside it that defines what it is allowed to do.',
          'There’s a lot more I’d like to explore here, especially how to evaluate the way agents behave when instructions change or conflict.',
        ],
      },
    ],
  },
  {
    slug: 'lentera',
    kind: 'personal',
    title: 'Lentera',
    summary: 'An AI-powered media and information literacy toolkit that helps Indonesian teachers make classroom materials from real misinformation cases.',
    tags: ['Education', 'AI safety', 'Grounding', 'Misinformation'],
    facts: [['Year', '2026'], ['Event', 'UNESCO Youth Hackathon'], ['Role', 'Software Engineer'], ['Stack', 'React, TypeScript, Supabase, OpenRouter, Tavily, Cloudflare Pages']],
    links: [['Live app', 'https://jenjang.pages.dev/']],
    glance: [
      'Generates lesson plans from existing Indonesian fact-checking sources.',
      'A public claim checker that is allowed to say it isn’t sure.',
      'Teachers can revise what it generates, and students get interactive quizzes.',
    ],
    sections: [
      {
        heading: 'Problem',
        body: [
          'Misinformation spreads quickly in Indonesia, particularly through social media and messaging apps.',
          'Teachers who want to discuss it in class have to find relevant examples, verify them, and turn them into something students can follow.',
          'We wanted to see how AI could make that easier without bringing more misinformation into the classroom.',
        ],
      },
      {
        heading: 'Constraints',
        body: [
          'The main audience was Indonesian teachers, including people on low-end Android phones and slow connections.',
          'The materials had to fit the Indonesian curriculum, and the misinformation examples had to come from existing sources.',
          'Teachers also needed to be able to check and revise the generated material before sharing it with students.',
        ],
      },
      {
        heading: 'Architecture',
        body: [
          'The main workflow is verify before teach: search for relevant misinformation cases, pull information from fact-checking sources, check the claim in a separate model step, generate the lesson grounded in the retrieved source, then let the teacher review and revise it.',
          'The same grounding is reused when generating quizzes or revising lessons.',
          'The public claim checker follows a similar retrieve-and-verify flow. When it can’t find enough trusted evidence, it says the result is uncertain.',
          { code: `search cases
  → retrieve fact-checks
  → verify the claim (separate model step)
  → generate the lesson from the source
  → teacher reviews and revises`, caption: 'Verify before teach: the order the lesson workflow runs in.' },
        ],
      },
      {
        heading: 'My part',
        body: [
          'I helped build the application and its AI workflows: lesson generation, source grounding, claim verification, conversational revision, and the ways teachers review what comes out.',
        ],
      },
      {
        heading: 'Trade-offs',
        body: [
          'The app depends on the quality and availability of existing fact-checking sources.',
          'Some claims have little coverage, and retrieval can return irrelevant results. The system has to handle those cases without presenting unsupported conclusions as facts.',
          'We also wanted it to stay usable on slow connections, which shaped how lessons and quizzes are shared.',
        ],
      },
      {
        heading: 'Results',
        body: [
          'It has AI-generated lesson plans, source-grounded misinformation examples, conversational lesson revision, public claim checking, ways to dispute a source or report content, interactive quizzes with shareable links, engagement statistics for teachers, and Indonesian and English interfaces.',
          'There is no measured detection accuracy or classroom impact to report yet.',
        ],
      },
      {
        heading: 'Lessons',
        body: [
          'Building Lentera made me think more about what happens when generated information is used for teaching.',
          'Where a claim comes from matters. Teachers also need enough information to decide whether they agree with what the system produced.',
          'I’d like to find ways to evaluate the grounding and verification steps more systematically.',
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
      'Click targets and animated regions are stored in the art file, so they cannot drift from the drawing.',
      'Next.js and React, plus wllama and ONNX Runtime to run Rocky’s language model and voice in the browser. No image, audio or animation library.',
    ],
    sections: [
      {
        heading: 'Problem',
        body: [
          'I wanted somewhere to keep my projects and writing, and I wanted to enjoy building it.',
          'I’ve always liked the feeling of exploring a game, clicking on random objects and finding things hidden inside them. A portfolio is usually a grid of cards. I wanted one that felt like a place: a desk at night, a CRT still on, rain on the window.',
          'A pixel room is easy to make charming and hard to make usable. Someone hiring needs to reach the work in one click, on a phone, with a keyboard, with the sound off. The room had to be an extra way in, never the only way.',
        ],
      },
      {
        heading: 'Constraints',
        body: [
          'No dependency without a reason: the site runs on Next.js and React, and adds the libraries that run Rocky’s language model and voice. Every section has its own URL. Everything works with JavaScript off. The palette starts from seven colours. Sound can always be switched off.',
        ],
      },
      {
        heading: 'My part',
        body: [
          'I came up with the concept, planned the experience, directed the visual design, and built it with an AI coding assistant. The room is an ongoing personal project.',
          'It is also where I try things: Rocky is an experiment in how much of a conversational character can run directly in the browser.',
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
          'Click Rocky and he stops to talk. Until the language model has loaded, common questions (who Rahman is, his projects, how to reach him) get answers written by hand from this site’s own content. Once it has loaded, the model writes most of those answers itself, with the hand-written one given to it as the facts. Three suggested questions move on as each is answered, and “tell me more” carries on where he left off.',
          'Anything else goes to a small language model, LFM2.5 350M, which I fine-tuned on Rocky’s way of talking and on this site’s content, running on the visitor’s own computer through wllama, which compiles llama.cpp to WebAssembly. Nothing typed leaves the page. The model is a 229 MB download. It starts in the background when the dialogue opens, unless the browser reports data saving or a slow connection, in which case Rocky asks first. The browser then keeps it, and later visits start offline. The site sends cross-origin isolation headers so the model can use several threads; without them it runs on one, slowly.',
          'The facts a question is about are added to that question, with an instruction to say Rahman has not shared anything else. The model’s reply is put into Rocky’s way of talking by rule, and stops at the first sentence that says the site does not say or invents a number. A model this small still gets things wrong: if it says the site does not cover something that was in the facts it was given, or its reply has an email address or a number that was not in them, Rocky falls back to the hand-written answer, and only those answers decide which page he can offer to open.',
          'Until his voice is there Rocky speaks in chords, one per word. The voice (about 33 MB) downloads in the background when the room opens, and once it is there he greets and speaks in a voice made from short clips I cut from my own recording of Rocky, with Kyutai’s Pocket TTS: its smallest English models, converted to run with ONNX Runtime in a Web Worker. The clips were turned into a voice once, before publishing, so only the result is downloaded. Each clause is spoken as soon as it is written.',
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
        heading: 'Lessons',
        body: [
          'I underestimated how many little details go into making a room feel alive. The sound, the way objects answer when you touch them, and how the transitions feel all add up.',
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
