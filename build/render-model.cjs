// Renders docs/model/*.mmd (Mermaid sources) to docs/model/*.png. The page draws the sources live (build/diagrams.js); the PNGs are only
// the fallback when scripts are off, and what the Markdown shows. Run by hand after changing a source:
//   node build/render-model.cjs [name ...]
// Needs Playwright with Chromium and network access to the Mermaid library. The site build does not run it;
// the PNGs are committed beside their sources.
const { chromium } = require('playwright');
const { readdirSync, readFileSync } = require('node:fs');
const dir = require('node:path').join(__dirname, '..', 'docs', 'model') + '/';
const only = process.argv.slice(2);
const names = readdirSync(dir).filter(f => f.endsWith('.mmd')).map(f => f.slice(0, -4)).filter(n => only.length ? only.includes(n) : n !== 'full'); // full.mmd is the whole model in one diagram: too wide to read, so it is the source for the namespace diagrams and is rendered only when named
// Class diagrams without namespaces lay out best with ELK; namespaced ones need the default layout.
const elk = n => n === 'high-level';
(async () => {
const b = await chromium.launch();
for (const n of names) {
  const src = readFileSync(dir + n + '.mmd', 'utf8');
  const p = await b.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
  await p.setContent('<body style="margin:0;background:#fff"><div id="d" style="display:inline-block;padding:12px"></div></body>');
  await p.addScriptTag({ type: 'module', content: `
    import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
    import elkLayouts from 'https://cdn.jsdelivr.net/npm/@mermaid-js/layout-elk@0/dist/mermaid-layout-elk.esm.min.mjs';
    mermaid.registerLayoutLoaders(elkLayouts);
    mermaid.initialize({ startOnLoad: false, theme: 'neutral', layout: ${JSON.stringify(elk(n) ? 'elk' : 'dagre')},
      themeVariables: { fontFamily: 'system-ui, sans-serif', fontSize: '15px' }, sequence: { useMaxWidth: false }, flowchart: { useMaxWidth: false }, class: { useMaxWidth: false } });
    try { const { svg } = await mermaid.render('g', ${JSON.stringify(src)}); document.getElementById('d').innerHTML = svg;
      const el = document.querySelector('#d svg'), vb = el.viewBox.baseVal; el.removeAttribute('style'); el.setAttribute('width', vb.width); el.setAttribute('height', vb.height); window.done = 'ok'; }
    catch (e) { window.done = 'error: ' + e.message; }` });
  await p.waitForFunction('window.done', null, { timeout: 60000 });
  const r = await p.evaluate('window.done');
  if (r !== 'ok') { console.error(n, r); process.exitCode = 1; continue; }
  await p.locator('#d').screenshot({ path: dir + n + '.png' });
  console.log(n, 'ok');
  await p.close();
}
await b.close();
})();
