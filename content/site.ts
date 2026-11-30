export const site = {
  name: 'Rahman',
  fullName: 'Rahman Nurudin',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://rmnnrdn.vercel.app',
  description: 'Software engineering and applied AI projects by Rahman Nurudin, a Data AI Engineer at Ifabula based in Tangerang, Indonesia.',
  card: { title: 'Rahman’s room', description: 'Software projects, technical notes, and experiments in applied AI.' },
  role: 'Software engineer · Applied AI',
  headline: 'Rahman Nurudin is a software engineer based in Tangerang, Indonesia, currently working as a Data AI Engineer at Ifabula.', // Screen readers and search only.
  location: 'Tangerang, Indonesia',
  availability: 'I’m currently a Data AI Engineer at Ifabula. Get in touch to talk about software engineering, applied AI, or independent projects.',

  email: 'rahwisdilfiqrak@gmail.com',
  github: 'https://github.com/TraFost',
  linkedin: 'https://linkedin.com/in/rahmannrdn',
  cv: '', // '/cv.pdf' once the file is in public/

  about: [
    'I’m Rahman Nurudin, a software engineer based in Tangerang, Indonesia, currently working as a Data AI Engineer at Ifabula.',
    'My background spans frontend and backend engineering across healthcare, retail, education, and financial services. I’ve worked on application interfaces, frontend performance, APIs, real-time communication, and background jobs. Before Ifabula, my work at the Applied Artificial Intelligence Laboratory included educational applications, agentic editing workflows, and automated content quality checks.',
    'At Ifabula, I work on AI agents, retrieval systems, and production reliability. For a sales assistant, that has involved building tools, connecting product knowledge, maintaining customer context, and integrating backend workflows. I’ve also written evaluation cases to check how the agent behaves across different conversation scenarios.',
    'My speech processing work includes investigating Indonesian meeting transcription and speaker attribution. I’ve compared recognition models, experimented with speech segmentation and word-level alignment, and debugged incorrect speakers and timestamps. I’m interested in how those errors affect the systems that use the transcript afterwards.',
    'I’m particularly interested in AI evaluation, safety, and understanding how AI systems behave in real-world environments. I’m still learning how to evaluate them more rigorously. Outside work, I build independent software projects and experiment with small language models and local speech synthesis, including the characters in this room.',
  ],

  // What the sleeper and Rocky say about Rahman: the About page and the timeline, retold in the third person.
  bio: {
    who: 'Rahman Nurudin is a software engineer based in Tangerang, Indonesia, currently working as a Data AI Engineer at Ifabula.',
    work: 'He joined Ifabula in September 2026 as a Data AI Engineer, working on agents for financial services, retrieval systems, speech processing, and production reliability issues. His agent work includes tools, product knowledge retrieval, customer context, backend workflows, and conversation evaluation cases. His speech work includes Indonesian meeting transcription, speaker attribution, model comparisons, segmentation, and word-level alignment experiments. Earlier in 2026, he was an AI Full-Stack Engineer at the Applied Artificial Intelligence Laboratory, a Hong Kong-based company, working on educational applications, agentic editing workflows, and automated content quality checks. His frontend and backend engineering experience spans healthcare, retail, education, and financial services.',
    path: 'He started using computers at around four, playing The Sims and The Sims 2 and installing software himself. After vocational school in 2020, he worked in manufacturing for almost two years. He joined a full-stack development bootcamp in December 2022 and got his first developer job in April 2023 at Healstation Indonesia. He later worked at Ubersnap in 2024, Wong Makmur Sejati in 2025, and the Applied Artificial Intelligence Laboratory and Ifabula in 2026.',
    study: 'He studied Informatics Engineering at Universitas Muhammadiyah Tangerang while working full-time, mostly in Sunday classes. He graduated in October 2025 with a GPA of 3.70.',
    interests: 'He is interested in AI evaluation, safety, and understanding how AI systems behave in real-world environments. He is learning more about evaluation methods and safety, and experiments with small language models and local speech synthesis. Outside work, he builds independent software projects and enters hackathons.',
    room: 'He wanted a portfolio that feels like exploring a computer game and a place to keep his projects, technical notes, and experiments.',
  },
};

