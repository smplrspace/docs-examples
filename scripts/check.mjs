// Copies each example out as `degit` would, installs and builds it, and runs it in the installed Chrome.
//   npm run check                       every version of every example, on prod
//   npm run check -- tooltips           one example
//   npm run check -- iot/ts dev         one version, on dev
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import pixelmatch from 'pixelmatch';
import { chromium } from 'playwright-core';
import { PNG } from 'pngjs';
import { EXAMPLES, ROOT, examples, sourceFiles } from './examples.mjs';
import { BETA_LOADER, run, serve } from './server.mjs';
import { devSpace, serveSmplrJs } from './smplr.mjs';

const args = process.argv.slice(2);
const env = args.includes('dev') ? 'dev' : 'prod';
const targets = args.filter((arg) => arg !== 'dev' && arg !== 'prod');
const [target] = targets;
if (targets.length > 1) {
  console.error(`Name one example or one version, not ${targets.join(' ')}.`);
  process.exit(1);
}
const RESULTS = join(ROOT, 'checks', 'results', env);
const DESKTOP = { width: 1280, height: 900 };
const PHONE = { width: 375, height: 812 };

const selected = examples().flatMap(({ name, variants }) =>
  variants
    .map((variant) => ({ name, variant, id: `${name}/${variant}` }))
    .filter(({ id }) => !target || target === name || target === id),
);
if (!selected.length) {
  console.error(`No example matches "${target}".`);
  process.exit(1);
}

function copyOut(id) {
  const dir = mkdtempSync(join(tmpdir(), 'smplr-example-'));
  const folder = `${EXAMPLES}/${id}`;
  for (const path of sourceFiles(folder)) {
    const to = join(dir, relative(folder, path));
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(ROOT, path), to);
  }
  return dir;
}

// Moves the pointer over the viewer, from its center outwards, until the text shows.
async function hoverFor(page, text, seconds = 60) {
  const box = await page.locator('.smplr-embed').boundingBox();
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const points = [];
  for (let x = box.x + 20; x < box.x + box.width - 20; x += 30) {
    for (let y = box.y + 20; y < box.y + box.height - 20; y += 30) {
      points.push({ x, y });
    }
  }
  const distance = (p) => Math.hypot(p.x - center.x, p.y - center.y);
  points.sort((a, b) => distance(a) - distance(b));

  const found = page.getByText(text).first();
  const deadline = Date.now() + seconds * 1000;
  for (const point of points) {
    await page.mouse.move(point.x, point.y);
    await page.waitForTimeout(80);
    if (await found.isVisible()) return;
    if (Date.now() > deadline) break;
  }
  throw new Error(`No tooltip showing ${text} under the pointer`);
}

// What the wrapper recorded, without the layers' controllers: copying those out of the page copies the 3D engine.
const readRecord = (page) =>
  page.evaluate(() => {
    const { ready, layers, errors } = window.__smplr ?? {};
    return { ready, layers, errors };
  });

// Points at elements of a layer, where Smplr.js says they are on screen, until the text shows. For elements too small
// for the pointer to find by itself.
async function hoverElement(page, layer, text) {
  const box = await page.locator('.smplr-embed').boundingBox();
  const positions = await page.evaluate((id) => {
    const { controller, ids = [] } = window.__smplr.added[id] ?? {};
    return ids
      .slice(0, 10)
      .map((element) => controller.getElementPositionOnScreen(element));
  }, layer);
  const found = page.getByText(text).first();
  for (const { screenX, screenY } of positions) {
    await page.mouse.move(box.x + screenX, box.y + screenY);
    await page.waitForTimeout(300);
    if (await found.isVisible()) return;
  }
  throw new Error(`No tooltip showing ${text} on the layer "${layer}"`);
}

// Reports how far a screenshot is from its baseline. It never fails the check.
function compare(name, shot) {
  writeFileSync(join(RESULTS, `${name}.png`), shot);
  const baseline = join(ROOT, 'checks', 'shots', `${name}.png`);
  if (!existsSync(baseline)) return 'no baseline';
  const before = PNG.sync.read(readFileSync(baseline));
  const after = PNG.sync.read(shot);
  if (before.width !== after.width || before.height !== after.height) {
    return 'size changed';
  }
  const diff = new PNG({ width: before.width, height: before.height });
  const changed = pixelmatch(
    before.data,
    after.data,
    diff.data,
    before.width,
    before.height,
    { threshold: 0.1 },
  );
  if (changed)
    writeFileSync(join(RESULTS, `${name}.diff.png`), PNG.sync.write(diff));
  return `${((100 * changed) / (before.width * before.height)).toFixed(2)}% of pixels differ`;
}

