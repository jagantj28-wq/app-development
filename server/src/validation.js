import { z } from 'zod';

const stringField = (max = 500) => z.string().trim().max(max).optional().default('');

export const experienceItemSchema = z.object({
  id: z.string().min(1).max(64),
  role: stringField(160),
  company: stringField(160),
  location: stringField(120),
  startDate: stringField(40),
  endDate: stringField(40),
  current: z.boolean().optional().default(false),
  bullets: z.array(z.string().trim().max(600)).max(20).optional().default([])
});

export const educationItemSchema = z.object({
  id: z.string().min(1).max(64),
  institution: stringField(180),
  degree: stringField(160),
  field: stringField(160),
  location: stringField(120),
  startDate: stringField(40),
  endDate: stringField(40),
  gpa: stringField(40),
  highlights: stringField(500)
});

export const projectItemSchema = z.object({
  id: z.string().min(1).max(64),
  name: stringField(160),
  role: stringField(120),
  tagline: stringField(240),
  description: stringField(1200),
  techStack: z.array(z.string().trim().max(60)).max(20).optional().default([]),
  liveUrl: stringField(300),
  repoUrl: stringField(300),
  impact: stringField(400),
  featured: z.boolean().optional().default(true)
});

export const skillGroupSchema = z.object({
  id: z.string().min(1).max(64),
  category: stringField(80),
  items: z.array(z.string().trim().max(80)).max(30).optional().default([])
});

export const certItemSchema = z.object({
  id: z.string().min(1).max(64),
  name: stringField(180),
  issuer: stringField(160),
  date: stringField(40),
  credentialUrl: stringField(300)
});

export const simpleEntrySchema = z.object({
  id: z.string().min(1).max(64),
  title: stringField(180),
  subtitle: stringField(180),
  date: stringField(60),
  description: stringField(600)
});

export const languageEntrySchema = z.object({
  id: z.string().min(1).max(64),
  language: stringField(80),
  proficiency: stringField(80)
});

export const testimonialSchema = z.object({
  id: z.string().min(1).max(64),
  quote: stringField(600),
  author: stringField(120),
  role: stringField(160)
});

export const resumeDocumentSchema = z.object({
  personal: z.object({
    fullName: stringField(140),
    headline: stringField(200),
    email: stringField(160),
    phone: stringField(60),
    location: stringField(140),
    website: stringField(240),
    github: stringField(240),
    linkedin: stringField(240),
    avatarUrl: stringField(400),
    availability: stringField(120)
  }),
  summary: stringField(2000),
  portfolio: z.object({
    heroTagline: stringField(260),
    aboutNarrative: stringField(2400),
    ctaLabel: stringField(80),
    stats: z.array(z.object({
      label: stringField(60),
      value: stringField(40)
    })).max(6).optional().default([]),
    testimonials: z.array(testimonialSchema).max(10).optional().default([]),
    showSections: z.object({
      hero: z.boolean().default(true),
      stats: z.boolean().default(true),
      about: z.boolean().default(true),
      projects: z.boolean().default(true),
      experience: z.boolean().default(true),
      skills: z.boolean().default(true),
      testimonials: z.boolean().default(true),
      contact: z.boolean().default(true)
    }).optional().default({})
  }),
  experience: z.array(experienceItemSchema).max(30).optional().default([]),
  education: z.array(educationItemSchema).max(20).optional().default([]),
  projects: z.array(projectItemSchema).max(30).optional().default([]),
  skills: z.array(skillGroupSchema).max(20).optional().default([]),
  certifications: z.array(certItemSchema).max(30).optional().default([]),
  awards: z.array(simpleEntrySchema).max(20).optional().default([]),
  publications: z.array(simpleEntrySchema).max(30).optional().default([]),
  volunteer: z.array(simpleEntrySchema).max(20).optional().default([]),
  languages: z.array(languageEntrySchema).max(20).optional().default([]),
  sectionOrder: z.array(z.string().max(40)).max(20).optional().default([
    'summary', 'experience', 'projects', 'skills', 'education', 'certifications', 'awards', 'publications', 'volunteer', 'languages'
  ]),
  hiddenSections: z.array(z.string().max(40)).max(20).optional().default([])
});

