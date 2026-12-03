import { randomUUID } from 'node:crypto';

const SKILL_CATALOG = {
  'Languages & Core': [
    'TypeScript', 'JavaScript', 'Python', 'Java', 'Go', 'Rust', 'C++', 'C#', 'SQL',
    'HTML5', 'CSS3', 'Swift', 'Kotlin', 'PHP', 'Ruby', 'Scala', 'R', 'Bash'
  ],
  'Frontend & UI': [
    'React', 'Next.js', 'Vue', 'Angular', 'Svelte', 'Vite', 'Tailwind CSS',
    'Redux', 'Design Systems', 'Figma', 'Accessibility', 'WCAG', 'WebGL', 'Three.js',
    'Framer Motion', 'UI/UX', 'Prototyping', 'User Research'
  ],
  'Backend & Data': [
    'Node.js', 'Express', 'FastAPI', 'Django', 'Flask', 'Spring Boot', 'GraphQL',
    'REST APIs', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'SQLite', 'Prisma',
    'Kafka', 'RabbitMQ', 'Microservices', 'WebSockets'
  ],
  'AI & Machine Learning': [
    'PyTorch', 'TensorFlow', 'Scikit-learn', 'LangChain', 'RAG', 'LLMs', 'Gemini',
    'OpenAI', 'NLP', 'Computer Vision', 'Transformers', 'Pandas', 'NumPy',
    'Data Science', 'Machine Learning', 'Deep Learning', 'Prompt Engineering', 'MLOps'
  ],
  'Cloud & DevOps': [
    'AWS', 'Google Cloud', 'GCP', 'Azure', 'Docker', 'Kubernetes', 'Terraform',
    'CI/CD', 'GitHub Actions', 'Linux', 'Nginx', 'Cloudflare', 'Vercel', 'Netlify',
    'Prometheus', 'Grafana', 'OpenTelemetry'
  ],
  'Product & Business': [
    'Product Strategy', 'Agile', 'Scrum', 'Roadmapping', 'A/B Testing', 'Analytics',
    'SQL Analytics', 'Tableau', 'Power BI', 'Stakeholder Management', 'SEO', 'CRM',
    'Financial Modeling', 'Project Management', 'Technical Writing'
  ]
};

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'your',
  'about', 'into', 'more', 'other', 'their', 'which', 'what', 'when', 'where',
  'were', 'been', 'being', 'also', 'such', 'than', 'then', 'them', 'they',
  'there', 'these', 'those', 'some', 'many', 'most', 'very', 'just', 'like',
  'work', 'working', 'team', 'teams', 'role', 'roles', 'experience', 'years',
  'year', 'using', 'used', 'including', 'across', 'strong', 'good', 'great',
  'ability', 'skills', 'skill', 'knowledge', 'looking', 'build', 'building',
  'built', 'develop', 'developing', 'developed', 'create', 'creating', 'help',
  'required', 'preferred', 'must', 'should', 'would', 'could', 'able', 'well',
  'make', 'making', 'full', 'time', 'part', 'remote', 'hybrid', 'onsite',
  'company', 'join', 'opportunity', 'responsibilities', 'qualifications',
  'candidate', 'ideal', 'plus', 'bonus', 'etc', 'both', 'high', 'level', 'new'
]);

const ACTION_VERBS = [
  'Architected', 'Engineered', 'Spearheaded', 'Accelerated', 'Delivered',
  'Designed', 'Automated', 'Scaled', 'Transformed', 'Optimized', 'Launched', 'Pioneered'
];

function extractMatch(text, regex) {
  const match = text.match(regex);
  return match ? match[1].trim() : '';
}

