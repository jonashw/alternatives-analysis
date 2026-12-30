---
date: 2026-12-30
repo: jonashw/alternatives-analysis
kind: correction
area: ui-ux
---
**Situation.** The model page showed its diagrams as PNG pictures rendered from Mermaid sources at build time. In dark mode each was a white slab on a dark page.

**Jon said.** "why aren't these diagrams using actual mermaid on the page? In dark mode, it's really telling." (typos fixed)

**Observed.** The page now draws each source with Mermaid in the page's light or dark colours and redraws when the scheme changes. The PNGs stay as the fallback when scripts are off.

**Inferred (Claude's reading).** A picture baked for one colour scheme reads as pasted in, not as part of the page. Where a diagram has a source, draw it from the source in the page's own colours.
