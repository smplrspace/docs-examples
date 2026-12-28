import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const EXAMPLES = 'examples';
const VARIANTS = ['ts', 'js', 'react'];

// An example is a folder in `examples/` that holds a `ts`, `js` or `react` project.
export function examples() {
  return readdirSync(join(ROOT, EXAMPLES), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => ({
      name: entry.name,
      variants: VARIANTS.filter((variant) =>
        existsSync(join(ROOT, EXAMPLES, entry.name, variant, 'package.json')),
      ),
    }))
    .filter((example) => example.variants.length);
}

// The files of a folder as `degit` would copy them, plus new files not committed yet.
export function sourceFiles(folder) {
  return execFileSync(
    'git',
    ['ls-files', '-z', '--cached', '--others', '--exclude-standard', folder],
    { cwd: ROOT, encoding: 'utf8' },
  )
    .split('\0')
    .filter((file) => file && existsSync(join(ROOT, file)));
}
