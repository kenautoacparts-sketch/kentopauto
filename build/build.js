/* ==========================================================================
   KenTop static site generator — category / model / trust pages + sitemap
   Usage: node build/build.js
   Source of truth for product data: #productData JSON inside index.html
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SEO = require('./seo-lib.js');
const CATALOGUE = require('./lib/catalogue.js').items();
const SITE = 'https://www.kentopauto.com';
const WA = 'https://wa.me/8618826277971';
const waLink = (t) => WA + '?text=' + encodeURIComponent('Hello KenTop, ' + t);
const TODAY = new Date().toISOString().slice(0, 10);

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');const write = (p, html) => {
  const full = path.join(ROOT, p);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
};
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const slugify = (s) =>
  String(s)
    .toLowerCase()
    .replace(/·/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

/* ---------------------------------------------------------------- data ---- */
const homepage = read('index.html');
const productData = JSON.parse(
  homepage.match(/<script[^>]*id="productData"[^>]*>([\s\S]*?)<\/script>/)[1]
);

const CAT_ORDER = [
  { key: 'evap', dir: 'evaporators', name: 'Evaporators', short: 'Evaporators' },
  { key: 'cd', dir: 'condensers', name: 'Condensers', short: 'Condensers' },
  { key: 'comp', dir: 'compressors', name: 'Compressors', short: 'Compressors' },
  { key: 'kit', dir: 'ac-kits', name: 'Complete AC Systems', short: 'Complete AC System' },
];
const catByKey = Object.fromEntries(CAT_ORDER.map((c) => [c.key, c]));

/** products grouped by category, each with slug + urls */
const products = CAT_ORDER.map((cat) => {
  const items = Object.entries(productData)
    .filter(([k]) => k.startsWith(cat.key + '-'))
    .map(([key, d]) => {
      const slug = slugify(d.code);
      return {
        key,
        ...d,
        cat,
        slug,
        url: `/products/${cat.dir}/${slug}/`,
      };
    });
  return { ...cat, items };
});
const allProducts = products.flatMap((c) => c.items);

/* ------------------------------------------------------- header / footer --- */
function stripNodeIds(s) {
  return s.replace(/\s*data-page-node-id="[^"]*"/g, '').replace(/(src|href)="assets\//g, '$1="/assets/');
}

function extractHeader() {
  const start = homepage.indexOf('<header class="site-header"');
  const end = homepage.indexOf('</div>', homepage.indexOf('id="navBackdrop"')) + 6;
  let html = homepage.slice(start, end);
  html = stripNodeIds(html);
  html = html.replace(/href="#home"/g, 'href="/"');
  html = html.replace(/href="#(?!home)/g, 'href="/#');
  html = html.replace('aria-label="KenTop Global Auto Air Conditioning — home"', 'aria-label="KenTop Auto Air Conditioning — home"');
  return html;
}

function extractFooter() {
  const start = homepage.indexOf('<footer class="site-footer"');
  const end = homepage.indexOf('</footer>') + 9;
  let html = stripNodeIds(homepage.slice(start, end));
  html = html.replace(/href="#(?!home)/g, 'href="/#');
  html = html.replace('href="#home"', 'href="/"');
  // product range column -> real category pages
  CAT_ORDER.forEach((cat) => {
    const re = new RegExp('<li><a href="/#products"[^>]*>' + cat.short.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '</a></li>');
    html = html.replace(re, `<li><a href="/products/${cat.dir}/">${cat.short}</a></li>`);
  });
  return html;
}

const HEADER = extractHeader();
const FOOTER = extractFooter();

/* ------------------------------------------------------------- layout ----- */
const FONT_LINK =
  '<link rel="preconnect" href="https://fonts.googleapis.com">\n' +
  '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n' +
  '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">';

const ORG = {
  '@type': 'Organization',
  '@id': SITE + '/#organization',
  name: 'KenTop Auto Air Conditioning',
  alternateName: 'KenTop Auto',
  url: SITE + '/',
  logo: {
    '@type': 'ImageObject',
    url: SITE + '/assets/img/kentop-logo.png',
    width: 1944,
    height: 496,
  },
  image: SITE + '/assets/img/og-cover.jpg',
  description:
    'Automotive air conditioning systems and parts from Guangzhou, China: evaporators, condensers, compressors and complete AC kits.',
  email: 'kenautoacparts@gmail.com',
  telephone: '+86-188-2627-7971',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Guangzhou',
    addressRegion: 'Guangdong',
    addressCountry: 'CN',
  },
  areaServed: ['VN', 'TH', 'ID', 'PH', 'MY', 'AE', 'SA', 'MX', 'BR', 'ZA', 'IN', 'EG'],
  knowsAbout: [
    'Automotive air conditioning',
    'Truck and van evaporator assemblies',
    'Bus and truck condensers with electric fans',
    'Automotive AC compressors 12V and 24V',
    'Universal retrofit AC kits for commercial vehicles',
    'Parking air conditioners for trucks and RVs',
    'Mixed container consolidation for auto parts importers',
  ],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: '+86-188-2627-7971',
      email: 'kenautoacparts@gmail.com',
      availableLanguage: ['en', 'zh'],
      hoursAvailable: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '08:00',
        closes: '22:00',
      },
    },
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Automotive AC parts catalogue',
    itemListElement: [
      { '@type': 'OfferCatalog', name: 'Evaporator assemblies', url: SITE + '/products/evaporators/' },
      { '@type': 'OfferCatalog', name: 'Condensers with fans', url: SITE + '/products/condensers/' },
      { '@type': 'OfferCatalog', name: 'AC compressors', url: SITE + '/products/compressors/' },
      { '@type': 'OfferCatalog', name: 'Complete AC kits', url: SITE + '/products/ac-kits/' },
      { '@type': 'OfferCatalog', name: 'Parking air conditioners', url: SITE + '/products/parking-ac/' },
    ],
  },
};

function crumbHtml(items) {
  const lis = items
    .map((it, i) => {
      const last = i === items.length - 1;
      if (last) return `<li aria-current="page">${esc(it.name)}</li>`;
      return `<li><a href="${it.url}">${esc(it.name)}</a></li>`;
    })
    .join('');
  return `<nav aria-label="Breadcrumb"><ol class="crumb">${lis}</ol></nav>`;
}

function crumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: SITE + (it.url === '/' ? '/' : it.url),
    })),
  };
}

function layout({ urlPath, title, desc, body, schema = [], image, ogType = 'website', imageAlt }) {
  const canonical = SITE + urlPath;
  const relImage = image || '/assets/img/og-cover.jpg';
  const ogImage = SITE + relImage;
  const alt = esc(imageAlt || title);
  const graph = { '@context': 'https://schema.org', '@graph': [...schema, ORG] };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0A1E38">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="KenTop Auto">
<meta name="geo.region" content="CN-44">
<meta name="geo.placename" content="Guangzhou">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="KenTop Auto Air Conditioning">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ogImage}">
${SEO.ogImageTags(ogImage, relImage, alt)}
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@kentopac">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${ogImage}">
<meta name="twitter:image:alt" content="${alt}">
<link rel="icon" href="/assets/img/kentop-logo-square.png" type="image/png">
${FONT_LINK}
<link rel="stylesheet" href="/assets/css/style.css">
<link rel="stylesheet" href="/assets/css/inner.css">
<script type="application/ld+json">
${JSON.stringify(graph, null, 1)}
</script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>

${HEADER}

<main id="main">
${body}
</main>

