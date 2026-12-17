/* ==========================================================================
   seo-lib.js — shared SEO / GEO helpers used by every page generator
   --------------------------------------------------------------------------
   Why this file exists: title + description + OG + Product schema were being
   assembled separately in build.js, build-catalogue-pages.js and
   build-parking-pages.js. The three copies drifted (mid-word "…" truncation,
   titles over 68 chars, no Offers). Everything now goes through here.
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');

const SITE = 'https://www.kentopauto.com';
const ROOT = path.resolve(__dirname, '..');

/* ------------------------------------------------------------ image size -- */
/** Read intrinsic width/height straight from the file header (JPEG / PNG).
 *  Needed because og:image:width/height must match the real file or WhatsApp
 *  and LinkedIn render a cropped or letterboxed card. */
function imageSize(relOrAbs) {
  /* On Windows path.isAbsolute('/assets/x.jpg') is TRUE, which silently sent
     every site-relative URL to C:\assets\x.jpg and returned nothing. Treat a
     bare leading slash as site-relative; only a drive letter or UNC is absolute. */
  const isWinAbs = /^[a-zA-Z]:[\\/]/.test(relOrAbs) || /^\\\\/.test(relOrAbs);
  const p = isWinAbs || (path.isAbsolute(relOrAbs) && !relOrAbs.startsWith('/') && !relOrAbs.startsWith('\\'))
    ? relOrAbs
    : path.join(ROOT, relOrAbs.replace(/^\/+/, ''));
  let buf;
  try {
    buf = fs.readFileSync(p);
  } catch (e) {
    return null;
  }
  // PNG: IHDR at byte 16
  if (buf.length > 24 && buf[0] === 0x89 && buf[1] === 0x50) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  // JPEG: walk segments to the first SOFn
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let off = 2;
    while (off + 9 < buf.length) {
      if (buf[off] !== 0xff) {
        off++;
        continue;
      }
      const marker = buf[off + 1];
      const len = buf.readUInt16BE(off + 2);
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { h: buf.readUInt16BE(off + 5), w: buf.readUInt16BE(off + 7) };
      }
      off += 2 + len;
    }
  }
  return null;
}

/* ------------------------------------------------------------- titles ---- */
const TITLE_SOFT = 62; // ~600px at 16px — what Google actually shows
const TITLE_HARD = 68;

/** Pick the longest candidate that fits. Falls back to the shortest one so a
 *  page never ships a 90-character title just because every candidate missed. */
function pickTitle(candidates, soft = TITLE_SOFT, hard = TITLE_HARD) {
  const clean = candidates.filter(Boolean);
  const withinSoft = clean.find((t) => t.length <= soft);
  if (withinSoft) return withinSoft;
  const withinHard = clean.find((t) => t.length <= hard);
  if (withinHard) return withinHard;
  return clean.reduce((a, b) => (a.length <= b.length ? a : b));
}

/* -------------------------------------------------------- descriptions ---- */
/** Collapse whitespace, guarantee a terminal period, strip any leftover
 *  ellipsis that an older build may have baked into the source text. */
function tidy(s) {
  let out = String(s || '')
    .replace(/\s+/g, ' ')
    .replace(/\s*…\s*$/, '')
    .replace(/\s*\.\.\.\s*$/, '')
    .trim();
  if (out && !/[.!?]$/.test(out)) out += '.';
  return out;
}

/** Cut a sentence to a length budget without ever splitting a word and without
 *  appending "…" (a dangling ellipsis in a SERP snippet signals auto-generated
 *  filler to both Google and AI summarisers). Sentence boundary first. */
function cutClean(text, limit) {
  const s = tidy(text);
  if (s.length <= limit) return s;
  const sentences = s.match(/[^.!?]+[.!?]+/g) || [s];
  let acc = '';
  for (const sen of sentences) {
    if ((acc + ' ' + sen).trim().length > limit) break;
    acc = (acc + ' ' + sen).trim();
  }
  if (acc.length > 40) return acc;
  // no sentence fits — fall back to a whole-word cut, closed with a period
  const words = s.split(' ');
  let w = '';
  for (const word of words) {
    if ((w + ' ' + word).trim().length > limit - 1) break;
    w = (w + ' ' + word).trim();
  }
  /* A cut that lands on "…indoor unit, the" reads like a machine ran out of
     characters. Drop trailing connectives / articles until the last word
     carries meaning, then close the sentence. */
  const DANGLING = /^(the|a|an|and|or|with|for|of|to|in|on|from|that|which|plus|its|their|every|each|per)$/i;
  let parts = (w || s.slice(0, limit - 1)).split(' ');
  while (parts.length > 4 && (DANGLING.test(parts[parts.length - 1]) || parts[parts.length - 1].length < 2)) {
    parts.pop();
  }
  const out = parts.join(' ').replace(/[\s,;:—–-]+$/, '');
  return out + '.';
}

const DESC_LIMIT = 156; // <158 chars, Google truncates around 155–160

/** Build a description from a unique core sentence plus the strongest closing
 *  fragment that still fits. Never exceeds DESC_LIMIT, never ends in "…". */
function metaDesc(core, tails = [
  'FOB Guangzhou, low MOQ, mixed containers.',
  'FOB Guangzhou, low MOQ, mixed orders.',
  'FOB Guangzhou, low MOQ.',
  'FOB Guangzhou.',
], limit = DESC_LIMIT) {
  const base = cutClean(core, limit);
  if (base.length >= limit) return base;
  for (const t of tails) {
    if (base.length + 1 + t.length <= limit) return base + ' ' + t;
  }
  return base;
}

/* -------------------------------------------------------------- offers ---- */
/** Product schema without `offers` is not eligible for Google's product
 *  treatments at all. This is a quote-based B2B line, so no price is invented:
 *  availability, condition, currency and the FOB basis are stated and the
 *  numeric price is left to the quotation. */
function productOffers({ url, sku, note }) {
  return {
    '@type': 'Offer',
    url: SITE + url,
    availability: 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    businessFunction: 'http://purl.org/goodrelations/v1#Sell',
    priceCurrency: 'USD',
    seller: { '@id': SITE + '/#organization' },
    ...(sku ? { sku } : {}),
    priceSpecification: {
      '@type': 'PriceSpecification',
      priceCurrency: 'USD',
      valueAddedTaxIncluded: false,
      description:
        note ||
        'FOB Guangzhou, quoted per order; minimum order quantity applies and mixed models can share one container.',
    },
  };
}

/* ------------------------------------------------------------ og extras ---- */
/** og:image:width / height / alt — the three tags that decide whether WhatsApp
 *  renders a wide card or a cropped square, and whether LinkedIn shows alt text. */
function ogImageTags(absImageUrl, relImage, alt) {
  const size = imageSize(relImage || '/assets/img/og-cover.jpg');
  const w = size ? size.w : 1200;
  const h = size ? size.h : 630;
  return `<meta property="og:image:width" content="${w}">
<meta property="og:image:height" content="${h}">
<meta property="og:image:type" content="${/\.png$/i.test(relImage || '') ? 'image/png' : 'image/jpeg'}">
<meta property="og:image:alt" content="${alt}">`;
}

module.exports = {
  SITE,
  imageSize,
  pickTitle,
  metaDesc,
  cutClean,
  tidy,
  productOffers,
  ogImageTags,
  DESC_LIMIT,
  TITLE_SOFT,
  TITLE_HARD,
};
