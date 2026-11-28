// Take DealHound's screenshots in headless Chromium: serve app/ locally,
// open each view from shots.json, wait for window.__shotReady, save a JPEG.
// Run from the entry workspace root:  node take-shots.mjs
import { chromium } from '/home/hatch/workspace/make-fun/shot-tool/node_modules/playwright/index.mjs';
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { join } from 'node:path';

const repo = process.cwd();
const shots = JSON.parse(readFileSync(join(repo, 'shots.json'), 'utf8'));
const outDir = join(repo, 'screenshots');
if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });

const server = spawn('python3', ['-m', 'http.server', '8081', '--directory', join(repo, 'app')], {
  stdio: 'ignore',
});
await new Promise((r) => setTimeout(r, 1200));

const browser = await chromium.launch();
let failures = 0;

for (const shot of shots) {
  const page = await browser.newPage({
    viewport: { width: shot.width, height: shot.height },
  });
  page.on('pageerror', (e) => {
    failures += 1;
    console.log('PAGE ERROR in', shot.name + ':', e.message);
  });
  page.on('console', (m) => {
    if (m.type() === 'error') console.log('CONSOLE ERROR in', shot.name + ':', m.text());
  });

  let url = 'http://localhost:8081/index.html';
  if (shot.setup === 'detail-airpods') url += '#/deal/airpods-pro-3';
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 15000 });

  if (shot.setup === 'strong') {
    await page.evaluate(() => {
      const box = document.getElementById('strong-only');
      box.checked = true;
      box.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await page.waitForTimeout(300);
  }
  await page.waitForTimeout(300);
  await page.screenshot({ path: join(outDir, shot.name), type: 'jpeg', quality: 82 });
  console.log('saved', shot.name);
  await page.close();
}

await browser.close();
server.kill();
if (failures) {
  console.log('FAILED with', failures, 'page error(s)');
  process.exit(1);
}
