// Writes each `examples/<name>/js/` from its `ts/`. Never edit the JS by hand: change the TS and run `npm run generate`.
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, relative } from 'node:path';
import * as prettier from 'prettier';
import tsBlankSpace from 'ts-blank-space';
import { EXAMPLES, ROOT, examples, sourceFiles } from './examples.mjs';

const KEPT = ['node_modules', 'dist', 'package-lock.json'];

async function toJs(file) {
  const source = readFileSync(file, 'utf8');
  const unsupported = [];
  const blanked = tsBlankSpace(source, (node) =>
    unsupported.push(source.slice(node.pos, node.end).trim().split('\n')[0]),
  );
  if (unsupported.length) {
    throw new Error(
      `${relative(ROOT, file)}: this TypeScript cannot simply be removed, write it another way:\n  ${unsupported.join('\n  ')}`,
    );
  }
  const config = await prettier.resolveConfig(file);
  return prettier.format(blanked, { ...config, parser: 'babel' });
}

function toPackage(json) {
  const data = JSON.parse(json);
  data.name = data.name.replace(/-ts$/, '-js');
  delete data.scripts.typecheck;
  for (const name of Object.keys(data.devDependencies)) {
    if (name === 'typescript' || name.startsWith('@types/')) {
      delete data.devDependencies[name];
    }
  }
  return JSON.stringify(data, null, 2) + '\n';
}

for (const { name, variants } of examples()) {
  if (!variants.includes('ts')) continue;
  const from = join(ROOT, EXAMPLES, name, 'ts');
  const to = join(ROOT, EXAMPLES, name, 'js');

  // Emptied first, so a file renamed or removed in the TS leaves nothing behind.
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(to)) {
    if (!KEPT.includes(entry)) {
      rmSync(join(to, entry), { recursive: true, force: true });
    }
  }

  for (const path of sourceFiles(`${EXAMPLES}/${name}/ts`)) {
    const source = join(ROOT, path);
    const file = relative(from, source);
    if (file === 'tsconfig.json' || file === 'package-lock.json') continue;
    if (file.endsWith('.d.ts')) continue;
    if (file.endsWith('.tsx')) {
      throw new Error(`${path}: the ts version is plain TypeScript, not TSX`);
    }

    const target = join(to, file.replace(/\.ts$/, '.js'));
    mkdirSync(dirname(target), { recursive: true });
    if (file.endsWith('.ts')) {
      writeFileSync(target, await toJs(source));
    } else if (file === 'package.json') {
      writeFileSync(target, toPackage(readFileSync(source, 'utf8')));
    } else if (file.endsWith('.html')) {
      const html = readFileSync(source, 'utf8');
      writeFileSync(target, html.replace(/(src="[^"]+)\.ts"/g, '$1.js"'));
    } else {
      copyFileSync(source, target);
    }
  }
  console.log(`${name}/js written from ${name}/ts`);
}
