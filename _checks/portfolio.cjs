// Run with Node.js and Playwright installed outside the published site.
const { chromium } = require(process.env.PWLIB || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.woff': 'font/woff', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((req, res) => {
  let name = new URL(req.url, 'http://localhost').pathname;
  if (name.endsWith('/')) name += 'index.html';
  const file = path.join(root, name);
  if (!file.startsWith(root + path.sep) || !mime[path.extname(file)] || !fs.existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
  res.setHeader('Content-Type', mime[path.extname(file)]);
  fs.createReadStream(file).pipe(res);
});

async function test(browser) {
  const page = await browser.newPage();
  const base = 'http://127.0.0.1:' + server.address().port;
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (!r.ok() && r.status() !== 304) errors.push(r.url()); });
  const urls = [...fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8')
    .matchAll(/<loc>(.*?)<\/loc>/g)].map(m => new URL(m[1]).pathname);
  urls.push(...fs.readdirSync(path.join(root, 'privacy')).map(x => '/privacy/' + x + '/'));
  const snaps = process.env.PREVIEW_DIR;
  for (const url of urls) {
    await page.goto(base + url);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map(img => {
        img.loading = 'eager';
        return img.decode();
      }));
    });
    assert.equal(await page.locator('h1').count(), 1, url);
    if (!url.startsWith('/privacy/')) {
      assert.equal(await page.getAttribute('link[rel=canonical]', 'href'), 'https://regstar2.github.io' + url);
      await page.locator('[data-theme]').click();
      assert.equal(await page.evaluate(() => getComputedStyle(document.body).fontFamily.split(',')[0]), 'Inter');
    }
    assert.equal(await page.locator('a svg.open, a svg.arrow, .card-title svg.arrow').count(), 0, url);
    if (url === '/' || url === '/ru/') {
      assert.equal(await page.textContent('.hero h1'), 'Regstar');
      assert.equal(await page.textContent('.count'), '11');
      assert.equal(await page.locator('[data-slug]').count(), 11);
      assert.equal(await page.locator('#stack li').count(), 11);
      assert.deepEqual(await page.locator('.flagship').evaluateAll(cards => cards.map(c => c.dataset.slug)),
        ['tg-ws-proxy-android', 'white-list-checker', 'dns-switcher']);
      assert.equal(await page.locator('.flagship:has(.preview img)').count(), 3);
      assert.equal(await page.locator('.more [data-slug]').count(), 8);
      for (const selector of ['[data-stars]', '[data-downloads]', '.stage', 'time[datetime]']) {
        assert.equal(await page.locator('article ' + selector).count(), 11);
      }
    } else if (url.startsWith('/projects/')) {
      const file = await page.getAttribute('.recommended', 'href');
      assert.equal(await page.locator('.recommended').count(), 1);
      assert.equal(await page.locator('.package a[href="' + file + '"]').count(), 1);
      assert.equal(JSON.parse(await page.textContent('script[type="application/ld+json"]')).downloadUrl, file);
      assert.ok(await page.locator('.work a[href*="/commit/"]').count() >= 1);
      if (url.includes('/tg-ws-proxy-android/')) assert.ok(file.endsWith('-universal.apk'));
      if (url.includes('/windows-iso-builder/')) assert.ok(!file.includes('-rc.'));
    }
    await page.evaluate(() => document.querySelectorAll('details').forEach(d => d.open = true));
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({width, height: 900});
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (overflow) errors.push({url, width, overflow});
      if (url === '/' || url === '/ru/') {
        const tech = await page.locator('#stack li').evaluateAll(items => items.map(item => ({
          top: item.offsetTop, clipped: item.scrollWidth > item.clientWidth + 1
        })));
        if (width >= 1024) assert.equal(new Set(tech.map(x => x.top)).size, 1, url + width);
        assert.ok(!tech.some(item => item.clipped), url + width);
      }
    }
  }
  console.log(urls.length, 'pages, five screen widths');
  for (const url of ['/', '/ru/']) {
    await page.setViewportSize({width:390, height:844});
    await page.goto(base+url);
    const glass = await page.locator('label.search svg').boundingBox();
    const field = await page.locator('input').boundingBox();
    assert.ok(glass.x >= field.x && glass.x + glass.width < field.x + 44);
    await page.focus('[data-menu-toggle]');
    await page.keyboard.press('Enter');
    assert.equal(await page.isVisible('nav'), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.isVisible('nav'), false);
    await page.click('[data-filter=android]');
    const visible = page.locator('[data-slug]:visible');
    assert.equal(await visible.count(), await page.locator('[data-groups~=android]').count());
    await page.fill('input', 'Markdown');
    assert.equal(await visible.count(), 1);
    await page.click('.langs a');
    assert.equal(await visible.count(), 1);
    assert.equal(await page.isVisible('.featured'), false);
    await page.fill('input','no-such-item');
    assert.equal(await page.locator('.collection:visible').count(), 0);
    assert.equal(await page.isVisible('.metric-note'), false);
    await page.click('[data-clear]');
    assert.equal(await visible.count(), 11);
    await page.click('[data-skeleton-open]');
    assert.ok(await page.isVisible('dialog'));
    await page.keyboard.press('Escape');
    assert.ok(!await page.isVisible('dialog'));
    await page.click('[data-slug=gitdeck] h3 a');
    await page.click('a[href="#release"]');
    const archive = '.package [href$=".zip"]';
    assert.ok(await page.isVisible(archive));
    await page.click('.package summary');
    assert.ok(!await page.isVisible(archive));
    await page.click('a[href="#release"]');
    assert.ok(await page.isVisible(archive));
    await page.click('.langs a');
    assert.ok(page.url().endsWith('/projects/gitdeck'+url));
  }
  if (snaps) {
    for (const [file,url,width,theme] of [['desktop','/',1360,'dark'],['mobile','/ru/',390,'dark'],
      ['project','/projects/tg-ws-proxy-android/ru/',1240,'dark'],['day','/ru/',1120,'light']]) {
      await page.setViewportSize({width,height:1000});
      await page.goto(base+url);
      if (await page.getAttribute('html','data-rs-theme') !== theme) await page.click('[data-theme]');
      await page.evaluate(() => document.fonts.ready);
      if (file === 'desktop') {
        await page.locator('.featured').screenshot({path:path.join(snaps,'featured.jpg'), quality:85});
        await page.evaluate(() => window.scrollTo(0,0));
      }
      await page.screenshot({path:path.join(snaps,file+'.jpg'), quality:85});
    }
  }
  assert.deepEqual(errors, []);
  console.log('PASS: navigation, filters, search, localization, downloads, images, themes, layout');
}
server.listen(0,'127.0.0.1',async () => {
  let browser;
  try {
    browser = await chromium.launch();
    await test(browser);
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    await browser?.close();
    server.close();
  }
});
