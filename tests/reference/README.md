# The 0.x drawing

`react.js`, `table.js` and `components.css` are the components and `ds-*` classes the apps used
until 1.0. They are frozen, never published and never imported by an app. `scripts/check-ui.mjs`
and `scripts/check-tailwind.mjs` draw `/ui` beside them, so a change that alters how Felt looks
fails instead of passing unnoticed.

Don't fix or extend them. When a component is meant to look different, change its case in
`preview/ui-parity.jsx` in the same pull request: list the properties that now differ in `ignore`,
or drop the case if there is nothing left to compare.
