/* Project Atlas — Problem tree and objectives tree: a live board of sticky notes (Miro-like). */
var A = globalThis.A = globalThis.A || {};
(function () {
  var h = A.h, L = A.L, ZOOMS = [0.4, 0.5, 0.67, 0.8, 1, 1.25, 1.5];
  A.ui.treeZoom = A.ui.treeZoom || 1;
  A.tree.colors = function () {
    return [{ id: '', name: L('By kind', 'Selon la nature') }, { id: 'yellow', name: L('Yellow', 'Jaune') }, { id: 'blue', name: L('Blue', 'Bleu') }, { id: 'green', name: L('Green', 'Vert') }, { id: 'pink', name: L('Pink', 'Rose') }, { id: 'orange', name: L('Orange', 'Orange') }, { id: 'red', name: L('Red', 'Rouge') }, { id: 'purple', name: L('Purple', 'Violet') }, { id: 'teal', name: L('Teal', 'Turquoise') }, { id: 'grey', name: L('Grey', 'Gris') }];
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
  function linkPath(a, b) { // between two notes: top/bottom when one is above the other, otherwise side to side
    var W = A.tree.W, H = A.tree.H, x1, x2, y1, y2, m;
    if (a.y + H <= b.y || b.y + H <= a.y) {
      x1 = a.x + W / 2; x2 = b.x + W / 2;
      if (a.y < b.y) { y1 = a.y + H; y2 = b.y; } else { y1 = a.y; y2 = b.y + H; }
      m = (y1 + y2) / 2;
      return 'M' + x1 + ',' + y1 + 'C' + x1 + ',' + m + ' ' + x2 + ',' + m + ' ' + x2 + ',' + y2;
    }
    y1 = a.y + H / 2; y2 = b.y + H / 2;
    if (a.x < b.x) { x1 = a.x + W; x2 = b.x; } else { x1 = a.x; x2 = b.x + W; }
    m = (x1 + x2) / 2;
    return 'M' + x1 + ',' + y1 + 'C' + m + ',' + y1 + ' ' + m + ',' + y2 + ' ' + x2 + ',' + y2;
  }
  /* the board as an SVG image, for PNG download and the printed report */
  A.treeSVG = function (goalMode) {
    var t = A.tree.get(), W = A.tree.W, H = A.tree.H, sz = boardSize(), pad = 20, s = '';
    var minX = Infinity, minY = Infinity, maxX = 0, maxY = 0;
    t.nodes.forEach(function (n) { minX = Math.min(minX, n.x); minY = Math.min(minY, n.y); maxX = Math.max(maxX, n.x + W); maxY = Math.max(maxY, n.y + H); });
    if (!t.nodes.length) { minX = 0; minY = 0; maxX = 400; maxY = 100; }
    var vw = maxX - minX + pad * 2, vh = maxY - minY + pad * 2;
    var fill = { core: '#F26B43', cause: '#FFE97A', effect: '#BFE3FF', note: '#D7F0C2', yellow: '#FFE97A', blue: '#BFE3FF', green: '#D7F0C2', pink: '#FBD0E0', orange: '#F26B43', grey: '#E4E7EA', red: '#F7A8A0', purple: '#DCCBF5', teal: '#B5E8E0' };
    s += '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (minX - pad) + ' ' + (minY - pad) + ' ' + vw + ' ' + vh + '" width="' + vw + '" height="' + vh + '" font-family="Calibri, Segoe UI, Arial, sans-serif">';
    s += '<rect x="' + (minX - pad) + '" y="' + (minY - pad) + '" width="' + vw + '" height="' + vh + '" fill="#fff"/>';
    A.tree.allLinks().forEach(function (k) { s += '<path d="' + linkPath(k.a, k.b) + '" fill="none" stroke="#5b6672" stroke-width="1.6"/>'; });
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
    var sels = (ui.treeSels || []).filter(function (id) { return A.tree.nodeById(id); }); ui.treeSels = sels;
    if (ui.treeLinkSel && !A.tree.linked(ui.treeLinkSel[0], ui.treeLinkSel[1])) ui.treeLinkSel = null;
    var core = A.tree.core();
    function one() { return sels.length === 1 ? sels[0] : null; }
    function need() { A.toast(L('Click a note first.', 'Cliquer d’abord sur une note.')); }
    function startEdit(n) { ui.treeSels = [n.id]; ui.treeLinkSel = null; ui.treeEditing = n.id; A.refresh(); }
    function addNote(kind) {
      var s1 = one(), parent = kind === 'note' ? 0 : (s1 ? s1 : (core ? core.id : 0)), p = parent ? A.tree.nodeById(parent) : null, n;
      if (p && kind !== 'note' && p.kind !== 'core' && p.kind !== kind) parent = p.parent; // a cause cannot hang under an effect: go up to the shared parent
      A.edit(function () { n = A.tree.add(kind, parent, ''); n.by = who(); });
      startEdit(n);
    }
    function addBeside(id, dir) {
      var n, shift; A.edit(function () { n = A.tree.addBeside(id, dir, ''); if (n) n.by = who(); else return false; });
      if (n) startEdit(n);
    }
    function del() {
      if (ui.treeLinkSel) { var k = ui.treeLinkSel; ui.treeLinkSel = null; A.edit(function () { A.tree.unlink(k[0], k[1]); }); return; }
      if (!sels.length) return need();
      var ids = sels.slice(), kids = ids.some(function (id) { return A.tree.children(id).length; });
      var go = function () { ui.treeSels = []; A.edit(function () { ids.forEach(function (id) { A.tree.remove(id); }); }); };
      if (kids || ids.length > 1) A.confirm(ids.length > 1 ? ids.length + L(' notes will be deleted. The notes under them are attached to their parent.', ' notes seront supprimées. Les notes en dessous sont rattachées à leur parent.') : L('Delete this note? The notes under it are attached to its parent.', 'Supprimer cette note ? Les notes en dessous sont rattachées à son parent.'), L('Delete', 'Supprimer'), go); else go();
    }
    function linkSel() {
      if (sels.length >= 2) { var n = 0; A.edit(function () { for (var i = 0; i < sels.length - 1; i++) if (A.tree.link(sels[i], sels[sels.length - 1])) n++; if (!n) return false; }); if (!n) A.toast(L('These notes are already linked.', 'Ces notes sont déjà reliées.')); return; }
      if (sels.length === 1) { ui.treeLinkFrom = sels[0]; canvas.classList.add('linkmode'); A.toast(L('Now click the note to link to.', 'Cliquer maintenant sur la note à relier.')); return; }
      A.toast(L('Select one note, then click Link and the other note. Or select several notes (Ctrl + click) and click Link.', 'Sélectionner une note, cliquer sur Relier puis sur l’autre note. Ou sélectionner plusieurs notes (Ctrl + clic) et cliquer sur Relier.'));
    }
    function setColor(c) { if (!sels.length) return need(); var ids = sels.slice(); A.edit(function () { A.tree.setColor(ids, c); }); }
    function setZoom(z) { ui.treeZoom = Math.max(ZOOMS[0], Math.min(ZOOMS[ZOOMS.length - 1], z)); applyZoom(); }
    function zoomStep(d) { var i = ZOOMS.findIndex(function (z) { return z >= ui.treeZoom - 1e-9; }); if (i < 0) i = ZOOMS.length - 1; setZoom(ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, i + d))]); }
    var sum = A.tree.summary();
    root.appendChild(h('div.toolbar',
      h('div.tg', core ? null : A.btn('plus', L('Core problem', 'Problème central'), function () { addNote('core'); }, { primary: true }),
        A.btn('down', L('Cause', 'Cause'), function () { addNote('cause'); }, { primary: !!core, title: L('Add a cause under the selected note (or under the core problem)', 'Ajouter une cause sous la note sélectionnée (ou sous le problème central)') }),
        A.btn('up', L('Effect', 'Effet'), function () { addNote('effect'); }, { title: L('Add an effect above the selected note (or above the core problem)', 'Ajouter un effet au-dessus de la note sélectionnée (ou du problème central)') }),
        A.btn('plus', L('Free note', 'Note libre'), function () { addNote('note'); }, { title: L('A sticky note that is not part of the tree: idea, question, parking lot', 'Une note qui ne fait pas partie de l’arbre : idée, question, à traiter plus tard') })),
      h('div.tg', A.btn('link', L('Link', 'Relier'), linkSel, { title: L('Link the selected notes. A note can be linked to several others. You can also drag the round + handle of a note onto another note.', 'Relier les notes sélectionnées. Une note peut être reliée à plusieurs autres. On peut aussi glisser la poignée ronde + d’une note sur une autre note.') }),
        A.btn('info', L('Edit', 'Modifier'), function () { if (one()) A.treeDialog(one()); else need(); }, { title: L('Text, objective, kind and colour (double-click a note to type directly)', 'Texte, objectif, nature et couleur (double-clic sur une note pour écrire directement)') }),
        A.btn('trash', L('Delete the selected notes or the selected link', 'Supprimer les notes ou le lien sélectionnés'), del, { iconOnly: true })),
      h('div.tg.swatches', { title: L('Colour of the selected notes', 'Couleur des notes sélectionnées') }, A.tree.colors().map(function (c) {
        return h('button.sw' + (c.id ? '.c-' + c.id : '.c-auto'), { type: 'button', title: c.name, 'aria-label': c.name, onclick: function () { setColor(c.id); } }, c.id ? '' : 'A');
      })),
      h('div.tg', A.btn('gear', L('Tidy up', 'Ranger'), function () { A.edit(function () { A.tree.autoLayout(); }); }, { title: L('Arrange the notes: effects above the core problem, causes below', 'Ranger les notes : effets au-dessus du problème central, causes en dessous') }),
        t.nodes.length ? null : A.btn('child', L('Start with a model', 'Partir d’un modèle'), function () { A.edit(function () { A.tree.seed(); }); })),
      h('div.tg', A.btn('zoomout', L('Zoom out', 'Zoom arrière'), function () { zoomStep(-1); }, { iconOnly: true }),
        h('button.btn.zoomlbl', { type: 'button', title: L('Back to 100 %', 'Revenir à 100 %'), onclick: function () { setZoom(1); } }, Math.round(ui.treeZoom * 100) + ' %'),
        A.btn('zoomin', L('Zoom in', 'Zoom avant'), function () { zoomStep(1); }, { iconOnly: true })),
      h('div.tg', goalMode ? A.btn('check', L('Build the results chain', 'Construire la chaîne de résultats'), function () {
        var r; A.edit(function () { r = A.tree.toResults(); });
        if (r.missing) return A.toast(L('Define the core problem first.', 'Définir d’abord le problème central.'), 'bad');
        A.toast(r.made + L(' results created, ', ' résultats créés, ') + r.updated + L(' updated.', ' mis à jour.'), 'ok'); A.go('resultschain');
      }, { primary: true, title: L('Core objective → outcome, ends → impact, means → outputs and activities, in the logical framework', 'Objectif central → effet, fins → impact, moyens → extrants et activités, dans le cadre logique') }) : null,
        A.btn('down2', 'PNG', function () { A.svgToPng(A.treeSVG(goalMode), A.fileName(goalMode ? ' - objectives tree.png' : ' - problem tree.png')); }, { title: L('Download the board as an image', 'Télécharger le tableau en image') })),
      h('div.tg.muted', sum.nodes + L(' notes', ' notes') + (goalMode ? ' · ' + sum.withGoal + L(' with an objective', ' avec un objectif') : ''))));
    if (!t.nodes.length) root.appendChild(h('div.banner', goalMode
      ? L('The objectives tree mirrors the problem tree: write the positive statement of each problem (double-click a note). Start on the Problem tree tab.', 'L’arbre des objectifs reflète l’arbre à problèmes : écrire la formulation positive de chaque problème (double-clic sur une note). Commencer dans l’onglet Arbre à problèmes.')
      : L('Participants build the tree together: the core problem in the middle, its causes below (why?), its effects above (so what?). Click “Start with a model” or add the core problem.', 'Les participants construisent l’arbre ensemble : le problème central au milieu, ses causes en dessous (pourquoi ?), ses effets au-dessus (et alors ?). Cliquer sur « Partir d’un modèle » ou ajouter le problème central.')));
    var sz = boardSize(), NS = 'http://www.w3.org/2000/svg', svg = A.svgEl('<svg class="tree-links" width="' + sz.w + '" height="' + sz.h + '" viewBox="0 0 ' + sz.w + ' ' + sz.h + '"></svg>');
    var links = A.tree.allLinks(), linkEls = [];
    function isLinkSel(k) { var s = ui.treeLinkSel; return !!s && ((s[0] === k.a.id && s[1] === k.b.id) || (s[0] === k.b.id && s[1] === k.a.id)); }
    links.forEach(function (k) {
      var d = linkPath(k.a, k.b), vis = document.createElementNS(NS, 'path'), hit = document.createElementNS(NS, 'path');
      vis.setAttribute('d', d); vis.setAttribute('class', 'ln' + (k.main ? '' : ' extra') + (isLinkSel(k) ? ' sel' : ''));
      hit.setAttribute('d', d); hit.setAttribute('class', 'hit'); hit.dataset.a = k.a.id; hit.dataset.b = k.b.id;
      var tt = document.createElementNS(NS, 'title'); tt.textContent = L('Click to select this link, then Delete to remove it', 'Cliquer pour sélectionner ce lien, puis Suppr pour le retirer'); hit.appendChild(tt);
      svg.appendChild(vis); svg.appendChild(hit); linkEls.push({ k: k, vis: vis, hit: hit });
    });
    var rubber = document.createElementNS(NS, 'path'); rubber.setAttribute('class', 'rubber'); svg.appendChild(rubber);
    var inner = h('div.tree-inner', { style: { width: sz.w + 'px', height: sz.h + 'px' } }, svg);
    var lanes = core ? h('div.tree-lanes', h('div.lane.effects', { style: { top: '0', height: core.y + 'px' } }, h('span', goalMode ? L('ENDS · impact', 'FINS · impact') : L('EFFECTS · so what?', 'EFFETS · et alors ?'))),
      h('div.lane.causes', { style: { top: (core.y + H) + 'px', bottom: '0' } }, h('span', goalMode ? L('MEANS · outputs and activities', 'MOYENS · extrants et activités') : L('CAUSES · why?', 'CAUSES · pourquoi ?')))) : null;
    if (lanes) inner.insertBefore(lanes, svg);
    var DIRS = [['up', 'top', L('Click: add a note above. Drag onto another note: link them.', 'Clic : ajouter une note au-dessus. Glisser sur une autre note : les relier.')], ['down', 'bottom', L('Click: add a note below. Drag onto another note: link them.', 'Clic : ajouter une note en dessous. Glisser sur une autre note : les relier.')],
      ['left', 'left', L('Click: add a note on the left. Drag onto another note: link them.', 'Clic : ajouter une note à gauche. Glisser sur une autre note : les relier.')], ['right', 'right', L('Click: add a note on the right. Drag onto another note: link them.', 'Clic : ajouter une note à droite. Glisser sur une autre note : les relier.')]];
    t.nodes.forEach(function (n) {
      var text = goalMode && n.kind !== 'note' ? A.tree.goalOf(n) : n.text, editing = ui.treeEditing === n.id;
      var card = h('div.tnote.k-' + n.kind + (n.color ? '.c-' + n.color : '') + (sels.indexOf(n.id) >= 0 ? '.sel' : '') + (goalMode && n.kind !== 'note' && !A.tree.goalOf(n) ? '.nogoal' : ''), { data: { id: n.id }, style: { left: n.x + 'px', top: n.y + 'px' }, title: goalMode && n.kind !== 'note' ? L('Problem: ', 'Problème : ') + n.text : null },
        h('div.tn-head', h('span.tn-kind', kindLabel(n, goalMode)), n.by ? h('span.tn-by', n.by) : null),
        editing ? null : h('div.tn-text', text || h('em', goalMode && n.kind !== 'note' ? L('Write the objective…', 'Écrire l’objectif…') : L('Double-click to write…', 'Double-clic pour écrire…'))),
        goalMode && n.kind !== 'note' && !editing && n.text ? h('div.tn-sub', n.text) : null,
        DIRS.map(function (d) { return h('span.tn-add.' + d[1], { title: d[2], data: { dir: d[0] } }, '+'); }));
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
    var marquee = h('div.tree-marquee', { hidden: true }); inner.appendChild(marquee);
    var canvas = h('div.tree-canvas' + (goalMode ? '.goal' : ''), inner); root.appendChild(canvas);
    root.appendChild(h('div.legend', h('span.muted', goalMode
      ? L('Double-click a note to write its objective: the negative situation turned into the positive situation reached. “Build the results chain” then creates or updates the results chain from this tree.', 'Double-clic sur une note pour écrire son objectif : la situation négative transformée en situation positive atteinte. « Construire la chaîne de résultats » crée ou met à jour ensuite la chaîne de résultats à partir de cet arbre.')
      : L('Move the board: hold the right mouse button and drag. Select several notes: drag a frame on the background, or Ctrl + click. Add a note: click a round + handle (above, below, left, right). Link two notes: drag a + handle onto the other note; a note can have several links. Remove a link: click it, then Delete. Double-click a note to write. Ctrl + wheel to zoom.', 'Déplacer le tableau : maintenir le bouton droit de la souris et glisser. Sélectionner plusieurs notes : tracer un cadre sur le fond, ou Ctrl + clic. Ajouter une note : cliquer une poignée ronde + (dessus, dessous, gauche, droite). Relier deux notes : glisser une poignée + sur l’autre note ; une note peut avoir plusieurs liens. Retirer un lien : cliquer dessus, puis Suppr. Double-clic sur une note pour écrire. Ctrl + molette pour zoomer.'))));

    function applyZoom() {
      var z = ui.treeZoom; inner.style.transform = 'scale(' + z + ')';
      canvas.style.setProperty('--zw', (sz.w * z) + 'px'); canvas.style.setProperty('--zh', (sz.h * z) + 'px');
      var lbl = root.querySelector('.zoomlbl'); if (lbl) lbl.textContent = Math.round(z * 100) + ' %';
    }
    applyZoom();
    canvas.scrollLeft = ui.treeScroll ? ui.treeScroll[0] : 0; canvas.scrollTop = ui.treeScroll ? ui.treeScroll[1] : 0;
    canvas.addEventListener('scroll', function () { ui.treeScroll = [canvas.scrollLeft, canvas.scrollTop]; });
    canvas.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); zoomStep(e.deltaY < 0 ? 1 : -1); }, { passive: false });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); }); // the right button moves the board

    /* pointer interactions */
    var drag = null, pan = null, mq = null;
    function cardEl(id) { return inner.querySelector('.tnote[data-id="' + id + '"]'); }
    function cardAt(x, y, skip) { var els = document.elementsFromPoint(x, y); for (var i = 0; i < els.length; i++) { var c = els[i].closest && els[i].closest('.tnote'); if (c && inner.contains(c) && c !== skip) return c; } return null; }
    function boardXY(e) { var r = inner.getBoundingClientRect(); return [(e.clientX - r.left) / ui.treeZoom, (e.clientY - r.top) / ui.treeZoom]; }
    function paintSel() {
      inner.querySelectorAll('.tnote').forEach(function (c) { c.classList.toggle('sel', sels.indexOf(+c.dataset.id) >= 0); });
      linkEls.forEach(function (l) { l.vis.setAttribute('class', 'ln' + (l.k.main ? '' : ' extra') + (isLinkSel(l.k) ? ' sel' : '')); });
    }
    function setSel(ids) { sels = ids; ui.treeSels = ids; ui.treeLinkSel = null; paintSel(); }
    function redrawLinks(pos) { // pos: { id: {x, y} } for the notes being dragged
      linkEls.forEach(function (l) { var a = pos[l.k.a.id] || l.k.a, b = pos[l.k.b.id] || l.k.b; if (a === l.k.a && b === l.k.b) return; var d = linkPath(a, b); l.vis.setAttribute('d', d); l.hit.setAttribute('d', d); });
    }
    function edgeScroll(e) {
      var cr = canvas.getBoundingClientRect(), m = 36, sx = e.clientX > cr.right - m ? 14 : e.clientX < cr.left + m ? -14 : 0, sy = e.clientY > cr.bottom - m ? 14 : e.clientY < cr.top + m ? -14 : 0;
      if (sx || sy) { canvas.scrollLeft += sx; canvas.scrollTop += sy; }
    }
    canvas.addEventListener('pointerdown', function (e) {
      if (e.target.closest('textarea,button')) return;
      if (e.button === 2 || e.button === 1) { // right (or middle) button: move the board, wherever the pointer is
        e.preventDefault(); pan = { x: e.clientX, y: e.clientY, sl: canvas.scrollLeft, st: canvas.scrollTop }; canvas.setPointerCapture(e.pointerId); canvas.classList.add('panning'); return;
      }
      if (e.button !== 0) return;
      var multi = e.ctrlKey || e.metaKey || e.shiftKey, card = e.target.closest('.tnote');
      if (!card) {
        if (e.target.classList && e.target.classList.contains('hit')) { ui.treeLinkSel = [+e.target.dataset.a, +e.target.dataset.b]; sels = []; ui.treeSels = []; paintSel(); return; }
        if (ui.treeEditing) return;
        var p0 = boardXY(e); mq = { x0: p0[0], y0: p0[1], add: multi ? sels.slice() : [], moved: false }; canvas.setPointerCapture(e.pointerId); return;
      }
      var id = +card.dataset.id, n = A.tree.nodeById(id), handle = e.target.closest('.tn-add');
      if (ui.treeLinkFrom && !handle) { // second click of the Link button
        var from = ui.treeLinkFrom, ok = false; ui.treeLinkFrom = null; canvas.classList.remove('linkmode');
        if (from !== id) A.edit(function () { ok = A.tree.link(from, id); if (!ok) return false; });
        if (!ok) A.toast(L('These notes are already linked.', 'Ces notes sont déjà reliées.'));
        return;
      }
      if (handle) { drag = { link: true, id: id, card: card, dir: handle.dataset.dir, x0: e.clientX, y0: e.clientY, moved: false, over: null }; canvas.setPointerCapture(e.pointerId); return; }
      if (multi) { drag = { toggle: true, id: id, card: card, x0: e.clientX, y0: e.clientY, moved: false }; canvas.setPointerCapture(e.pointerId); return; }
      if (sels.indexOf(id) < 0) setSel([id]); else if (ui.treeLinkSel) { ui.treeLinkSel = null; paintSel(); }
      drag = { id: id, card: card, x0: e.clientX, y0: e.clientY, moved: false, start: sels.map(function (k) { var o = A.tree.nodeById(k); return { id: k, x: o.x, y: o.y, el: cardEl(k) }; }) };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', function (e) {
      if (pan) { canvas.scrollLeft = pan.sl - (e.clientX - pan.x); canvas.scrollTop = pan.st - (e.clientY - pan.y); return; }
      if (mq) {
        var p = boardXY(e), x = Math.min(p[0], mq.x0), y = Math.min(p[1], mq.y0), w = Math.abs(p[0] - mq.x0), hh = Math.abs(p[1] - mq.y0);
        if (!mq.moved && w < 4 && hh < 4) return; mq.moved = true; edgeScroll(e);
        marquee.hidden = false; marquee.style.left = x + 'px'; marquee.style.top = y + 'px'; marquee.style.width = w + 'px'; marquee.style.height = hh + 'px';
        var ids = mq.add.slice(); t.nodes.forEach(function (n) { var el = cardEl(n.id), nh = el ? el.offsetHeight : H; if (n.x < x + w && n.x + W > x && n.y < y + hh && n.y + nh > y && ids.indexOf(n.id) < 0) ids.push(n.id); });
        sels = ids; ui.treeSels = ids; ui.treeLinkSel = null; paintSel(); return;
      }
      if (!drag) return;
      var dx = (e.clientX - drag.x0) / ui.treeZoom, dy = (e.clientY - drag.y0) / ui.treeZoom;
      if (!drag.moved) { if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return; drag.moved = true; if (drag.toggle) return; drag.card.classList.add(drag.link ? 'linking' : 'dragging'); canvas.classList.add('dragging'); }
      if (drag.toggle) return;
      edgeScroll(e);
      if (drag.link) {
        var n = A.tree.nodeById(drag.id), q = boardXY(e), sx0 = n.x + (drag.dir === 'left' ? 0 : drag.dir === 'right' ? W : W / 2), sy0 = n.y + (drag.dir === 'up' ? 0 : drag.dir === 'down' ? H : H / 2);
        rubber.setAttribute('d', 'M' + sx0 + ',' + sy0 + 'L' + q[0] + ',' + q[1]);
        var over = cardAt(e.clientX, e.clientY, drag.card); inner.querySelectorAll('.tnote.drop').forEach(function (c) { c.classList.remove('drop'); });
        if (over && !A.tree.linked(drag.id, +over.dataset.id)) { over.classList.add('drop'); drag.over = over; } else drag.over = null;
        return;
      }
      var pos = {}; drag.start.forEach(function (s) { var nx = s.x + dx, ny = s.y + dy; pos[s.id] = { x: nx, y: ny }; if (s.el) { s.el.style.left = nx + 'px'; s.el.style.top = ny + 'px'; } });
      drag.pos = pos; redrawLinks(pos);
    });
    function endDrag(e) {
      if (pan) { pan = null; canvas.classList.remove('panning'); return; }
      if (mq) { var m = mq; mq = null; marquee.hidden = true; if (!m.moved && !m.add.length && (sels.length || ui.treeLinkSel)) setSel([]); if (ui.treeLinkFrom) { ui.treeLinkFrom = null; canvas.classList.remove('linkmode'); } return; }
      if (!drag) return;
      var dr = drag; drag = null; canvas.classList.remove('dragging'); dr.card.classList.remove('dragging', 'linking'); rubber.setAttribute('d', ''); inner.querySelectorAll('.tnote.drop').forEach(function (x) { x.classList.remove('drop'); });
      if (dr.toggle) { var i = sels.indexOf(dr.id), ns = sels.slice(); if (i >= 0) ns.splice(i, 1); else ns.push(dr.id); setSel(ns); return; }
      if (dr.link) {
        if (!dr.moved) return addBeside(dr.id, dr.dir);
        if (dr.over) { var pid = +dr.over.dataset.id; A.edit(function () { if (!A.tree.link(dr.id, pid)) return false; }); }
        return;
      }
      if (!dr.moved) { // click: a second click within half a second opens the text for typing
        var now = Date.now(), lc = ui.treeLastClick || {}, same = lc.id === dr.id && now - lc.t < 450; ui.treeLastClick = { id: dr.id, t: now };
        if (same) { ui.treeLastClick = null; startEdit(A.tree.nodeById(dr.id)); return; }
        if (sels.length > 1) setSel([dr.id]);
        return;
      }
      if (!dr.pos) return;
      A.edit(function () { Object.keys(dr.pos).forEach(function (k) { var n = A.tree.nodeById(+k); if (n) { n.x = Math.round(dr.pos[k].x); n.y = Math.round(dr.pos[k].y); } }); A.tree.fit(); });
    }
    canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('dblclick', function (e) { var card = e.target.closest('.tnote'); if (!card || e.target.closest('textarea,button,.tn-add')) return; startEdit(A.tree.nodeById(+card.dataset.id)); });
    if (!ui.treeKeys) { ui.treeKeys = true; document.addEventListener('keydown', function (e) {
      if (A.ui.tab !== 'problemtree' && A.ui.tab !== 'objectives') return; var tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.closest('dialog')) return;
      var ss = A.ui.treeSels || [], lk = A.ui.treeLinkSel;
      if ((e.key === 'Delete' || e.key === 'Backspace') && (ss.length || lk)) {
        e.preventDefault();
        if (lk) { A.ui.treeLinkSel = null; A.edit(function () { A.tree.unlink(lk[0], lk[1]); }); }
        else { A.ui.treeSels = []; A.edit(function () { ss.forEach(function (id) { A.tree.remove(id); }); }); }
      }
      if (e.key === 'Escape' && (ss.length || lk || A.ui.treeLinkFrom)) { A.ui.treeSels = []; A.ui.treeLinkSel = null; A.ui.treeLinkFrom = null; A.refresh(); }
      if (e.key === 'Enter' && ss.length === 1) { e.preventDefault(); A.ui.treeEditing = ss[0]; A.refresh(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') { e.preventDefault(); A.ui.treeSels = A.tree.get().nodes.map(function (n) { return n.id; }); A.ui.treeLinkSel = null; A.refresh(); }
    }); }
  }
  A.views.problemtree = function (root) { view(root, false); };
  A.views.objectives = function (root) { view(root, true); };
})();
