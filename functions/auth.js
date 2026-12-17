// Cloudflare Pages Function: /auth
// Starts the Decap CMS GitHub OAuth flow.
//
// Secrets come from Cloudflare Pages environment variables only:
//   GITHUB_CLIENT_ID
// (GITHUB_CLIENT_SECRET is only used by /callback.)
// Nothing is hardcoded here.

const STATE_COOKIE = 'kt_oauth_state';

export async function onRequest(context) {
  const { request, env } = context;

  if (!env.GITHUB_CLIENT_ID) {
    return new Response(
      'OAuth is not configured: the GITHUB_CLIENT_ID environment variable is missing on this Pages project.',
      { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
    );
  }

  const url = new URL(request.url);
  const redirectUri = url.origin + '/callback';
  const scope = url.searchParams.get('scope') || 'repo,user';

  // random state, stored in a short-lived cookie and checked again in /callback
  const state = crypto.randomUUID();

  const authorize = new URL('https://github.com/login/oauth/authorize');
  authorize.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  authorize.searchParams.set('redirect_uri', redirectUri);
  authorize.searchParams.set('scope', scope);
  authorize.searchParams.set('state', state);

  const headers = new Headers();
  headers.set('Location', authorize.toString());
  headers.append(
    'Set-Cookie',
    STATE_COOKIE + '=' + state + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600'
  );
  return new Response(null, { status: 302, headers });
}
