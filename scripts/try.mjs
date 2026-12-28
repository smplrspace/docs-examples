// Serves one version of an example and opens it in a Chrome window: npm run try -- tooltips/react dev
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { EXAMPLES, ROOT, examples } from './examples.mjs';
import { BETA_LOADER, run, serve } from './server.mjs';
import { devSpace, serveSmplrJs } from './smplr.mjs';

const args = process.argv.slice(2);
const env = args.includes('dev') ? 'dev' : 'prod';
const target = args.find((arg) => arg !== 'dev' && arg !== 'prod');
const [name, variant] = (target ?? '').split('/');

const example = examples().find((entry) => entry.name === name);
if (!example?.variants.includes(variant)) {
  const all = examples().flatMap((e) =>
    e.variants.map((v) => `${e.name}/${v}`),
  );
  console.error(`Name one version: npm run try -- <${all.join('|')}> [dev]`);
  process.exit(1);
}
const space = devSpace(name);
if (env === 'dev' && !space) {
  console.error(`checks/dev.local.json has no dev space for "${name}".`);
  process.exit(1);
}

const dir = join(ROOT, EXAMPLES, name, variant);
await run(dir, ['install', '--no-audit', '--no-fund']);
if (env === 'dev') await run(dir, BETA_LOADER);
const server = await serve(dir);
const browser = await chromium.launch({ channel: 'chrome', headless: false });
const page = await browser.newPage({ viewport: null });
await serveSmplrJs(page, { env, space });
await page.goto(server.url);
console.log(
  `${name}/${variant} on ${env} at ${server.url}. Close the window to stop.`,
);
page.on('close', async () => {
  await browser.close();
  server.stop();
});
