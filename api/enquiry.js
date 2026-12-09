// Sends website enquiries by email through Resend.
// Needs the environment variable RESEND_API_KEY set in Vercel (Project → Settings → Environment Variables).

const FROM = 'Treevolution Website <forms@mail.leadseveryday.co.uk>';
const TO = ['admin@treevolutiontreeservices.co.uk', 'leads@leadseveryday.co.uk'];

const FIELDS = [
  ['service', 'Service'],
  ['name', 'Name'],
  ['phone', 'Phone'],
  ['email', 'Email'],
  ['postcode', 'Post code'],
  ['message', 'Message'],
];

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = {}; }
  }

  // Spam trap: real visitors never fill the hidden "website" field.
  if (clean(body.website, 200)) return res.status(200).json({ ok: true });

  const data = {};
  FIELDS.forEach(([key]) => { data[key] = clean(body[key], key === 'message' ? 5000 : 200); });
  const page = clean(body.page, 300);

  if (!data.name || !data.phone) {
    return res.status(400).json({ ok: false, error: 'Please give your name and phone number.' });
  }
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? data.email : '';

  const key = (process.env.RESEND_API_KEY || "").trim().replace(/^["']|["']$/g, "");
  if (!key) {
    console.error('RESEND_API_KEY is not set');
    return res.status(500).json({ ok: false, error: 'Email is not configured.' });
  }

  const rows = FIELDS.filter(([k]) => data[k]).map(([k, label]) =>
    `<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;font-weight:600;vertical-align:top;white-space:nowrap">${label}</td>` +
    `<td style="padding:8px 12px;border-bottom:1px solid #eee;white-space:pre-wrap">${esc(data[k])}</td></tr>`
  ).join('');
  const html =
    `<div style="font-family:Arial,sans-serif;font-size:15px;color:#111">` +
    `<h2 style="margin:0 0 12px;color:#578F28">New website enquiry</h2>` +
    `<table style="border-collapse:collapse">${rows}</table>` +
    (page ? `<p style="color:#777;font-size:13px;margin-top:16px">Sent from: ${esc(page)}</p>` : '') +
    `</div>`;
  const text = FIELDS.filter(([k]) => data[k]).map(([k, label]) => `${label}: ${data[k]}`).join('\n') +
    (page ? `\n\nSent from: ${page}` : '');

  const subject = '(YHC37098) Tree surgery Guildford - enquiry';

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: TO, subject, html, text, ...(email ? { reply_to: email } : {}) }),
    });
    if (!r.ok) {
      console.error('Resend error', r.status, await r.text());
      return res.status(502).json({ ok: false, error: 'Could not send.' });
    }
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Resend request failed', err);
    return res.status(502).json({ ok: false, error: 'Could not send.' });
  }
};
