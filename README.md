# alternatives.jonashw.dev

Source for the Alternatives Analysis Specification site.

- `docs/software.md`: software variant (primary), served at `/software/` and raw at `/software.md`
- `docs/general.md`: general variant, served at `/general/` and raw at `/general.md`
- `docs/storytelling.md`: storytelling variant, served at `/storytelling/` and raw at `/storytelling.md`
- `docs/writing-requirements.md`: Writing Good Requirements, the guide for human readers, served at `/writing-requirements/` and raw at `/writing-requirements.md`. The rules themselves live in each variant; change both together
- `docs/model.md`: the domain model, served at `/model/` and raw at `/model.md`. Its diagrams are the Mermaid sources `docs/model/*.mmd`, drawn live on the page by `build/diagrams.js` so they follow light and dark mode. To add a diagram, add the `.mmd`, render its PNG, and reference the PNG in the Markdown as the others do: the script swaps in the live drawing. Pitfall: do not hard-code colours in a source, or it will not follow dark mode. The fallback pictures `docs/model/*.png` (shown when scripts are off) are rendered from the same sources by `node build/render-model.cjs` (run by hand after changing a source; it needs Playwright and network access, and the site build does not run it). Pitfall: editing a `.mmd` without re-rendering leaves the picture out of date
- `docs/index.md`: landing page, served at `/` and raw at `/index.md`
- `llms.txt`: agent index at `/llms.txt`

Cross-links in the Markdown use absolute `https://alternatives.jonashw.dev/<name>.md` URLs so an agent reading the raw source can follow them. The HTML build rewrites them to `/<name>/`.

Build locally with `build/build.sh` (needs pandoc); output goes to `_site/`. Pushes to `main` deploy via GitHub Actions.

## Toolkit

`toolkit/` holds the tools that go with the spec, served at `/toolkit/`. The main one is the Requirements Elicitation Tool (`toolkit/requirements.html`): the decision owner classifies the requirements there first, then ranks the wants. See `toolkit/README.md`. Tests: `node --test toolkit/pairwise.test.mjs toolkit/custom.test.mjs`.

This repo is owned by Jon's Career project, which makes all spec and tooling changes.