${FOOTER}
<script src="/assets/js/inner.js" defer></script>
</body>
</html>
`;
}

/* --------------------------------------------------- shared components ---- */
const CARD_SPECS = require('./card-specs.js');

const EMPTY_SVG = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="5" y="7" width="22" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="14" r="2.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M6 23l6-6 5 5 4-3 5 4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`;

function productCard(p) {
  const media = p.img
    ? `<div class="product-media"><a href="${p.url}" tabindex="-1" aria-hidden="true"><img src="/${p.img}" alt="${esc(p.alt || p.title)}" width="1100" height="695" loading="lazy" decoding="async"></a></div>`
    : `<div class="product-media is-empty"><div class="media-empty">${EMPTY_SVG}<span>Photo coming soon</span></div></div>`;
  const specRows = CARD_SPECS.byCode[p.code] || [];
  const specsHtml = specRows.length
    ? `<dl class="pc-specs">${specRows
        .map(([k, v]) => `<div><dt>${esc(k)}</dt>${v ? `<dd>${esc(v)}</dd>` : '<dd class="is-empty">—</dd>'}</div>`)
        .join('')}</dl>`
    : '';
  return `<article class="product-card${p.img ? '' : ' is-placeholder'}">
  ${media}
  <div class="product-body">
    <p class="product-code">${esc(p.code)}</p>
    <h3><a href="${p.url}">${esc(p.title)}</a></h3>
    ${specsHtml}
    <a class="card-link" href="${waLink(p.quote || 'please quote the ' + p.code + ' (FOB Guangzhou).')}" target="_blank" rel="noopener">Request FOB Quote
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
    </a>
  </div>
</article>`;
}

function ctaBand(heading, text, waText, label) {
  return `<div class="cta-band">
  <div>
    <h2>${esc(heading)}</h2>
    <p>${esc(text)}</p>
  </div>
  <a class="btn btn-primary" href="${waLink(waText)}" target="_blank" rel="noopener">${esc(label || 'Get a Quote')}
    <svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
  </a>
</div>`;
}

function faqBlock(items) {
  return `<div class="faq">${items
    .map(
      (f) => `<details>
  <summary>${esc(f.q)}</summary>
  <div class="faq-a">${f.a}</div>
</details>`
    )
    .join('')}</div>`;
}

function faqSchema(items) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a.replace(/<[^>]+>/g, '') },
    })),
  };
}

const ORDER_BULLETS = [
  'FOB Guangzhou pricing quoted within 24 hours of receiving your model list and quantities.',
  'Flexible trial orders — small first shipments are accepted before a full container commitment.',
  'Mixed-container consolidation: several models and categories can share one container.',
  'Typical production and dispatch window is 7–25 days from order confirmation, faster for stock models.',
  'FORM E and full export documentation prepared in-house for ASEAN importers.',
];

/* ------------------------------------------------------ category config --- */
const EVAP_COUNT = products.find((c) => c.key === 'evap').items.length;

