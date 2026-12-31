# Smplrspace docs examples

The code of every example in the [Smplrspace docs](https://docs.smplrspace.com). Each one is a complete small project
in `examples/`: nothing is shared between them.

| Example    | What it shows                              | Versions            |
| ---------- | ------------------------------------------ | ------------------- |
| `iot`      | Stalls, sensors and beacons as data layers | `ts`, `js`, `react` |
| `tooltips` | Five ways to show a tooltip on a room      | `ts`, `js`, `react` |

## Run an example

Copy one version into a new folder, then install and start it. You need Node 22.12 or later.

```bash
npx degit smplrspace/docs-examples/examples/iot/ts my-app
cd my-app
npm install
npm start
```

The examples ask for the latest Smplr.js loader, and the exact versions of everything else.

## Use your own space

Change the space ID and the client token, and check that the token allows the domain you serve the app from. They are in
`data.ts` or `data.js`, or where the example creates its `Space`. The data belongs to the example's space too: replace the
element IDs and coordinates in the same data file with yours.

## Work on the examples

Outside `examples/`, the repo only holds the tools that check them. They are on npm: `npm install` at the root, then:

| Command                         | What it does                                                    |
| ------------------------------- | --------------------------------------------------------------- |
| `npm run generate`              | Writes every `js/` folder from its `ts/` folder                 |
| `npm run format`                | Formats everything with Prettier                                |
| `npm run current-api`           | Fails on an older form of a Smplr.js call                       |
| `npm run check`                 | Copies out, installs, builds and runs every version, in Chrome  |
| `npm run check -- iot`          | The same for one example, or one version with `iot/react`       |
| `npm run check -- dev`          | The same on the development version of Smplr.js                 |
| `npm run try -- tooltips/react` | Opens one version in a Chrome window, on production or on `dev` |

The checks need Google Chrome. They run on your machine, not on GitHub: run them for each example a pull request
changes, put the result on the pull request, then set its label `examples checked`. GitHub only checks the formatting,
the generated JavaScript, the form of the Smplr.js calls and that label, and the label only counts when set after the last push.

Each version is checked in 3D, then in 2D. A check file that exports `skip2d`, with the reason, is only checked in 3D.

Screenshots are compared with the ones in `checks/shots/`: `tooltips-ts.png` in 3D, `tooltips-ts-2d.png` in 2D. A difference is
reported and never fails: open the `.diff.png` in `checks/results/` to see it. When a change is meant, copy the new
screenshot over the old one. A check file can export `beforeScreenshot` to choose what they show: Tooltips shows its
Handlebars tooltips, always on screen.

`tooltips-ts-phone.png` shows the example at phone size, as it opens, and is not compared: open it to check the layout.

Running on `dev` needs a development copy of each example's space, in `checks/dev.local.json` (not committed), in the
shape of `checks/dev.local.example.json`. An example with no entry is skipped. Do this before releasing Smplr.js, or ask
Claude Code to "check the examples on dev".

### The generated JavaScript

Write the TypeScript in `ts/`, then run `npm run generate` and commit both. Never edit a `js/` folder by hand: the pull
request fails if it differs from what the TypeScript gives. The script only removes the types, so the JavaScript reads
like the TypeScript. TypeScript that can't simply be removed, such as an `enum`, stops the script.

React examples are written in TSX only.

### Add an example

1. Create `examples/<name>/ts/` and `examples/<name>/react/`, each with its own `package.json` and `start`, `build` and
   `typecheck` scripts: exact versions, except `latest` for `@smplrspace/smplr-loader`. Follow "Writing an example" in
   [CLAUDE.md](CLAUDE.md), which also names the example to take as a model. The `js/` folder is written for you.
2. Use a production space and its client token in the code.
3. Add `checks/<name>.mjs`, which says what a working example shows.
4. Run `npm run generate`, `npm run format` and `npm run check -- <name>`.

## License

[MIT](LICENSE)