async function check(browser, { name, variant, id }) {
  const space = devSpace(name);
  if (env === 'dev' && !space) {
    return { id, status: 'SKIP', notes: ['no dev space in dev.local.json'] };
  }
  const spec = await import(join(ROOT, 'checks', `${name}.mjs`));
  const dir = copyOut(id);
  const notes = [];
  let server;
  let page;
  let shotName = `${name}-${variant}`;
  const errors = [];
  const report = async () => {
    const record = page && (await readRecord(page).catch(() => null));
    return [
      ...errors,
      ...(record?.errors ?? []),
      `data layers added: ${record?.layers?.join(', ') || 'none'}`,
    ];
  };
  try {
    await run(dir, ['install', '--no-audit', '--no-fund']);
    // On dev, the loader that goes with the coming release. Only in this copy.
    if (env === 'dev') await run(dir, BETA_LOADER);
    await run(dir, ['run', 'build']);
    const { scripts } = JSON.parse(
      readFileSync(join(dir, 'package.json'), 'utf8'),
    );
    if (scripts.typecheck) {
      // Type errors do not fail until the published Smplr.js types are fixed (PLT-801). Anything else does.
      await run(dir, ['run', 'typecheck']).catch((error) => {
        const count = error.message.match(/\): error TS\d+/g)?.length;
        if (!count || /^error TS\d+/m.test(error.message)) throw error;
        notes.push(`${count} type errors, not blocking`);
      });
    }
    server = await serve(dir, 'preview');

    page = await browser.newPage({ viewport: DESKTOP });
    page.on('console', (message) => {
      const { url } = message.location();
      if (message.type() === 'error' && !url.endsWith('/favicon.ico')) {
        errors.push(`${message.text()} ${url}`.trim());
      }
    });
    page.on('pageerror', (error) => errors.push(String(error.message)));
    await serveSmplrJs(page, { env, space });

    const record = () => readRecord(page);
    const unexpected = async () =>
      [...errors, ...((await record())?.errors ?? [])].filter(
        (error) => !spec.allowedErrors.some((re) => re.test(error)),
      );
    const failOnErrors = async () => {
      const failed = await unexpected();
      if (failed.length) {
        throw new Error(['Unexpected errors', ...failed].join('\n'));
      }
    };
    // Loads the page again, so the example is back to how it starts.
    const open = async () => {
      await page.goto(server.url);
      try {
        await spec.start?.(page);
        await page.waitForFunction(() => window.__smplr?.ready, null, {
          timeout: 30_000,
        });
      } catch {
        throw new Error(
          ['The viewer did not reach onReady', ...(await unexpected())].join(
            '\n',
          ),
        );
      }
    };

    for (const mode of spec.skip2d ? ['3d'] : ['3d', '2d']) {
      shotName = `${name}-${variant}${mode === '2d' ? '-2d' : ''}`;
      await open();
      if (mode === '2d') {
        await page.evaluate(() => window.__smplr.space.setMode('2d'));
      }
      // Lets the camera settle.
      await page.waitForTimeout(5000);
      if (spec.beforeScreenshot) {
        await spec.beforeScreenshot(page);
        await page.waitForTimeout(1000);
      }
      notes.push(
        `${mode} screenshot: ${compare(shotName, await page.screenshot())}`,
      );
      await spec.check(page, {
        layers: async () => (await record()).layers,
        hoverFor: (text, seconds) => hoverFor(page, text, seconds),
        hoverElement: (layer, text) => hoverElement(page, layer, text),
      });
      await page.waitForTimeout(500);
      await failOnErrors();
    }
    if (spec.skip2d) notes.push(`2d skipped: ${spec.skip2d}`);

    // At phone size, a screenshot of the example as it opens, to look at. It has no baseline.
    shotName = `${name}-${variant}-phone`;
    await page.setViewportSize(PHONE);
    await open();
    await page.waitForTimeout(5000);
    writeFileSync(join(RESULTS, `${shotName}.png`), await page.screenshot());
    await failOnErrors();
    return { id, status: 'PASS', notes };
  } catch (error) {
    const shot = await page?.screenshot().catch(() => null);
    if (shot) writeFileSync(join(RESULTS, `${shotName}.failed.png`), shot);
    // What the page reported often says why something did not show.
    return {
      id,
      status: 'FAIL',
      notes: [...notes, error.message, ...(await report())],
    };
  } finally {
    await page?.close();
    server?.stop();
    rmSync(dir, { recursive: true, force: true });
  }
}

rmSync(RESULTS, { recursive: true, force: true });
mkdirSync(RESULTS, { recursive: true });
// Installed Chrome draws with the machine's graphics card, as it does for the people who use an example.
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
for (const example of selected) {
  const result = await check(browser, example);
  results.push(result);
  console.log(`${result.status} ${result.id} (${env})`);
  for (const note of result.notes) console.log(`  ${note}`);
}
await browser.close();

if (results.some(({ status }) => status === 'FAIL')) process.exitCode = 1;
