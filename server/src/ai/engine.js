import { randomUUID } from 'node:crypto';
import {
  synthesizeProfileFromPrompt,
  enhanceBulletLocal,
  analyzeAtsLocal,
  generateCoverLetterLocal
} from './synthesizer.js';
import { resumeDocumentSchema, designSettingsSchema } from '../validation.js';

function resolveProvider({ provider = 'auto', apiKey = '' }) {
  const trimmedKey = apiKey.trim();
  const envGemini = process.env.GEMINI_API_KEY?.trim() || '';
  const envOpenAI = process.env.OPENAI_API_KEY?.trim() || '';

  if (provider === 'builtin') return { kind: 'builtin', key: '' };

  if (provider === 'gemini') {
    const key = trimmedKey || envGemini;
    return key ? { kind: 'gemini', key } : { kind: 'builtin', key: '' };
  }
  if (provider === 'openai') {
    const key = trimmedKey || envOpenAI;
    return key ? { kind: 'openai', key } : { kind: 'builtin', key: '' };
  }

  // Auto mode
  if (trimmedKey) {
    return trimmedKey.startsWith('sk-')
      ? { kind: 'openai', key: trimmedKey }
      : { kind: 'gemini', key: trimmedKey };
  }
  if (envGemini) return { kind: 'gemini', key: envGemini };
  if (envOpenAI) return { kind: 'openai', key: envOpenAI };
  return { kind: 'builtin', key: '' };
}

async function callGeminiJson(apiKey, systemInstruction, userPrompt) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.5
      }
    }),
    signal: AbortSignal.timeout(25000)
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini API ${res.status}: ${text.slice(0, 200)}`);
  }

  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) throw new Error('Empty response from Gemini API');
  return JSON.parse(rawText);
}

async function callOpenAIJson(apiKey, systemInstruction, userPrompt) {
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      response_format: { type: 'json_object' },
      temperature: 0.5,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: userPrompt }
      ]
    }),
    signal: AbortSignal.timeout(25000)
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI API ${res.status}: ${text.slice(0, 200)}`);
  }

  const json = await res.json();
  const rawText = json?.choices?.[0]?.message?.content;
  if (!rawText) throw new Error('Empty response from OpenAI API');
  return JSON.parse(rawText);
}

function ensureIds(doc) {
  const ensureList = (arr) => (Array.isArray(arr) ? arr.map((item) => ({ id: item.id || randomUUID(), ...item })) : []);
  return {
    ...doc,
    experience: ensureList(doc.experience),
    education: ensureList(doc.education),
    projects: ensureList(doc.projects),
    skills: ensureList(doc.skills),
    certifications: ensureList(doc.certifications),
    awards: ensureList(doc.awards),
    publications: ensureList(doc.publications),
    volunteer: ensureList(doc.volunteer),
    languages: ensureList(doc.languages),
    portfolio: {
      ...(doc.portfolio || {}),
      testimonials: ensureList(doc.portfolio?.testimonials)
    }
  };
}

export async function generateFullProfile(input) {
  const resolved = resolveProvider(input);
  if (resolved.kind === 'builtin') {
    const result = synthesizeProfileFromPrompt(input);
    return { ...result, providerUsed: 'builtin-synthesizer' };
  }

  const systemPrompt = `You are an elite career coach, ATS resume strategist, and portfolio copywriter.
Return strictly valid JSON with keys:
- "title": string (e.g. "Jane Doe — Senior AI Engineer")
- "rationale": string (1 sentence explaining your choices)
- "settings": {
    "resumeTemplate": "executive"|"minimal-ats"|"creative-studio"|"academic",
    "portfolioBackground": "aurora-mesh"|"cyber-grid"|"editorial-paper"|"midnight-glass"|"solaris-warm"|"nordic-slate",
    "portfolioLayout": "spotlight"|"centered"|"terminal"|"editorial",
    "accentColor": "#hex6",
    "fontPair": "modern-sans"|"editorial-serif"|"tech-mono",
    "paperSize": "A4"|"LETTER",
    "density": "compact"|"balanced"|"spacious"
  }
- "data": complete resume & portfolio JSON matching personal, summary, portfolio (heroTagline, aboutNarrative, ctaLabel, stats[{label,value}], testimonials[{id,quote,author,role}]), experience[{id,role,company,location,startDate,endDate,current,bullets[]}], education[{id,institution,degree,field,location,startDate,endDate,gpa,highlights}], projects[{id,name,role,tagline,description,techStack[],liveUrl,repoUrl,impact,featured}], skills[{id,category,items[]}], certifications[], awards[], publications[], volunteer[], languages[].`;

  const userPrompt = `User prompt: ${input.prompt}
Target role override: ${input.targetRole || 'Infer from prompt'}
Experience level: ${input.experienceLevel || 'auto'}
Tone: ${input.tone || 'impactful'}`;

  try {
    const raw = resolved.kind === 'gemini'
      ? await callGeminiJson(resolved.key, systemPrompt, userPrompt)
      : await callOpenAIJson(resolved.key, systemPrompt, userPrompt);

    const normalizedData = resumeDocumentSchema.parse(ensureIds(raw.data || {}));
    const normalizedSettings = designSettingsSchema.parse(raw.settings || {});
    return {
      title: String(raw.title || `${normalizedData.personal.fullName || 'Candidate'} — ${normalizedData.personal.headline || 'Portfolio'}`).slice(0, 160),
      data: normalizedData,
      settings: normalizedSettings,
      rationale: String(raw.rationale || `Generated via ${resolved.kind}`).slice(0, 400),
      providerUsed: resolved.kind
    };
  } catch (err) {
    const fallback = synthesizeProfileFromPrompt(input);
    return {
      ...fallback,
      providerUsed: 'builtin-synthesizer',
      fallbackReason: err.message
    };
  }
}

