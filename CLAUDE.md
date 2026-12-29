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
  which fails when what the example is about does not show.
- Screenshots are compared with the ones in `checks/shots/`, on your machine only. A difference is reported, never
  failed.

## Running the checks

GitHub does not run the examples. For each example a pull request changes, run `npm run check -- <example>` before
marking the pull request ready, and before merging one of Dependabot's, then post the result on the pull request. The
developer reads it and sets the label `examples checked`; never set it yourself. A new push removes it.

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
