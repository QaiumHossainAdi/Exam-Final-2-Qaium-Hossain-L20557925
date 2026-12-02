const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: 'vid', size: { width: 1280, height: 720 } } });
  const p = await ctx.newPage();
  await p.goto('file://' + process.cwd() + '/walkthrough.html');
  await p.waitForFunction(() => document.title === 'done', null, { timeout: 200000 });
  const v = await p.video().path(); await ctx.close(); await b.close(); console.log(v);
})();
