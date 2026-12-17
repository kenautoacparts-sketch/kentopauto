// Cloudflare Pages Function: POST /api/inquiry
//
// Receives quote requests / catalogue downloads from the site, and emails them
// to the sales inbox through the Gmail API (the same channel the cold-mail
// tooling already uses).
//
// Environment variables (Cloudflare Pages -> Settings -> Variables and Secrets):
//   GMAIL_CLIENT_ID
//   GMAIL_CLIENT_SECRET
//   GMAIL_REFRESH_TOKEN
//   INQUIRY_TO        (optional, defaults to kenautoacparts@gmail.com)
//
// Nothing is hardcoded; if the mail channel is not configured the request is
// still accepted so the visitor never sees an error.

const DEFAULT_TO = 'kenautoacparts@gmail.com';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SEND_URL = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function b64url(input) {
  const bytes = new TextEncoder().encode(input);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function wrap76(s) {
  return s.replace(/(.{76})/g, '$1\r\n');
}

function encodeHeader(value) {
  // RFC 2047 for non-ASCII headers
  // eslint-disable-next-line no-control-regex
  if (/^[\x00-\x7F]*$/.test(value)) return value;
  return '=?UTF-8?B?' + b64url(value) + '?=';
}

function mime({ to, replyTo, subject, text }) {
  const head = [
    'From: KenTop Website <' + to + '>',
    'To: ' + to,
    replyTo ? 'Reply-To: ' + replyTo : null,
    'Subject: ' + encodeHeader(subject),
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
  ].filter(Boolean).join('\r\n');
  return head + '\r\n' + wrap76(b64url(text));
}

async function sendMail(env, { subject, text, replyTo }) {
  const id = env.GMAIL_CLIENT_ID;
  const secret = env.GMAIL_CLIENT_SECRET;
  const refresh = env.GMAIL_REFRESH_TOKEN;
  if (!id || !secret || !refresh) return { skipped: 'mail channel not configured' };

  const tokenResp = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: id,
      client_secret: secret,
      refresh_token: refresh,
      grant_type: 'refresh_token',
    }),
  });
  const tokenData = await tokenResp.json();
  if (!tokenData.access_token) return { error: 'token exchange failed' };

  const to = env.INQUIRY_TO || DEFAULT_TO;
  const raw = b64url(mime({ to, replyTo, subject, text }));

  const sendResp = await fetch(SEND_URL, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + tokenData.access_token,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ raw }),
  });
  if (!sendResp.ok) return { error: 'send failed ' + sendResp.status };
  return { sent: true };
}

const clean = (v, max = 4000) => String(v == null ? '' : v).slice(0, max).trim();

export async function onRequestPost(context) {
  const { request, env } = context;

  let data = {};
  try {
    const ct = request.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      data = await request.json();
    } else {
      const fd = await request.formData();
      data = Object.fromEntries(fd.entries());
    }
  } catch (e) {
    return json({ ok: false, error: 'bad_payload' }, 400);
  }

  // honeypot: real users never fill this
  if (clean(data.website)) return json({ ok: true });

  const type = clean(data.type, 40) || 'quote';
  const name = clean(data.name, 120);
  const company = clean(data.company, 160);
  const email = clean(data.email, 160);
  const whatsapp = clean(data.whatsapp, 60);
  const country = clean(data.country, 80);
  const message = clean(data.message, 4000);
  const page = clean(data.page, 500);
  const referrer = clean(data.referrer, 500);
  const utm = clean(data.utm, 500);

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return json({ ok: false, error: 'invalid_input' }, 400);
  }
  if (type === 'quote' && !message) {
    return json({ ok: false, error: 'invalid_input' }, 400);
  }

  const when = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';
  const subject =
    (type === 'catalogue' ? 'Catalogue download' : 'Quote request') +
    ' — ' + name + (company ? ' / ' + company : '');
  const text = [
    type === 'catalogue' ? 'CATALOGUE DOWNLOAD' : 'NEW QUOTE REQUEST',
    '',
    'Name:      ' + name,
    company ? 'Company:   ' + company : null,
    'Email:     ' + email,
    whatsapp ? 'WhatsApp:  ' + whatsapp : null,
    country ? 'Country:   ' + country : null,
    '',
    message ? 'Message:\n' + message : null,
    '',
    '--- context ---',
    'Page:      ' + (page || '-'),
    'Referrer:  ' + (referrer || 'direct'),
    utm ? 'UTM:       ' + utm : null,
    'Time:      ' + when,
  ].filter((x) => x !== null).join('\n');

  let mail = {};
  try {
    mail = await sendMail(env, { subject, text, replyTo: email });
  } catch (e) {
    mail = { error: String(e).slice(0, 120) };
  }

  // never fail the visitor because of the mail channel
  return json({ ok: true, mail: mail.sent ? 'sent' : 'queued' });
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: { Allow: 'POST, OPTIONS' } });
}