const CATS = {
  evaporators: {
    h1: 'Automotive AC Evaporators — Roof, Under-Dash, Wall and Ceiling Units',
    title: 'Truck & Van AC Evaporators — Roof, Dash, Wall | KenTop',
    desc:
      `${EVAP_COUNT} evaporator assemblies for trucks, vans, RVs and machinery: roof, under-dash, wall and ceiling units in 12V and 24V, 180–910 CFM.`,
    lead:
      `${EVAP_COUNT} evaporator assemblies for truck, van, RV and machinery cabs — roof-mounted, under-dash, wall and ceiling units, in 12V and 24V, with airflow from 180 to 910 CFM.`,
    intro: [
      'The evaporator decides how the cab actually feels. Roof and ceiling units move the most air in a wide cab; under-dash units are the practical choice where the headlining has to stay clear; wall-mounted units suit vans and conversions where the dash is already full.',
      'The range is organised by mounting style rather than by vehicle brand, so a distributor can cover Japanese, Chinese and European light trucks through one supply chain. Inside each platform we keep the common variants — mechanical or electronic thermostat, remote control, four or five outlets, ABS or PP housing, cooling-only or heating &amp; cooling — so a small repeat order does not require re-qualifying a new part number.',
      'Every figure in the tables below comes from the 2026 factory datasheet. Voltage, pipe diameter and mounting points are confirmed with our engineers before production starts.',
    ],
    bullets: [
      '<b>Roof-mounted</b> — highest airflow for wide cabs and sleeper conversions; check roof curvature and drain-tray clearance before ordering.',
      '<b>Under-dash</b> — keeps the headlining free; confirm dash depth and outlet layout (2, 4 or 5 holes).',
      '<b>Wall-mounted</b> — 24-tube to 40-tube cores for van and conversion work.',
      '<b>Ceiling</b> — 5002 and 6002 share the H-type expansion-valve platform for light and medium truck cabs.',
      'Confirm 12V or 24V from the vehicle harness — never from the model name.',
    ],
    faq: [
      {
        q: 'What information do you need to match an evaporator to a vehicle?',
        a: 'Send the vehicle make, model and cab type, the harness voltage (12V or 24V), the pipe diameters of the condenser and expansion valve, the available roof or dash space, and a photo of the installation area. With those five points we confirm the platform and the outlet configuration before quoting.',
      },
      {
        q: 'Do you offer both 12V and 24V versions of the same unit?',
        a: 'Most platforms are produced in both voltages, and the spec table on each model page states the supply and current of the version being quoted. Where a platform is built for one voltage only, that is shown in the table — tell us the harness voltage and we match the blower and thermostat to it.',
      },
      {
        q: 'Can different evaporator models share one container?',
        a: 'Yes. Mixed-container consolidation is standard for us: evaporators, condensers, compressors and fittings can be combined in one shipment, with one set of export documents.',
      },
    ],
  },
  condensers: {
    h1: 'Truck and Van AC Condensers — Parallel-Flow, Roof-Top and Replacement Cores',
    title: 'Truck AC Condensers — Parallel-Flow, Roof-Top, Fan Modules | KenTop',
    desc:
      '8 automotive condensers: twin-fan parallel-flow sets, single-fan units, roof-top units for vans, cores and 24V fan modules. FOB Guangzhou.',
    lead:
      '8 condenser options — parallel-flow twin-fan assemblies, single-fan sets, roof-top units for van conversions, drop-in cores and replacement 24V fan modules.',
    intro: [
      'A condenser is only as good as the air it gets. Most "weak air conditioning" complaints on trucks come back to a blocked core, a fan running the wrong way, or a condenser mounted flat against a panel with no clearance — not to a failed compressor.',
      'Our condenser range covers the three mounting situations we see in the field: front-mounted assemblies for light trucks and cargo vans, roof-top units for conversions where the front grille is already occupied, and replacement cores for workshops that rebuild rather than replace.',
      'Capacity is always matched to the evaporator load, and inlet and outlet pipe diameters are confirmed before the order is released.',
    ],
    bullets: [
      'Keep 80–100 mm of clear space behind the condenser fan — never mount it against a solid panel.',
      'If the system cuts out at idle, check fan direction and core cleanliness before replacing any part.',
      'Match condenser capacity to the evaporator load, and confirm pipe diameters on the bench.',
      'Replacement fan shrouds and 24V motors are available for our condenser frames.',
    ],
    faq: [
      {
        q: 'How do I know which condenser capacity I need?',
        a: 'Send the evaporator model or its cooling capacity, the vehicle type and the available space in front of the radiator. We match the condenser core to the evaporator load and confirm the pipe diameters, so the assembly arrives ready to fit rather than needing adapters.',
      },
      {
        q: 'Do you supply condensers for van and RV conversions?',
        a: 'Yes — the roof-top condenser and the van compact unit are both built for conversions where the front grille has no room for a standard assembly. Both are available in 12V and 24V.',
      },
      {
        q: 'Can I order a core without fans?',
        a: 'Yes. The parallel-flow core is supplied on its own for workshops that reuse their existing shroud and fan motors; the 24V fan module is available separately when the motors are the failed part.',
      },
    ],
  },
  compressors: {
    h1: 'Truck AC Compressors — Electric Drive, Scroll and Belt-Drive Swash Plate',
    title: 'Truck AC Compressors — Electric, Scroll & Belt-Drive | KenTop',
    desc:
      '8 compressor lines: electric drive and high-voltage scroll units for engine-off cooling, plus SD-508, SD-7H15, 5H09 and 5H14 belt-drive models.',
    lead:
      '8 compressor lines — electric drive and scroll units for engine-off cooling, swash-plate belt-drive models, and magnetic clutch coil kits for repair work.',
    intro: [
      'Compressor failures are usually installation failures. Debris left in the lines, a receiver-drier that was not replaced, or the wrong oil volume will destroy a new unit within weeks — which is why the notes below matter as much as the specification.',
      'The range covers both directions the market has moved in: belt-drive swash-plate compressors for the existing truck fleet, and electric drive or scroll compressors for engine-off parking cooling and electric buses.',
      'Clutch coil and pulley kits are listed separately so workshops can repair a compressor that is mechanically sound.',
    ],
    bullets: [
      'Flush or replace the receiver-drier and expansion valve whenever a compressor is replaced.',
      'Add the specified oil volume to the compressor, not to the lines — too much oil reduces cooling capacity.',
      'Turn the shaft by hand before fitting to confirm it rotates freely with no grinding.',
      'Check the magnetic clutch gap and relay rating on electric-drive conversions.',
    ],
    faq: [
      {
        q: 'Can I replace a belt-drive compressor with an electric one?',
        a: 'Only with a matching electrical system. Electric drive units need the correct voltage supply, a suitably rated alternator or battery bank, and a control strategy for the clutch and thermostat. Send us the vehicle details and intended duty cycle and we will tell you what the conversion requires.',
      },
      {
        q: 'Why does a new compressor fail within a few weeks?',
        a: 'Almost always contamination or oil. Metal debris from the failed unit stays in the lines and the receiver-drier, then destroys the new compressor. Flush the system, replace the receiver-drier and expansion valve, and charge the specified oil volume into the compressor before the first start.',
      },
      {
        q: 'Do you sell clutch coils separately?',
        a: 'Yes — the 24V magnetic clutch coil and pulley kit is available on its own for units that are mechanically healthy but electrically failed.',
      },
    ],
  },
  'ac-kits': {
    h1: 'Complete Truck AC Kits — Universal, HOWO, SITRAK, Van, Bus and Excavator',
    title: 'Complete Truck AC Kits — HOWO, SITRAK, Van, Bus, Excavator | KenTop',
    desc:
      '8 complete AC kits: 404 and 432 universal sets, HOWO A7 and SITRAK C7H truck kits, van roof-top, bus, excavator and custom builds. FOB Guangzhou.',
    lead:
      '8 complete kits — 404 and 432 universal sets, HOWO A7 and SITRAK C7H truck kits, van roof-top, bus, excavator and custom builds.',
    intro: [
      'A kit removes the matching work from the buyer. Instead of ordering an evaporator here, a condenser there and hoping the pipe diameters agree, one part number covers the full circuit: evaporator, condenser, compressor, hoses, fittings and the electrical set.',
      'The universal 404 and 432 kits are the volume sellers for distributors who supply mixed fleets. The HOWO A7 and SITRAK C7H kits are built around the cab dimensions of those two platforms, so the roof curvature and harness are already accounted for.',
      'For vehicles outside the list, we build custom kits from the same components — send the cab type, voltage and cooling requirement and the engineering team assembles the bill of materials.',
    ],
    bullets: [
      'One part number per vehicle platform — evaporator, condenser, compressor, hoses and fittings.',
      'Universal 404 and 432 kits for mixed-fleet distributors.',
      'Platform kits for HOWO A7 and SITRAK C7H cabs.',
      'Van roof-top, bus and excavator kits for conversions and machinery.',
      'Custom builds assembled from the standard component range.',
    ],
    faq: [
      {
        q: 'What is included in a complete AC kit?',
        a: 'Evaporator assembly, condenser, compressor, hose set, fittings and the electrical control set. The exact bill of materials is listed on each kit page, and we confirm it against the vehicle before production.',
      },
      {
        q: 'Can you build a kit for a vehicle that is not listed?',
        a: 'Yes. Send the cab type, voltage, cooling requirement and photos of the mounting area. We assemble a custom kit from the standard component range and quote it as a single bill of materials.',
      },
      {
        q: 'Are kits available in 12V and 24V?',
        a: 'Both voltages are covered — the van kit is 12V, the bus and excavator kits are 24V, and the universal 404 and 432 kits are produced in both.',
      },
    ],
  },
};

const CAT_IMAGES = {
  evaporators: '/assets/img/evap/226l-100.jpg',
  condensers: '/assets/img/product-condenser.jpg',
  compressors: '/assets/img/product-compressor.jpg',
  'ac-kits': '/assets/img/product-kit-404.png',
};

/* ------------------------------------------------------------- pages ----- */
const pages = []; // {url, priority, changefreq}

/* products hub */
function buildProductsHub() {
  const PARKING = require('./universal.data.js').PARKING;
  const pacCard = `<article class="cat-card">
  <figure><img src="/${PARKING[0].img}" alt="Parking air conditioner for trucks, vans and RVs" width="600" height="600" loading="lazy" decoding="async"></figure>
  <div>
    <h3>Parking A/C</h3>
    <p>Engine-off 12V and 24V systems — backpack, split and rooftop layouts.</p>
    <span class="cat-count">${PARKING.length} models</span>
  </div>
  <a class="card-hit" href="/products/parking-ac/" aria-label="Browse parking air conditioners"></a>
</article>`;

  const cards = products
    .map(
      (c) => `<article class="cat-card">
  <figure><img src="${CAT_IMAGES[c.dir]}" alt="${esc(c.name)} for automotive use" width="600" height="600" loading="lazy" decoding="async"></figure>
  <div>
    <h3>${esc(c.name)}</h3>
    <p>${esc(c.dir === 'evaporators' ? 'Roof, under-dash, wall and ceiling assemblies in 12V and 24V.' : c.dir === 'condensers' ? 'Parallel-flow sets, roof-top units, cores and fan modules.' : c.dir === 'compressors' ? 'Electric drive, scroll and belt-drive swash-plate units.' : 'Evaporator, condenser, compressor and fittings as one part number.')}</p>
    <span class="cat-count">${c.items.length} models</span>
  </div>
  <a class="card-hit" href="/products/${c.dir}/" aria-label="Browse ${esc(c.name)}"></a>
</article>`
    )
    .join('\n') + '\n' + pacCard;

  const crumbs = [
    { name: 'Home', url: '/' },
    { name: 'Products', url: '/products/' },
  ];

  const body = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(crumbs)}
    <h1>Automotive AC Products — ${allProducts.length + PARKING.length} Models in Five Categories</h1>
    <p class="lead">Evaporators, condensers, compressors, complete AC systems and engine-off parking air conditioners for trucks, vans, RVs, buses and construction machinery. Each model page carries the full factory specification table so you can check voltage, capacity and dimensions before you ask for a price.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="${waLink('please send the 2026 model and specification list (PDF).')}" target="_blank" rel="noopener">Request the 2026 List
        <svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
      </a>
      <a class="btn btn-ghost" href="/#contact">Talk to an Engineer</a>
    </div>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="cat-grid">
