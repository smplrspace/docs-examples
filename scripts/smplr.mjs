// Serves a wrapper where the examples load Smplr.js from, so a test sees what the viewer does, and can run an example on
// dev, without any test code in the example itself.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './examples.mjs';

const PROD = 'https://app.smplrspace.com/lib';
const DEV = 'https://dev.smplrspace.com/lib';

// The dev space and token of an example, from checks/dev.local.json (not committed).
export function devSpace(name) {
  const file = join(ROOT, 'checks', 'dev.local.json');
  if (!existsSync(file)) return undefined;
  return JSON.parse(readFileSync(file, 'utf8'))[name];
}

function wrapper(url, space) {
  return `
export * from '${url}';
import * as real from '${url}';

const record = (window.__smplr ??= { ready: false, layers: [], added: {}, errors: [] });
const swap = ${JSON.stringify(space ?? {})};

export class Space extends real.Space {
  constructor(options) {
    super({ ...options, ...swap });
    record.space = this;
  }
  startViewer(options = {}) {
    return super.startViewer({
      ...options,
      onReady: (...args) => {
        record.ready = true;
        options.onReady?.(...args);
      },
      onError: (error) => {
        record.errors.push(String(error));
        options.onError?.(error);
      },
    });
  }
  addDataLayer(layer) {
    record.layers.push(layer.id);
    const controller = super.addDataLayer(layer);
    record.added[layer.id] = { controller, ids: layer.data.map((d) => d.id) };
    return controller;
  }
}
`;
}

export async function serveSmplrJs(page, { env, space }) {
  const real = env === 'dev' ? `${DEV}/smplr.mjs` : `${PROD}/smplr.mjs?real`;
  await page.route(
    (url) => url.href === `${PROD}/smplr.mjs`,
    (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        headers: { 'access-control-allow-origin': '*' },
        body: wrapper(real, env === 'dev' ? space : undefined),
      }),
  );
  if (env === 'dev') {
    await page.route(
      (url) => url.href === `${PROD}/smplr.css`,
      async (route) =>
        route.fulfill({
          response: await route.fetch({ url: `${DEV}/smplr.css` }),
        }),
    );
  }
}
