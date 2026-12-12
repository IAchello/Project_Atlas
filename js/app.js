/* Project Atlas — application shell: header, menus, tabs, files, start-up. */
var A = globalThis.A = globalThis.A || {};
(function () {
  var h = A.h, L = A.L;
  /* navigation: categories and their sub-components. A category without `subs` is a single screen. */
  A.NAV = function () {
    return [
      { id: 'dashboard', name: L('Dashboard', 'Tableau de bord'), fixed: true },
      { id: 'g-project', name: L('Project', 'Projet'), fixed: true, subs: [['project', L('General information', 'Informations générales')], ['proj-time', L('Time-related definitions', 'Définitions liées au temps')], ['proj-budget', L('Budget-related definitions', 'Définitions liées au budget')], ['proj-sharing', L('Sharing & data', 'Partage et données')]] },
      { id: 'g-design', name: L('Design', 'Conception'), subs: [['problemtree', L('Problem tree', 'Arbre à problèmes')], ['objectives', L('Objectives tree', 'Arbre des objectifs')], ['resultschain', L('Results chain', 'Chaîne de résultats')]] },
      { id: 'g-definition', name: L('Definition', 'Définition'), subs: [['definition', L('Definition & results', 'Définition et résultats')], ['stakeholders', L('Stakeholders', 'Parties prenantes')], ['risks', L('Risks & issues', 'Risques et problèmes')]] },
      { id: 'g-planning', name: L('Planning', 'Planification'), subs: [['wbs', 'WBS'], ['gantt', 'Gantt'], ['resources', L('Resources', 'Ressources')]] },
      { id: 'g-contracts', name: L('Contract Management', 'Gestion des contrats'), subs: [['procurement', L('Procurement', 'Passation')], ['contracts', L('Contracts', 'Contrats')]] },
      { id: 'g-monitoring', name: L('Monitoring and Reporting', 'Suivi et rapports'), subs: [['finance', L('Budget & cash flow', 'Budget et trésorerie')], ['evm', L('Earned value', 'Valeur acquise')], ['reports', L('Reports', 'Rapports')]] }
    ];
  };
  A.groupOf = function (tab) { var g = A.NAV().find(function (c) { return c.id === tab || (c.subs || []).some(function (s) { return s[0] === tab; }); }); return g || A.NAV()[0]; };
  /* modules hidden by this user (kept in this browser, not in the project) */
  A.ui.hidden = new Set(); A.ui.lastSub = {};
  A.isShown = function (id) {
    if (A.ui.hidden.has(id)) return false;
    var g = A.NAV().find(function (c) { return (c.subs || []).some(function (s) { return s[0] === id; }); });
    return !g || !A.ui.hidden.has(g.id);
  };
  A.visibleSubs = function (g) { return (g.subs || []).filter(function (s) { return A.isShown(s[0]); }); };
  A.groupShown = function (g) { return g.fixed || (!A.ui.hidden.has(g.id) && A.visibleSubs(g).length > 0); };
  A.setShown = function (id, on) {
    if (on) A.ui.hidden.delete(id); else A.ui.hidden.add(id);
    var g = A.NAV().find(function (c) { return c.id === id; });
    if (on && g && g.subs && !A.visibleSubs(g).length) g.subs.forEach(function (s) { A.ui.hidden.delete(s[0]); }); // showing a category with every part hidden shows the parts too
    if (!A.isShown(A.ui.tab) || !A.groupShown(A.groupOf(A.ui.tab))) A.ui.tab = 'dashboard';
    prefs(true); A.refresh();
  };
  function prefs(save) {
    try {
      if (save) localStorage.setItem('project-atlas.prefs', JSON.stringify({ lang: A.lang, tab: A.ui.tab, hidden: Array.from(A.ui.hidden), lastSub: A.ui.lastSub, colW: A.ui.colW || {} }));
      else return JSON.parse(localStorage.getItem('project-atlas.prefs') || '{}');
    } catch (e) { return {}; }
  }
  A.savePrefs = function () { prefs(true); };
  A.go = function (tab) {
    if (!A.isShown(tab) || !A.groupShown(A.groupOf(tab))) { A.ui.hidden.delete(tab); A.ui.hidden.delete(A.groupOf(tab).id); } // opening a hidden screen from a link shows it again
    var g = A.groupOf(tab); if (g.subs) A.ui.lastSub[g.id] = tab;
    A.ui.tab = tab; prefs(true); A.refresh(); window.scrollTo(0, 0);
  };
  A.goGroup = function (g) {
    var vis = A.visibleSubs(g), last = A.ui.lastSub[g.id];
    A.go(g.subs ? (vis.some(function (s) { return s[0] === last; }) ? last : vis[0][0]) : g.id);
  };

  /* ---------- files ---------- */
  function guard(fn) {
    return function () {
      var args = arguments;
      if (A.skipGuard || (!A.P.tasks.length && !A.P.contracts.length && !(A.P.tree && A.P.tree.nodes.length) && !(A.P.results || []).length)) return fn.apply(null, args);
      A.confirm(L('The current project will be replaced. It stays available through Undo until you close the page; save it first if you want to keep a file.', 'Le projet actuel sera remplacé. Il reste accessible par Annuler jusqu’à la fermeture de la page ; l’enregistrer d’abord pour conserver un fichier.'),
        L('Continue', 'Continuer'), function () { fn.apply(null, args); });
    };
  }
  function replaceProject(p) {
    var before = JSON.stringify(A.P), stack = A.undoStack.slice();
    A.ui.sel = new Set(); A.ui.zoom = null; A.ui.contractId = null; A.ui.showBase = false; A.ui.evmSel = null;
    A.setProject(p);
    A.undoStack = stack.concat([before]);
    A.refresh();
  }
  A.guarded = guard; A.replaceProject = replaceProject;
  A.fileNew = function () { A.newProjectWizard(); };
  A.loadKalanga = guard(function () { replaceProject(A.buildKalanga()); A.ui.hidden = new Set(); A.ui.treeScroll = null; A.go('problemtree'); A.toast(L('Example loaded: Kalanga Safe Drinking Water in Rural Areas.', 'Exemple chargé : Kalanga, eau potable en milieu rural.'), 'ok'); });
  A.loadExample = guard(function () { replaceProject(A.buildAzuriya()); A.ui.hidden = new Set(); A.go('contracts'); A.toast(L('Example loaded: Azuriya Health Project.', 'Exemple chargé : Projet Santé Azuriya.'), 'ok'); });
  A.loadABCDE = guard(function () { replaceProject(A.buildABCDE()); A.ui.evmTab = 'dash'; A.go('evm'); A.toast(L('Example loaded: Project ABCDE.', 'Exemple chargé : Projet ABCDE.'), 'ok'); });
  A.fileSave = function () { A.download(A.fileName('.atlas'), JSON.stringify(A.P, null, 1), 'application/json'); };
  function openText(text, name) {
    try {
      var p;
      if (/^\s*</.test(text)) p = A.importMSPXML(text);
      else { p = JSON.parse(text); if (A.evm.isTrackerFile(p)) p = A.evm.fromTracker(p); if (!p || !Array.isArray(p.tasks)) throw L('This file is not a Project Atlas file.', 'Ce fichier n’est pas un fichier Project Atlas.'); }
      replaceProject(p); A.go(p.tasks.length ? 'gantt' : 'dashboard');
      A.toast(L('Opened ', 'Ouvert : ') + name, 'ok');
    } catch (e) { A.toast(String(e.message || e), 'bad'); }
  }
  A.fileOpen = guard(function () { A.pickFile('.atlas,.json,.xml', openText); });
  A.importXML = guard(function () { A.pickFile('.xml', openText); });
  A.importSheet = function () {
    A.pickFile('.xlsx,.xls,.csv', function (data, name) {
      try {
        var rows;
        if (/\.csv$/i.test(name)) rows = A.parseCSV(new TextDecoder('utf-8').decode(data));
        else { var wb = XLSX.read(data, { type: 'array', cellDates: true }); rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, dateNF: 'yyyy-mm-dd', defval: '' }); }
        var n = 0, err = null;
        A.edit(function () { try { n = A.importTaskRows(rows); } catch (e) { err = e; return false; } });
        if (err) throw err;
        A.go('gantt'); A.toast(n + L(' tasks imported from ', ' tâches importées de ') + name, 'ok');
      } catch (e) { A.toast(String(e.message || e), 'bad'); }
    }, true);
  };
  A.exportXML = function () { A.download(A.fileName('.xml'), A.exportMSPXML(), 'application/xml'); A.toast(L('MS Project XML saved. In MS Project or ProjectLibre use File › Open and choose the XML format.', 'XML MS Project enregistré. Dans MS Project ou ProjectLibre : Fichier › Ouvrir, format XML.'), 'ok'); };
  A.sheetTemplate = function () {
    if (A.blocked()) return;
    var rows = [[L('WBS', 'WBS'), L('Name', 'Nom'), L('Duration', 'Durée'), L('Predecessors', 'Prédécesseurs'), L('Cost', 'Coût'), L('Category', 'Catégorie'), L('Resources', 'Ressources'), L('Notes', 'Notes')],
      ['1', L('Component A', 'Composante A'), '', '', '', '', '', ''], ['1.1', L('Design', 'Conception'), '3mo', '', 300000, '', '', ''], ['1.2', L('Works', 'Travaux'), '12mo', '2', 5000000, '', '', L('row numbers refer to the lines of this sheet', 'les numéros renvoient aux lignes de cette feuille')]];
    var wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), L('Tasks', 'Tâches')); XLSX.writeFile(wb, L('Project Atlas - task import template.xlsx', 'Project Atlas - modèle import tâches.xlsx'));
  };

  /* ---------- shell ---------- */
  function menu(label, icon, items) {
    var box = h('div.menu-items', { role: 'menu' }, items.map(function (it) {
      return it ? h('button', { type: 'button', role: 'menuitem', onclick: function () { det.open = false; it[1](); } }, it[0], it[2] ? h('small', it[2]) : null) : h('hr');
    }));
    var det = h('details.menu', h('summary.btn.onhead', A.icon(icon), h('span', label)), box);
    return det;
  }
  document.addEventListener('click', function (e) { document.querySelectorAll('details.menu[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });

  function renderShell() {
    var head = document.getElementById('head'); head.textContent = '';
    head.appendChild(h('div.brandbox',
      h('span.logo', h('img', { src: 'assets/logo.png', alt: 'SETYM' })),
      h('div.bt', h('strong', 'Project Atlas', h('small.ver', { title: L('Version ', 'Version ') + A.APP_VERSION }, 'v' + A.APP_VERSION)), h('span.proj', { title: L('Project settings', 'Paramètres du projet'), onclick: function () { A.go('project'); } }, A.P.name))));
    head.appendChild(h('div.headtools',
      menu(L('File', 'Fichier'), 'file', [
        [L('Start window…', 'Fenêtre de démarrage…'), function () { A.welcome(); }], [L('New project…', 'Nouveau projet…'), A.fileNew, L('choose the stage to start from', 'choisir l’étape de départ')], [L('Open…', 'Ouvrir…'), A.fileOpen, L('.atlas file, MS Project XML or EVM Tracker .json', 'fichier .atlas, XML MS Project ou .json EVM Tracker')], [L('Save to a file', 'Enregistrer dans un fichier'), A.fileSave, '.atlas'], null,
        [L('Import MS Project XML…', 'Importer un XML MS Project…'), A.importXML, L('from MS Project or ProjectLibre', 'depuis MS Project ou ProjectLibre')],
        [L('Import tasks from Excel / CSV…', 'Importer des tâches Excel / CSV…'), A.importSheet, L('added to the current project', 'ajoutées au projet actuel')],
        [L('Download the Excel import template', 'Télécharger le modèle d’import Excel'), A.sheetTemplate], null,
        [L('Export MS Project XML', 'Exporter en XML MS Project'), A.exportXML], [L('Export to Excel', 'Exporter vers Excel'), A.exportXLSX, L('tasks, resources, contracts, budget, cash flow', 'tâches, ressources, contrats, budget, trésorerie')],
        [L('Print / PDF reports', 'Rapports à imprimer / PDF'), function () { A.go('reports'); }], null,
        [L('Load the example: Kalanga Safe Drinking Water', 'Charger l’exemple : Kalanga, eau potable'), A.loadKalanga, L('project design and planning', 'conception et planification de projet')],
        [L('Load the example: Azuriya Health Project', 'Charger l’exemple : Projet Santé Azuriya'), A.loadExample, L('contract management', 'gestion des contrats')],
        [L('Load the example: Project ABCDE', 'Charger l’exemple : Projet ABCDE'), A.loadABCDE, L('earned value monitoring', 'suivi par la valeur acquise')], null,
        [L('Open Project Atlas version 1', 'Ouvrir Project Atlas version 1'), function () { window.open('v1/', '_blank'); }, L('the previous version, kept unchanged', 'la version précédente, conservée telle quelle')]]),
      (function () { var m = menu(A.cloud.statusText(), 'link', A.cloud.menuItems()); m.classList.add('share'); if (A.P.shared && A.P.shared.dirty && A.cloud.canEdit()) m.classList.add('dirty'); return m; })(),
      A.cloud.presence(),
      A.btn('save', L('Save', 'Enregistrer'), A.fileSave, { title: L('Save the project to a file. Changes are also kept automatically in this browser.', 'Enregistrer le projet dans un fichier. Les modifications sont aussi conservées automatiquement dans ce navigateur.') }),
      A.btn('undo', L('Undo (Ctrl+Z)', 'Annuler (Ctrl+Z)'), A.undo, { iconOnly: true, disabled: !A.undoStack.length }),
      A.btn('redo', L('Redo (Ctrl+Y)', 'Rétablir (Ctrl+Y)'), A.redo, { iconOnly: true, disabled: !A.redoStack.length }),
      A.langSelect()));
    head.querySelectorAll('.headtools > .btn').forEach(function (b) { if (!b.classList.contains('primary')) b.classList.add('onhead'); });
    var nav = document.getElementById('tabs'), subnav = document.getElementById('subtabs'), cur = A.groupOf(A.ui.tab); nav.textContent = ''; subnav.textContent = '';
    A.NAV().forEach(function (g) {
      if (!A.groupShown(g) && g !== cur) return;
      var on = g === cur;
      nav.appendChild(h('button' + (on ? '.on' : ''), { type: 'button', role: 'tab', 'aria-selected': on ? 'true' : 'false', onclick: function () { A.goGroup(g); } }, g.name, g.subs ? h('span.count', A.visibleSubs(g).length) : null));
    });
    var subs = (cur.subs || []).filter(function (s) { return A.isShown(s[0]) || s[0] === A.ui.tab; });
    subnav.hidden = !subs.length;
    subs.forEach(function (s) { subnav.appendChild(h('button' + (A.ui.tab === s[0] ? '.on' : ''), { type: 'button', role: 'tab', 'aria-selected': A.ui.tab === s[0] ? 'true' : 'false', onclick: function () { A.go(s[0]); } }, s[1])); });
    document.documentElement.lang = A.lang;
    document.title = A.P.name + ' — Project Atlas';
  }
  function setLang(l) { if (!A.LANGS.some(function (x) { return x[0] === l; })) l = 'en'; A.lang = l; prefs(true); A.refresh(); }
  A.setLang = setLang;

  A.refresh = function () {
    if (!A.P) return;
    var focus = A.captureFocus(), main = document.getElementById('main'), y = window.scrollY;
    renderShell();
    main.textContent = ''; main.className = 'view-' + A.ui.tab;
    var cb = A.cloud.banner(); if (cb) main.appendChild(cb);
    try { (A.views[A.ui.tab] || A.views.dashboard)(main); }
    catch (e) { console.error(e); main.appendChild(h('div.banner.bad', L('This screen could not be displayed: ', 'Cet écran n’a pas pu être affiché : ') + (e.message || e))); }
    A.restoreFocus(focus);
    window.scrollTo(0, y);
  };
  A.onChange = function () { A.refresh(); };
  A.renderShellOnly = renderShell;

  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase(), typing = tag === 'input' || tag === 'textarea' || tag === 'select';
    if ((e.ctrlKey || e.metaKey) && !typing) {
      var k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { A.undo(); e.preventDefault(); }
      else if (k === 'y' || (k === 'z' && e.shiftKey)) { A.redo(); e.preventDefault(); }
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { if (A.P.shared && A.cloud.canEdit()) { A.cloud.save(); A.toast(L('Changes sent.', 'Modifications envoyées.'), 'ok'); } else A.fileSave(); e.preventDefault(); }
  });

  A.start = function () {
    var pf = prefs() || {};
    var nl = (navigator.language || 'en').slice(0, 2).toLowerCase(), known = function (l) { return A.LANGS.some(function (x) { return x[0] === l; }); };
    A.lang = known(pf.lang) ? pf.lang : known(nl) ? nl : 'en';
    var p = null;
    try { p = JSON.parse(localStorage.getItem(A.storageKey) || 'null'); if (!p) p = JSON.parse(localStorage.getItem(A.storageKeyV1) || 'null'); /* first start of version 2: continue with the version 1 project */ } catch (e) { p = null; }
    A.ui.hidden = new Set(pf.hidden || []); A.ui.lastSub = pf.lastSub || {}; A.ui.colW = pf.colW || {};
    if (p && Array.isArray(p.tasks)) { A.P = A.normalize(p); if (pf.tab && A.views[pf.tab] && A.isShown(pf.tab) && A.groupShown(A.groupOf(pf.tab))) A.ui.tab = pf.tab; }
    else A.P = A.newProject();
    A.recalc();
    A.refresh();
    var shared = /[#&]p=[0-9a-f-]{36}/i.test(location.hash || '');
    A.cloud.start();
    if (!shared && !A.noWelcome) A.welcome(); // a shared link opens its project directly
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', A.start); else A.start();
})();