${cards}
    </div>
    <div class="prose" style="margin-top:56px">
      <h2>How the range is organised</h2>
      <p>Categories follow mounting style and function, not vehicle brand, so one supply chain covers Japanese, Chinese and European light trucks as well as vans, buses, RVs and machinery. Inside each category the variants are the ones importers actually reorder: thermostat type, outlet count, housing material, voltage and control method.</p>
      <p>Specifications are taken from the 2026 factory datasheet. Final configuration — pipe diameter, mounting points, harness connector — is confirmed with our engineers before production, and mixed-container consolidation lets you combine several categories in one shipment.</p>
      <ul class="bullets">
        <li><b>Low MOQ</b> — flexible trial orders before a container commitment.</li>
        <li><b>100% on-site QC</b> — inspection in Guangzhou before dispatch.</li>
        <li><b>FORM E</b> — export documentation prepared in-house for ASEAN importers.</li>
        <li><b>7–25 days</b> — typical production and dispatch window.</li>
      </ul>
    </div>
    ${ctaBand(
      'Tell us your models and volume.',
      'Send the vehicle models and the quantity you plan to order. We match the right system, confirm pipe diameter, voltage and mounting points, and come back with a FOB Guangzhou quotation within 24 hours.',
      'please send the 2026 model and specification list (PDF) and a FOB quote.',
      'Get a Quote'
    )}
  </div>
</section>`;

  const schema = [
    crumbSchema(crumbs),
    {
      '@type': 'CollectionPage',
      name: 'Automotive AC Products',
      url: SITE + '/products/',
      isPartOf: { '@id': SITE + '/#organization' },
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: products
          .map((c, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: c.name,
            url: SITE + '/products/' + c.dir + '/',
          }))
          .concat([
            {
              '@type': 'ListItem',
              position: products.length + 1,
              name: 'Parking A/C',
              url: SITE + '/products/parking-ac/',
            },
          ]),
      },
    },
  ];

  write(
    'products/index.html',
    layout({
      urlPath: '/products/',
      title: 'Automotive AC Parts — Evaporators, Condensers, Compressors | KenTop',
      desc: `${allProducts.length} automotive AC models in four categories: evaporators, condensers, compressors and complete kits. Full factory spec tables, FOB Guangzhou quotes.`,
      body,
      schema,
    })
  );
  pages.push({ url: '/products/', priority: '0.9', changefreq: 'weekly', image: '/assets/img/og-cover.jpg', imageTitle: 'KenTop automotive A/C parts catalogue' });
}

/* category page */
function modelIndex(cat) {
  const list = CATALOGUE.filter((x) => x.dir === cat.dir);
  if (!list.length) return '';
  const groups = [];
  list.forEach((x) => {
    let g = groups.find((g) => g.brand === x.brand && g.group === x.group);
    if (!g) {
      g = { brand: x.brand, group: x.group, models: [] };
      groups.push(g);
    }
    g.models.push(x);
  });
  groups.sort((a, b) => (a.group === b.group ? a.brand.localeCompare(b.brand) : a.group === 'commercial' ? -1 : 1));

  const block = groups
    .map(
      (g) => `<div class="mi-group">
        <p class="mi-brand">${esc(g.brand)} <em>${g.group === 'commercial' ? 'Commercial' : 'Passenger'}</em></p>
        <ul class="mi-list">
${g.models.map((x) => `          <li><a href="${x.url}">${esc(x.model)}</a></li>`).join('\n')}
        </ul>
      </div>`
    )
    .join('\n      ');

  return `    <section class="model-index" aria-labelledby="mi-title">
      <h2 id="mi-title" style="margin-top:56px">Browse ${esc(cat.name.toLowerCase())} by vehicle model</h2>
      <p class="mi-lead">Every entry opens its own page with the reference number, year range and ordering details for that vehicle.</p>
      <div class="mi-grid">
      ${block}
      </div>
    </section>`;
}

function buildCategory(cat) {
  const cfg = CATS[cat.dir];
  const crumbs = [
    { name: 'Home', url: '/' },
    { name: 'Products', url: '/products/' },
    { name: cat.name, url: `/products/${cat.dir}/` },
  ];

  const grid = cat.items.map(productCard).join('\n');

  const body = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(crumbs)}
    <h1>${esc(cfg.h1)}</h1>
    <p class="lead">${esc(cfg.lead)}</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="${waLink('please send specs and FOB price for the ' + cat.name.toLowerCase() + ' range.')}" target="_blank" rel="noopener">Request FOB Quote
        <svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
      </a>
      <a class="btn btn-ghost" href="/products/">All categories</a>
    </div>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="prose">
      <h2>${esc(cat.name)} — what decides the right model</h2>
${cfg.intro.map((p) => `      <p>${p}</p>`).join('\n')}
      <ul class="bullets">
${cfg.bullets.map((b) => `        <li>${b}</li>`).join('\n')}
      </ul>
    </div>

    <h2 style="margin-top:56px">${cat.items.length} ${esc(cat.name.toLowerCase())} models</h2>
    <div class="product-grid" style="margin-top:24px">
${grid}
    </div>

${modelIndex(cat)}

    <div class="prose" style="margin-top:56px">
      <h2>Ordering, QC and shipping</h2>
      <ul class="bullets">
${ORDER_BULLETS.map((b) => `        <li>${b}</li>`).join('\n')}
      </ul>
    </div>

    <h2 style="margin-top:56px">Common questions</h2>
    ${faqBlock(cfg.faq)}

    ${ctaBand(
      'Send us your model list.',
      'Tell us the vehicle models and quantities — we confirm the matching configuration and come back with a FOB Guangzhou quotation within 24 hours.',
      'please send specs and FOB price for the ' + cat.name.toLowerCase() + ' range.',
      'Get a Quote'
    )}
  </div>
</section>`;

  const schema = [
    crumbSchema(crumbs),
    {
      '@type': 'CollectionPage',
      name: cfg.h1,
      url: SITE + `/products/${cat.dir}/`,
      description: cfg.desc,
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: cat.items.map((p, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: p.title,
          url: SITE + p.url,
        })),
      },
    },
  ];

  write(
    `products/${cat.dir}/index.html`,
    layout({
      urlPath: `/products/${cat.dir}/`,
      title: cfg.title,
      desc: cfg.desc,
      body,
      schema,
      image: CAT_IMAGES[cat.dir],
    })
  );
  pages.push({ url: `/products/${cat.dir}/`, priority: '0.8', changefreq: 'weekly', image: CAT_IMAGES[cat.dir], imageTitle: cfg.title });
}

/* model page */
function specValue(p, labelRe) {
  const row = (p.specs || []).find((s) => labelRe.test(s[0]));
  return row ? row[1] : null;
}

