// Draws the model page's diagrams with Mermaid, in the page's light or dark colours.
// Each diagram is written in the page as a picture (/model/<name>.png) that links to itself; the Mermaid source sits beside it
// as /model/<name>.mmd. This script swaps the picture for a live drawing of that source and redraws when the colour scheme changes.
// If scripts are off, or Mermaid cannot be loaded, the picture stays.
const imgs = [...document.querySelectorAll('main img[src^="/model/"][src$=".png"]')];
if (imgs.length) {
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const elk = name => name === 'high-level'; // class diagrams without namespaces lay out best with ELK
  const spots = imgs.map(img => {
    const box = document.createElement('div'), view = document.createElement('div'), btn = document.createElement('button');
    box.className = 'diagram'; view.className = 'diagram-view'; view.setAttribute('role', 'img'); view.setAttribute('aria-label', img.alt); view.tabIndex = 0;
    btn.type = 'button'; btn.hidden = true; box.append(btn, view);
    const s = { name: img.getAttribute('src').slice(7, -4), holder: img.closest('a') || img, box, view, btn, source: null, fit: true };
    btn.addEventListener('click', () => { s.fit = !s.fit; show(s); });
    return s;
  });
  function show(s) { s.view.classList.toggle('fit', !!s.fit); s.btn.textContent = s.fit ? 'Show at full size' : 'Shrink to fit the page'; }
  let mermaid, n = 0;
  const draw = async () => {
    if (!mermaid) {
      mermaid = (await import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs')).default;
      const layouts = (await import('https://cdn.jsdelivr.net/npm/@mermaid-js/layout-elk@0/dist/mermaid-layout-elk.esm.min.mjs')).default;
      mermaid.registerLayoutLoaders(layouts);
    }
    for (const s of spots) {
      try {
        if (s.source === null) { const r = await fetch('/model/' + s.name + '.mmd'); if (!r.ok) throw new Error('no source'); s.source = await r.text(); }
        mermaid.initialize({ startOnLoad: false, theme: dark.matches ? 'dark' : 'neutral', layout: elk(s.name) ? 'elk' : 'dagre',
          themeVariables: { fontFamily: 'system-ui, sans-serif', fontSize: '15px', background: 'transparent' },
          sequence: { useMaxWidth: false }, flowchart: { useMaxWidth: false }, class: { useMaxWidth: false } });
        const { svg } = await mermaid.render('diagram-' + s.name + '-' + (n++), s.source);
        s.view.innerHTML = svg;
        const el = s.view.querySelector('svg'), vb = el.viewBox.baseVal;
        el.removeAttribute('style'); el.setAttribute('width', vb.width); el.setAttribute('height', vb.height); el.setAttribute('aria-hidden', 'true');
        if (s.holder.isConnected) s.holder.replaceWith(s.box);
        // A diagram wider than the page starts shrunk to fit, so the whole shape shows first; the button switches to full size, scrolling sideways.
        const wide = vb.width > s.view.clientWidth;
        s.btn.hidden = !wide; show(s);
      } catch (e) { console.warn('Diagram ' + s.name + ' kept as a picture:', e.message); }
    }
  };
  draw();
  dark.addEventListener('change', draw);
}