export const designSettingsSchema = z.object({
  resumeTemplate: z.enum(['executive', 'minimal-ats', 'creative-studio', 'academic']).default('executive'),
  portfolioBackground: z.enum([
    'aurora-mesh',
    'cyber-grid',
    'editorial-paper',
    'midnight-glass',
    'solaris-warm',
    'nordic-slate'
  ]).default('aurora-mesh'),
  portfolioLayout: z.enum(['spotlight', 'centered', 'terminal', 'editorial']).default('spotlight'),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#4f46e5'),
  fontPair: z.enum(['modern-sans', 'editorial-serif', 'tech-mono']).default('modern-sans'),
  paperSize: z.enum(['A4', 'LETTER']).default('A4'),
  density: z.enum(['compact', 'balanced', 'spacious']).default('balanced')
});

export const profileCreateSchema = z.object({
  title: z.string().trim().min(1).max(160).default('Untitled Resume & Portfolio'),
  slug: z.string().trim().min(2).max(60).optional(),
  published: z.boolean().optional().default(true),
  data: resumeDocumentSchema,
  settings: designSettingsSchema
});

export const profileUpdateSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  slug: z.string().trim().min(2).max(60).optional(),
  published: z.boolean().optional(),
  data: resumeDocumentSchema.optional(),
  settings: designSettingsSchema.optional()
});

export const contactMessageSchema = z.object({
  senderName: z.string().trim().min(1, 'Name is required').max(120),
  senderEmail: z.string().trim().email('Valid email required').max(160),
  subject: z.string().trim().max(180).optional().default('Portfolio Inquiry'),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(2500)
});

export const aiGenerateSchema = z.object({
  prompt: z.string().trim().min(10, 'Please enter a prompt of at least 10 characters').max(8000),
  targetRole: z.string().trim().max(160).optional().default(''),
  experienceLevel: z.enum(['auto', 'student', 'junior', 'mid', 'senior', 'executive']).optional().default('auto'),
  tone: z.enum(['impactful', 'executive', 'technical', 'creative']).optional().default('impactful'),
  provider: z.enum(['auto', 'builtin', 'gemini', 'openai']).optional().default('auto'),
  apiKey: z.string().trim().max(300).optional().default('')
});

export const aiEnhanceBulletSchema = z.object({
  bullet: z.string().trim().min(3).max(1000),
  role: z.string().trim().max(160).optional().default(''),
  mode: z.enum(['quantify', 'concise', 'executive', 'technical']).optional().default('quantify'),
  provider: z.enum(['auto', 'builtin', 'gemini', 'openai']).optional().default('auto'),
  apiKey: z.string().trim().max(300).optional().default('')
});

export const aiAtsSchema = z.object({
  data: resumeDocumentSchema,
  jobDescription: z.string().trim().min(20, 'Paste a job description (at least 20 characters)').max(12000),
  applyTailoring: z.boolean().optional().default(false),
  provider: z.enum(['auto', 'builtin', 'gemini', 'openai']).optional().default('auto'),
  apiKey: z.string().trim().max(300).optional().default('')
});

export const aiCoverLetterSchema = z.object({
  data: resumeDocumentSchema,
  jobDescription: z.string().trim().min(10).max(12000),
  companyName: z.string().trim().max(140).optional().default(''),
  tone: z.enum(['confident', 'warm', 'executive', 'concise']).optional().default('confident'),
  provider: z.enum(['auto', 'builtin', 'gemini', 'openai']).optional().default('auto'),
  apiKey: z.string().trim().max(300).optional().default('')
});

export const signupSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().trim().email('Enter a valid email address').max(160),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\W_])/, 'Password needs uppercase, lowercase, number, and special character')
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').max(160),
  password: z.string().min(1, 'Password is required').max(128)
});

export const sendCopyEmailSchema = z.object({
  profileId: z.string().min(1).max(64),
  recipientEmail: z.string().trim().email('Enter a valid recipient email').max(160),
  kind: z.enum(['resume', 'portfolio', 'both']).default('both'),
  subject: z.string().trim().max(180).optional().default(''),
  personalNote: z.string().trim().max(1500).optional().default(''),
  baseUrl: z.string().trim().max(300).optional().default('')
});

export const mailSettingsSchema = z.object({
  provider: z.enum(['gmail', 'outlook', 'resend', 'smtp']),
  host: z.string().trim().max(160).optional().default(''),
  port: z.coerce.number().int().min(1).max(65535).optional().default(587),
  secure: z.boolean().optional().default(false),
  username: z.string().trim().max(160).optional().default(''),
  secret: z.string().trim().max(400).optional().default(''),
  fromEmail: z.string().trim().max(180).optional().default('')
});