function buildModel(p, cat) {
  const crumbs = [
    { name: 'Home', url: '/' },
    { name: 'Products', url: '/products/' },
    { name: cat.name, url: `/products/${cat.dir}/` },
    { name: p.code, url: p.url },
  ];

  const mount = specValue(p, /mount|type/i);
  const airflow = specValue(p, /air flow|airflow/i);
  const capacity = specValue(p, /cooling capacity/i);
  const power = specValue(p, /power supply|voltage/i);

  const facts = [
    mount ? `<li><b>Type</b> — ${esc(mount)}</li>` : '',
    airflow ? `<li><b>Airflow</b> — ${esc(airflow)}</li>` : '',
    capacity ? `<li><b>Cooling capacity</b> — ${esc(capacity)}</li>` : '',
    power ? `<li><b>Electrical</b> — ${esc(power)}</li>` : '',
  ]
    .filter(Boolean)
    .join('\n        ');

  const siblings = cat.items.filter((x) => x.key !== p.key);
  const related = siblings.slice(0, 3);

  /* 参数表与首页卡片同源（CARD_SPECS，含 build/manual-specs.json 的人工值）：
     先列卡片上有值的参数，再补工厂表里没被覆盖的字段。
     型号页是给客户看的，空值不铺占位符；「一眼看出缺什么」由首页卡片承担。 */
  const FIELD_ALIAS = {
    Vehicle: 'Vehicle',
    OE: 'OE reference',
    Voltage: 'Voltage',
    'Air flow': 'Air flow',
    Cooling: 'Cooling capacity',
    Displacement: 'Displacement',
    Power: 'Power',
    'Rated speed': 'Rated speed',
    Size: 'Dimensions',
  };
  const baseSpecs = p.specs || [];
  const hasBrandModel = baseSpecs.some(([k]) => /^(brand|model)$/i.test(String(k).trim()));
  const cardRows = (CARD_SPECS.byCode[p.code] || []).filter(([k, v]) => {
    if (!v) return false;
    // 「Universal」和车型卡已有的 Brand/Model 不重复铺一行
    if (k === 'Vehicle' && (hasBrandModel || /^universal/i.test(v))) return false;
    return true;
  });
  const taken = new Set(cardRows.map(([k]) => FIELD_ALIAS[k] || k));
  const specRows = cardRows
    .map(([k, v]) => [FIELD_ALIAS[k] || k, v])
    .concat(baseSpecs.filter(([k]) => !taken.has(String(k).trim())))
    .map((s) => `        <tr><th scope="row">${esc(s[0])}</th><td>${esc(s[1])}</td></tr>`)
    .join('\n');

  const media = p.img
    ? `<div class="model-media"><img src="/${p.img}" alt="${esc(p.alt || p.title)}" width="1100" height="695" loading="lazy" decoding="async"></div>`
    : `<div class="model-media"><div class="media-empty-inner">${EMPTY_SVG}<span>Model photo being prepared</span></div></div>`;

  const chips = (p.chips || []).map((c) => `<li>${esc(c)}</li>`).join('');

  const faq = [
    {
      q: `What is the minimum order for the ${p.code}?`,
      a: `Trial quantities are accepted before a full-container commitment. Tell us the quantity you plan for the first shipment and we will confirm the best consolidation option — ${p.code} can share a container with other models and categories.`,
    },
    {
      q: `How long does production of the ${p.code} take?`,
      a: 'Typical production and dispatch window is 7–25 days from order confirmation, faster for stock models. Export documents, including FORM E for ASEAN importers, are prepared in-house.',
    },
    {
      q: 'Are the specifications final?',
      a: 'The table above is taken from the 2026 factory datasheet. Final configuration — pipe diameter, mounting points and harness connector — is confirmed with our engineers against your vehicle before production starts.',
    },
  ];

  const body = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(crumbs)}
    <p class="model-code">${esc(p.code)}</p>
    <h1 class="model-title">${esc(p.title)}</h1>
    <p class="model-desc">${esc(p.desc)}</p>
    ${chips ? `<ul class="chips" style="margin-top:20px">${chips}</ul>` : ''}
    <div class="hero-actions">
      <a class="btn btn-primary" href="${waLink(p.quote || 'please quote the ' + p.code + ' (FOB Guangzhou).')}" target="_blank" rel="noopener">Request FOB Quote
        <svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
      </a>
      <a class="btn btn-ghost" href="/products/${cat.dir}/">All ${esc(cat.name.toLowerCase())}</a>
    </div>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="split-top">
      <div>
        <h2>${esc(p.title)} — specification</h2>
        <table class="spec-table">
          <caption>2026 factory datasheet · confirm final configuration with our engineers</caption>
          <tbody>
${specRows}
          </tbody>
        </table>
      </div>
      <div>
        ${media}
        <div class="prose" style="margin-top:20px">
          <ul class="bullets">
        ${facts || '            <li>Full specification available on request.</li>'}
          </ul>
        </div>
      </div>
    </div>

    <div class="prose" style="margin-top:52px">
      <h2>Where the ${esc(p.code)} fits</h2>
      <p>${esc(p.desc)} ${mount ? `It is a ${esc(mount.toLowerCase())} and is normally supplied with the matching condenser and compressor confirmed on pipe diameter, so the circuit is closed before the parts leave Guangzhou.` : 'It is supplied with the matching condenser and compressor confirmed on pipe diameter.'}</p>
      <p>For importers supplying mixed fleets, the ${esc(p.code)} can be combined with other models from our ${esc(cat.name.toLowerCase())} range in a single consolidated container — one set of documents, one freight booking.</p>
    </div>

    <h2 style="margin-top:52px">Ordering, QC and shipping</h2>
    <ul class="bullets" style="margin-top:18px">
${ORDER_BULLETS.map((b) => `      <li>${esc(b)}</li>`).join('\n')}
    </ul>

    <h2 style="margin-top:52px">Questions about the ${esc(p.code)}</h2>
    ${faqBlock(faq)}

    <h2 style="margin-top:52px">Related ${esc(cat.name.toLowerCase())}</h2>
    <div class="rel-grid">
${related
  .map(
    (r) => `      <a class="rel-item" href="${r.url}"><b>${esc(r.code)}</b><span>${esc(r.title)}</span></a>`
  )
  .join('\n')}
    </div>

    ${ctaBand(
      'Ask for specs and a FOB price.',
      `Tell us how many ${p.code} units you need and where they are going — we confirm the configuration and reply within 24 hours.`,
      p.quote || 'please quote the ' + p.code + ' (FOB Guangzhou).',
      'Get a Quote'
    )}
  </div>
