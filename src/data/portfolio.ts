export type Project = {
  id: 'schedule' | 'discord' | 'rps'
  number: string
  title: string
  type: string
  role: string
  category: string
  description: string
  highlights: string[]
  tags: string[]
  demoUrl?: string
  hasResearchPaper?: boolean
  featured?: boolean
}

export type ExperienceItem = {
  role: string
  organization: string
  location: string
  period: string
  type: string
  summary: string[]
}

export type EducationItem = {
  degree: string
  institution: string
  location: string
  period: string
  honors: string
}

export type CertificationItem = {
  title: string
  issuer: string
  year: string
}

export const projects: Project[] = [
  {
    id: 'schedule',
    number: '01',
    title: 'Class Scheduling System',
    type: 'Thesis Project',
    role: 'Backend Developer',
    category: 'ACADEMIC · 2026',
    description:
      'A web-based automated class scheduling system built for Ateneo de Naga University’s College of Science, Engineering, and Architecture. Combines a relational MySQL datastore with Answer Set Programming (Clingo) and Linear Programming (PuLP/HiGHS) to generate conflict-free timetables under strict institutional constraints.',
    highlights: [
      'Zero hard-constraint violations across evaluated runs',
      '14× faster schedule generation with ASP vs. LP solver',
      'Dual-tier hybrid validator for comparing historical schedules',
    ],
    tags: ['Python', 'FastAPI', 'MySQL', 'Answer Set Programming', 'Linear Programming'],
    hasResearchPaper: true,
    featured: true,
  },
  {
    id: 'discord',
    number: '02',
    title: 'AI Companion Discord Bot',
    type: 'Personal Project',
    role: 'AI Chatbot Developer',
    category: 'AI · DISCORD',
    description:
      'A conversational AI bot for Discord powered by Qwen 2.5 through Ollama. Delivers technical explanations, code examples, and playful replies with persistent JSON memory, per-server rate limits, admin controls, and regex-based prompt moderation.',
    highlights: [
      'Local LLM inference via Ollama & Qwen 2.5',
      'Persistent context memory with per-server controls',
    ],
    tags: ['Python', 'Ollama', 'Qwen 2.5', 'Moderation', 'Persistent Memory'],
  },
  {
    id: 'rps',
    number: '03',
    title: 'Project: RPS RPG',
    type: 'Personal Game Project',
    role: 'Game Developer',
    category: 'GODOT · GAME DEV',
    description:
      'A browser-playable tactical duel RPG built around rock-paper-scissors combat and a weave-in skill card system. Developed in Godot Engine with AI-assisted workflows and exported to WebAssembly for instant browser play.',
    highlights: [
      '3 of 8 planned duels playable, each featuring unique boss gimmicks with shops in between',
      '8 skill cards available to use and unlock across duels',
      'NOTE: AI-generated assets are placeholders, not final assets, and may change throughout development.',
    ],
    tags: ['Godot', 'WebAssembly', 'HTML5', 'GDScript', 'Game Design'],
    demoUrl: 'projects/RPS-RPG/RPS-RPG.html',
  },
]

export const experiences: ExperienceItem[] = [
  {
    role: 'Software Engineer – AI Trainer',
    organization: 'DataAnnotation',
    location: 'Remote',
    period: 'November 2026 – Present',
    type: 'Freelance',
    summary: [
      'Contributed to software engineering-related AI training tasks involving programming, code evaluation, and software quality assessment.',
    ],
  },
  {
    role: 'Information Technology Support Intern',
    organization: 'Department of Information and Communications Technology (Region V)',
    location: 'Camaligan, Camarines Sur',
    period: 'June 2025 – July 2025',
    type: 'Internship',
    summary: [
      'Assisted in troubleshooting and resolving user-reported technical concerns.',
      'Supported the maintenance and operation of government digital services.',
      'Monitored network services and system availability of free public Wi-Fi sites.',
      'Prepared technical documentation and operational reports.',
    ],
  },
]

export const education: EducationItem = {
  degree: 'Bachelor of Science in Computer Engineering',
  institution: 'Ateneo de Naga University (ADNU)',
  location: 'Naga City, Camarines Sur',
  period: 'May 2026',
  honors: 'Honorable Mention',
}

export const certifications: CertificationItem[] = [
  { title: 'C++ Essentials', issuer: 'Cisco Networking Academy', year: '2026' },
  { title: 'Data Analytics Essentials', issuer: 'Cisco Networking Academy', year: '2026' },
  { title: 'Certified Data Center Technician', issuer: 'East West IESI', year: '2025' },
  { title: 'Cybersecurity Essentials', issuer: 'Cisco Networking Academy', year: '2025' },
  { title: 'NDG Linux Unhatched and Essentials', issuer: 'Cisco Networking Academy', year: '2024' },
  { title: 'Introduction to Cybersecurity', issuer: 'Cisco Networking Academy', year: '2024' },
  { title: 'Programming Essentials in Python (PCAP)', issuer: 'Cisco Networking Academy', year: '2023' },
]

export const skills = [
  {
    number: '01',
    category: 'Backend',
    items: ['Python', 'C++', 'Java', 'Node.js', 'Kotlin'],
  },
  {
    number: '02',
    category: 'Frontend',
    items: ['React', 'TypeScript', 'JavaScript', 'HTML & CSS', 'Tailwind CSS'],
  },
  {
    number: '03',
    category: 'Database & Systems',
    items: ['MySQL', 'Windows', 'Linux (Ubuntu)'],
  },
  {
    number: '04',
    category: 'Developer & AI Tools',
    items: ['Git', 'GitHub', 'GitLab', 'Docker', 'VS Code', 'Vite', 'Ollama', 'GitHub Copilot', 'Antigravity'],
  },
  {
    number: '05',
    category: 'Technical Skills',
    items: ['Troubleshooting', 'Debugging', 'Software Testing', 'Data Analysis', 'User Support'],
  },
  {
    number: '06',
    category: 'Soft Skills',
    items: ['Problem-Solving', 'Time Management', 'Continuous Learning', 'Adaptability'],
  },
]
