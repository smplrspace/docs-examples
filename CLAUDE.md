# docs-examples

The code of every example in the Smplrspace docs. Each folder `examples/<name>/{ts,js,react}/` is a complete project
that people copy out with `degit`. The README has the commands.

## Rules

- **An example stands alone.** Its own `package.json`, no shared code, no import from outside its folder, no lockfile.
  Exact versions, never a range. The one exception is `@smplrspace/smplr-loader`, on `latest` everywhere: a check on dev
  installs `beta` in its own copy.
- **npm, not Yarn.** Each example is a standalone project, and Yarn 3 refuses to install in a nested folder that is not
  one of its workspaces.
- **No test code in an example.** What the checks need, they inject from outside (`scripts/smplr.mjs`).
- **This repo is public.** Anything sent to GitHub can be read by anyone and may stay copied after it is deleted: code,
  comments, screenshots, branch names, commit messages, pull request titles, descriptions and comments. Put nothing
  sensitive there: no secret, no customer name or data, no internal plan, price or unreleased feature. Linear may copy a
  card's text onto its pull request, so this holds for the cards of this repo too.
- **The current form of each call.** `addPointDataLayer` rather than `addDataLayer`, and so on. `npm run current-api`
  fails on the older forms: add a rule there when a call gets a new one.
- **Client tokens (`pub_…`) only.** Example code and check files name production spaces; development spaces go in
  `checks/dev.local.json`, which is not committed.
- **`js/` is generated** from `ts/` by `npm run generate`. Change the TypeScript, never the JavaScript.
- **Every example has a check**, `checks/<name>.mjs`: `allowedErrors`, an optional `start(page)`, and `check(page, …)`,
  which fails when what the example is about does not show. An optional `beforeScreenshot(page)` puts the example in the
  state that the 3D and 2D screenshots show, and `check` starts from there.
- **The checks run in 3D, then in 2D.** An example whose 2D cannot be checked exports `skip2d` from its check file, with
  the card that says why.
- Screenshots are compared with the ones in `checks/shots/`, on your machine only. A difference is reported, never
  failed. The one at phone size is not compared: open it and look.

## Writing an example

`iot` is older than this section and does not follow it yet. It is rebuilt in a pull request of its own: until then,
follow this section, not its code. `tooltips` is the model for an example with controls around the viewer.

- **TS, JS and React for every example.** The versions look alike: same layout, same controls, same texts.
- **Simple code comes before few dependencies.** A library stays when it makes the example shorter or easier to read, and
  goes when plain JavaScript or Smplr.js reads as well. Between two libraries, take the one readers most likely know.
- **One of three layouts:** the viewer alone, the viewer with a bar on top for a few controls, or the viewer with a panel
  on the right for lists and forms. The panel has its own vertical scroll. On a phone it goes under the viewer and still
  scrolls on its own. The example fills the frame it is in.
- **No title or description in the example:** the docs page shows them. Where there is a color scale, use the legend
  built into the viewer.
- **3D and 2D** in every example with a `Space` viewer, with the viewer's own button: `allowModeChange: true`. Where one
  of the two makes no sense, say why on the card. The map and the editor do not have this option.
- **The viewer's controls are at the center left, its legend at the top right,** in every example:
  `controlsPosition: 'center-left'`, and `legendPosition: 'top-right'` where there is a legend. The editor does not have
  these options.
- **What belongs to one space is grouped:** its ID, the token, the furniture IDs and the data, so readers can replace
  them with theirs.
- **The element the viewer mounts in has the class `smplr-embed`.** The checks find the viewer by it.
- **Data is typed with a `type`, not an `interface`,** and without `UnknownData`. The data layers refuse an `interface`
  that does not extend it.

### Files

- The code is in `src/`: `index.ts` or `index.tsx`, `style.css`, and the rest. `index.html` and the config files are at
  the root of the example.
- **Few folders in `src/`.** Data files go in `src/data/` and helpers in `src/utils/`, each only when the example has more
  than one such file: a single one stays directly in `src/`, such as `src/data.ts`. shadcn keeps its own folders,
  `src/components/ui/`, and `src/lib/` if it needs a helper. Everything else sits directly in `src/`.
- In `ts/`, imports are relative and have no file extension (`./data`). The JavaScript does not build otherwise.
- `ts/` and `react/` each have one `tsconfig.json`:

  ```json
  {
    "compilerOptions": {
      "target": "esnext",
      "module": "esnext",
      "moduleResolution": "bundler",
      "strict": true,
      "skipLibCheck": true,
      "noEmit": true,
      "verbatimModuleSyntax": true,
      "erasableSyntaxOnly": true,
      "types": ["vite/client"]
    }
  }
  ```

  React adds `"jsx": "react-jsx"`, and `"paths": { "@/*": ["./src/*"] }` when it uses shadcn. Keep
  `verbatimModuleSyntax`: without it, a type can end up in the generated JavaScript and break its build.

- `npm run typecheck`, in `ts/` and in `react/`, shows no error from the example's own files. `npm run check` only counts
  the errors. One exception, until the fix of the Smplr.js types is released (PLT-801): the options that depend on the
  `shape`, `style` or `mode` of a layer, such as `diameter` on points, `height` on a heatmap or `stepSize` on a polyline,
  and the parameter of a function given to one of them. Do not work around these errors with a cast.

### Dependencies

An example installs only what it uses, from this list. Ask before adding to it.

