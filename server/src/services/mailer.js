import nodemailer from 'nodemailer';
import { escapeHtml, safeUrl } from '../utils/htmlEscape.js';
import { renderStandalonePortfolioHtml, renderResumeMarkdown } from '../routes/export.js';

export function isSmtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASS?.trim()
  );
}

export function buildCopyEmailPayload({ profile, kind = 'both', subject = '', personalNote = '', baseUrl = '' }) {
  const { data } = profile;
  const p = data.personal || {};
  const port = data.portfolio || {};
  const fullName = p.fullName || 'Candidate';
  const headline = p.headline || 'Professional Profile';

  const resolvedSubject = subject.trim() || (
    kind === 'resume'
      ? `Resume Copy — ${fullName} (${headline})`
      : kind === 'portfolio'
        ? `Portfolio Copy — ${fullName} (${headline})`
        : `Resume & Portfolio Copy — ${fullName}`
  );

  const publicUrl = baseUrl && profile.published
    ? `${baseUrl.replace(/\/+$/, '')}/p/${encodeURIComponent(profile.slug)}`
    : '';

  const includeResume = kind === 'resume' || kind === 'both';
  const includePortfolio = kind === 'portfolio' || kind === 'both';

  const expRows = (data.experience || []).map((exp) => `
    <div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #e2e8f0;">
      <div style="font-weight:700;color:#0f172a;font-size:15px;">${escapeHtml(exp.role)} — ${escapeHtml(exp.company)}</div>
      <div style="color:#64748b;font-size:13px;margin:2px 0 6px;">${escapeHtml(exp.startDate)} – ${escapeHtml(exp.current ? 'Present' : exp.endDate)}${exp.location ? ` · ${escapeHtml(exp.location)}` : ''}</div>
      <ul style="margin:0;padding-left:18px;color:#334155;font-size:14px;line-height:1.5;">
        ${(exp.bullets || []).filter(Boolean).map((b) => `<li style="margin-bottom:4px;">${escapeHtml(b)}</li>`).join('')}
      </ul>
    </div>
  `).join('');

  const projectCards = (data.projects || []).map((proj) => `
    <div style="margin-bottom:12px;padding:12px 14px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;">
      <div style="font-weight:700;color:#0f172a;font-size:15px;">${escapeHtml(proj.name)}${proj.role ? ` <span style="color:#475569;font-weight:500;font-size:13px;">(${escapeHtml(proj.role)})</span>` : ''}</div>
      ${proj.tagline ? `<div style="color:#2563eb;font-size:13px;font-weight:600;margin:3px 0;">${escapeHtml(proj.tagline)}</div>` : ''}
      <p style="margin:4px 0;color:#334155;font-size:14px;line-height:1.5;">${escapeHtml(proj.description)}</p>
      ${proj.impact ? `<div style="color:#0f172a;font-size:13px;margin-top:4px;"><strong>Impact:</strong> ${escapeHtml(proj.impact)}</div>` : ''}
      ${(proj.techStack || []).length ? `<div style="color:#64748b;font-size:12px;margin-top:5px;">Stack: ${escapeHtml(proj.techStack.join(', '))}</div>` : ''}
    </div>
  `).join('');

  const skillsRows = (data.skills || []).map((g) => `
    <div style="margin-bottom:6px;font-size:14px;color:#334155;">
      <strong style="color:#0f172a;">${escapeHtml(g.category)}:</strong> ${escapeHtml((g.items || []).join(', '))}
    </div>
  `).join('');

  const eduRows = (data.education || []).map((ed) => `
    <div style="margin-bottom:8px;font-size:14px;color:#334155;">
      <strong style="color:#0f172a;">${escapeHtml(ed.degree)}</strong>${ed.field ? `, ${escapeHtml(ed.field)}` : ''} — ${escapeHtml(ed.institution)} (${escapeHtml(ed.startDate)} – ${escapeHtml(ed.endDate)})
    </div>
  `).join('');

  const contactBits = [p.email, p.phone, p.location, safeUrl(p.website), safeUrl(p.github), safeUrl(p.linkedin)]
    .filter(Boolean)
    .map((item) => escapeHtml(item))
    .join(' · ');

  const htmlBody = `<!doctype html>
<html lang="en">
<head><meta charset="UTF-8"><title>${escapeHtml(resolvedSubject)}</title></head>
<body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:680px;margin:0 auto;background:#ffffff;border-radius:14px;border:1px solid #cbd5e1;overflow:hidden;">
    <tr>
      <td style="padding:24px 28px;background:linear-gradient(135deg,#0f172a,#1e293b);color:#ffffff;">
        <div style="font-size:12px;text-transform:uppercase;letter-spacing:1.2px;color:#93c5fd;font-weight:700;">FolioForge AI Copy</div>
        <h1 style="margin:6px 0 4px;font-size:24px;line-height:1.2;">${escapeHtml(fullName)}</h1>
        <div style="font-size:15px;color:#e2e8f0;">${escapeHtml(headline)}</div>
        ${contactBits ? `<div style="font-size:12px;color:#cbd5e1;margin-top:10px;">${contactBits}</div>` : ''}
      </td>
    </tr>
    <tr>
      <td style="padding:24px 28px;">
        ${personalNote.trim() ? `
          <div style="margin-bottom:20px;padding:12px 16px;background:#eff6ff;border-left:4px solid #2563eb;border-radius:6px;color:#1e3a8a;font-size:14px;line-height:1.5;">
            ${escapeHtml(personalNote)}
          </div>
        ` : ''}

        ${includePortfolio ? `
          <h2 style="margin:0 0 8px;font-size:17px;color:#1d4ed8;border-bottom:2px solid #e2e8f0;padding-bottom:6px;">Portfolio Overview</h2>
          <p style="margin:0 0 10px;font-size:15px;font-weight:600;color:#0f172a;">${escapeHtml(port.heroTagline || data.summary)}</p>
          <p style="margin:0 0 14px;font-size:14px;color:#334155;line-height:1.6;">${escapeHtml(port.aboutNarrative || data.summary)}</p>
          ${publicUrl ? `<p style="margin:0 0 18px;"><a href="${escapeHtml(publicUrl)}" style="display:inline-block;padding:10px 16px;background:#2563eb;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700;font-size:14px;">Open Live Portfolio</a></p>` : ''}
        ` : ''}

        ${includeResume ? `
          <h2 style="margin:18px 0 8px;font-size:17px;color:#1d4ed8;border-bottom:2px solid #e2e8f0;padding-bottom:6px;">Professional Summary</h2>
          <p style="margin:0 0 16px;font-size:14px;color:#334155;line-height:1.6;">${escapeHtml(data.summary)}</p>
        ` : ''}

        ${expRows && includeResume ? `
          <h2 style="margin:18px 0 10px;font-size:17px;color:#1d4ed8;border-bottom:2px solid #e2e8f0;padding-bottom:6px;">Experience</h2>
          ${expRows}
        ` : ''}

        ${projectCards ? `
          <h2 style="margin:18px 0 10px;font-size:17px;color:#1d4ed8;border-bottom:2px solid #e2e8f0;padding-bottom:6px;">Featured Projects</h2>
          ${projectCards}
        ` : ''}

        ${skillsRows ? `
          <h2 style="margin:18px 0 10px;font-size:17px;color:#1d4ed8;border-bottom:2px solid #e2e8f0;padding-bottom:6px;">Skills</h2>
          ${skillsRows}
        ` : ''}

        ${eduRows && includeResume ? `
          <h2 style="margin:18px 0 10px;font-size:17px;color:#1d4ed8;border-bottom:2px solid #e2e8f0;padding-bottom:6px;">Education</h2>
          ${eduRows}
        ` : ''}
      </td>
    </tr>
    <tr>
      <td style="padding:14px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
        Sent from FolioForge AI Studio${publicUrl ? ` · Live link: ${escapeHtml(publicUrl)}` : ''}
      </td>
    </tr>
  </table>
</body>
</html>`;

  const textBody = [
    resolvedSubject,
    '='.repeat(resolvedSubject.length),
    personalNote ? `\nNote: ${personalNote}\n` : '',
    publicUrl ? `Live Portfolio: ${publicUrl}\n` : '',
    renderResumeMarkdown(profile)
  ].filter(Boolean).join('\n');

  const attachments = [];
  if (includePortfolio) {
    attachments.push({
      filename: `${profile.slug || 'portfolio'}.html`,
      content: renderStandalonePortfolioHtml(profile),
      contentType: 'text/html'
    });
  }
  if (includeResume) {
    attachments.push({
      filename: `${profile.slug || 'resume'}.md`,
      content: renderResumeMarkdown(profile),
      contentType: 'text/markdown'
    });
  }

  return { subject: resolvedSubject, htmlBody, textBody, attachments };
}

export async function dispatchCopyEmail({ recipientEmail, payload }) {
  if (!isSmtpConfigured()) {
    return {
      deliveryMode: 'outbox-preview',
      status: 'saved_to_outbox',
      message: 'Saved email copy to Outbox (configure SMTP_* env vars for live SMTP delivery).'
    };
  }

  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST.trim(),
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER.trim(),
      pass: process.env.SMTP_PASS.trim()
    }
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM?.trim() || process.env.SMTP_USER.trim(),
    to: recipientEmail,
    subject: payload.subject,
    text: payload.textBody,
    html: payload.htmlBody,
    attachments: payload.attachments
  });

  return {
    deliveryMode: 'smtp',
    status: 'delivered',
    message: `Email delivered to ${recipientEmail} via SMTP.`
  };
}
