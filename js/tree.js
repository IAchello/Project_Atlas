/* Project Atlas — problem tree / objectives tree: data and calculations (no DOM).
   A board of sticky notes: one core problem, its causes below, its effects above. Every note can carry the
   positive statement of the problem (the objective), which gives the objectives tree and then the results chain. */
var A = globalThis.A = globalThis.A || {};
A.tree = {};
A.tree.W = 190; A.tree.H = 86;          // size of a note on the board
A.tree.get = function (p) { p = p || A.P; if (!p.tree || !Array.isArray(p.tree.nodes)) p.tree = { nodes: [], notes: '' }; return p.tree; };
A.tree.kinds = function () {
  return [{ id: 'core', name: A.L('Core problem', 'Problème central') }, { id: 'cause', name: A.L('Cause', 'Cause') }, { id: 'effect', name: A.L('Effect', 'Effet') }, { id: 'note', name: A.L('Free note', 'Note libre') }];
};
A.tree.kindName = function (k) { var o = A.tree.kinds().find(function (x) { return x.id === k; }); return o ? o.name : k; };
A.tree.newNode = function (kind, text, parent) {
  return { id: A.uid(), kind: kind || 'cause', text: text || '', goal: '', parent: parent || 0, x: 0, y: 0, color: '', by: '' };
};
A.tree.nodeById = function (id) { return A.tree.get().nodes.find(function (n) { return n.id === id; }) || null; };
A.tree.core = function (p) { return A.tree.get(p).nodes.find(function (n) { return n.kind === 'core'; }) || null; };
A.tree.children = function (id, p) { return A.tree.get(p).nodes.filter(function (n) { return n.parent === id && n.kind !== 'note'; }); };
A.tree.depth = function (n) { var d = 0, guard = 0; while (n && n.parent && guard++ < 100) { n = A.tree.nodeById(n.parent); d++; } return d; };
/* the note's statement on the objectives side: the positive wording typed by the participants, else a hint */
A.tree.goalOf = function (n) { return (n.goal || '').trim(); };
A.tree.isDescendant = function (id, ancestorId) {
  var n = A.tree.nodeById(id), guard = 0;
  while (n && guard++ < 100) { if (n.id === ancestorId) return true; n = n.parent ? A.tree.nodeById(n.parent) : null; }
  return false;
};
/* add a note next to its parent: effects go up, causes go down; siblings spread to the right */
A.tree.add = function (kind, parentId, text) {
  var t = A.tree.get(), n = A.tree.newNode(kind, text, parentId), W = A.tree.W, H = A.tree.H;
  var par = parentId ? A.tree.nodeById(parentId) : null;
  if (par) {
    var sibs = A.tree.children(parentId).filter(function (s) { return s.kind === kind; });
    n.y = par.y + (kind === 'effect' ? -(H + 70) : (H + 70));
    n.x = sibs.length ? Math.max.apply(null, sibs.map(function (s) { return s.x; })) + W + 24 : par.x;
  } else if (kind === 'note') { // free notes line up at the top left of the board
    var notes = t.nodes.filter(function (s) { return s.kind === 'note'; });
    n.x = notes.length ? Math.max.apply(null, notes.map(function (s) { return s.x; })) + W + 24 : 40; n.y = 10;
  } else {
    var free = t.nodes.filter(function (s) { return !s.parent && s.kind !== 'note'; });
    n.x = free.length ? Math.max.apply(null, free.map(function (s) { return s.x; })) + W + 24 : 420; n.y = kind === 'effect' ? 120 : kind === 'core' ? 400 : 680;
  }
  t.nodes.push(n);
  return n;
};
/* remove a note; its children are attached to its parent */
A.tree.remove = function (id) {
  var t = A.tree.get(), n = A.tree.nodeById(id); if (!n) return;
  t.nodes.forEach(function (c) { if (c.parent === id) c.parent = n.parent; });
  t.nodes = t.nodes.filter(function (c) { return c.id !== id; });
};
/* attach a note under another one (as a cause or an effect, depending on the side of the target) */
A.tree.attach = function (id, parentId) {
  var n = A.tree.nodeById(id), p = parentId ? A.tree.nodeById(parentId) : null;
  if (!n || n.kind === 'core' || (p && (A.tree.isDescendant(parentId, id) || p.kind === 'note'))) return false;
  n.parent = p ? p.id : 0;
  if (p && p.kind !== 'core' && n.kind !== 'note') A.tree.setKind(n, p.kind);
  return true;
};
A.tree.setKind = function (n, kind) { n.kind = kind; A.tree.get().nodes.forEach(function (c) { if (c.parent === n.id && c.kind !== 'note' && c.kind !== kind) A.tree.setKind(c, kind); }); };
/* tidy layout: the core problem in the middle, effects stacked above it and causes below, each subtree centred over its children */
A.tree.autoLayout = function () {
  var t = A.tree.get(), W = A.tree.W, H = A.tree.H, GX = 24, GY = 70, core = A.tree.core();
  function width(n) { var ch = A.tree.children(n.id); if (!ch.length) return W; var w = 0; ch.forEach(function (c) { w += width(c); }); return Math.max(W, w + GX * (ch.length - 1)); }
  function place(n, x, y, dir) { // x = left of the subtree's span
    var w = width(n); n.x = Math.round(x + (w - W) / 2); n.y = y;
    var cx = x; A.tree.children(n.id).forEach(function (c) { var cw = width(c); place(c, cx, y + dir * (H + GY), dir); cx += cw + GX; });
  }
  var roots = t.nodes.filter(function (n) { return !n.parent && n.kind !== 'note' && n !== core; }), x = 40, y0 = 60;
  if (core) {
    var effects = A.tree.children(core.id).filter(function (c) { return c.kind === 'effect'; }), causes = A.tree.children(core.id).filter(function (c) { return c.kind !== 'effect'; });
    function span(list) { var w = 0; list.forEach(function (c) { w += width(c); }); return w + GX * Math.max(0, list.length - 1); }
    function depth(list, d) { var m = d; list.forEach(function (c) { m = Math.max(m, depth(A.tree.children(c.id), d + 1)); }); return m; }
    var wTop = span(effects), wBot = span(causes), wAll = Math.max(W, wTop, wBot), dTop = depth(effects, 0);
    var yCore = y0 + dTop * (H + GY);
    core.x = Math.round(x + (wAll - W) / 2); core.y = yCore;
    var cx = x + (wAll - wTop) / 2; effects.forEach(function (c) { place(c, cx, yCore - (H + GY), -1); cx += width(c) + GX; });
    cx = x + (wAll - wBot) / 2; causes.forEach(function (c) { place(c, cx, yCore + (H + GY), 1); cx += width(c) + GX; });
    x += wAll + GX * 3;
  }
  roots.forEach(function (n) { place(n, x, y0, n.kind === 'effect' ? -1 : 1); x += width(n) + GX * 2; });
  var free = t.nodes.filter(function (n) { return n.kind === 'note'; }), fx = 40; free.forEach(function (n) { if (!n.x && !n.y) { n.x = fx; n.y = 10; fx += W + GX; } });
  var minY = 0; t.nodes.forEach(function (n) { if (n.y < minY) minY = n.y; });
  if (minY < 20) t.nodes.forEach(function (n) { n.y += 20 - minY; });
};
/* a starting board for a new project */
A.tree.seed = function () {
  var t = A.tree.get(); if (t.nodes.length) return;
  var L = A.L, core = A.tree.add('core', 0, L('Core problem: the central situation to be changed', 'Problème central : la situation à changer'));
  A.tree.add('effect', core.id, L('Effect: what the problem leads to', 'Effet : ce que le problème entraîne'));
  A.tree.add('cause', core.id, L('Cause: why the problem exists', 'Cause : pourquoi le problème existe'));
  A.tree.add('cause', core.id, L('Another cause', 'Une autre cause'));
  A.tree.autoLayout();
};
/* summary figures for the dashboard */
A.tree.summary = function () {
  var t = A.tree.get(), s = { nodes: t.nodes.length, causes: 0, effects: 0, withGoal: 0, core: A.tree.core() };
  t.nodes.forEach(function (n) { if (n.kind === 'cause') s.causes++; if (n.kind === 'effect') s.effects++; if (n.kind !== 'note' && A.tree.goalOf(n)) s.withGoal++; });
  return s;
};
/* objectives tree -> results chain: the core objective becomes the outcome, the effects the impact,
   first-level causes the outputs and deeper causes the activities. Results already created from a note are updated, not duplicated. */