- **All:** `@smplrspace/smplr-loader`, Vite 8. TypeScript 7 in TS and React.
- **React:** React 19, `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`.
- **With controls around the viewer:** Tailwind 4, with `@tailwindcss/vite`. In JS and TS, `basecoat-css`. In React, what
  shadcn installs: `shadcn`, `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`, `tw-animate-css`.
- **Dates:** `date-fns`.
- **Charts:** `chart.js` in JS and TS, `recharts` in React through shadcn's chart component. Both take their colors from the
  example, not from the theme: the chart colors of the two themes differ.

For the rest, no library: plain JavaScript for lists, `toLocaleString()` or `toFixed()` for numbers,
`crypto.randomUUID()` for IDs, and the Smplr.js color scales for colors.

### Styles

An example with nothing around the viewer gets no Tailwind, shadcn or Basecoat. A short `style.css` sizes the viewer, and
imports are relative in React too.

The others have the default shadcn look, its `nova` style, with Tailwind classes for the layout and no styling of our
own. They are light only: no `ThemeProvider`, no `dark` class.

**In JS and TS**, `vite.config.ts` has the Tailwind plugin, and `style.css` starts with:

```css
@import 'tailwindcss';
@import 'basecoat-css/nova';
```

Prefer native controls. Basecoat styles them by class: `input` for text fields, radio buttons and checkboxes, `select`,
`textarea`, and `btn` for buttons. These need no script. A part that needs one imports `basecoat-css/basecoat` first, then
its own, such as `basecoat-css/tabs` or `basecoat-css/range`.

**In React**, imports use shadcn's `@/` paths, and `vite.config.ts` has the React and Tailwind plugins and
`resolve: { tsconfigPaths: true }`. To set up shadcn, in the `react/` folder:

1. With the config files in place, create a `src/style.css` that holds `@import 'tailwindcss';`.
2. Run `npx shadcn init -d`, which writes `components.json` and the theme, then `npx shadcn add` with the components the
   example uses.
3. Remove the Geist font: the package `@fontsource-variable/geist`, its import and the `--font-sans` line in `style.css`.
   React then uses the system font, like Basecoat on a computer that does not have Geist.
4. Delete the generated files and the packages the example does not use, and add any package a component imports and
   `package.json` lacks.
5. Make every version exact: shadcn writes ranges.
6. Run `npm run format` at the root of the repo.

## Running the checks

GitHub does not run the examples. For each example a pull request changes, run `npm run check -- <example>` before
marking the pull request ready, and before merging one of Dependabot's, then post the result on the pull request.

Then set the label `examples checked` yourself, once every version of those examples passes and you have looked at their
screenshots. Never set it when one of them fails.

- A push removes the label. Before setting it back, run the checks again if an example, `scripts/` or `checks/` changed
  since the commit they last passed on.
- Set it only once GitHub's own check of the last push has finished, even if it failed for lack of the label: set
  earlier, the label is removed or not counted. Then confirm that the check passes.

## Reviewing a change to an example

Read every changed `js/` file as a developer who does not know TypeScript. JavaScript that is hard to follow blocks the
pull request: fix it in the TypeScript, then generate again.

## Card workflow

Work on cards follows the `smplr:how-we-work` skill. Load it before starting card work, committing, pushing,
opening a PR or merging one. This section holds what differs in this repo.

- **Cards:** tool Linear, team Platform (key `PLT`), ID prefix `PLT-`, card link
  `https://linear.app/smplrspace/issue/PLT-XXX`.
- **Statuses:** not started `Triage`, `Backlog`, `Next Up`, `Paused`; started `In Progress`. Any other status: ask
  first.
- **Card automation:** Linear's GitHub integration moves the card from PR events, up to `Merged` for a merge into
  `main`. This repo has no releases, so `Done` is set by hand.
- **Card fields:** Type label, one per issue, inferred from the card; the `smplr.js` Product label when the card changes
  Smplr.js or an example of it; project and milestone asked, never inferred. Never replace a value that is already set.
- **Branches:** default branch `main`; naming `<prefix>/plt-<number>/<kebab-description>` with the prefix from Type
  (`docs/`, `feat/`, `imp/`, `fix/`, `dx/`, `upk/`). Every branch starts from `main`. Never commit or push to `main`.
- **PR:** into `main`. Title `[PLT-123] Title`; description one line, `Closes [PLT-123. <card name>](<card link>)`, or
  `Part of` when the card has more PRs to come. No version label.
- **Pre-PR:** `npm run format:check`, `npm run drift`, `npm run current-api`, then `npm run check` for each example the change touches, or
  for all of them when it touches `scripts/` or `checks/`. Skip them for a change that only touches `CLAUDE.md`,
  `README.md`, `LICENSE` or `.claude/`.
- **Pre-merge:** on a Dependabot PR, `npm run check` for the examples it changes, with the result posted on the PR.
- **Merge:** Thibaut merges, never Claude on its own; `/smplr:merge-pr` runs only when he asks for it in the session.
  Bypass (`--admin`): when Thibaut says "merge" and GitHub blocks it for a required review.
- **Release note:** none.
- **After merge:** none.
- **Backlog:** team Platform (key `PLT`), the Docs v2 project first, then the rest of the team; open statuses `Triage`,
  `Backlog`, `Next Up`, `In Progress`, `In Review`, `Approved`, `Merged`, `Paused`; done statuses `Done`, `Canceled`,
  `Duplicate`.
