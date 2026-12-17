// Cloudflare Pages middleware — canonical host redirect.
// Sends every request on the apex domain (kentopauto.com) to
// https://www.kentopauto.com with the same path and query string.
// (Pages _redirects cannot do host-level redirects, hence this file.)

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'kentopauto.com') {
    return Response.redirect('https://www.kentopauto.com' + url.pathname + url.search, 301);
  }
  return context.next();
}
