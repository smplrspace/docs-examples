// Fails when an example uses an older form of a Smplr.js call: readers copy these, so they show the current one.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EXAMPLES, ROOT } from './examples.mjs';

// Each rule comes with a line it refuses and a line it accepts, tested on every run.
const RULES = [
  {
    use: "the method of the layer's type, such as addPointDataLayer",
    old: /\baddDataLayer\b/,
    refused: 'space.addDataLayer({ id })',
    accepted: 'space.addPointDataLayer({ id })',
  },
  {
    use: 'no `type` with the method of a layer type',
    old: /\badd(?:Point|Icon|Poster|Polygon|Polyline|DottedPolyline|Furniture|Heatmap)DataLayer(?:<\w+>)?\(\{(?:(?!\}\))[\s\S]){0,400}?\btype:/,
    refused: "space.addPointDataLayer({ id, type: 'point' })",
    accepted: "space.addPointDataLayer({ id }) })\nconst a = { type: 'b' }",
  },
  {
    use: '`image` on an icon layer',
    old: /addIconDataLayer[\s\S]{0,400}?\bicon:/,
    refused: 'space.addIconDataLayer({ id, icon: { url } })',
    accepted: 'space.addIconDataLayer({ id, image: { url } })',
  },
  {
    use: 'disableFacadeMode',
    old: /experimentalFacadeBasedPerformance/,
    refused: 'experimentalFacadeBasedPerformance: true',
    accepted: 'disableFacadeMode: false',
  },
  {
    use: 'renderOptions.filter.background.clearColor',
    old: /[rR]enderOptions[\s\S]{0,200}?\bbackgroundColor\b/,
    refused: "renderOptions: { backgroundColor: '#fff' }",
    accepted: "style={{ backgroundColor: '#fff' }}",
  },
  {
    use: 'organizationId on listSpaces and createSpace',
    old: /new (?:\w+\.)?QueryClient\(\{[^}]*\borganizationId\b/,
    refused: 'new smplr.QueryClient({ organizationId, clientToken })',
    accepted: 'queryClient.listSpaces({ organizationId })',
  },
  {
    use: 'the sid of a space',
    old: /\bdeprecated_id\b|space_?id\W+[0-9a-f]{8}-[0-9a-f]{4}-|\/(?:view|embed)\/[0-9a-f]{8}-[0-9a-f]{4}-/i,
    refused: "spaceId: '8d33f509-323b-411f-9dda-69e6cf75efde'",
    accepted: "spaceId: 'spc_jmzgbxxy'",
  },
  {
    use: 'named options in formatNumber',
    old: /\{\{\s*formatNumber\s+[^\s}]+(?:\s+['"]|\s*\}\})/,
    refused: "{{formatNumber price '0,0.00'}}",
    accepted: "{{formatNumber rate style='percent'}}",
  },
  {
    use: 'disableFacadeMode on startViewer',
    old: /\.startViewer\((?![\s\S]{0,600}?disableFacadeMode)/,
    refused: 'space.startViewer({ preview: true })',
    accepted: 'space.startViewer({ disableFacadeMode: false })',
  },
  {
    use: "tokens='date-fns' in formatDate",
    old: /\{\{\s*formatDate\b(?![^}]*tokens=['"]date-fns)/,
    refused: "{{formatDate day 'YYYY'}}",
    accepted: "{{formatDate day 'yyyy' tokens='date-fns'}}",
  },
];

for (const { old, refused, accepted } of RULES) {
  assert.match(refused, old);
  assert.doesNotMatch(accepted, old);
}

// The JavaScript is generated from the TypeScript, and checked with it by `npm run drift`.
const files = execFileSync(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '--', EXAMPLES],
  { cwd: ROOT, encoding: 'utf8' },
)
  .split('\n')
  .filter((file) => /\.(tsx?|html)$/.test(file));

const found = files.flatMap((file) => {
  const text = readFileSync(join(ROOT, file), 'utf8');
  return RULES.filter(({ old }) => old.test(text)).map(
    ({ use }) => `${file}: use ${use}`,
  );
});

if (found.length) {
  console.error(found.join('\n'));
  process.exit(1);
}
console.log('The examples use the current calls.');
