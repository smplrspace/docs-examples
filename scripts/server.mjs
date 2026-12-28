import { execFile, spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { join } from 'node:path';
import { promisify } from 'node:util';

export const BETA_LOADER = [
  'install',
  '--no-save',
  '--no-audit',
  '--no-fund',
  '@smplrspace/smplr-loader@beta',
];

export const run = async (dir, args) => {
  try {
    await promisify(execFile)('npm', args, {
      cwd: dir,
      maxBuffer: 16 * 1024 * 1024,
    });
  } catch (error) {
    throw new Error(
      `npm ${args.join(' ')} failed\n${error.stdout}\n${error.stderr}`,
    );
  }
};

const freePort = () =>
  new Promise((resolve) => {
    const probe = createServer().listen(0, () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });

// Starts the Vite of an installed example: `serve(dir)` for development, `serve(dir, 'preview')` for its build.
export async function serve(dir, ...command) {
  const port = await freePort();
  const server = spawn(
    process.execPath,
    [
      join(dir, 'node_modules/vite/bin/vite.js'),
      ...command,
      '--port',
      String(port),
      '--strictPort',
    ],
    { cwd: dir, stdio: 'ignore' },
  );
  const url = `http://localhost:${port}/`;
  for (let attempt = 0; attempt < 100; attempt++) {
    if (
      await fetch(url).then(
        (response) => response.ok,
        () => false,
      )
    ) {
      return { url, stop: () => server.kill() };
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  server.kill();
  throw new Error(`Vite did not start in ${dir}`);
}
