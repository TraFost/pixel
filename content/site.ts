export const site = {
  name: 'Rahman',
  fullName: 'Rahman Nurudin',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://rmnnrdn.vercel.app',
  description: 'A little corner of the internet where I keep the things I’ve built, things I’ve learned, and experiments I’m still figuring out.',
  card: { title: 'Rahman’s room', description: 'Work, experiments, and other things I’ve been curious about.' },
  role: 'Software Engineer, currently working on AI',
  headline: 'I build things with computers. These days, most of them involve AI.', // Screen readers and search only.
  location: 'Tangerang, Indonesia',
  availability: 'I’m working as an AI Data Engineer at the moment, but I’m always happy to talk about interesting projects, engineering, and AI.',

  email: 'rahwisdilfiqrak@gmail.com',
  github: 'https://github.com/TraFost',
  linkedin: 'https://linkedin.com/in/rahmannrdn',
  cv: '', // '/cv.pdf' once the file is in public/

  about: [
    'Hey, I’m Rahman. I’m a software engineer from Indonesia, currently working on applied AI.',
    'I’ve been around computers for as long as I can remember, and somehow I ended up making a living out of it.',
    'I’ve been playing around with computers since I was around four years old. I remember playing The Sims and The Sims 2, figuring out how to install things on my own, and spending hours trying to understand how stuff worked.',
    'I had no idea back then that I’d eventually become a software engineer.',
    'After graduating from vocational school in 2020, I spent almost two years working in manufacturing. I was also studying for my degree in Informatics Engineering while working. Most of my university classes were on Sundays.',
    'Eventually, I decided to take programming more seriously. I joined a bootcamp in late 2022 and got my first developer job in April 2023.',
    'Since then, I’ve worked on quite a variety of things. Healthcare applications, point-of-sale systems, real-time communication, backend services, educational platforms, and eventually AI.',
    'I graduated from university in October 2025 with a GPA of 3.70. Balancing work and university for those years was exhausting, but I’m glad I went through it.',
    'Right now, I’m working as an AI Data Engineer. Most of my work involves figuring out how to make AI systems useful and reliable enough to work in production. Recently, I’ve spent quite a lot of time dealing with speech recognition, speaker attribution, retrieval, and agents.',
    'One thing I’ve become increasingly interested in is understanding why these systems fail. It’s easy to get an impressive result from a model once. Things get a lot more interesting when you have to reproduce that result across different inputs, environments, and users.',
    'Outside of work, I enjoy building random things. Sometimes it’s a hackathon project, sometimes it’s an experiment with a model I found on Hugging Face, and sometimes it’s a pixel-art room with an unnecessarily complicated chatbot living inside it.',
    'I’m also interested in AI evaluation and safety. There’s still a lot I want to learn about both, especially how we can evaluate systems more rigorously and understand their limitations.',
    'Eventually, I’d love to work abroad, experience a different environment, and learn from people who approach engineering differently.',
    'For now, I’m here, building stuff and figuring things out along the way.',
  ],

};

export const skills: [group: string, items: string[]][] = [
  ['Applied AI', ['LLM applications', 'Agentic workflows', 'Tool calling', 'Retrieval-augmented generation', 'Model benchmarking', 'Structured outputs']],
  ['Speech AI', ['Automatic speech recognition', 'Voice activity detection', 'Speaker diarisation', 'Word-level alignment', 'Whisper and WhisperX']],
  ['Software engineering', ['TypeScript', 'JavaScript', 'Python', 'SQL', 'React', 'Next.js', 'Node.js', 'Bun', 'Hono', 'NestJS']],
  ['Infrastructure', ['PostgreSQL', 'Redis', 'Docker', 'Supabase', 'GCP', 'AWS', 'CI/CD']],
  ['Still experimenting', ['Small language models', 'Local speech synthesis']],
];

// The About timeline, oldest first.
export const timeline: { when: string; title: string; text: string }[] = [
  { when: '2006', title: 'My first encounter with computers', text: 'I started using computers when I was around four years old. Most of my early memories involve playing games, particularly The Sims, and trying to install software by myself. I was fascinated by how much you could do with a computer.' },
  { when: '2020', title: 'Life after vocational school', text: 'I graduated from vocational school and started working in manufacturing. I spent almost two years there before making the move into software engineering.' },
  { when: '2021', title: 'University', text: 'Started studying Informatics Engineering at Universitas Muhammadiyah Tangerang while working. I attended employee-class lectures, mostly on Sundays.' },
  { when: '2022', title: 'Taking programming seriously', text: 'Joined a full-stack development bootcamp in December. This was when I started learning web development in a more structured way.' },
  { when: '2023', title: 'My first developer job', text: 'Joined Healstation Indonesia as a frontend developer. I worked on healthcare, POS, and CMS applications for Korean clients. It was my first experience building software that people depended on outside of a classroom.' },
  { when: '2024', title: 'Working with an international team', text: 'Joined Ubersnap, a Singapore-based company. I spent more time working on frontend performance, caching, asynchronous operations, and maintaining an existing production application.' },
  { when: '2025', title: 'Moving deeper into backend engineering', text: 'Worked at Wong Makmur Sejati, building APIs, real-time communication, scheduling systems, and background jobs. I also graduated from university in October and kept working on independent engineering projects.' },
  {
    when: '2026',
    title: 'Working on AI',
    text: 'Joined the Applied Artificial Intelligence Laboratory, a Hong Kong-based company, as an AI Full-Stack Engineer. I worked on AI-powered educational applications, agentic editing workflows, and automated content quality checks. In September, I joined Ifabula as a Data AI Engineer, where I began working on AI agents for financial services, retrieval systems, speech processing, and investigating reliability issues in production AI systems.'
  },
  {
    when: '2026',
    title: 'Building things outside work',
    text: 'Built Takar with my team for PIDI DIGDAYA X, a national competition organized by Bank Indonesia and OJK, where we reached the semifinals. I also worked on Lentera for the UNESCO Youth Hackathon and Porden for the Cognizant Open Agentic Web Challenge. These projects gave me the opportunity to explore procurement transparency, media literacy, and how independent AI agents can work together across organizations.'
  },
  {
    when: '2026',
    title: 'Putting myself out there',
    text: 'Applied to the Apple Developer Academy in Batam but didn’t get accepted. Later that year, I got accepted into Fydemy, an entrepreneurship program where I had the opportunity to connect with aspiring founders from different countries. I spent much of the year exploring opportunities beyond my full-time job, dealing with rejections, and figuring out what I wanted for my future. Working and living abroad remains something I hope to achieve someday.'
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
