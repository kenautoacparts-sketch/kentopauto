/* ==========================================================================
   Catalogue model pages — /products/{dir}/{brand}-{model}/
   Called from build.js so every page shares one layout.
   ========================================================================== */
'use strict';

const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SEO = require('./seo-lib.js');

/* the per-model photo, when one has been dropped into assets/img/parts/ */
function photoFor(it) {
  const rel = `assets/img/parts/${it.partId}-${it.brandSlug}-${it.modelSlug}.jpg`;
  return fs.existsSync(path.join(ROOT, rel)) ? rel : '';
}

module.exports = function buildCataloguePages(ctx, items) {
  const { layout, crumbHtml, crumbSchema, faqBlock, faqSchema, ctaBand, write, pages, esc, SITE, waLink, SITE_NAME } = ctx;

  const CAT_NAME = { evaporators: 'Evaporators', compressors: 'Compressors', condensers: 'Condensers' };

  const BULLETS = {
    evaporator: [
      'Complete assembly — coil, blower motor, expansion valve and drain tray in one unit.',
      '12V and 24V blower options; confirm the harness voltage before ordering.',
      'Housing, outlet layout and thermostat type confirmed against your old unit.'
    ],
    compressor: [
      'Supplied with clutch and pulley; bracket and hose kits available for retrofit work.',
      '12V and 24V versions; capacity matched to the evaporator load.',
      'Mounting pattern and connector confirmed against the unit you are replacing.'
    ],
    condenser: [
      'Parallel-flow core for high ambient temperatures and stop-start traffic.',
      'Bare-core and fan-assisted versions; 12V or 24V fan motors.',
      'Inlet and outlet pipe diameters confirmed before the order is released.'
    ]
  };

  const FIT = {
    evaporator:
      'Cooling depends on airflow as much as on the coil. Where interior space has to stay clear, an under-dash or wall-mounted unit is the practical choice; for wide bodies and sleeper conversions a roof unit moves more air. Tell us the space you have and we match the housing to it.',
    compressor:
      'A compressor that is one size off will cool badly and fail early. Match the displacement to the evaporator load, then confirm the clutch voltage and the mounting pattern. Send a photo of the old unit and the pipe positions and we check the match before quoting.',
    condenser:
      'Most weak-air-conditioning complaints come back to the condenser: a blocked core, a fan running the wrong way, or a unit mounted flat against a panel with no clearance. Keep 80–100 mm of clear space behind the fan and match the core to the evaporator load.'
  };

  items.forEach((it) => {
    const photo = photoFor(it);
    const catName = CAT_NAME[it.dir];
    const crumbs = [
      { name: 'Home', url: '/' },
      { name: 'Products', url: '/products/' },
      { name: catName, url: `/products/${it.dir}/` },
      { name: it.fullTitle, url: it.url }
    ];

    const h1 = `${it.fullTitle} (${it.years})`;

    const specs = [
      ['Brand', it.brand],
      ['Model', it.model],
      ['Body type', it.bodyLabel],
      ['Year range', it.years],
      ['Part', it.part.label],
      ['Reference', it.ref],
      ['OE reference', it.oe || 'To be confirmed on enquiry'],
      ['Supply', 'FOB Guangzhou · trial quantities · mixed containers']
    ];

    const specRows = specs
      .map((s) => `        <tr><th scope="row">${esc(s[0])}</th><td>${esc(s[1])}</td></tr>`)
      .join('\n');

    const siblings = items.filter((x) => x.brand === it.brand && x.model === it.model && x.partId !== it.partId);
    const brandMates = items
      .filter((x) => x.brand === it.brand && x.group === it.group && x.partId === it.partId && x.model !== it.model)
      .slice(0, 6);

    const related = siblings.concat(brandMates);

    const faq = [
      {
        q: `How do I confirm this ${it.part.label.toLowerCase()} fits my ${it.model}?`,
        a: `Send the VIN, the OE number of the unit you are removing, or a photo of the old part with its connectors and pipe positions. We check the reference ${it.ref} against the ${it.years} ${it.model} range and confirm the configuration before quoting.`
      },
      {
        q: `Can I order a trial quantity of the ${it.model} ${it.part.label.toLowerCase()}?`,
        a: 'Yes. Small first shipments are accepted before a full-container commitment, and this part can share a container with other models and categories — one set of export documents, one freight booking.'
      },
      {
        q: 'What is the lead time?',
        a: 'Typical production and dispatch window is 7–25 days from order confirmation, faster for stock models. Export documents, including FORM E for ASEAN importers, are prepared in-house.'
      }
    ];

    const body = `<section class="page-hero">
  <div class="container">
    ${crumbHtml(crumbs)}
    <p class="model-code">${esc(it.ref)}</p>
    <h1 class="model-title">${esc(h1)}</h1>
    <p class="model-desc">${esc(it.desc)}</p>
    <ul class="chips" style="margin-top:20px"><li>${esc(it.years)}</li><li>${esc(it.bodyLabel)}</li><li>${esc(it.part.label)}</li></ul>
    <div class="hero-actions">
      <a class="btn btn-primary" href="${waLink(`please quote the ${it.fullTitle} (${it.years}) — FOB Guangzhou.`)}" target="_blank" rel="noopener">Request FOB Quote
        <svg class="btn-ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg>
      </a>
      <a class="btn btn-ghost" href="/products/${it.dir}/">All ${esc(catName.toLowerCase())}</a>
    </div>
  </div>
</section>

<section class="page-body">
  <div class="container">
    <div class="split-top">
      <div>
        <h2>${esc(it.fullTitle)} — specification</h2>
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
            ? `<img src="/${photo}" alt="${esc(it.fullTitle)} — ${esc(it.years)}" width="1200" height="800" loading="eager" decoding="async">`
            : `<div class="media-empty-inner">${ctx.EMPTY_SVG}<span>Photo being prepared</span></div>`
        }</div>
        <div class="prose" style="margin-top:20px">
          <h2 style="font-size:1.05rem">What you get</h2>
          <ul class="bullets">
${BULLETS[it.partId].map((b) => `            <li>${esc(b)}</li>`).join('\n')}
          </ul>
        </div>
      </div>
    </div>

    <div class="prose" style="margin-top:52px">
      <h2>Fitting the ${esc(it.model)} ${esc(it.part.label.toLowerCase())}</h2>
      <p>${esc(FIT[it.partId])}</p>
      <p>The ${esc(it.ref)} is supplied for the ${esc(it.years)} ${esc(it.brand)} ${esc(it.model)} — a ${esc(it.bodyLabel.toLowerCase())} platform. Reference numbers are our own and describe the assembly, not a manufacturer part number; the OE reference is confirmed against your VIN or your old unit before the order is released.</p>
      <p>For importers covering mixed fleets, this part consolidates with the other ${esc(it.part.label.toLowerCase())} models in our range — one container, one set of documents, one supplier to chase.</p>
    </div>

    <h2 style="margin-top:52px">Ordering, QC and shipping</h2>
    <ul class="bullets" style="margin-top:18px">
${ctx.ORDER_BULLETS.map((b) => `      <li>${esc(b)}</li>`).join('\n')}
    </ul>

    <h2 style="margin-top:52px">Questions about this ${esc(it.part.label.toLowerCase())}</h2>
    ${faqBlock(faq)}

    <h2 style="margin-top:52px">Related parts and models</h2>
    <div class="rel-grid">
${related
  .map((r) => `      <a class="rel-item" href="${r.url}"><b>${esc(r.model)}</b><span>${esc(r.brand)} · ${esc(r.part.label)}</span></a>`)
  .join('\n')}
    </div>

    ${ctaBand(
      `Ask for a ${it.model} ${it.part.label.toLowerCase()} quote.`,
      `Tell us the quantity and destination for the ${it.ref} and we reply with a FOB Guangzhou quotation within 24 hours.`,
      `please quote the ${it.fullTitle} (${it.years}) — FOB Guangzhou.`,
      'Get a Quote'
    )}
  </div>
</section>`;

    const title = SEO.pickTitle([
      `${it.fullTitle} (${it.years}) | KenTop`,
      `${it.title} (${it.years}) | KenTop`,
      `${it.fullTitle} | KenTop`,
      `${it.title} | KenTop`,
    ]);

    /* it.desc 是模板句（"A/C compressor for the X truck — …"），每页只有车型不同。
       把品牌 + 车型 + 年款提到句首，既对上 "Volvo FM A/C compressor" 这类搜索，
       又让 291 个页面在摘要层面各自成立，而不是同一句话换名字。 */
    const benefit = it.desc.includes('—')
      ? it.desc.split('—').slice(1).join('—').trim()
      : it.desc;
    const core = `${it.brand} ${it.model} ${it.part.label.toLowerCase()} (${it.years}) — ${benefit}`;
    const desc = SEO.metaDesc(core, [
      'FOB Guangzhou, low MOQ, mixed container loading.',
      'FOB Guangzhou, low MOQ, mixed orders.',
      'FOB Guangzhou, low MOQ.',
      'FOB Guangzhou.',
    ]);

    const schema = [
      crumbSchema(crumbs),
      {
        '@type': 'Product',
        name: it.fullTitle,
        sku: it.ref,
        mpn: it.ref,
        description: it.desc,
        category: catName,
        url: SITE + it.url,
        ...(photo ? { image: SITE + '/' + photo } : {}),
        brand: { '@type': 'Brand', name: it.brand },
        manufacturer: { '@id': SITE + '/#organization' },
        offers: SEO.productOffers({ url: it.url, sku: it.ref }),
        additionalProperty: [
          { '@type': 'PropertyValue', name: 'Model', value: it.model },
          { '@type': 'PropertyValue', name: 'Body type', value: it.bodyLabel },
          { '@type': 'PropertyValue', name: 'Year range', value: it.years },
          { '@type': 'PropertyValue', name: 'Part', value: it.part.label },
          { '@type': 'PropertyValue', name: 'OE reference', value: it.oe || 'To be confirmed on enquiry' }
        ]
      },
      faqSchema(faq)
    ];

    write(
      `products/${it.dir}/${it.slug}/index.html`,
      layout({
        urlPath: it.url,
        title,
        desc,
        body,
        schema,
        ogType: 'product',
        image: photo ? '/' + photo : '/assets/img/og-cover.jpg',
        imageAlt: `${it.fullTitle} — ${it.part.label} for ${it.brand} ${it.model}, ${it.years}`
      })
    );

    pages.push({ url: it.url, priority: '0.6', changefreq: 'monthly', image: photo ? '/' + photo : '', imageTitle: it.fullTitle });
  });
};