export async function enhanceBullet(input) {
  const resolved = resolveProvider(input);
  if (resolved.kind === 'builtin') {
    return {
      enhanced: enhanceBulletLocal(input),
      providerUsed: 'builtin-synthesizer'
    };
  }

  const systemPrompt = `You rewrite resume bullets using STAR method with strong action verbs and crisp impact. Return JSON: {"enhanced": string}.`;
  const userPrompt = `Mode: ${input.mode}\nRole: ${input.role}\nOriginal bullet: ${input.bullet}`;

  try {
    const raw = resolved.kind === 'gemini'
      ? await callGeminiJson(resolved.key, systemPrompt, userPrompt)
      : await callOpenAIJson(resolved.key, systemPrompt, userPrompt);
    if (raw?.enhanced && typeof raw.enhanced === 'string') {
      return { enhanced: raw.enhanced.trim(), providerUsed: resolved.kind };
    }
    throw new Error('Malformed enhancement JSON');
  } catch (err) {
    return {
      enhanced: enhanceBulletLocal(input),
      providerUsed: 'builtin-synthesizer',
      fallbackReason: err.message
    };
  }
}

export async function analyzeAts(input) {
  const local = analyzeAtsLocal(input);
  const resolved = resolveProvider(input);
  if (resolved.kind === 'builtin') {
    return { ...local, providerUsed: 'builtin-synthesizer' };
  }

  const systemPrompt = `Analyze resume JSON against the job description. Return JSON with keys: score (0-100 int), matchedKeywords (string[]), missingKeywords (string[]), recommendations (string[])${input.applyTailoring ? ', tailoredSummary (string), suggestedSkills (string[])' : ''}.`;
  const userPrompt = `Resume:\n${JSON.stringify(input.data)}\n\nJob Description:\n${input.jobDescription}`;

  try {
    const raw = resolved.kind === 'gemini'
      ? await callGeminiJson(resolved.key, systemPrompt, userPrompt)
      : await callOpenAIJson(resolved.key, systemPrompt, userPrompt);

    let tailoredData = local.tailoredData;
    if (input.applyTailoring && raw.tailoredSummary) {
      tailoredData = structuredClone(input.data);
      tailoredData.summary = String(raw.tailoredSummary).slice(0, 2000);
      if (Array.isArray(raw.suggestedSkills) && raw.suggestedSkills.length > 0 && tailoredData.skills.length > 0) {
        const existing = new Set(tailoredData.skills.flatMap((g) => g.items.map((i) => i.toLowerCase())));
        const fresh = raw.suggestedSkills.filter((s) => typeof s === 'string' && !existing.has(s.toLowerCase())).slice(0, 5);
        tailoredData.skills[0].items.push(...fresh);
      }
    }

    return {
      score: Math.min(100, Math.max(0, Number(raw.score) || local.score)),
      matchedKeywords: Array.isArray(raw.matchedKeywords) ? raw.matchedKeywords.slice(0, 30) : local.matchedKeywords,
      missingKeywords: Array.isArray(raw.missingKeywords) ? raw.missingKeywords.slice(0, 30) : local.missingKeywords,
      recommendations: Array.isArray(raw.recommendations) ? raw.recommendations.slice(0, 8) : local.recommendations,
      checks: local.checks,
      tailoredData,
      providerUsed: resolved.kind
    };
  } catch (err) {
    return {
      ...local,
      providerUsed: 'builtin-synthesizer',
      fallbackReason: err.message
    };
  }
}

export async function generateCoverLetter(input) {
  const resolved = resolveProvider(input);
  if (resolved.kind === 'builtin') {
    return {
      coverLetter: generateCoverLetterLocal(input),
      providerUsed: 'builtin-synthesizer'
    };
  }

  const systemPrompt = `Write a tailored, authentic cover letter grounded strictly in the provided resume and job description. Return JSON: {"coverLetter": string}.`;
  const userPrompt = `Company: ${input.companyName || 'Target Company'}\nTone: ${input.tone}\nResume:\n${JSON.stringify(input.data)}\n\nJob Description:\n${input.jobDescription}`;

  try {
    const raw = resolved.kind === 'gemini'
      ? await callGeminiJson(resolved.key, systemPrompt, userPrompt)
      : await callOpenAIJson(resolved.key, systemPrompt, userPrompt);
    if (raw?.coverLetter && typeof raw.coverLetter === 'string') {
      return { coverLetter: raw.coverLetter.trim(), providerUsed: resolved.kind };
    }
    throw new Error('Malformed cover letter JSON');
  } catch (err) {
    return {
      coverLetter: generateCoverLetterLocal(input),
      providerUsed: 'builtin-synthesizer',
      fallbackReason: err.message
    };
  }
}