</section>`;

  const schema = [
    crumbSchema(crumbs),
    {
      '@type': 'Product',
      name: p.title,
      sku: p.code,
      mpn: p.code,
      description: p.desc,
      category: cat.name,
      url: SITE + p.url,
      ...(p.img ? { image: SITE + '/' + p.img } : {}),
      brand: { '@type': 'Brand', name: 'KenTop' },
      manufacturer: { '@id': SITE + '/#organization' },
      /* no offers: prices are quoted per order, and Google flags an Offer
         without price/priceSpecification.price as a critical error. */
      additionalProperty: (p.specs || []).map((s) => ({
        '@type': 'PropertyValue',
        name: s[0],
        value: s[1],
      })),
    },
  ];

/** 型号页 title：优先带型号编号，保持 <=62 字符（Google 实际展示宽度），长名称自动降级 */
function pageTitle(p) {
  return SEO.pickTitle([
    `${p.title} (${p.code}) — Specs & FOB Quote | KenTop`,
    `${p.title} (${p.code}) — Specs & Quote | KenTop`,
    `${p.title} (${p.code}) | KenTop`,
    `${p.title} | KenTop`,
    `${p.code} | KenTop`,
  ]);
}

  const pageslug = `products/${cat.dir}/${p.slug}/index.html`;
  /* 型号编号已在标题里出现过就不再重复拼一次（"5H09 Belt Drive (5H09)"） */
  const label = p.title.includes(p.code) ? p.title : `${p.title} (${p.code})`;
  const desc = SEO.metaDesc(`${label} — ${p.desc}`);

  write(
    pageslug,
    layout({
      urlPath: p.url,
      title: pageTitle(p),
      desc,
      body,
      schema,
      ogType: 'product',
      image: p.img ? '/' + p.img : CAT_IMAGES[cat.dir],
      imageAlt: `${label} — ${cat.name.replace(/s$/, '')} from KenTop Auto, Guangzhou`
    })
  );
  pages.push({ url: p.url, priority: '0.7', changefreq: 'monthly', image: p.img ? '/' + p.img : CAT_IMAGES[cat.dir], imageTitle: p.title });
}

/* ------------------------------------------------------- trust pages ----- */
function buildTrust() {
  /* --- about --- */
  const aboutCrumbs = [
    { name: 'Home', url: '/' },
    { name: 'About', url: '/about/' },
  ];
  const aboutBody = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(aboutCrumbs)}
    <h1>About KenTop — Automotive AC Integration from Guangzhou</h1>
    <p class="lead">We integrate automotive air conditioning systems: evaporators, condensers, compressors and complete kits, sourced from a manufacturing partner with more than 30 years in the automotive AC industry and consolidated in Guangzhou for export.</p>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="split">
      <div class="prose">
        <h2>What we actually do</h2>
        <p>The parts exist in the market already. The problem importers describe to us is matching: an evaporator that fits the cab, a condenser with the airflow for the climate, a compressor with the right clutch and voltage, and hoses that connect the three without adapters. Getting one of those wrong produces a warranty claim, not a sale.</p>
        <p>So the work here is integration and inspection. We keep the common platforms on the shelf, confirm pipe diameter, voltage and mounting points against the vehicle before production, and inspect 100% of units on site before dispatch. What ships is a closed circuit, not a box of parts.</p>
        <h2 style="margin-top:40px">The manufacturing base</h2>
        <p>Our manufacturing partner was founded over 30 years ago and operates two self-owned bases in Guangzhou and Heyuan, with dozens of automated production lines and more than 100 specialised machines. Rooted in nationwide domestic sales, the products also export to South America, the Middle East, Southeast Asia, India and Russia.</p>
        <p>The production flow runs through six controlled stages: shell production, internal parts installation, test and equilibrium laboratory, installation of electric sets, product quality control, and packaging and distribution.</p>
      </div>
      <div>
        <div class="fact-grid" style="grid-template-columns:1fr">
          <div class="fact"><strong>30+</strong><em>Years of manufacturing</em><p>Three decades in the automotive AC industry behind the platforms we supply.</p></div>
          <div class="fact"><strong>2</strong><em>Owned production bases</em><p>Guangzhou and Heyuan, with dozens of automated lines.</p></div>
          <div class="fact"><strong>7–25</strong><em>Days lead time</em><p>Typical production and dispatch window, faster for stock models.</p></div>
          <div class="fact"><strong>100%</strong><em>On-site QC</em><p>Inspection in Guangzhou before any shipment leaves.</p></div>
        </div>
      </div>
    </div>

    <h2 style="margin-top:56px">Where our parts are used</h2>
    <div class="photo-grid">
      <figure><img src="/assets/img/hero-fleet-lineup.jpg" alt="Automotive fleet lineup — truck, van, minibus and machinery" width="800" height="748" loading="lazy" decoding="async"><figcaption>Heavy trucks, box vans and light commercial fleets</figcaption></figure>
      <figure><img src="/assets/img/tech-evap-install.jpg" alt="Overhead evaporator installed in a truck cab" width="800" height="479" loading="lazy" decoding="async"><figcaption>Truck cab installations</figcaption></figure>
      <figure><img src="/assets/img/factory-02.jpg" alt="Evaporator assembly workshop" width="1000" height="750" loading="lazy" decoding="async"><figcaption>Assembly and inspection in Guangzhou</figcaption></figure>
    </div>

    <div class="prose" style="margin-top:44px">
      <h2>How an order runs</h2>
      <ol class="step-list">
        <li><div><b>Model list and volumes</b><p>You send the vehicle models, quantities and destination. We confirm what platform fits and flag anything that needs a photo or a measurement.</p></div></li>
        <li><div><b>Configuration check</b><p>Voltage, pipe diameter, mounting points and outlet layout are confirmed with our engineers before the order is released.</p></div></li>
        <li><div><b>Production and QC</b><p>Production runs on the confirmed configuration; 100% on-site inspection happens in Guangzhou before packing.</p></div></li>
        <li><div><b>Consolidation and documents</b><p>Several models or categories are combined into one container, with FORM E and export documents prepared in-house.</p></div></li>
      </ol>
    </div>

    ${ctaBand(
      'Tell us your models and volume.',
      'Send the vehicle models and the quantity you plan to order — we reply with a FOB Guangzhou quotation within 24 hours.',
      'please send the 2026 model and specification list (PDF).',
      'Talk to an Engineer'
    )}
  </div>
</section>`;

  write(
    'about/index.html',
    layout({
      urlPath: '/about/',
      title: 'About KenTop — Automotive AC Systems from Guangzhou',
      desc: 'KenTop integrates automotive A/C systems from Guangzhou: evaporators, condensers, compressors and complete kits for trucks, vans and RVs. Low MOQ.',
      body: aboutBody,
      schema: [
        crumbSchema(aboutCrumbs),
        {
          '@type': 'AboutPage',
          name: 'About KenTop',
          url: SITE + '/about/',
          isPartOf: { '@id': SITE + '/#organization' },
        },
      ],
    })
  );
  pages.push({ url: '/about/', priority: '0.6', changefreq: 'yearly', image: '/assets/img/factory-01.jpg', imageTitle: 'KenTop automotive A/C integration, Guangzhou' });

  /* --- quality control --- */
  const qcCrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Quality Control', url: '/quality-control/' },
  ];
  const qcBody = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(qcCrumbs)}
    <h1>Quality Control — Six Controlled Stages Before Anything Ships</h1>
    <p class="lead">Inspection happens on site in Guangzhou, unit by unit, before packing. The production flow runs through six controlled stages, and every order is checked against the configuration confirmed with the buyer.</p>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="prose">
      <h2>What gets checked</h2>
      <p>Evaporators are checked for voltage, pipe diameter and blower operation; condensers for core integrity, fan direction and pressure testing; compressors for shaft rotation, clutch gap and oil volume. Kits are checked as a complete bill of materials, because a missing fitting stops an installation just as effectively as a failed compressor.</p>
      <p>Inspection is 100% on site before dispatch — not a sample check. Damage found at the destination is expensive to resolve, and re-shipping a part costs more than the part itself.</p>
    </div>

    <h2 style="margin-top:48px">The six stages</h2>
    <ol class="step-list">
      <li><div><b>Shell production line</b><p>Housing moulding and shell assembly, with ABS and PP options depending on the platform.</p></div></li>
      <li><div><b>Internal parts installation</b><p>Core, expansion valve and blower fitted and checked against the work instruction for that model.</p></div></li>
      <li><div><b>Test and equilibrium laboratory</b><p>Units run in the equilibrium lab to confirm airflow and cooling behaviour before electrical assembly.</p></div></li>
      <li><div><b>Installation of electric sets</b><p>Harness, thermostat and controls fitted; 12V and 24V variants are separated to avoid mix-ups.</p></div></li>
      <li><div><b>Product quality control</b><p>Final inspection against the confirmed configuration — pipe diameter, mounting points, connector type.</p></div></li>
      <li><div><b>Packaging and distribution</b><p>Cartons labelled per model for mixed containers, so the container can be unloaded without sorting on arrival.</p></div></li>
    </ol>

    <div class="prose" style="margin-top:48px">
      <h2>Documents and traceability</h2>
      <ul class="bullets">
        <li>Packing list matched to the model quantities in the confirmed order.</li>
        <li>FORM E prepared in-house for ASEAN importers.</li>
        <li>Model codes printed on cartons for mixed-container shipments.</li>
        <li>Photos of the inspected goods available on request before dispatch.</li>
      </ul>
    </div>

    ${ctaBand(
      'Want the QC checklist for your order?',
      'Tell us which models you are buying and we will send the inspection points used for those units.',
      'please send the QC checklist for my order.',
      'Request the Checklist'
    )}
  </div>