A.tree.toResults = function () {
  var P = A.P, t = A.tree.get(), core = A.tree.core(), made = 0, updated = 0;
  P.results = P.results || [];
  if (!core) return { made: 0, updated: 0, missing: true };
  function text(n) { return A.tree.goalOf(n) || n.text; }
  function upsert(n, level, parentRes) {
    var r = P.results.find(function (x) { return x.fromNode === n.id; });
    if (r) { r.text = text(n); r.level = level; if (parentRes) r.parent = parentRes.id; updated++; }
    else { r = A.pm.newResult(level, text(n)); r.fromNode = n.id; if (parentRes) r.parent = parentRes.id; P.results.push(r); made++; }
    return r;
  }
  var effects = A.tree.children(core.id).filter(function (c) { return c.kind === 'effect'; }), causes = A.tree.children(core.id).filter(function (c) { return c.kind === 'cause'; });
  var impacts = effects.map(function (e) { return upsert(e, 'impact', null); });
  var outcome = upsert(core, 'outcome', impacts[0] || null);
  causes.forEach(function (c) {
    var out = upsert(c, 'output', outcome);
    (function walk(n, parentRes) { A.tree.children(n.id).forEach(function (k) { var a = upsert(k, 'activity', parentRes); walk(k, a); }); })(c, out);
  });
  return { made: made, updated: updated, missing: false };
};
/* table for Excel and the report: one row per note, from the effects down to the deepest causes */
A.tree.table = function () {
  var L = A.L, rows = [[L('Level', 'Niveau'), L('Kind', 'Nature'), L('Problem', 'Problème'), L('Objective (positive statement)', 'Objectif (formulation positive)'), L('Under', 'Sous'), L('Added by', 'Ajouté par')]];
  var core = A.tree.core();
  function walk(n, level) {
    var p = n.parent ? A.tree.nodeById(n.parent) : null;
    rows.push([level, A.tree.kindName(n.kind), n.text, n.goal, p ? p.text : '', n.by || '']);
    A.tree.children(n.id).filter(function (c) { return n.kind !== 'core' || c.kind === 'cause'; }).forEach(function (c) { walk(c, level + 1); });
  }
  if (core) { A.tree.children(core.id).filter(function (c) { return c.kind === 'effect'; }).forEach(function (e) { walk(e, 1); }); walk(core, 0); }
  A.tree.get().nodes.forEach(function (n) { if (!n.parent && n !== core) walk(n, n.kind === 'note' ? '' : 1); });
  return rows;
};
