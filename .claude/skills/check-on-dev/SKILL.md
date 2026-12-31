---
name: check-on-dev
description: Run the examples against the development version of Smplr.js and say what broke. Use before a Smplr.js release, or when asked to check, test or QC the examples on dev.
---

# Check the examples on dev

1. `checks/dev.local.json` holds the development space and client token of each example, in the shape of
   `checks/dev.local.example.json`. It is not committed. If it is missing, or an example has no entry, ask the user for
   the values. Only client tokens (`pub_…`) go in it.
2. Run `npm ci`, then `npm run check -- dev` (a few minutes). `npm run check -- <example> dev` runs one. On dev, each
   copy of an example gets the `beta` loader.
3. Read the report, then open the screenshot of every version in `checks/results/dev/` (`<example>-<version>.png`
   in 3D, `-2d.png` in 2D, `-phone.png` at phone size, `.failed.png` for a failure, and `.diff.png` where it differs from
   the baseline). A version can pass and still look wrong.
4. For each failure, run the same version on production: `npm run check -- <example>/<version>`. If it passes there, the
   change is in Smplr.js: say what broke. If it fails there too, the problem is in the example or in its check.
5. Report one line per version: passed, failed with what broke, or skipped because it has no development space. A
   skipped example has not passed.

To look at one by hand: `npm run try -- <example>/<version> dev` opens it in a Chrome window.
