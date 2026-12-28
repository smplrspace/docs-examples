// Fails when the committed JS is not what the TS generates.
import { execFileSync } from 'node:child_process';
import { EXAMPLES, ROOT } from './examples.mjs';

await import('./generate-js.mjs');

const git = (...args) =>
  execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
const drifted = [
  git('diff', '--name-only', '--', `:(glob)${EXAMPLES}/*/js/**`),
  git(
    'ls-files',
    '--others',
    '--exclude-standard',
    '--',
    `:(glob)${EXAMPLES}/*/js/**`,
  ),
]
  .filter(Boolean)
  .join('\n');

if (drifted) {
  console.error(
    `The JS had drifted from the TS. It has been rewritten, commit it:\n${drifted}`,
  );
  process.exit(1);
}
console.log('The JS matches the TS.');
