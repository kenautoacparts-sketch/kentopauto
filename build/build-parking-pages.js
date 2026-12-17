/* ==========================================================================
   Parking A/C pages — /products/parking-ac/ and /products/parking-ac/{slug}/
   Called from build.js so these pages share the site layout, schema and sitemap.
   ========================================================================== */
'use strict';

const CARD_SPECS = require('./card-specs.js');
const SEO = require('./seo-lib.js');

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const photoFor = (e) => (fs.existsSync(path.join(ROOT, e.img)) ? e.img : '');

const BULLETS = [
  'Outdoor unit, indoor unit and line set matched as one system — no mixing of coil sizes on site.',
  '12V and 24V versions; confirm the harness voltage and battery bank before ordering.',
  'Mounting brackets, drain and fixings in the crate, so the workshop does not chase parts.',
  'Spare fans, controllers and clutches kept in stock for repeat orders.'
];

const FAQ_CAT = [
  {
    q: 'What is a parking air conditioner?',
    a: 'It is an engine-off cooling unit: the compressor and fans run from the vehicle battery instead of the engine, so the sleeper or load area stays cool while the truck is parked. We supply 12V and 24V systems in backpack, split and rooftop layouts, plus complete kits that include the compressor, condenser and fittings, all covering trucks, vans, RVs and pickups.'
  },
  {
    q: 'How long can one run on the batteries?',
    a: 'Runtime depends on the battery bank, the ambient temperature and the fan speed you use. Tell us the capacity and age of your auxiliary bank and we size the unit and the wiring to it; a larger bank or a second battery is the usual way to extend the night.'
  },
  {
    q: 'Do the same units fit different trucks?',
    a: 'Yes — the units are not tied to one vehicle. As long as there is enough room for the outdoor and indoor unit, the same model covers most trucks, vans, RVs and pickups. Send a photo of the mounting area and we confirm the layout before the order is released.'
  }
];

module.exports = function buildParkingPages(ctx, items) {
  const { layout, crumbHtml, crumbSchema, faqBlock, faqSchema, ctaBand, write, pages, esc, SITE, waLink, ORDER_BULLETS } = ctx;

  const CAT_URL = '/products/parking-ac/';
  const catCrumbs = [
    { name: 'Home', url: '/' },
    { name: 'Products', url: '/products/' },
    { name: 'Parking A/C', url: CAT_URL }
  ];

  /* ----------------------------------------------------- category page */
  const cards = items
    .map(
      (e) => `        <article class="product-card" data-cat="parking" data-pid="${e.pid}">
          <div class="product-media">${
            photoFor(e)
              ? `<img src="/${e.img}" alt="${esc(e.title)} — ${esc(e.code)}" width="480" height="320" loading="lazy" decoding="async">`
              : `<div class="media-empty-inner">${ctx.EMPTY_SVG}<span>Photo being prepared</span></div>`
          }</div>
          <div class="product-body">
            <p class="product-code">Parking A/C</p>
            <h3><a href="${e.url}">${esc(e.title)}</a></h3>
            ${(CARD_SPECS[e.pid] || []).length ? `<dl class="pc-specs">${CARD_SPECS[e.pid].map(([k, v]) => `<div><dt>${esc(k)}</dt>${v ? `<dd>${esc(v)}</dd>` : '<dd class="is-empty">—</dd>'}</div>`).join('')}</dl>` : ''}
            <a class="card-link" href="${waLink(`please quote the ${e.title} (${e.code}) — FOB Guangzhou.`)}" target="_blank" rel="noopener">Request FOB Quote</a>
          </div>
        </article>`
    )
    .join('\n');

  const catBody = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(catCrumbs)}
    <h1>Parking Air Conditioners — 12V and 24V Engine-Off Cooling</h1>
    <p class="page-lead">${items.length} engine-off units: backpack, split and rooftop layouts in 12V and 24V, for trucks, vans, RVs and pickups. Low MOQ, mixed containers, FOB Guangzhou.</p>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="prose">
      <p>A parking air conditioner runs from the battery, not the engine, so the sleeper or load area stays cool through the night without idling. The range here is organised by how the unit mounts rather than by vehicle brand: one model covers most trucks, vans, RVs and pickups, as long as there is room for the outdoor and indoor unit.</p>
      <p>Three layouts cover almost every request. Backpack units hang on the rear wall and keep the roof clear. Split systems put the condenser outside the body and the evaporator inside, which is the usual choice for sleepers and box bodies. Rooftop units keep both side walls free and give the condenser unobstructed air.</p>
      <p>For workshops and importers who would rather stock one number, the complete kits below pack the outdoor unit, indoor unit, condenser and fans, compressor, line set and every fitting into one crate — quote the installation, open one box, and the parts are all there.</p>
      <p>Every system is 12V or 24V — confirm the voltage from the vehicle harness, never from the model name — and every kit ships with the line set, drain and mounting fixings so the workshop does not chase parts.</p>
    </div>

    <h2 style="margin-top:48px">${items.length} parking A/C models</h2>
    <div class="product-grid" style="margin-top:24px">
