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

test('Full authenticated API, AI, Portfolio, and Email Copy integration flow', async () => {
  const { server, db, baseUrl } = await startTestServer();

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);

    // 2. Protected profiles endpoint requires auth
    const unauthRes = await fetch(`${baseUrl}/api/profiles`);
    assert.equal(unauthRes.status, 401);

    // 3. Sign up new user -> receives session cookie and own personal starter profile
    const signupRes = await fetch(`${baseUrl}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Jagan T',
        email: 'jagan@example.dev',
        password: 'StrongPass!2026'
      })
    });
    assert.equal(signupRes.status, 201);
    const setCookie = signupRes.headers.get('set-cookie');
    assert.ok(setCookie && setCookie.includes('ff_session='));
    const cookie = setCookie.split(';')[0];

    const meRes = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } });
    assert.equal(meRes.status, 200);
    const meJson = await meRes.json();
    assert.equal(meJson.user.email, 'jagan@example.dev');

    // 4. User starts with their own personal starter profile
    const listRes = await fetch(`${baseUrl}/api/profiles`, { headers: { Cookie: cookie } });
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    assert.equal(listJson.profiles.length, 1);
    assert.equal(listJson.profiles[0].data.personal.fullName, 'Jagan T');
    assert.equal(listJson.profiles[0].data.personal.email, 'jagan@example.dev');

    // 5. Load a basic example preset
    const exRes = await fetch(`${baseUrl}/api/profiles/example/basic`, {
      method: 'POST',
      headers: { Cookie: cookie }
    });
    assert.equal(exRes.status, 201);

    // 6. AI Prompt-to-Profile generation (built-in synthesizer)
    const genRes = await fetch(`${baseUrl}/api/ai/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        prompt: "Hi I'm Jagan, a B.Tech CS student in Kerala skilled in React, Node.js, Python, and AI/ML. I built ResQRoute emergency routing platform and looking for a full-stack engineer role.",
        provider: 'builtin'
      })
    });
    assert.equal(genRes.status, 200);
    const generated = await genRes.json();
    assert.equal(generated.data.personal.fullName, 'Jagan');

    // 7. Create profile from AI output
    const createRes = await fetch(`${baseUrl}/api/profiles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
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

    // 8. Send Copy of Resume & Portfolio to Mail
    const mailRes = await fetch(`${baseUrl}/api/email/send-copy`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        profileId: created.id,
        recipientEmail: 'jagan@example.dev',
        kind: 'both',
        personalNote: 'Here is my latest resume & portfolio copy.',
        baseUrl
      })
    });
    assert.equal(mailRes.status, 201);
    const mailJson = await mailRes.json();
    assert.equal(mailJson.recipientEmail, 'jagan@example.dev');
    assert.ok(mailJson.previewHtml.includes('Jagan'));

    const outboxRes = await fetch(`${baseUrl}/api/email/outbox`, { headers: { Cookie: cookie } });
    assert.equal(outboxRes.status, 200);
    const outboxJson = await outboxRes.json();
    assert.equal(outboxJson.emails.length, 1);

    // 9. Public portfolio + visitor contact form + owner inbox
    const pubRes = await fetch(`${baseUrl}/api/public/jagan-portfolio`);
    assert.equal(pubRes.status, 200);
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

    const inboxRes = await fetch(`${baseUrl}/api/profiles/${created.id}/messages`, {
      headers: { Cookie: cookie }
    });
    assert.equal(inboxRes.status, 200);
    const inboxJson = await inboxRes.json();
    assert.equal(inboxJson.messages.length, 1);

    // 10. Logout clears session
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: cookie }
    });
    assert.equal(logoutRes.status, 200);
  } finally {
    db.close();
    await new Promise((resolve) => server.close(resolve));
  }
});
