// Cloudflare Pages Function: /callback
// Finishes the Decap CMS GitHub OAuth flow: exchanges the code for an access
// token and hands it back to the Decap popup window.
//
// Secrets come from Cloudflare Pages environment variables only:
//   GITHUB_CLIENT_ID
//   GITHUB_CLIENT_SECRET
// Nothing is hardcoded here.

const STATE_COOKIE = 'kt_oauth_state';

function getCookie(request, name) {
  const cookie = request.headers.get('Cookie') || '';
  const parts = cookie.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      return part.slice(idx + 1).trim();
    }
  }
  return null;
}

function popupPage(message) {
  // message is already a JSON string like {"token":"...","provider":"github"}
  //
  // Decap CMS expects a two-way handshake:
  //   1. the popup posts "authorizing:github" to the opener
  //   2. the opener answers with a message
  //   3. the popup then posts "authorization:github:success:<json>" back, using
  //      the origin of that answer
  // A blind first post (what this file used to do) is ignored by the CMS.
  let obj;
  try { obj = JSON.parse(message); } catch (e) { obj = { token: String(message), provider: 'github' }; }
  const payload = JSON.stringify(obj).replace(/</g, '\\u003c');

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>KenTop CMS sign-in</title></head>
<body>
<p style="font-family:system-ui,sans-serif;padding:24px">Signing you in… you can close this window if it does not close itself.</p>
<script>
(function () {
  var content = ${payload};
  var sent = false;

  function send(targetOrigin) {
    if (sent) return;
    sent = true;
    try {
      window.opener.postMessage('authorization:github:success:' + JSON.stringify(content), targetOrigin);
    } catch (e) {}
    window.removeEventListener('message', receiveMessage, false);
    setTimeout(function () { window.close(); }, 600);
  }

  function receiveMessage(e) {
    // the opener acknowledged "authorizing:github" — reply with the token to its origin
    send(e.origin || '*');
  }

  if (window.opener) {
    window.addEventListener('message', receiveMessage, false);
    window.opener.postMessage('authorizing:github', '*');
    // fallback: if the CMS never answers the handshake, send anyway after a moment
    setTimeout(function () { send('*'); }, 1800);
  }
})();
</script>
</body></html>`;
  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

function errorPage(text) {
  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>KenTop CMS sign-in error</title></head>
<body><p style="font-family:system-ui,sans-serif;padding:24px">${text}</p>
<script>
(function () {
  try {
    if (window.opener) window.opener.postMessage('authorization:github:error:' + JSON.stringify({ message: ${JSON.stringify(text)} }), '*');
  } catch (e) {}
})();
</script>
</body></html>`;
  return new Response(html, {
    status: 400,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export async function onRequest(context) {
  const { request, env } = context;

  if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
    return new Response(
      'OAuth is not configured: GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET are missing on this Pages project.',
      { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
    );
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = getCookie(request, STATE_COOKIE);

  if (!code) return errorPage('Missing authorization code.');
  if (!state || !cookieState || state !== cookieState) {
    return errorPage('Invalid OAuth state — please start the sign-in again from /admin.');
  }

  const tokenResp = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      client_id: env.GITHUB_CLIENT_ID,
      client_secret: env.GITHUB_CLIENT_SECRET,
      code: code,
      redirect_uri: url.origin + '/callback',
    }),
  });

  let tokenData = null;
  try { tokenData = await tokenResp.json(); } catch (e) {}

  if (!tokenData || !tokenData.access_token) {
    const msg = (tokenData && tokenData.error_description) || 'GitHub denied the sign-in.';
    return errorPage('Could not get a token: ' + String(msg));
  }

  const payload = JSON.stringify({ token: tokenData.access_token, provider: 'github' });
  const resp = popupPage(payload);
  // clear the state cookie
  resp.headers.append(
    'Set-Cookie',
    STATE_COOKIE + '=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0'
  );
  return resp;
}
