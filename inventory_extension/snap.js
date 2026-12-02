const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: 2, viewport: { width: 940, height: 400 } });
  for (const n of ['terminal', 'code', 'prompt']) {
    await p.goto('file://' + process.cwd() + '/shot_' + n + '.html');
    await (await p.$('.win')).screenshot({ path: 'shot_' + n + '.png' });
  }
  await b.close();
})();