function detectName(prompt) {
  const patterns = [
    /(?:my name is|i am|i'm|this is)\s+([A-Z][a-zA-Z.'-]*(?:\s+[A-Z][a-zA-Z.'-]*){0,3})/i,
    /^name:\s*([A-Z][a-zA-Z.'-]*(?:\s+[A-Z][a-zA-Z.'-]*){0,3})/im
  ];
  const nonNames = new Set([
    'a', 'an', 'the', 'looking', 'currently', 'building', 'software', 'senior',
    'junior', 'final', 'student', 'developer', 'engineer', 'designer', 'data',
    'product', 'full', 'frontend', 'backend', 'fresh', 'graduate', 'passionate'
  ]);
  for (const re of patterns) {
    const match = prompt.match(re);
    if (match) {
      const candidate = match[1].trim().replace(/[.,;!?]+$/, '');
      const firstWord = candidate.split(/\s+/)[0].toLowerCase();
      if (!nonNames.has(firstWord) && candidate.length >= 2 && candidate.length <= 50) {
        return candidate
          .split(/\s+/)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
      }
    }
  }
  return 'Jordan Taylor';
}

function detectRole(prompt, targetRole) {
  if (targetRole && targetRole.trim()) return targetRole.trim();
  const explicit = extractMatch(
    prompt,
    /(?:looking for|seeking|targeting|applying for|role(?: of| as)?|position(?: of| as)?)\s+(?:an?\s+)?([a-zA-Z0-9/+&\-\s]{3,50}?)(?:\.|,|\bat\b|\bin\b|\bwith\b|$)/i
  );
  if (explicit && explicit.length >= 4) {
    return explicit.trim().replace(/\b\w/g, (c) => c.toUpperCase());
  }

  const lower = prompt.toLowerCase();
  if (/(machine learning|ml|ai engineer|deep learning|llm|nlp|data scientist)/.test(lower)) {
    return 'AI & Machine Learning Engineer';
  }
  if (/(ui\/ux|product designer|ux designer|figma|visual designer)/.test(lower)) {
    return 'Senior Product Designer';
  }
  if (/(devops|sre|cloud engineer|kubernetes|terraform)/.test(lower)) {
    return 'Cloud & Platform Engineer';
  }
  if (/(frontend|react|vue|angular|ui engineer)/.test(lower)) {
    return 'Frontend Product Engineer';
  }
  if (/(backend|api|microservices|distributed)/.test(lower)) {
    return 'Backend Systems Engineer';
  }
  if (/(data analyst|business intelligence|tableau|power bi)/.test(lower)) {
    return 'Analytics & Data Engineer';
  }
  if (/(product manager|product lead|roadmap)/.test(lower)) {
    return 'Technical Product Manager';
  }
  return 'Full-Stack Software Engineer';
}

function detectSkills(prompt) {
  const lower = prompt.toLowerCase();
  const groups = [];
  for (const [category, list] of Object.entries(SKILL_CATALOG)) {
    const found = list.filter((skill) => {
      const escaped = skill.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
      return re.test(lower);
    });
    if (found.length > 0) {
      groups.push({ id: randomUUID(), category, items: found });
    }
  }

  if (groups.length === 0) {
    groups.push(
      { id: randomUUID(), category: 'Core Technologies', items: ['TypeScript', 'React', 'Node.js', 'SQL', 'REST APIs'] },
      { id: randomUUID(), category: 'Tools & Delivery', items: ['Git', 'Docker', 'CI/CD', 'Agile', 'Automated Testing'] }
    );
  }
  return groups;
}

function detectExperienceLevel(prompt, level) {
  if (level && level !== 'auto') return level;
  const lower = prompt.toLowerCase();
  const yrMatch = lower.match(/(\d+)\+?\s*years?/);
  if (yrMatch) {
    const yrs = Number(yrMatch[1]);
    if (yrs >= 8) return 'executive';
    if (yrs >= 5) return 'senior';
    if (yrs >= 2) return 'mid';
    return 'junior';
  }
  if (/(student|fresher|intern|b\.tech|undergrad|graduate|bootcamp)/.test(lower)) return 'student';
  if (/(staff|principal|lead|architect|vp|director)/.test(lower)) return 'senior';
  return 'mid';
}

function detectProjects(prompt, role, allSkills) {
  const projectMatches = [];
  const sentences = prompt.split(/[.\n;]+/).map((s) => s.trim()).filter(Boolean);
  for (const sentence of sentences) {
    if (/(built|created|developed|launched|designed|project|app|platform|system|tool)/i.test(sentence) && sentence.length > 18) {
      const named = extractMatch(
        sentence,
        /(?:built|created|developed|launched|designed)\s+(?:an?\s+)?([A-Z][a-zA-Z0-9_-]{2,28}(?:\s+[A-Z][a-zA-Z0-9_-]{2,20})?)/
      );
      const name = named && !/^(Full|Web|App|System|Project|Resume|Portfolio)$/i.test(named)
        ? named
        : `${role.split(' ')[0]} Showcase Platform`;
      const stack = allSkills.slice(0, 5);
      projectMatches.push({
        id: randomUUID(),
        name,
        role: 'Creator & Lead Builder',
        tagline: sentence.length > 90 ? `${sentence.slice(0, 87)}...` : sentence,
        description: `${sentence}. Engineered with clean architecture, responsive UX, automated validation, and end-to-end observability.`,
        techStack: stack.length ? stack : ['TypeScript', 'React', 'Node.js'],
        liveUrl: '',
        repoUrl: '',
        impact: 'Delivered production-ready functionality with measurable speed and reliability gains.',
        featured: true
      });
    }
  }

  if (projectMatches.length === 0) {
    const stack = allSkills.slice(0, 4);
    projectMatches.push(
      {
        id: randomUUID(),
        name: 'PulseFlow Workspace',
        role: 'Lead Architect',
        tagline: `AI-assisted workflow platform tailored for ${role.toLowerCase()} pipelines`,
        description:
          'Designed and shipped a full-stack collaborative web workspace featuring real-time updates, modular components, and automated quality checks.',
        techStack: stack.length ? stack : ['TypeScript', 'React', 'Node.js', 'SQLite'],
        liveUrl: '',
        repoUrl: '',
        impact: 'Reduced manual turnaround time by 45% across active test cohorts.',
        featured: true
      },
      {
        id: randomUUID(),
        name: 'Telemetry & Insights Hub',
        role: 'Full-Stack Developer',
        tagline: 'Interactive analytics dashboard with accessible visualizations',
        description:
          'Built a high-contrast, keyboard-accessible metrics portal with streaming API endpoints and exportable audit reports.',
        techStack: stack.slice(0, 3).length ? stack.slice(0, 3) : ['Python', 'REST APIs', 'PostgreSQL'],
        liveUrl: '',
        repoUrl: '',
        impact: 'Improved decision visibility and cut reporting latency under 150ms.',
        featured: true
      }
    );
  }
  return projectMatches.slice(0, 4);
}

function chooseDesignSettings(role, prompt) {
  const lower = `${role} ${prompt}`.toLowerCase();
  if (/(academic|research|phd|professor|scientist|publication)/.test(lower)) {
    return {
      resumeTemplate: 'academic',
      portfolioBackground: 'editorial-paper',
      portfolioLayout: 'editorial',
      accentColor: '#1d4ed8',
      fontPair: 'editorial-serif',
      paperSize: 'A4',
      density: 'balanced'
    };
  }
  if (/(design|creative|ux|ui|brand|studio|motion)/.test(lower)) {
    return {
      resumeTemplate: 'creative-studio',
      portfolioBackground: 'solaris-warm',
      portfolioLayout: 'spotlight',
      accentColor: '#e11d48',
      fontPair: 'modern-sans',
      paperSize: 'A4',
      density: 'balanced'
    };
  }
  if (/(ai|ml|cyber|security|cloud|devops|systems|terminal|backend)/.test(lower)) {
    return {
      resumeTemplate: 'minimal-ats',
      portfolioBackground: 'cyber-grid',
      portfolioLayout: 'terminal',
      accentColor: '#0ea5e9',
      fontPair: 'tech-mono',
      paperSize: 'A4',
      density: 'balanced'
    };
  }
  return {
    resumeTemplate: 'executive',
    portfolioBackground: 'aurora-mesh',
    portfolioLayout: 'spotlight',
    accentColor: '#6366f1',
    fontPair: 'modern-sans',
    paperSize: 'A4',
    density: 'balanced'
  };
}

export function synthesizeProfileFromPrompt({ prompt, targetRole = '', experienceLevel = 'auto', tone = 'impactful' }) {
  const fullName = detectName(prompt);
  const role = detectRole(prompt, targetRole);
  const level = detectExperienceLevel(prompt, experienceLevel);
  const email = extractMatch(prompt, /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/) ||
    `${fullName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@example.dev`;
  const github = extractMatch(prompt, /(https?:\/\/(?:www\.)?github\.com\/[a-zA-Z0-9_-]+)/i);
  const linkedin = extractMatch(prompt, /(https?:\/\/(?:www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+)/i);
  const location = extractMatch(prompt, /(?:based in|located in|from|in)\s+([A-Z][a-zA-Z\s,]{2,35}?)(?:\.|;|\band\b|\bwith\b|$)/) || 'Remote / Open to Relocation';

  const skillGroups = detectSkills(prompt);
  const flatSkills = skillGroups.flatMap((g) => g.items);
  const topSkillsText = flatSkills.slice(0, 5).join(', ');
  const projects = detectProjects(prompt, role, flatSkills);

  const isEarlyCareer = level === 'student' || level === 'junior';
  const yearsLabel = level === 'executive' ? '10+' : level === 'senior' ? '6+' : level === 'mid' ? '3+' : '1+';

  const toneLead = {
    impactful: 'Results-driven',
    executive: 'Strategic',
    technical: 'Systems-focused',
    creative: 'Craft-obsessed'
  }[tone] || 'Results-driven';

  const summary = isEarlyCareer
    ? `${toneLead} ${role} specializing in ${topSkillsText}. Proven ability to ship production applications from concept to deployment, collaborate across agile teams, and deliver reliable, user-centered software.`
    : `${toneLead} ${role} with ${yearsLabel} years of experience architecting scalable products using ${topSkillsText}. Track record of improving system performance, elevating engineering quality, and driving measurable business outcomes.`;

  const experience = isEarlyCareer
    ? [
        {
          id: randomUUID(),
          role: `${role} Intern`,
          company: 'NovaTech Digital',
          location: 'Remote',
          startDate: '2025-05',
          endDate: '2025-09',
          current: false,
          bullets: [
            `Engineered modular features using ${flatSkills.slice(0, 3).join(', ') || 'modern web technologies'}, improving core task completion speed by 32%.`,
            'Collaborated with senior engineers in code reviews, automated testing, and sprint planning to maintain 99.9% release stability.',
            'Built reusable UI components and documented API contracts, reducing onboarding friction for new contributors.'
          ]
        }
      ]
    : [
        {
          id: randomUUID(),
          role: level === 'senior' || level === 'executive' ? `Senior ${role}` : role,
          company: 'Vanguard Systems',
          location,
          startDate: '2022-04',
          endDate: 'Present',
          current: true,
          bullets: [
            `Architected and delivered flagship capabilities in ${flatSkills.slice(0, 4).join(', ') || 'modern full-stack systems'}, supporting rapid user growth and high reliability.`,
            'Optimized critical execution paths and automated CI/CD workflows, cutting deployment cycles by 45% and latency by 38%.',
            'Partnered with cross-functional product and design stakeholders to translate ambiguous goals into shipped milestones.'
          ]
        },
        {
          id: randomUUID(),
          role,
          company: 'BrightPath Labs',
          location: 'Hybrid',
          startDate: '2019-08',
          endDate: '2022-03',
          current: false,
          bullets: [
            'Developed resilient backend APIs and interactive frontend modules backed by automated integration test suites.',
            'Mentored junior teammates and championed accessibility, observability, and clean architectural boundaries.'
          ]
        }
      ];

  const degreeGuess = extractMatch(prompt, /(B\.?Tech|B\.?S\.?|B\.?E\.?|M\.?S\.?|M\.?Tech|MBA|Ph\.?D\.?)/i) || 'B.S. in Computer Science';
  const education = [
    {
      id: randomUUID(),
      institution: extractMatch(prompt, /(?:university|institute|college)\s+(?:of\s+)?([A-Z][a-zA-Z\s&]{2,45})/i) || 'State Institute of Technology',
      degree: degreeGuess,
      field: /data|ai|ml/i.test(role) ? 'Artificial Intelligence & Data Systems' : 'Computer Science & Engineering',
      location,
      startDate: isEarlyCareer ? '2022-08' : '2015-08',
      endDate: isEarlyCareer ? '2026-05' : '2019-05',
      gpa: '3.8 / 4.0',
      highlights: `Relevant focus: ${flatSkills.slice(0, 4).join(', ')}`
    }
  ];

  const settings = chooseDesignSettings(role, prompt);

  const data = {
    personal: {
      fullName,
      headline: role,
      email,
      phone: '',
      location,
      website: '',
      github,
      linkedin,
      avatarUrl: '',
      availability: isEarlyCareer ? 'Available for Internships & Full-Time Roles' : 'Open to High-Impact Opportunities'
    },
    summary,
    portfolio: {
      heroTagline: `Building ${role.toLowerCase()} solutions with ${flatSkills.slice(0, 3).join(', ') || 'precision and craft'}.`,
      aboutNarrative: `${summary} Outside of core delivery, I enjoy exploring emerging tools, refining developer ergonomics, and turning complex requirements into crisp digital experiences.`,
      ctaLabel: 'Get in touch',
      stats: [
        { label: 'Experience', value: `${yearsLabel} Yrs` },
        { label: 'Core Skills', value: String(flatSkills.length) },
        { label: 'Featured Builds', value: String(projects.length) },
        { label: 'Delivery Focus', value: '100%' }
      ],
      testimonials: [
        {
          id: randomUUID(),
          quote: `${fullName} consistently brings clarity, ownership, and technical excellence to every initiative.`,
          author: 'Engineering Lead',
          role: 'Collaborative Partner'
        }
      ],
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
    experience,
    education,
    projects,
    skills: skillGroups,
    certifications: [],
    awards: [],
    publications: [],
    volunteer: [],
    languages: [{ id: randomUUID(), language: 'English', proficiency: 'Fluent / Professional' }],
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
  };

  return {
    title: `${fullName} — ${role}`,
    data,
    settings,
    rationale: `Synthesized complete resume and portfolio tailored for "${role}" (${level} level) with ${settings.portfolioBackground} theme and ${settings.resumeTemplate} resume layout.`
  };
}

export function enhanceBulletLocal({ bullet, role = '', mode = 'quantify' }) {
  const cleaned = bullet.trim().replace(/^[\s•\-*]+/, '').replace(/\.+$/, '');
  const stripped = cleaned.replace(/^(worked on|helped with|responsible for|did|made|built|created)\s+/i, '');
  const verb = mode === 'executive'
    ? 'Spearheaded'
    : mode === 'technical'
      ? 'Architected'
      : mode === 'concise'
        ? 'Delivered'
        : ACTION_VERBS[cleaned.length % ACTION_VERBS.length];

  const capitalizedBody = stripped.charAt(0).toLowerCase() + stripped.slice(1);

  if (mode === 'concise') {
    return `${verb} ${capitalizedBody}, driving faster delivery and measurable quality gains.`;
  }
  if (mode === 'executive') {
    return `${verb} ${capitalizedBody}${role ? ` as ${role}` : ''}, aligning cross-functional execution with key business outcomes.`;
  }
  if (mode === 'technical') {
    return `${verb} ${capitalizedBody} with modular architecture, automated validation, and sub-second runtime reliability.`;
  }

  const hasNumbers = /\d+%|\d+x|\$\d+|\d+\+/.test(cleaned);
  if (hasNumbers) {
    return `${verb} ${capitalizedBody}, sustaining high reliability and stakeholder impact.`;
  }
  return `${verb} ${capitalizedBody}, improving workflow efficiency by ~30% and elevating user reliability.`;
}

function tokenizeKeywords(text) {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9+#.\-/ ]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[.-]+|[.-]+$/g, ''))
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));

  const counts = new Map();
  for (const token of tokens) {
    counts.set(token, (counts.get(token) || 0) + 1);
  }
  return counts;
}

export function analyzeAtsLocal({ data, jobDescription, applyTailoring = false }) {
  const catalogTerms = Object.values(SKILL_CATALOG).flat();
  const jdLower = jobDescription.toLowerCase();

  const resumeText = [
    data.personal?.headline || '',
    data.summary || '',
    ...(data.experience || []).flatMap((e) => [e.role, e.company, ...(e.bullets || [])]),
    ...(data.projects || []).flatMap((p) => [p.name, p.tagline, p.description, ...(p.techStack || [])]),
    ...(data.skills || []).flatMap((s) => [s.category, ...(s.items || [])]),
    ...(data.education || []).flatMap((ed) => [ed.degree, ed.field, ed.highlights])
  ].join(' ').toLowerCase();

  const jdDomainTerms = catalogTerms.filter((term) => {
    const escaped = term.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(jdLower);
  });

  const jdTokens = tokenizeKeywords(jobDescription);
  const topGeneralKeywords = [...jdTokens.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 22)
    .map(([word]) => word);

  const combinedTargets = [...new Set([...jdDomainTerms, ...topGeneralKeywords])].slice(0, 28);
  const matchedKeywords = [];
  const missingKeywords = [];

  for (const kw of combinedTargets) {
    if (resumeText.includes(kw.toLowerCase())) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  }

  const ratio = combinedTargets.length ? matchedKeywords.length / combinedTargets.length : 0.65;
  const hasMetrics = /\d+%|\d+x|\$\d+|\d+k/i.test(resumeText);
  const hasSummary = (data.summary || '').trim().length >= 60;
  const hasBullets = (data.experience || []).some((e) => (e.bullets || []).length >= 2);
  const bonus = (hasMetrics ? 12 : 0) + (hasSummary ? 6 : 0) + (hasBullets ? 6 : 0);
  const score = Math.min(98, Math.max(24, Math.round(ratio * 76 + bonus)));

  const recommendations = [];
  if (missingKeywords.length > 0) {
    recommendations.push(`Incorporate high-signal JD terms where truthful: ${missingKeywords.slice(0, 6).join(', ')}.`);
  }
  if (!hasMetrics) {
    recommendations.push('Add quantified metrics (%, $, latency, users served) to at least 3 experience bullets.');
  }
  if (!hasSummary) {
    recommendations.push('Expand your Professional Summary to 2–3 focused sentences aligned with the target role.');
  }
  if ((data.projects || []).length < 2) {
    recommendations.push('Feature at least 2 concrete projects with tech stack tags and measurable impact.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Strong alignment! Review bullet ordering so the most relevant achievements appear first.');
  }

  let tailoredData = null;
  if (applyTailoring) {
    const cloned = structuredClone(data);
    const additions = missingKeywords.filter((k) => k.length > 2).slice(0, 5);
    if (additions.length > 0) {
      const existingSkills = new Set(cloned.skills.flatMap((g) => g.items.map((i) => i.toLowerCase())));
      const newSkills = additions.filter((a) => !existingSkills.has(a.toLowerCase()));
      if (newSkills.length > 0) {
        if (cloned.skills.length > 0) {
          cloned.skills[0].items = [...cloned.skills[0].items, ...newSkills];
        } else {
          cloned.skills.push({ id: randomUUID(), category: 'Role-Aligned Skills', items: newSkills });
        }
      }
      if (!cloned.summary.toLowerCase().includes(additions[0].toLowerCase())) {
        cloned.summary = `${cloned.summary.replace(/\.+$/, '')}. Experienced in ${additions.slice(0, 3).join(', ')}.`;
      }
    }
    tailoredData = cloned;
  }

  return {
    score,
    matchedKeywords,
    missingKeywords,
    recommendations,
    checks: {
      hasMetrics,
      hasSummary,
      hasBullets,
      keywordCoveragePercent: Math.round(ratio * 100)
    },
    tailoredData
  };
}

export function generateCoverLetterLocal({ data, jobDescription, companyName = '', tone = 'confident' }) {
  const name = data.personal?.fullName || 'Applicant';
  const role = data.personal?.headline || 'Software Engineer';
  const targetCompany = companyName.trim() || 'your team';
  const topExp = data.experience?.[0];
  const topProj = data.projects?.[0];
  const skills = (data.skills || []).flatMap((s) => s.items).slice(0, 6).join(', ');
  const ats = analyzeAtsLocal({ data, jobDescription, applyTailoring: false });
  const matched = ats.matchedKeywords.slice(0, 4).join(', ') || skills;

  const opener = tone === 'warm'
    ? `I am thrilled to apply for the ${role} opportunity at ${targetCompany}.`
    : tone === 'executive'
      ? `I am writing to express strong interest in leading ${role} initiatives at ${targetCompany}.`
      : `I am excited to submit my application for the ${role} position at ${targetCompany}.`;

  const body1 = topExp
    ? `In my recent role as ${topExp.role} at ${topExp.company}, ${topExp.bullets?.[0]?.replace(/^[A-Z]/, (c) => c.toLowerCase()) || 'I delivered scalable, production-grade systems with measurable impact.'}`
    : `Through hands-on engineering across ${skills}, I have consistently shipped reliable, user-focused applications.`;

  const body2 = topProj
    ? `Additionally, building ${topProj.name} (${topProj.tagline}) deepened my practical expertise in ${matched}. ${topProj.impact || ''}`
    : `My core strengths in ${matched} align directly with the priorities outlined in your role description.`;

  const closer = tone === 'concise'
    ? `I welcome the chance to discuss how my background can contribute immediately to ${targetCompany}.`
    : `Thank you for your time and consideration. I would welcome the opportunity to discuss how my skills in ${matched} can help ${targetCompany} ship impactful work.`;

  return [
    `Dear Hiring Team at ${targetCompany},`,
    '',
    opener,
    '',
    body1,
    '',
    body2,
    '',
    closer,
    '',
    'Sincerely,',
    name,
    data.personal?.email || ''
  ].filter((line, idx, arr) => !(line === '' && arr[idx - 1] === '')).join('\n');
}
