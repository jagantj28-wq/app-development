export const RESUME_TEMPLATES = [
  { id: 'executive', name: 'Executive Modern', desc: 'Clean accent header with balanced hierarchy' },
  { id: 'minimal-ats', name: 'FAANG / Minimal ATS', desc: 'Single-column high-density ATS parser friendly' },
  { id: 'creative-studio', name: 'Creative Studio', desc: 'Two-column sidebar with visual skill pills' },
  { id: 'academic', name: 'Academic / Research CV', desc: 'Classic scholarly rules & publication focus' }
];

export const PORTFOLIO_BACKGROUNDS = [
  { id: 'aurora-mesh', name: 'Aurora Mesh', swatch: 'linear-gradient(135deg, #0b1026, #4f46e5, #06b6d4)' },
  { id: 'cyber-grid', name: 'Cyber Constellation', swatch: 'linear-gradient(135deg, #050a14, #0ea5e9)' },
  { id: 'midnight-glass', name: 'Midnight Glass', swatch: 'linear-gradient(135deg, #070b12, #10b981)' },
  { id: 'solaris-warm', name: 'Solaris Warm', swatch: 'linear-gradient(135deg, #1b0f14, #f43f5e, #f59e0b)' },
  { id: 'editorial-paper', name: 'Editorial Paper', swatch: 'linear-gradient(135deg, #faf6ef, #d97706)' },
  { id: 'nordic-slate', name: 'Nordic Slate', swatch: 'linear-gradient(135deg, #eff4fa, #38bdf8)' }
];

export const PORTFOLIO_LAYOUTS = [
  { id: 'spotlight', name: 'Split Spotlight' },
  { id: 'centered', name: 'Centered Minimal' },
  { id: 'terminal', name: 'Tech / Terminal' },
  { id: 'editorial', name: 'Editorial Serif' }
];

export const FONT_PAIRS = [
  { id: 'modern-sans', name: 'Modern Sans (Inter)' },
  { id: 'editorial-serif', name: 'Editorial Serif (Georgia)' },
  { id: 'tech-mono', name: 'Tech Mono Headings' }
];

export const PROMPT_IDEAS = [
  "I'm Maya Patel, a Senior Product Designer with 6 years in B2B SaaS, Figma, Design Systems, and UX Research. Led a checkout redesign increasing conversion 34%.",
  "Hi, I'm Arjun Nair, a final-year B.Tech CS student skilled in React, Node.js, Python, and AI/ML. Built ResQRoute emergency routing app and looking for a Full-Stack Engineer role.",
  "Elena Rostova — Staff Cloud & DevOps Engineer, 8 years AWS, Kubernetes, Terraform, Go, GitHub Actions. Cut cloud spend by 42% at scale."
];

export const SECTION_LABELS = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  projects: 'Projects',
  skills: 'Skills',
  education: 'Education',
  certifications: 'Certifications',
  awards: 'Awards & Honors',
  publications: 'Publications & Talks',
  volunteer: 'Volunteer & Leadership',
  languages: 'Languages'
};

export function createId(prefix = 'item') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function safeHref(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('mailto:')) return trimmed;
  try {
    const parsed = new URL(trimmed.includes('://') ? trimmed : `https://${trimmed}`);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return '';
  } catch {
    return '';
  }
}

export function createBlankProfile() {
  return {
    title: 'New Resume & Portfolio',
    slug: `portfolio-${Math.random().toString(36).slice(2, 6)}`,
    published: true,
    data: {
      personal: {
        fullName: 'Your Name',
        headline: 'Software Engineer & Builder',
        email: 'you@example.com',
        phone: '',
        location: 'Remote',
        website: '',
        github: '',
        linkedin: '',
        avatarUrl: '',
        availability: 'Open to Opportunities'
      },
      summary: 'Passionate builder crafting reliable, user-focused software and scalable digital products.',
      portfolio: {
        heroTagline: 'Designing and engineering thoughtful products from concept to production.',
        aboutNarrative: 'Tell visitors what drives your craft, key domains you enjoy, and the impact you create.',
        ctaLabel: 'Get in touch',
        stats: [
          { label: 'Projects Shipped', value: '12+' },
          { label: 'Core Stack', value: 'Full-Stack' }
        ],
        testimonials: [],
        showSections: {
          hero: true,
          stats: true,
          about: true,
          projects: true,
          experience: true,
          skills: true,
          testimonials: true,
          contact: true
        }
      },
      experience: [],
      education: [],
      projects: [],
      skills: [{ id: createId('skill'), category: 'Core Skills', items: ['JavaScript', 'React', 'Node.js'] }],
      certifications: [],
      awards: [],
      publications: [],
      volunteer: [],
      languages: [{ id: createId('lang'), language: 'English', proficiency: 'Fluent' }],
      sectionOrder: [
        'summary',
        'experience',
        'projects',
        'skills',
        'education',
        'certifications',
        'awards',
        'publications',
        'volunteer',
        'languages'
      ],
      hiddenSections: []
    },
    settings: {
      resumeTemplate: 'executive',
      portfolioBackground: 'aurora-mesh',
      portfolioLayout: 'spotlight',
      accentColor: '#6366f1',
      fontPair: 'modern-sans',
      paperSize: 'A4',
      density: 'balanced'
    }
  };
}
