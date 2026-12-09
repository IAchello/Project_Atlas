/* Project Atlas — Problem tree and objectives tree: a live board of sticky notes (Miro-like). */
var A = globalThis.A = globalThis.A || {};
(function () {
  var h = A.h, L = A.L, ZOOMS = [0.4, 0.5, 0.67, 0.8, 1, 1.25, 1.5];
  A.ui.treeZoom = A.ui.treeZoom || 1;
  A.tree.colors = function () {
    return [{ id: '', name: L('By kind', 'Selon la nature') }, { id: 'yellow', name: L('Yellow', 'Jaune') }, { id: 'blue', name: L('Blue', 'Bleu') }, { id: 'green', name: L('Green', 'Vert') }, { id: 'pink', name: L('Pink', 'Rose') }, { id: 'orange', name: L('Orange', 'Orange') }, { id: 'grey', name: L('Grey', 'Gris') }];
  };
  function kindLabel(n, goalMode) {
    if (!goalMode) return A.tree.kindName(n.kind);
    return { core: L('Core objective (outcome)', 'Objectif central (effet)'), cause: L('Means (output / activity)', 'Moyen (extrant / activité)'), effect: L('End (impact)', 'Fin (impact)'), note: L('Free note', 'Note libre') }[n.kind];
  }
  function who() { return (A.cloud && A.cloud.user && A.cloud.user()) || ''; }
  function boardSize() {
    var W = 1400, H = 900; A.tree.get().nodes.forEach(function (n) { W = Math.max(W, n.x + A.tree.W + 300); H = Math.max(H, n.y + A.tree.H + 220); });
    return { w: W, h: H };
  }
  function linkPath(a, b) { // from the child (a) to its parent (b): effects sit above, causes below
    var W = A.tree.W, H = A.tree.H, x1 = a.x + W / 2, x2 = b.x + W / 2, y1, y2;
    if (a.y < b.y) { y1 = a.y + H; y2 = b.y; } else { y1 = a.y; y2 = b.y + H; }
    var my = (y1 + y2) / 2;
    return 'M' + x1 + ',' + y1 + 'C' + x1 + ',' + my + ' ' + x2 + ',' + my + ' ' + x2 + ',' + y2;
  }
  /* the board as an SVG image, for PNG download and the printed report */
  A.treeSVG = function (goalMode) {
    var t = A.tree.get(), W = A.tree.W, H = A.tree.H, sz = boardSize(), pad = 20, s = '';
    var minX = Infinity, minY = Infinity, maxX = 0, maxY = 0;
    t.nodes.forEach(function (n) { minX = Math.min(minX, n.x); minY = Math.min(minY, n.y); maxX = Math.max(maxX, n.x + W); maxY = Math.max(maxY, n.y + H); });
    if (!t.nodes.length) { minX = 0; minY = 0; maxX = 400; maxY = 100; }
    var vw = maxX - minX + pad * 2, vh = maxY - minY + pad * 2;
    var fill = { core: '#F26B43', cause: '#FFE97A', effect: '#BFE3FF', note: '#D7F0C2', yellow: '#FFE97A', blue: '#BFE3FF', green: '#D7F0C2', pink: '#FBD0E0', orange: '#F26B43', grey: '#E4E7EA' };
    s += '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (minX - pad) + ' ' + (minY - pad) + ' ' + vw + ' ' + vh + '" width="' + vw + '" height="' + vh + '" font-family="Calibri, Segoe UI, Arial, sans-serif">';
    s += '<rect x="' + (minX - pad) + '" y="' + (minY - pad) + '" width="' + vw + '" height="' + vh + '" fill="#fff"/>';
    t.nodes.forEach(function (n) { var p = n.parent ? A.tree.nodeById(n.parent) : null; if (p) s += '<path d="' + linkPath(n, p) + '" fill="none" stroke="#5b6672" stroke-width="1.6"/>'; });
    t.nodes.forEach(function (n) {
      var text = goalMode && n.kind !== 'note' ? (A.tree.goalOf(n) || '(' + n.text + ')') : n.text, col = fill[n.color] || fill[n.kind] || '#eee', ink = (n.color === 'orange' || (!n.color && n.kind === 'core')) ? '#fff' : '#1b2733';
      s += '<g><rect x="' + n.x + '" y="' + n.y + '" width="' + W + '" height="' + H + '" rx="6" fill="' + col + '" stroke="rgba(0,0,0,.15)"/>';
      s += '<text x="' + (n.x + 8) + '" y="' + (n.y + 13) + '" font-size="8.5" fill="' + ink + '" opacity=".75">' + A.esc(kindLabel(n, goalMode).toUpperCase()) + '</text>';
      A.wrapText(text, 30).slice(0, 4).forEach(function (line, i) { s += '<text x="' + (n.x + 8) + '" y="' + (n.y + 30 + i * 14) + '" font-size="11.5" font-weight="' + (n.kind === 'core' ? 700 : 400) + '" fill="' + ink + '">' + A.esc(line) + '</text>'; });
      s += '</g>';
    });
    s += '</svg>';
    return { svg: s, w: vw, h: vh };
  };
  A.wrapText = function (text, max) {
    var out = [], line = ''; String(text || '').split(/\s+/).forEach(function (w) { if ((line + ' ' + w).trim().length > max && line) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
    if (line) out.push(line); return out;
  };

  /* edit dialog: text, objective, kind, colour */
  A.treeDialog = function (id) {
    var n = A.tree.nodeById(id); if (!n) return;
    var d = A.clone(n), hasCore = !!A.tree.core() && n.kind !== 'core';
    var kinds = A.tree.kinds().filter(function (k) { return !(hasCore && k.id === 'core'); });
    var body = h('div.form',
      A.field(L('Problem (negative situation)', 'Problème (situation négative)'), A.input(d, 'text', 'area', { rows: 3 })),
      A.field(L('Objective (positive statement of the solved problem)', 'Objectif (formulation positive du problème résolu)'), A.input(d, 'goal', 'area', { rows: 3 }), L('used by the objectives tree and the results chain', 'utilisé par l’arbre des objectifs et la chaîne de résultats')),
      h('div.cols3', A.field(L('Kind', 'Nature'), A.input(d, 'kind', 'select', { options: kinds })), A.field(L('Colour', 'Couleur'), A.input(d, 'color', 'select', { options: A.tree.colors() })), A.field(L('Added by', 'Ajouté par'), A.input(d, 'by', 'text'))));
    A.dialog({ title: L('Note', 'Note'), body: body, buttons: [{ label: L('Cancel', 'Annuler') }, { label: L('Delete', 'Supprimer'), danger: true, onclick: function () { A.edit(function () { A.tree.remove(id); }); } },
      { label: L('Save', 'Enregistrer'), primary: true, onclick: function () { A.edit(function () { var x = A.tree.nodeById(id); if (!x) return; x.text = d.text; x.goal = d.goal; x.color = d.color; x.by = d.by; if (x.kind !== d.kind) { if (d.kind === 'core') { x.kind = 'core'; x.parent = 0; } else A.tree.setKind(x, d.kind); } }); } }] });
  };

  function view(root, goalMode) {
    var ui = A.ui, t = A.tree.get(), W = A.tree.W, H = A.tree.H;
    var sel = ui.treeSel && A.tree.nodeById(ui.treeSel) ? ui.treeSel : null; ui.treeSel = sel;
    var core = A.tree.core();
    function addNote(kind) {
      var parent = kind === 'note' ? 0 : (sel ? sel : (core ? core.id : 0)), p = parent ? A.tree.nodeById(parent) : null, n;
      if (p && kind !== 'note' && p.kind !== 'core' && p.kind !== kind) parent = p.parent; // a cause cannot hang under an effect: go up to the shared parent
      A.edit(function () { n = A.tree.add(kind, parent, ''); n.by = who(); });
      ui.treeSel = n.id; ui.treeEditing = n.id; A.refresh();
    }
    function del() { if (!sel) return A.toast(L('Click a note first.', 'Cliquer d’abord sur une note.')); var n = A.tree.nodeById(sel), kids = A.tree.children(sel).length; var go = function () { ui.treeSel = null; A.edit(function () { A.tree.remove(sel); }); };
      if (kids) A.confirm(L('Delete this note? The notes under it are attached to its parent.', 'Supprimer cette note ? Les notes en dessous sont rattachées à son parent.'), L('Delete', 'Supprimer'), go); else go(); }
    function setZoom(z) { ui.treeZoom = Math.max(ZOOMS[0], Math.min(ZOOMS[ZOOMS.length - 1], z)); applyZoom(); }
    function zoomStep(d) { var i = ZOOMS.findIndex(function (z) { return z >= ui.treeZoom - 1e-9; }); if (i < 0) i = ZOOMS.length - 1; setZoom(ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, i + d))]); }
    var sum = A.tree.summary();
    root.appendChild(h('div.toolbar',
      h('div.tg', core ? null : A.btn('plus', L('Core problem', 'Problème central'), function () { addNote('core'); }, { primary: true }),
        A.btn('down', L('Cause', 'Cause'), function () { addNote('cause'); }, { primary: !!core, title: L('Add a cause under the selected note (or under the core problem)', 'Ajouter une cause sous la note sélectionnée (ou sous le problème central)') }),
        A.btn('up', L('Effect', 'Effet'), function () { addNote('effect'); }, { title: L('Add an effect above the selected note (or above the core problem)', 'Ajouter un effet au-dessus de la note sélectionnée (ou du problème central)') }),
        A.btn('plus', L('Free note', 'Note libre'), function () { addNote('note'); }, { title: L('A sticky note that is not part of the tree: idea, question, parking lot', 'Une note qui ne fait pas partie de l’arbre : idée, question, à traiter plus tard') }),
        A.btn('info', L('Edit', 'Modifier'), function () { if (sel) A.treeDialog(sel); else A.toast(L('Click a note first.', 'Cliquer d’abord sur une note.')); }, { title: L('Text, objective, kind and colour (double-click a note to type directly)', 'Texte, objectif, nature et couleur (double-clic sur une note pour écrire directement)') }),
        A.btn('trash', L('Delete', 'Supprimer'), del, { iconOnly: true })),
      h('div.tg', A.btn('gear', L('Tidy up', 'Ranger'), function () { A.edit(function () { A.tree.autoLayout(); }); }, { title: L('Arrange the notes: effects above the core problem, causes below', 'Ranger les notes : effets au-dessus du problème central, causes en dessous') }),
        t.nodes.length ? null : A.btn('child', L('Start with a model', 'Partir d’un modèle'), function () { A.edit(function () { A.tree.seed(); }); })),
      h('div.tg', A.btn('zoomout', L('Zoom out', 'Zoom arrière'), function () { zoomStep(-1); }, { iconOnly: true }),
        h('button.btn.zoomlbl', { type: 'button', title: L('Back to 100 %', 'Revenir à 100 %'), onclick: function () { setZoom(1); } }, Math.round(ui.treeZoom * 100) + ' %'),
        A.btn('zoomin', L('Zoom in', 'Zoom avant'), function () { zoomStep(1); }, { iconOnly: true })),
      h('div.tg', goalMode ? A.btn('check', L('Build the results chain', 'Construire la chaîne de résultats'), function () {
        var r; A.edit(function () { r = A.tree.toResults(); });
        if (r.missing) return A.toast(L('Define the core problem first.', 'Définir d’abord le problème central.'), 'bad');
        A.toast(r.made + L(' results created, ', ' résultats créés, ') + r.updated + L(' updated. See Definition › Logical framework.', ' mis à jour. Voir Définition › Cadre logique.'), 'ok');
      }, { primary: true, title: L('Core objective → outcome, ends → impact, means → outputs and activities, in the logical framework', 'Objectif central → effet, fins → impact, moyens → extrants et activités, dans le cadre logique') }) : null,
        A.btn('down2', 'PNG', function () { A.svgToPng(A.treeSVG(goalMode), A.fileName(goalMode ? ' - objectives tree.png' : ' - problem tree.png')); }, { title: L('Download the board as an image', 'Télécharger le tableau en image') })),
      h('div.tg.muted', sum.nodes + L(' notes', ' notes') + (goalMode ? ' · ' + sum.withGoal + L(' with an objective', ' avec un objectif') : ''))));
    if (!t.nodes.length) root.appendChild(h('div.banner', goalMode
      ? L('The objectives tree mirrors the problem tree: write the positive statement of each problem (double-click a note). Start on the Problem tree tab.', 'L’arbre des objectifs reflète l’arbre à problèmes : écrire la formulation positive de chaque problème (double-clic sur une note). Commencer dans l’onglet Arbre à problèmes.')
      : L('Participants build the tree together: the core problem in the middle, its causes below (why?), its effects above (so what?). Click “Start with a model” or add the core problem.', 'Les participants construisent l’arbre ensemble : le problème central au milieu, ses causes en dessous (pourquoi ?), ses effets au-dessus (et alors ?). Cliquer sur « Partir d’un modèle » ou ajouter le problème central.')));
    var sz = boardSize(), svg = A.svgEl('<svg class="tree-links" width="' + sz.w + '" height="' + sz.h + '" viewBox="0 0 ' + sz.w + ' ' + sz.h + '"></svg>');
    t.nodes.forEach(function (n) { var p = n.parent ? A.tree.nodeById(n.parent) : null; if (!p) return; var path = document.createElementNS('http://www.w3.org/2000/svg', 'path'); path.setAttribute('d', linkPath(n, p)); path.dataset.id = n.id; svg.appendChild(path); });
    var inner = h('div.tree-inner', { style: { width: sz.w + 'px', height: sz.h + 'px' } }, svg);
    var lanes = core ? h('div.tree-lanes', h('div.lane.effects', { style: { top: '0', height: core.y + 'px' } }, h('span', goalMode ? L('ENDS · impact', 'FINS · impact') : L('EFFECTS · so what?', 'EFFETS · et alors ?'))),
      h('div.lane.causes', { style: { top: (core.y + H) + 'px', bottom: '0' } }, h('span', goalMode ? L('MEANS · outputs and activities', 'MOYENS · extrants et activités') : L('CAUSES · why?', 'CAUSES · pourquoi ?')))) : null;
    if (lanes) inner.insertBefore(lanes, svg);
    t.nodes.forEach(function (n) {
      var text = goalMode && n.kind !== 'note' ? A.tree.goalOf(n) : n.text, editing = ui.treeEditing === n.id;
      var card = h('div.tnote.k-' + n.kind + (n.color ? '.c-' + n.color : '') + (n.id === sel ? '.sel' : '') + (goalMode && n.kind !== 'note' && !A.tree.goalOf(n) ? '.nogoal' : ''), { data: { id: n.id }, style: { left: n.x + 'px', top: n.y + 'px' }, title: goalMode && n.kind !== 'note' ? L('Problem: ', 'Problème : ') + n.text : null },
        h('div.tn-head', h('span.tn-kind', kindLabel(n, goalMode)), n.by ? h('span.tn-by', n.by) : null),
        editing ? null : h('div.tn-text', text || h('em', goalMode && n.kind !== 'note' ? L('Write the objective…', 'Écrire l’objectif…') : L('Double-click to write…', 'Double-clic pour écrire…'))),
        goalMode && n.kind !== 'note' && !editing && n.text ? h('div.tn-sub', n.text) : null,
        n.kind !== 'note' && (n.kind === 'core' || n.kind === 'effect') ? h('button.tn-add.top', { type: 'button', title: L('Add an effect above', 'Ajouter un effet au-dessus'), onclick: function (e) { e.stopPropagation(); ui.treeSel = n.id; sel = n.id; addNote('effect'); } }, '+') : null,
        n.kind !== 'note' && (n.kind === 'core' || n.kind === 'cause') ? h('button.tn-add.bottom', { type: 'button', title: L('Add a cause below', 'Ajouter une cause en dessous'), onclick: function (e) { e.stopPropagation(); ui.treeSel = n.id; sel = n.id; addNote('cause'); } }, '+') : null,
        n.kind !== 'core' && n.kind !== 'note' ? h('span.tn-link', { title: L('Drag onto another note to attach this one under it', 'Glisser sur une autre note pour rattacher celle-ci en dessous') }, '⤤') : null);
      if (editing) {
        var ta = h('textarea.tn-edit', { rows: 3, placeholder: goalMode ? L('Objective…', 'Objectif…') : L('Problem…', 'Problème…') }); ta.value = text || '';
        var done = false, commit = function () { if (done) return; done = true; var v = ta.value.trim(); ui.treeEditing = null; A.edit(function () { var x = A.tree.nodeById(n.id); if (!x) return; if (goalMode && x.kind !== 'note') x.goal = v; else x.text = v; }); };
        ta.addEventListener('blur', commit); ta.addEventListener('keydown', function (e) { if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey)) { e.preventDefault(); commit(); } e.stopPropagation(); });
        ta.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
        card.insertBefore(ta, card.children[1] || null);
        setTimeout(function () { ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); }, 0);
      }
      inner.appendChild(card);
    });
    var canvas = h('div.tree-canvas' + (goalMode ? '.goal' : ''), inner); root.appendChild(canvas);
    root.appendChild(h('div.legend', h('span.muted', goalMode
      ? L('Double-click a note to write its objective: the negative situation turned into the positive situation reached. “Build the results chain” then creates or updates the results of the logical framework from this tree.', 'Double-clic sur une note pour écrire son objectif : la situation négative transformée en situation positive atteinte. « Construire la chaîne de résultats » crée ou met à jour ensuite les résultats du cadre logique à partir de cet arbre.')
      : L('Drag a note to move it. Double-click to write. Use the + buttons to add a cause below or an effect above. Drag the ⤤ handle onto another note to attach a note under it. Ctrl + wheel to zoom, drag the background to pan. In a shared project, everyone sees the board change live.', 'Glisser une note pour la déplacer. Double-clic pour écrire. Les boutons + ajoutent une cause en dessous ou un effet au-dessus. Glisser la poignée ⤤ sur une autre note pour la rattacher en dessous. Ctrl + molette pour zoomer, glisser le fond pour se déplacer. Dans un projet partagé, chacun voit le tableau évoluer en direct.'))));
    if (goalMode) root.appendChild(h('div.card', h('div.card-head', h('h2', L('Results chain', 'Chaîne de résultats')), h('span.muted', L('as recorded in the logical framework', 'telle qu’enregistrée dans le cadre logique'))), A.resultsChain()));

    function applyZoom() {
      var z = ui.treeZoom; inner.style.transform = 'scale(' + z + ')';
      canvas.style.setProperty('--zw', (sz.w * z) + 'px'); canvas.style.setProperty('--zh', (sz.h * z) + 'px');
      var lbl = root.querySelector('.zoomlbl'); if (lbl) lbl.textContent = Math.round(z * 100) + ' %';
    }
    applyZoom();
    canvas.scrollLeft = ui.treeScroll ? ui.treeScroll[0] : 0; canvas.scrollTop = ui.treeScroll ? ui.treeScroll[1] : 0;
    canvas.addEventListener('scroll', function () { ui.treeScroll = [canvas.scrollLeft, canvas.scrollTop]; });
    canvas.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomStep(e.deltaY < 0 ? 1 : -1); }, { passive: false });

    /* pointer interactions: select, drag to move, drag the handle to attach, pan the background, double-click to write */
    var drag = null, pan = null;
    function cardAt(x, y, skip) { var els = document.elementsFromPoint(x, y); for (var i = 0; i < els.length; i++) { var c = els[i].closest && els[i].closest('.tnote'); if (c && inner.contains(c) && c !== skip) return c; } return null; }
    canvas.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('textarea,button')) return;
      var card = e.target.closest('.tnote');
      if (!card) { pan = { x: e.clientX, y: e.clientY, sl: canvas.scrollLeft, st: canvas.scrollTop }; canvas.setPointerCapture(e.pointerId); canvas.classList.add('panning'); if (ui.treeEditing) return; if (sel) { ui.treeSel = null; A.refresh(); } return; }
      var id = +card.dataset.id, n = A.tree.nodeById(id);
      drag = { id: id, card: card, x0: e.clientX, y0: e.clientY, nx: n.x, ny: n.y, moved: false, link: !!e.target.closest('.tn-link'), over: null };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (pan) { canvas.scrollLeft = pan.sl - (e.clientX - pan.x); canvas.scrollTop = pan.st - (e.clientY - pan.y); return; }
      if (!drag) return;
      var dx = (e.clientX - drag.x0) / ui.treeZoom, dy = (e.clientY - drag.y0) / ui.treeZoom;
      if (!drag.moved) { if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return; drag.moved = true; drag.card.classList.add(drag.link ? 'linking' : 'dragging'); canvas.classList.add('dragging'); }
      var cr = canvas.getBoundingClientRect(), m = 36, sx = e.clientX > cr.right - m ? 14 : e.clientX < cr.left + m ? -14 : 0, sy = e.clientY > cr.bottom - m ? 14 : e.clientY < cr.top + m ? -14 : 0;
      if (sx || sy) { canvas.scrollLeft += sx; canvas.scrollTop += sy; }
      if (drag.link) {
        var over = cardAt(e.clientX, e.clientY, drag.card); inner.querySelectorAll('.tnote.drop').forEach(function (x) { x.classList.remove('drop'); });
        if (over && !A.tree.isDescendant(+over.dataset.id, drag.id)) { over.classList.add('drop'); drag.over = over; } else drag.over = null;
        return;
      }
      var nx = Math.max(0, drag.nx + dx), ny = Math.max(0, drag.ny + dy); drag.card.style.left = nx + 'px'; drag.card.style.top = ny + 'px'; drag.cur = [nx, ny];
      var moved = { x: nx, y: ny }; // redraw the links of this note and of its children while dragging
      svg.querySelectorAll('path').forEach(function (p) {
        var cid = +p.dataset.id, c = A.tree.nodeById(cid), par = c && c.parent ? A.tree.nodeById(c.parent) : null; if (!c || !par) return;
        if (cid === drag.id) p.setAttribute('d', linkPath(moved, par)); else if (par.id === drag.id) p.setAttribute('d', linkPath(c, moved));
      });
    });
    function endDrag(e) {
      if (pan) { pan = null; canvas.classList.remove('panning'); return; }
      if (!drag) return;
      var dr = drag; drag = null; canvas.classList.remove('dragging'); dr.card.classList.remove('dragging', 'linking'); inner.querySelectorAll('.tnote.drop').forEach(function (x) { x.classList.remove('drop'); });
      if (!dr.moved) { // click: select; a second click within half a second opens the text for typing
        var now = Date.now(), lc = ui.treeLastClick || {}, same = lc.id === dr.id && now - lc.t < 450; ui.treeLastClick = { id: dr.id, t: now };
        if (same) { ui.treeLastClick = null; ui.treeSel = dr.id; ui.treeEditing = dr.id; A.refresh(); return; }
        if (ui.treeSel !== dr.id) { ui.treeSel = dr.id; A.refresh(); }
        return;
      }
      if (dr.link) { if (dr.over) { var pid = +dr.over.dataset.id; A.edit(function () { if (!A.tree.attach(dr.id, pid)) return false; }); } return; }
      if (!dr.cur) return;
      A.edit(function () { var n = A.tree.nodeById(dr.id); if (n) { n.x = Math.round(dr.cur[0]); n.y = Math.round(dr.cur[1]); } });
    }
    canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('dblclick', function (e) { var card = e.target.closest('.tnote'); if (!card || e.target.closest('textarea,button')) return; ui.treeSel = +card.dataset.id; ui.treeEditing = ui.treeSel; A.refresh(); });
    if (!ui.treeKeys) { ui.treeKeys = true; document.addEventListener('keydown', function (e) {
      if (A.ui.tab !== 'problemtree' && A.ui.tab !== 'objectives') return; var tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.closest('dialog')) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && A.ui.treeSel) { e.preventDefault(); var id = A.ui.treeSel; A.ui.treeSel = null; A.edit(function () { A.tree.remove(id); }); }
      if (e.key === 'Escape' && A.ui.treeSel) { A.ui.treeSel = null; A.refresh(); }
      if (e.key === 'Enter' && A.ui.treeSel) { e.preventDefault(); A.ui.treeEditing = A.ui.treeSel; A.refresh(); }
    }); }
  }
  A.views.problemtree = function (root) { view(root, false); };
  A.views.objectives = function (root) { view(root, true); };
})();
