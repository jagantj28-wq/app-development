# FolioForge AI — Resume & Portfolio Studio

Full-stack AI-powered **Resume Builder**, **Interactive Portfolio Builder**, **Prompt-to-Portfolio Synthesizer**, and **ATS Job Optimizer** built with React 19, Vite, Express, and Node 24's built-in `node:sqlite`.

## Features

- **Just Prompt Anything (AI Studio)**: Paste freeform career notes, a bio, or a quick prompt to generate a complete ATS resume, portfolio narrative, projects, skills, stats, and matching visual theme.
  - Works out-of-the-box with a **built-in deterministic NLP synthesizer** (zero API key required).
  - Supports **Google Gemini** (`GEMINI_API_KEY`) and **OpenAI** (`OPENAI_API_KEY`) via `.env` or session settings.
- **Complete Resume Builder**:
  - Personal details, links, professional summary, work experience, projects, categorized skills, education, certifications, awards, publications, volunteer work, and languages.
  - **AI Bullet Rewriter** (`AI Quantify`) directly inside every work experience entry.
  - **4 Print-Ready Templates**: Executive Modern, FAANG / Minimal ATS, Creative Studio (2-column), Academic CV.
  - **Section Ordering & Visibility**, A4 / US Letter, density controls, live zoom, Markdown export, and clean `@media print` PDF export.
- **Interactive Portfolio Builder & 6 Background Themes**:
  - Layered ambient studio background + **6 custom portfolio backgrounds**: `Aurora Mesh`, `Cyber Constellation`, `Midnight Glass`, `Solaris Warm`, `Editorial Paper`, and `Nordic Slate`.
  - **4 Hero Layouts**: Split Spotlight, Centered Minimal, Tech Terminal, Editorial Serif.
  - Desktop / Tablet / Mobile viewport preview, interactive Project Case Study modal, and **1-click Standalone HTML Export**.
- **Published Public Portfolios (`/p/:slug`) & Inbox**:
  - Live shareable URL at `/p/<slug>` with view tracking and a working **Visitor Contact Form** saved to SQLite and viewable in the Studio Inbox.
  - Named **Version History Snapshots** with 1-click restore.
- **ATS Match Scorer & AI Cover Letter Generator**:
  - Paste any job description to compute ATS match score (0–100), inspect matched/missing keywords, auto-tailor summary & skills, and draft a tailored cover letter.

## Tech Stack

- **Frontend**: React 19, Vite 6, Lucide React, Modern CSS (`light-dark()`, `color-scheme`, native `<dialog closedby="any">`, `:user-invalid` + ARIA sync)
- **Backend**: Node.js 24, Express 4, Zod validation, built-in `node:sqlite` (`DatabaseSync`)

## Getting Started

```bash
# 1. Install dependencies for both server and client
npm run install:all

# 2. (Optional) Configure external AI keys
cp .env.example .env

# 3. Run full-stack dev mode (server :4000 + client :5173)
npm run dev

# 4. Run backend integration tests
npm test

# 5. Build production bundle and serve from Express
npm run build
npm start
```
