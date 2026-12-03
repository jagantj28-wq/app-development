import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/index.js';

async function startTestServer() {
  const { app, db } = createApp({ dbPath: ':memory:' });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return { server, db, baseUrl };
}

test('Full backend API integration flow', async () => {
  const { server, db, baseUrl } = await startTestServer();

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);

    // 2. Seeded sample profile exists
    const listRes = await fetch(`${baseUrl}/api/profiles`);
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    assert.equal(listJson.profiles.length, 1);
    const starter = listJson.profiles[0];
    assert.equal(starter.slug, 'alex-rivera');

    // 3. AI Prompt-to-Profile generation (built-in synthesizer)
    const genRes = await fetch(`${baseUrl}/api/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: "Hi I'm Jagan, a B.Tech CS student in Kerala skilled in React, Node.js, Python, and AI/ML. I built ResQRoute emergency routing platform and looking for a full-stack engineer role.",
        provider: 'builtin'
      })
    });
    assert.equal(genRes.status, 200);
    const generated = await genRes.json();
    assert.equal(generated.data.personal.fullName, 'Jagan');
    assert.ok(generated.data.skills.length >= 1);
    assert.ok(generated.data.projects.length >= 1);
    assert.equal(generated.providerUsed, 'builtin-synthesizer');

    // 4. Create new profile from AI output
    const createRes = await fetch(`${baseUrl}/api/profiles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: generated.title,
        slug: 'jagan-portfolio',
        published: true,
        data: generated.data,
        settings: generated.settings
      })
    });
    assert.equal(createRes.status, 201);
    const { profile: created } = await createRes.json();
    assert.equal(created.slug, 'jagan-portfolio');

    // 5. Enhance bullet
    const bulletRes = await fetch(`${baseUrl}/api/ai/enhance-bullet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        bullet: 'worked on emergency dispatch dashboard',
        role: 'Full-Stack Engineer',
        mode: 'quantify',
        provider: 'builtin'
      })
    });
    assert.equal(bulletRes.status, 200);
    const bulletJson = await bulletRes.json();
    assert.ok(bulletJson.enhanced.length > 20);

    // 6. ATS analysis + tailoring
    const atsRes = await fetch(`${baseUrl}/api/ai/ats-analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: created.data,
        jobDescription: 'Seeking Full-Stack Engineer proficient in React, Node.js, Docker, PostgreSQL, TypeScript, and CI/CD.',
        applyTailoring: true,
        provider: 'builtin'
      })
    });
    assert.equal(atsRes.status, 200);
    const atsJson = await atsRes.json();
    assert.ok(atsJson.score >= 24 && atsJson.score <= 100);
    assert.ok(atsJson.tailoredData);

    // 7. Cover letter generation
    const clRes = await fetch(`${baseUrl}/api/ai/cover-letter`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        data: created.data,
        jobDescription: 'React and Node.js full stack engineer building scalable apps.',
        companyName: 'Acme Labs',
        provider: 'builtin'
      })
    });
    assert.equal(clRes.status, 200);
    const clJson = await clRes.json();
    assert.ok(clJson.coverLetter.includes('Acme Labs'));

    // 8. Public portfolio fetch + contact form submission + owner inbox
    const pubRes = await fetch(`${baseUrl}/api/public/jagan-portfolio`);
    assert.equal(pubRes.status, 200);
    const pubJson = await pubRes.json();
    assert.equal(pubJson.portfolio.views, 1);

    const contactRes = await fetch(`${baseUrl}/api/public/jagan-portfolio/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        senderName: 'Recruiter Sam',
        senderEmail: 'sam@acmelabs.com',
        subject: 'Interview Invite',
        message: 'We loved your ResQRoute project and would like to chat!'
      })
    });
    assert.equal(contactRes.status, 201);

    const inboxRes = await fetch(`${baseUrl}/api/profiles/${created.id}/messages`);
    assert.equal(inboxRes.status, 200);
    const inboxJson = await inboxRes.json();
    assert.equal(inboxJson.messages.length, 1);
    assert.equal(inboxJson.messages[0].sender_name, 'Recruiter Sam');

    // 9. Export standalone HTML & Markdown safely
    const htmlRes = await fetch(`${baseUrl}/api/export/${created.id}/html`);
    assert.equal(htmlRes.status, 200);
    const htmlText = await htmlRes.text();
    assert.ok(htmlText.includes('<!doctype html>'));
    assert.ok(htmlText.includes('Jagan'));

    const mdRes = await fetch(`${baseUrl}/api/export/${created.id}/markdown`);
    assert.equal(mdRes.status, 200);
    const mdText = await mdRes.text();
    assert.ok(mdText.includes('# Jagan'));
  } finally {
    db.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