${cards}
    </div>

    <h2 style="margin-top:52px">Choosing a layout</h2>
    <ul class="bullets" style="margin-top:18px">
${BULLETS.map((b) => `      <li>${esc(b)}</li>`).join('\n')}
    </ul>

    <h2 style="margin-top:52px">Questions about parking A/C</h2>
    ${faqBlock(FAQ_CAT)}

    ${ctaBand(
      'Ask for a parking A/C quotation.',
      'Tell us the voltage, the vehicle type and the quantity, and we reply with a FOB Guangzhou quotation within 24 hours.',
      'please send your parking air conditioner price list — FOB Guangzhou.',
      'Get a Quote'
    )}
  </div>
</section>`;

  const catTitle = 'Parking Air Conditioners 12V and 24V for Trucks | KenTop';
  const catDesc = `${items.length} engine-off parking air conditioners in 12V and 24V: backpack, split and rooftop units for trucks, vans, RVs and pickups. Low MOQ, FOB Guangzhou.`;

  write(
    'products/parking-ac/index.html',
    layout({
      urlPath: CAT_URL,
      title: catTitle,
      desc: catDesc,
      body: catBody,
      image: '/assets/img/parts/pac-24-backpack-red.jpg',
      schema: [
        crumbSchema(catCrumbs),
        {
          '@type': 'ItemList',
          name: 'Parking air conditioners',
          numberOfItems: items.length,
          itemListElement: items.map((e, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: SITE + e.url,
            name: e.title
          }))
        },
        faqSchema(FAQ_CAT)
      ]
    })
  );
  pages.push({ url: CAT_URL, priority: '0.8', changefreq: 'monthly', image: '/assets/img/parts/pac-24-backpack-red.jpg', imageTitle: 'Parking air conditioners for trucks and RVs' });

  /* --------------------------------------------------- individual pages */
  items.forEach((e) => {
    const crumbs = catCrumbs.concat([{ name: e.title, url: e.url }]);
    const photo = photoFor(e);
    const faq = [
      {
        q: `What does the ${e.code} kit include?`,
        a: `${e.title} is supplied as a complete system: the outdoor unit, the indoor unit where the layout has one, the insulated line set, drain hose, mounting brackets and fixings. Tell us the vehicle type and the space available and we confirm the layout before the order is released.`
      },
      {
        q: 'Will it run through the night on my batteries?',
        a: 'Runtime depends on the battery bank, the ambient temperature and the fan speed. Send us the capacity and age of the auxiliary bank and we size the unit, the cable gauge and the fuse to it — a second battery is the usual way to extend the night.'
      },
      {
        q: 'Can one model cover several vehicles?',
        a: 'Yes. The unit is not tied to a single vehicle: as long as there is enough room for the outdoor and indoor unit, the same model fits most trucks, vans, RVs and pickups. Send a photo of the mounting area and we confirm clearance and pipe routing.'
      }
    ];

    const specRows = e.specs
      .map(([k, v]) => `            <tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`)
      .join('\n');

    /* rotate the related list so every model — including the newest kits —
       collects inbound links from its neighbours instead of only the first six */
    const pool = items.filter((x) => x.pid !== e.pid);
    const start = items.findIndex((x) => x.pid === e.pid) % pool.length;
    const related = pool.slice(start).concat(pool.slice(0, start)).slice(0, 6);

    const body = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(crumbs)}
    <p class="model-code">${esc(e.code)}</p>
    <h1 class="model-title">${esc(e.title)}</h1>
    <p class="model-desc">${esc(e.desc)}</p>
    <ul class="chips" style="margin-top:20px">${e.chips.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
    <div class="hero-actions">
      <a class="btn btn-primary" href="${waLink(`please quote the ${e.title} (${e.code}) — FOB Guangzhou.`)}" target="_blank" rel="noopener">Request FOB Quote
        <svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
      </a>
      <a class="btn btn-ghost" href="${CAT_URL}">All parking A/C</a>
    </div>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="split-top">
      <div>
        <h2>${esc(e.title)} — specification</h2>
        <table class="spec-table">
          <caption>Reference data · confirm final configuration with our engineers before ordering</caption>
          <tbody>
${specRows}
          </tbody>
        </table>
      </div>
      <div>
        <div class="model-media">${
          photo
            ? `<img src="/${photo}" alt="${esc(e.title)} — ${esc(e.code)}" width="${e.w || 1200}" height="${e.h || 800}" loading="eager" decoding="async">`
            : `<div class="media-empty-inner">${ctx.EMPTY_SVG}<span>Photo being prepared</span></div>`
        }</div>
        <div class="prose" style="margin-top:20px">
          <h2 style="font-size:1.05rem">What you get</h2>
          <ul class="bullets">
${BULLETS.map((b) => `            <li>${esc(b)}</li>`).join('\n')}
          </ul>
        </div>
      </div>
    </div>

    <div class="prose" style="margin-top:52px">
      <h2>Fitting the ${esc(e.code)}</h2>
      <p>There is no vehicle list to match for this unit: as long as the vehicle has enough room for the outdoor and indoor unit, the system runs as intended. What decides the layout is where the space is — rear wall, roof deck or under the bunk — and how far the line set has to travel.</p>
      <p>Confirm three things before ordering: the harness voltage (12V or 24V), the capacity of the auxiliary battery bank, and the mounting space available. Send a photo of the area and we confirm clearance, drain routing and pipe length.</p>
      <p>For importers covering mixed fleets, this unit consolidates with the rest of the parking range and with our evaporators, condensers and compressors — one container, one set of documents, one supplier to chase.</p>
    </div>

    <h2 style="margin-top:52px">Ordering and shipping</h2>
    <ul class="bullets" style="margin-top:18px">
${ORDER_BULLETS.map((b) => `      <li>${esc(b)}</li>`).join('\n')}
    </ul>

    <h2 style="margin-top:52px">Questions about this unit</h2>
    ${faqBlock(faq)}

    <h2 style="margin-top:52px">Other parking A/C models</h2>
    <div class="rel-grid">
${related
  .map((r) => `      <a class="rel-item" href="${r.url}"><b>${esc(r.title)}</b><span>${esc(r.code)} · Parking A/C</span></a>`)
  .join('\n')}
    </div>

    ${ctaBand(
      `Ask for a ${e.code} quotation.`,
      `Tell us the quantity and destination and we reply with a FOB Guangzhou quotation within 24 hours.`,
      `please quote the ${e.title} (${e.code}) — FOB Guangzhou.`,
      'Get a Quote'
    )}
  </div>
</section>`;

    const title = SEO.pickTitle([
      `${e.title} — ${e.code} | KenTop`,
      `${e.title} | KenTop`,
    ]);
    /* 驻车空调的 e.desc 是一整句 200+ 字的场景描写，硬截一定断一半。
       改成按参数表重组成一句通顺的话：型号 + 类型 + 关键尺寸 + 电压 + 适用车型。 */
    const kv = Object.fromEntries(e.specs || []);
    const lower = (s) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : '');
    const app = (kv.Application || '')
      .replace(/\bRVs\b/gi, 'RVs')
      .replace(/, ([^,]*)$/, ' and $1');
    const supply = /12\s*V[\s\S]*24\s*V|24\s*V[\s\S]*12\s*V/i.test(kv.Supply || '')
      ? '12V or 24V DC'
      : (kv.Supply || '').split(/[—–-]/)[0].trim();
    const typeText = lower((kv.Type || '').replace(/\s*\([^)]*\)/g, ''));
    const dims = kv['Outdoor unit'] || kv['Indoor unit'] || kv['Cooling capacity'] || '';
    const clauses = [
      typeText,
      dims ? `${lower(dims)}` : '',
      supply,
      app ? `for ${lower(app)}` : '',
    ].filter(Boolean);
    const core = `${e.title} (${e.code}) — ${clauses.join(', ')}.`;
    const desc = SEO.metaDesc(core, [
      'FOB Guangzhou, low MOQ, mixed containers.',
      'FOB Guangzhou, low MOQ, mixed orders.',
      'FOB Guangzhou, low MOQ.',
      'FOB Guangzhou.',
    ]);

    write(
      `products/parking-ac/${e.slug}/index.html`,
      layout({
        urlPath: e.url,
        title,
        desc,
        body,
        ogType: 'product',
        image: photo ? '/' + photo : '/assets/img/og-cover.jpg',
        imageAlt: `${e.title} — ${e.code} parking air conditioner for trucks and RVs`,
        schema: [
          crumbSchema(crumbs),
          {
            '@type': 'Product',
            name: e.title,
            sku: e.code,
            mpn: e.code,
            description: e.desc,
            category: 'Parking Air Conditioner',
            url: SITE + e.url,
            ...(photo ? { image: SITE + '/' + photo } : {}),
            brand: { '@type': 'Brand', name: 'KenTop' },
            manufacturer: { '@id': SITE + '/#organization' },
            offers: SEO.productOffers({ url: e.url, sku: e.code }),
            additionalProperty: e.specs.map(([k, v]) => ({ '@type': 'PropertyValue', name: k, value: v }))
          },
          faqSchema(faq)
        ]
      })
    );

    pages.push({ url: e.url, priority: '0.7', changefreq: 'monthly', image: photo ? '/' + photo : '', imageTitle: e.title });
  });
};