</section>`;

  write(
    'quality-control/index.html',
    layout({
      urlPath: '/quality-control/',
      title: 'Quality Control & Inspection Before Dispatch | KenTop',
      desc: 'Six controlled production stages before dispatch: voltage, pipe diameter, fan direction, clutch gap and complete-kit checks.',
      body: qcBody,
      schema: [
        crumbSchema(qcCrumbs),
        {
          '@type': 'WebPage',
          name: 'Quality Control',
          url: SITE + '/quality-control/',
          isPartOf: { '@id': SITE + '/#organization' },
        },
      ],
    })
  );
  pages.push({ url: '/quality-control/', priority: '0.6', changefreq: 'yearly' });

  /* --- technical support --- */
  const tsCrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Technical Support', url: '/technical-support/' },
  ];
  const tsBody = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(tsCrumbs)}
    <h1>Technical Support and Installation Notes</h1>
    <p class="lead">Three minutes of preparation prevents the failures that come back as warranty claims. Read the install notes for each category before your team starts the job — the list below covers the faults we see most often.</p>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="prose">
      <h2>Evaporators — voltage, pipe diameter, blower motor</h2>
      <ul class="bullets">
        <li>Confirm the vehicle harness is 12V or 24V — never assume it from the model name.</li>
        <li>Compare inlet and outlet pipe diameters with the condenser and expansion valve on the bench, before the unit goes into the cab.</li>
        <li>Never lay the unit on a wet floor or wash the blower housing; moisture in the motor is the number-one premature failure.</li>
        <li>Torque roof-mount bolts progressively to avoid distorting the plastic housing and cracking the drain tray.</li>
      </ul>

      <h2 style="margin-top:44px">Condensers — airflow, clearance, high-pressure lockout</h2>
      <ul class="bullets">
        <li>Keep at least 80–100 mm of clear space behind the condenser fan and never mount it against a solid panel.</li>
        <li>If the system cuts out at idle, check fan direction and condenser cleanliness before replacing any part.</li>
        <li>Match condenser capacity to the evaporator load, and confirm inlet and outlet pipe diameters before fitting.</li>
        <li>Keep the core face free of mud, dust and insects — a blocked core raises discharge pressure and kills cooling at low engine speed.</li>
      </ul>

      <h2 style="margin-top:44px">Compressors — line flushing, oil charge, receiver-drier</h2>
      <ul class="bullets">
        <li>Flush or replace the receiver-drier and expansion valve whenever a compressor is replaced — debris from the old unit will destroy the new one.</li>
        <li>Add the specified oil volume to the compressor, not to the lines; too much oil reduces cooling capacity.</li>
        <li>Turn the compressor shaft by hand a few turns before fitting to confirm it rotates freely with no grinding.</li>
        <li>Check the magnetic clutch gap and the relay rating when converting to an electric-drive unit.</li>
      </ul>

      <h2 style="margin-top:44px">Hoses and fittings — routing and leaks</h2>
      <ul class="bullets">
        <li>Route hoses away from exhaust and moving parts, with a service loop at the compressor.</li>
        <li>Use new O-rings on every joint; a reused ring is the most common slow leak.</li>
        <li>Vacuum the system before charging and hold it to confirm there is no leak at the fittings.</li>
      </ul>
    </div>

    <h2 style="margin-top:52px">What we can send you</h2>
    <div class="fact-grid">
      <div class="fact"><strong>PDF</strong><em>Installation manual</em><p>Step notes per category with the checks above, for your fitting team.</p></div>
      <div class="fact"><strong>2026</strong><em>Model &amp; spec list</em><p>Full factory datasheet covering every model in the current range.</p></div>
      <div class="fact"><strong>1:1</strong><em>Fitment check</em><p>Send a photo of the mounting area and we confirm the platform before you order.</p></div>
    </div>

    ${ctaBand(
      'Ask for the installation manual.',
      'Tell us which models you have ordered or plan to order, and we will send the matching install notes and datasheet pages.',
      'please send the installation manual for model ____.',
      'Request the Manual'
    )}
  </div>
</section>`;

  write(
    'technical-support/index.html',
    layout({
      urlPath: '/technical-support/',
      title: 'AC Installation & Technical Support Notes | KenTop',
      desc: 'Installation notes for automotive AC: voltage and pipe checks, condenser airflow clearance, compressor line flushing, oil charge and hose routing.',
      body: tsBody,
      schema: [
        crumbSchema(tsCrumbs),
        {
          '@type': 'TechArticle',
          headline: 'Technical Support and Installation Notes',
          url: SITE + '/technical-support/',
          isPartOf: { '@id': SITE + '/#organization' },
        },
      ],
    })
  );
  pages.push({ url: '/technical-support/', priority: '0.7', changefreq: 'monthly' });

  /* --- faq --- */
  const faqCrumbs = [
    { name: 'Home', url: '/' },
    { name: 'FAQ', url: '/faq/' },
  ];
  const FAQS = [
    {
      q: 'What is the minimum order quantity?',
      a: 'Flexible trial orders are accepted before a full-container commitment. Tell us the quantity planned for the first shipment and we will confirm the best consolidation option.',
    },
    {
      q: 'How long does production take?',
      a: 'Typical production and dispatch window is 7–25 days from order confirmation. Stock models ship faster; made-to-configuration units take the longer end of that range.',
    },
    {
      q: 'Can I combine several models in one container?',
      a: 'Yes. Mixed-container consolidation is standard: evaporators, condensers, compressors and kits can share one container with one set of export documents.',
    },
    {
      q: 'Do you quote FOB Guangzhou?',
      a: 'Yes — quotations are FOB Guangzhou, with the price confirmed within 24 hours of receiving your model list and quantities.',
    },
    {
      q: 'Do you provide FORM E for ASEAN importers?',
      a: 'FORM E and the rest of the export documentation are prepared in-house, so the certificate is ready with the shipment rather than sourced afterwards.',
    },
    {
      q: 'How do I know a unit will fit my vehicle?',
      a: 'Send the vehicle make and model, cab type, harness voltage (12V or 24V), pipe diameters and a photo of the mounting area. Our engineers confirm the platform, outlet layout and connector before production starts.',
    },
    {
      q: 'Are the specifications on the website final?',
      a: 'Every table is taken from the 2026 factory datasheet. Final configuration — pipe diameter, mounting points and harness connector — is confirmed with our engineers against your vehicle before the order is released.',
    },
    {
      q: 'Can you build a custom kit for a vehicle that is not listed?',
      a: 'Yes. Send the cab type, voltage, cooling requirement and photos; we assemble a custom bill of materials from the standard component range and quote it as one kit.',
    },
  ];
  const faqBody = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(faqCrumbs)}
    <h1>Sourcing FAQ — MOQ, Lead Time, Fitment and Shipping</h1>
    <p class="lead">The questions importers ask before a first order: minimum quantities, production windows, consolidation, documentation and how fitment is confirmed.</p>
  </div>
