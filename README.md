# alternatives.jonashw.dev

Source for the Alternatives Analysis Specification site.

- `docs/software.md`: software variant (primary), served at `/software/` and raw at `/software.md`
- `docs/general.md`: general variant, served at `/general/` and raw at `/general.md`
- `docs/storytelling.md`: storytelling variant, served at `/storytelling/` and raw at `/storytelling.md`
- `docs/writing-requirements.md`: Writing Good Requirements, the guide for human readers, served at `/writing-requirements/` and raw at `/writing-requirements.md`. The rules themselves live in each variant; change both together
- `docs/index.md`: landing page, served at `/` and raw at `/index.md`
- `llms.txt`: agent index at `/llms.txt`

Cross-links in the Markdown use absolute `https://alternatives.jonashw.dev/<name>.md` URLs so an agent reading the raw source can follow them. The HTML build rewrites them to `/<name>/`.

Build locally with `build/build.sh` (needs pandoc); output goes to `_site/`. Pushes to `main` deploy via GitHub Actions.

## Toolkit

`toolkit/` holds the tools that go with the spec, served at `/toolkit/`. The main one is the Requirements Elicitation Tool (`toolkit/requirements.html`): the decision owner classifies the requirements there first, then ranks the wants. See `toolkit/README.md`. Tests: `node --test toolkit/pairwise.test.mjs toolkit/custom.test.mjs`.

This repo is owned by Jon's Career project, which makes all spec and tooling changes.
