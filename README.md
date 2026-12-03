# FolioForge AI — Resume & Portfolio Studio

Created by **Jagan T Jiju**.

Full-stack AI-powered **Resume Builder**, **Interactive Portfolio Builder**, **Prompt-to-Portfolio Synthesizer**, **ATS Job Optimizer**, and **1-Click Exports** built with React 19, Vite, Express, and Node 24's built-in `node:sqlite`.

## Features

- **Account Sign Up & Login**:
  - Secure `scrypt` password hashing with per-user salts and HMAC-SHA256 signed `HttpOnly` session cookies.
  - Every new user starts immediately with a clean personal workspace initialized from their own name and email.
- **1-Click Downloads**:
  - Download **Resume PDF** (print-ready A4 / US Letter), **Resume HTML (`.html`)**, **Resume Markdown (`.md`)**, **Portfolio Standalone Website (`.html`)**, and **JSON Workspace Backup (`.json`)**.
- **Just Prompt Anything (AI Studio)**:
  - Paste freeform career notes, a bio, or a quick prompt to generate a complete ATS resume, portfolio narrative, projects, skills, stats, and matching visual theme.
  - Built-in zero-key NLP synthesizer out of the box, plus automatic upgrade to **Google Gemini** (`GEMINI_API_KEY`) or **OpenAI** (`OPENAI_API_KEY`).
- **Complete Resume & Portfolio Builder**:
  - 4 print-ready Resume Templates (`Executive Modern`, `FAANG / Minimal ATS`, `Creative Studio`, `Academic CV`).
  - 6 Interactive Portfolio Background themes (`Aurora Mesh`, `Cyber Constellation`, `Midnight Glass`, `Solaris Warm`, `Editorial Paper`, `Nordic Slate`) + 4 Studio Background palettes (`Midnight Cobalt`, `Emerald Dusk`, `Royal Indigo`, `Clean Carbon`).
  - Live public portfolio route (`/p/<slug>`) with visitor contact form + Studio Inbox & Version History snapshots.

## Getting Started

```powershell
# 1. Install dependencies
npm.cmd run install:all

# 2. (Optional) Configure external AI keys
copy .env.example .env

# 3. Run full-stack dev mode (server :4000 + client :5173)
npm.cmd run dev

# 4. Run backend integration tests
npm.cmd test

# 5. Build production bundle and serve from Express
npm.cmd run build
npm.cmd start
```

© 2026 Jagan T Jiju. All rights reserved.
