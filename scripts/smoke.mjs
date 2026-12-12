/**
 * Browser smoke test against the production build (or any deployed URL).
 *
 *   npm run build && npm run smoke                      # starts `vite preview` itself
 *   BASE_URL=https://example.app npm run smoke          # test a deployment
 *   SHOTS=./shots npm run smoke                         # also save screenshots
 *
 * Needs Playwright with Chromium available (not a project dependency):
 *   NODE_PATH="$(npm root -g)" npm run smoke
 *
 * Fails on: non-200 documents, console errors, uncaught exceptions, failed same-origin requests,
 * a missing <h1>, horizontal overflow on a phone-sized screen, or a field too narrow to show its value.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require('playwright'));
} catch {
  console.error('Playwright is not installed. Run with NODE_PATH pointing at a global install, e.g. NODE_PATH="$(npm root -g)" npm run smoke');
  process.exit(2);
}

const MODULES = ['/dka', '/thyroid-emergencies', '/thyroid', '/adrenal', '/adrenal-masses', '/cushing', '/calcium', '/pituitary', '/hypoglycemia', '/labs'];
const TOOLS = [
  'dka-diagnose', 'dka-potassium', 'dka-resolution', 'storm-score', 'myxoedema-dose', 'tft-map', 'lt4-dose', 'methimazole-dose', 'tirads',
  'cosyntropin', 'steroid-taper', 'hpa-recovery', 'incidentaloma', 'ca-pth-map', 'cacr', 'phpt-surgery', 'iv-calcium', 'corrected-calcium',
  'sodium-planner', 'sodium-tracker', 'furst', 'free-water', 'hypo-panel', 'acid-base', 'osmolality', 'units',
];
const CASES = ['dka-potassium', 'euglycemic-dka', 'hhs-elderly', 'thyroid-storm', 'adrenal-crisis', 'adrenal-pheo', 'hcm', 'hyponatremia-ods', 'insulinoma'];
const ROUTES = [
  '/', ...MODULES, '/tools', ...TOOLS.map((t) => `/tools?tool=${t}`), '/cases', ...CASES.map((c) => `/cases/${c}`),
  '/quiz', '/flashcards', '/references', '/references#dka2024', '/about', '/pituitary#correction', '/assessment', '/no-such-page',
];
const VIEWPORTS = [
  { name: 'desktop', width: 1366, height: 900 },
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true },
  { name: 'small', width: 320, height: 568, isMobile: true, hasTouch: true, noShots: true },
];

const shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });

async function startPreview() {
  const port = 4173;
  // Run Vite's own entry point (not through npx) so that killing the child stops the server.
  const viteBin = join(process.cwd(), 'node_modules', 'vite', 'bin', 'vite.js');
  // --bypass-lock: allow a dev server for the same project to keep running alongside.
  const proc = spawn(process.execPath, [viteBin, 'preview', '--port', String(port), '--strictPort', '--bypass-lock'], { stdio: ['ignore', 'ignore', 'pipe'] });
  let stderr = '';
  proc.stderr.on('data', (d) => (stderr += d));
  const url = `http://localhost:${port}`;
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return { url, stop: () => proc.kill() };
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  proc.kill();
  throw new Error(`vite preview did not start\n${stderr}`);
}

const server = process.env.BASE_URL ? { url: process.env.BASE_URL.replace(/\/$/, ''), stop: () => {} } : await startPreview();
const browser = await chromium.launch();
const failures = [];

try {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, isMobile: vp.isMobile, hasTouch: vp.hasTouch });
    const page = await context.newPage();
    let problems = [];
    page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
    page.on('pageerror', (e) => problems.push(`exception: ${e.message}`));
    page.on('requestfailed', (r) => r.url().startsWith(server.url) && problems.push(`request failed: ${r.url()}`));

    for (const route of ROUTES) {
      problems = [];
      const res = await page.goto(server.url + route, { waitUntil: 'networkidle' });
      // A hash-only change from the previous URL is a same-document navigation with no response.
      if (res ? res.status() !== 200 : !route.includes('#')) problems.push(`status ${res?.status()}`);
      const h1 = page.locator('h1').first();
      try {
        await h1.waitFor({ state: 'visible', timeout: 10000 });
      } catch {
        problems.push('no visible h1');
      }
      if (vp.isMobile) {
        // Compare with the device width: mobile emulation zooms out to fit wide content, which also widens innerWidth.
        const overflow = await page.evaluate((w) => document.documentElement.scrollWidth - w, vp.width);
        if (overflow > 1) problems.push(`horizontal overflow ${overflow}px`);
      }
      // Every filled field must show its whole value; units sit inside the field and can crowd it out.
      const clipped = await page.evaluate(() => {
        const ctx = document.createElement('canvas').getContext('2d');
        const out = [];
        for (const el of document.querySelectorAll('input[type=number], input[type=text]')) {
          if (!el.offsetParent || !el.value) continue;
          const cs = getComputedStyle(el);
          ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          const box = el.getBoundingClientRect().width;
          const room = box - parseFloat(cs.borderLeftWidth) - parseFloat(cs.borderRightWidth) - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          // 10% slack for tabular digits, which the canvas measures proportionally.
          if (ctx.measureText(el.value).width * 1.1 > room) out.push(`${el.labels?.[0]?.textContent?.trim() || el.id} "${el.value}"`);
        }
        return out;
      });
      if (clipped.length) problems.push(`clipped field values: ${clipped.join(', ')}`);
      const keyShot = (!route.startsWith('/tools?') && !route.startsWith('/cases/')) || route.endsWith('sodium-tracker') || route === '/cases/dka-potassium';
      if (shots && keyShot && !vp.noShots) {
        const name = `${vp.name}-${route.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'home'}.png`;
        // animations: 'disabled' finishes the 250 ms fade-ins, which are often still running at networkidle.
        await page.screenshot({ path: join(shots, name), fullPage: true, animations: 'disabled' });
      }
      const status = problems.length ? 'FAIL' : 'ok';
      console.log(`${status.padEnd(4)} ${vp.name.padEnd(7)} ${route}${problems.length ? `\n       ${problems.join('\n       ')}` : ''}`);
      if (problems.length) failures.push({ route, vp: vp.name, problems });
    }

    // Offline: once the service worker has precached the app, a reload without network must still work.
    if (!process.env.BASE_URL || process.env.BASE_URL.startsWith('https://')) {
      await page.goto(server.url + '/', { waitUntil: 'networkidle' });
      const ready = await page.evaluate(async () => {
        if (!('serviceWorker' in navigator)) return false;
        const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 8000))]);
        return !!reg;
      });
      if (ready) {
        await page.waitForTimeout(1500);
        await context.setOffline(true);
        problems = [];
        await page.goto(server.url + '/calcium', { waitUntil: 'load' }).catch((e) => problems.push(`offline navigation: ${e.message}`));
        await page.locator('h1').first().waitFor({ state: 'visible', timeout: 10000 }).catch(() => problems.push('offline: no h1'));
        await context.setOffline(false);
        console.log(`${problems.length ? 'FAIL' : 'ok'}   ${vp.name.padEnd(7)} offline reload of /calcium${problems.length ? `\n       ${problems.join('\n       ')}` : ''}`);
        if (problems.length) failures.push({ route: 'offline', vp: vp.name, problems });
      } else {
        console.log(`skip ${vp.name.padEnd(7)} offline check (no service worker)`);
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}

console.log(failures.length ? `\n${failures.length} failing checks` : '\nAll smoke checks passed');
process.exit(failures.length ? 1 : 0);
