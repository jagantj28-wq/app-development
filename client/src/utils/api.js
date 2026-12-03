async function request(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await res.json() : await res.text();
  if (!res.ok) {
    const message = typeof payload === 'object' && payload?.error ? payload.error : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return payload;
}

export const api = {
  getMe: () => request('/api/auth/me'),
  signup: (body) => request('/api/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),

  getAiStatus: () => request('/api/ai/status'),
  listProfiles: () => request('/api/profiles'),
  createProfile: (body) => request('/api/profiles', { method: 'POST', body: JSON.stringify(body) }),
  updateProfile: (id, body) => request(`/api/profiles/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProfile: (id) => request(`/api/profiles/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  duplicateProfile: (id) => request(`/api/profiles/${encodeURIComponent(id)}/duplicate`, { method: 'POST' }),
  listVersions: (id) => request(`/api/profiles/${encodeURIComponent(id)}/versions`),
  createVersion: (id, label) => request(`/api/profiles/${encodeURIComponent(id)}/versions`, { method: 'POST', body: JSON.stringify({ label }) }),
  restoreVersion: (id, versionId) => request(`/api/profiles/${encodeURIComponent(id)}/restore/${encodeURIComponent(versionId)}`, { method: 'POST' }),
  listMessages: (id) => request(`/api/profiles/${encodeURIComponent(id)}/messages`),

  aiGenerate: (body) => request('/api/ai/generate', { method: 'POST', body: JSON.stringify(body) }),
  aiEnhanceBullet: (body) => request('/api/ai/enhance-bullet', { method: 'POST', body: JSON.stringify(body) }),
  aiAtsAnalyze: (body) => request('/api/ai/ats-analyze', { method: 'POST', body: JSON.stringify(body) }),
  aiCoverLetter: (body) => request('/api/ai/cover-letter', { method: 'POST', body: JSON.stringify(body) }),

  getEmailStatus: () => request('/api/email/status'),
  saveEmailSettings: (body) => request('/api/email/settings', { method: 'PUT', body: JSON.stringify(body) }),
  clearEmailSettings: () => request('/api/email/settings', { method: 'DELETE' }),
  verifyEmailSettings: (body) => request('/api/email/verify', { method: 'POST', body: JSON.stringify(body) }),
  listOutbox: () => request('/api/email/outbox'),
  sendEmailCopy: (body) => request('/api/email/send-copy', { method: 'POST', body: JSON.stringify(body) }),

  getPublicPortfolio: (slug) => request(`/api/public/${encodeURIComponent(slug)}`),
  sendPublicContact: (slug, body) => request(`/api/public/${encodeURIComponent(slug)}/contact`, { method: 'POST', body: JSON.stringify(body) })
};
