const { chromium } = require('/tmp/pwcheck/node_modules/playwright-core');
(async () => {
  const b = await chromium.launch({ channel: 'msedge' });
  const errs = [];
  const shot = async (w, tag, tabs) => {
    const p = await b.newPage({ viewport: { width: w, height: 1100 } });
    p.on('pageerror', e => errs.push(tag + ' JS: ' + e.message));
    p.on('response', r => { if (r.status() === 404) errs.push(tag + ' 404 ' + r.url()); });
    await p.goto('http://127.0.0.1:8899/index.html', { waitUntil: 'networkidle' });
    for (const [i, t] of tabs.entries()) {
      await p.click(`.pc-l1-btn[data-cat="${t}"]`);
      await p.waitForTimeout(500);
      const n = await p.$$eval('#evapGrid .product-card:not([hidden])', els => els.length);
      console.log(`${tag} ${t}: ${n} cards`);
      const grid = p.locator('#evapGrid');
      await grid.scrollIntoViewIfNeeded();
      await p.waitForTimeout(300);
      await grid.screenshot({ path: `build/photos/spec-${tag}-${t}.png` });
    }
    await p.close();
  };
  await shot(1440, 'desk', ['evaporator', 'compressor', 'condenser', 'parking']);
  await shot(390, 'mob', ['evaporator', 'compressor']);
  console.log('errors:', errs.length ? errs.join('\n') : 'none');
  await b.close();
})();