export const skills: [group: string, items: string[]][] = [
  ['Applied AI', ['LLM applications', 'Agent workflows', 'Tool calling', 'Retrieval-augmented generation', 'Structured outputs']],
  ['AI evaluation', ['Model benchmarking', 'Transcription accuracy analysis', 'Production failure analysis']],
  ['Speech processing', ['Automatic speech recognition', 'Speaker attribution', 'Voice activity detection', 'Speaker diarisation', 'Word-level alignment', 'Whisper', 'WhisperX']],
  ['Software engineering', ['TypeScript', 'JavaScript', 'Python', 'SQL', 'React', 'Next.js', 'Node.js', 'Bun', 'Hono', 'NestJS']],
  ['Infrastructure', ['PostgreSQL', 'Redis', 'Docker', 'Supabase', 'GCP', 'AWS', 'CI/CD']],
  ['Currently exploring', ['AI evaluation methods', 'AI safety', 'Small language models', 'Local speech synthesis']],
];

// The About timeline, oldest first.
export const timeline: { when: string; title: string; text: string }[] = [
  { when: '2006', title: 'First computers', text: 'Started using computers at around four, playing The Sims and The Sims 2 and learning to install software myself.' },
  { when: '2020', title: 'Vocational school and manufacturing', text: 'Graduated from vocational school and started working in manufacturing, where I spent almost two years.' },
  { when: '2021', title: 'University alongside work', text: 'Started studying Informatics Engineering at Universitas Muhammadiyah Tangerang while working full-time, with most classes on Sundays.' },
  { when: '2022', title: 'Full-stack development bootcamp', text: 'Joined a full-stack development bootcamp in December.' },
  { when: '2023', title: 'First developer job: Healstation Indonesia', text: 'Joined Healstation Indonesia in April as a frontend developer, working on healthcare, point-of-sale, and content management applications for Korean clients.' },
  { when: '2024', title: 'Frontend engineering at Ubersnap', text: 'Joined Ubersnap, a Singapore-based company. Worked on frontend performance, caching, asynchronous operations, and maintaining a production application.' },
  { when: '2025', title: 'Backend engineering and graduation', text: 'Worked at Wong Makmur Sejati, building APIs, real-time communication, scheduling systems, and background jobs. Graduated from university in October with a GPA of 3.70 and continued working on independent projects.' },
  {
    when: '2026',
    title: 'Applied AI: education and financial services',
    text: 'Joined the Applied Artificial Intelligence Laboratory, a Hong Kong-based company, as an AI Full-Stack Engineer. Worked on AI-powered educational applications, agentic editing workflows, and automated content quality checks. In September, joined Ifabula as a Data AI Engineer, working on agents for financial services, retrieval systems, speech processing, and investigating production reliability issues.'
  },
  {
    when: '2026',
    title: 'Hackathons and independent projects',
    text: 'Built Takar with my team for PIDI DIGDAYA X, a national competition organised by Bank Indonesia and OJK, and reached the semifinals. Worked on Lentera for the UNESCO Youth Hackathon and Porden for the Cognizant Open Agentic Web Challenge.'
  },
  {
    when: '2026',
    title: 'Programmes and applications',
    text: 'Applied to the Apple Developer Academy in Batam and was not accepted. Later in the year, was accepted into Fydemy, an entrepreneurship programme where I met aspiring founders from different countries.'
  },
];

export const sections = [
  { key: 'work', href: '/work', title: 'Work', object: 'the computer', file: 'WORK.EXE', loading: 'Booting WORK.EXE', sfx: 'crt' },
  { key: 'notes', href: '/notes', title: 'Notes', object: 'the floppy disks', file: 'A:\\NOTES', loading: 'Reading disk A:', sfx: 'floppy' },
  { key: 'about', href: '/about', title: 'About', object: 'the notebook', file: 'NOTEBOOK.TXT', loading: 'Opening the notebook', sfx: 'page' },
  { key: 'contact', href: '/contact', title: 'Contact', object: 'the telephone', file: 'TELEPHONE', loading: 'Dialling', sfx: 'dial' },
] as const;

export const tour: { spot?: (typeof sections)[number]['key'] | 'radio' | 'cat'; pan?: true; text: string }[] = [
  { text: 'You made it in out of the rain. This room is the whole site. Let me show you around.' },
  { pan: true, text: 'It is wider than your screen. Drag sideways to look around.' },
  { spot: 'work', text: 'The computer is still on. Click it for the work: projects and case studies.' },
  { spot: 'notes', text: 'The floppy disks are the notes. Short technical write-ups, one per disk.' },
  { spot: 'about', text: 'The notebook is the about page.' },
  { spot: 'contact', text: 'The telephone is for getting in touch.' },
  { spot: 'radio', text: 'The radio is playing the rain. Click it to switch the sound off, or back on.' },
  { spot: 'cat', text: 'And that is the cat. It answers when you come near, and it likes being petted.' },
  { text: 'That’s the room. From any page, Back or Esc brings you here. Quietly, please: someone’s asleep.' },
];