</section>

<section class="page-body">
  <div class="container">
    ${faqBlock(FAQS)}
    <div class="prose" style="margin-top:44px">
      <h2>Still need a specific answer?</h2>
      <p>Send the vehicle models and the quantity you are planning. If the question is technical — pipe diameter, airflow for a climate, whether a 24V unit can run on a 12V harness — our engineers answer it directly rather than through a sales script.</p>
    </div>
    ${ctaBand(
      'Ask your question directly.',
      'Message the export desk with your vehicle models and destination — reply within 24 hours.',
      'I have a question about fitment and ordering.',
      'Ask an Engineer'
    )}
  </div>
</section>`;

  write(
    'faq/index.html',
    layout({
      urlPath: '/faq/',
      title: 'Sourcing FAQ — MOQ, Lead Time & Fitment | KenTop',
      desc: 'Answers on minimum order quantity, 7–25 day production windows, mixed-container consolidation, FOB Guangzhou pricing and fitment confirmation.',
      body: faqBody,
      schema: [crumbSchema(faqCrumbs), faqSchema(FAQS)],
    })
  );
  pages.push({ url: '/faq/', priority: '0.7', changefreq: 'monthly' });

  /* --- contact --- */
  const cCrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Contact', url: '/contact/' },
  ];
  const cBody = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(cCrumbs)}
    <h1>Contact KenTop — Tell Us Your Models and Volume</h1>
    <p class="lead">Send the vehicle models and the quantity you plan to order. We match the right system, confirm pipe diameter, voltage and mounting points, and come back with a FOB Guangzhou quotation within 24 hours.</p>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="split">
      <div class="prose">
        <h2>What to include in your first message</h2>
        <ul class="bullets">
          <li>Vehicle make, model and cab type (for example HOWO A7, SITRAK C7H, Japanese light truck, cargo van).</li>
          <li>Quantity per model for the first shipment.</li>
          <li>Harness voltage — 12V or 24V.</li>
          <li>Destination port, if you already know it.</li>
          <li>A photo of the mounting area if fitment is not obvious.</li>
        </ul>
        <p style="margin-top:20px">With those five points we can confirm the platform and quote without a second round of questions.</p>
        <h2 style="margin-top:40px">Direct contact</h2>
        <ul class="bullets">
          <li><b>WhatsApp / Zalo</b> — +86 188 2627 7971</li>
          <li><b>Email</b> — kenautoacparts@gmail.com</li>
          <li><b>Office hours</b> — Mon – Sun · 08:00 – 22:00 (GMT+8)</li>
          <li><b>Location</b> — Guangzhou, Guangdong, China</li>
        </ul>
      </div>
      <div>
        <div class="fact-grid" style="grid-template-columns:1fr">
          <a class="fact" href="${waLink('please send the 2026 model and specification list (PDF).')}" target="_blank" rel="noopener" style="display:block">
            <strong>24h</strong><em>Quote turnaround</em><p>Model list in, FOB Guangzhou price out.</p>
          </a>
          <a class="fact" href="mailto:kenautoacparts@gmail.com" style="display:block">
            <strong>Email</strong><em>kenautoacparts@gmail.com</em><p>For drawings, spec sheets and documents.</p>
          </a>
          <a class="fact" href="${WA}" target="_blank" rel="noopener" style="display:block">
            <strong>Chat</strong><em>+86 188 2627 7971</em><p>WhatsApp and Zalo, 08:00–22:00 GMT+8.</p>
          </a>
        </div>
      </div>
    </div>

    ${ctaBand(
      'Start with a model list.',
      'Even a partial list is enough to start — we will tell you what is missing.',
      'please send the 2026 model and specification list (PDF).',
      'Get a Quote'
    )}
  </div>
</section>`;

  write(
    'contact/index.html',
    layout({
      urlPath: '/contact/',
      title: 'Contact KenTop — FOB Guangzhou Quotes Within 24 Hours',
      desc: 'WhatsApp +86 188 2627 7971 · kenautoacparts@gmail.com · Mon–Sun 08:00–22:00 GMT+8. Send models and quantities for a quote in 24 hours.',
      body: cBody,
      schema: [
        crumbSchema(cCrumbs),
        {
          '@type': 'ContactPage',
          name: 'Contact KenTop',
          url: SITE + '/contact/',
          isPartOf: { '@id': SITE + '/#organization' },
        },
      ],
    })
  );
  pages.push({ url: '/contact/', priority: '0.6', changefreq: 'yearly' });
}

/* ------------------------------------------------------------ sitemap ---- */
function buildSitemap() {
  const urls = [
    { url: '/', priority: '1.0', changefreq: 'weekly', image: '/assets/img/og-cover.jpg', imageTitle: 'KenTop — automotive A/C systems and parts from Guangzhou' },
    ...pages,
  ];
  const body = urls
    .map((u) => {
      const img =
        u.image && fs.existsSync(path.join(ROOT, u.image.replace(/^\//, '')))
          ? `
    <image:image>
      <image:loc>${SITE}${u.image}</image:loc>
      <image:title>${esc(u.imageTitle || '')}</image:title>
    </image:image>`
          : '';
      return `  <url>
    <loc>${SITE}${u.url}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${img}
  </url>`;
    })
    .join('\n');
  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${body}
</urlset>
`
  );
  return urls.length;
}

/* ------------------------------------------------------------- robots ---- */
/** Generated rather than hand-kept: the AI crawler block is a GEO decision that
 *  should travel with the build, not live in a file nobody re-reads. */
function buildRobots() {
  write(
    'robots.txt',
    `# robots.txt — KenTop Auto Air Conditioning (${SITE})
# Everything public is crawlable, including answer-engine bots: AI assistants
# that can quote the spec tables are a distribution channel, not a leak.

User-agent: *
Allow: /
Disallow: /*?sharecode=
Disallow: /outputs/
Disallow: /build/

# --- AI / answer engines (GEO) ---
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: ${SITE}/sitemap.xml
`
  );
}

/* --------------------------------------------------------------- main ----- */
buildProductsHub();
products.forEach((cat) => {
  buildCategory(cat);
  cat.items.forEach((item) => buildModel(item, cat));
});
buildTrust();

require('./build-catalogue-pages.js')(
  {
    layout,
    crumbHtml,
    crumbSchema,
    faqBlock,
    faqSchema,
    ctaBand,
    write,
    pages,
    esc,
    SITE,
    waLink,
    EMPTY_SVG,
    ORDER_BULLETS
  },
  CATALOGUE
);

require('./build-parking-pages.js')(
  {
    layout,
    crumbHtml,
    crumbSchema,
    faqBlock,
    faqSchema,
    ctaBand,
    write,
    pages,
    esc,
    SITE,
    waLink,
    EMPTY_SVG,
    ORDER_BULLETS
  },
  require('./universal.data.js').PARKING
);

const total = buildSitemap();
buildRobots();

console.log(`✓ pages written: ${pages.length} (+ homepage)`);
console.log(`✓ sitemap urls: ${total}`);
console.log(`  categories: ${products.map((c) => c.dir + '=' + c.items.length).join(', ')}`);
