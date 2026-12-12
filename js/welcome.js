/* Project Atlas — start-up window and the "new project" guide (choice of the stage to start from). */
var A = globalThis.A = globalThis.A || {};
(function () {
  var h = A.h, L = A.L;
  /* the stages of the project cycle, each one a module of the menu */
  A.STAGES = function () {
    return [
      { id: 'design', group: 'g-design', land: 'problemtree', name: L('Designing / identifying', 'Concevoir / identifier'), role: L('Analyse a problem and generate a project from it.', 'Analyser une problématique et en faire naître un projet.'),
        tools: L('Problem tree · Objectives tree · Results chain', 'Arbre à problèmes · Arbre des objectifs · Chaîne de résultats') },
      { id: 'define', group: 'g-definition', land: 'definition', name: L('Defining', 'Définir'), role: L('Build the road map of an identified project: objectives, stakeholders, risks and KPIs.', 'Bâtir la feuille de route d’un projet identifié : objectifs, parties prenantes, risques et KPI.'),
        tools: L('Logical framework · Stakeholders · Risks · KPIs', 'Cadre logique · Parties prenantes · Risques · KPI') },
      { id: 'plan', group: 'g-planning', land: 'wbs', name: L('Planning', 'Planifier'), role: L('Turn the outputs into a WBS, then sequence the deliverables in a Gantt chart to obtain the operational plan.', 'Transformer les extrants en WBS, puis ordonner les livrables dans un diagramme de Gantt pour obtenir le plan opérationnel.'),
        tools: L('WBS · Gantt · Resources', 'WBS · Gantt · Ressources') },
      { id: 'contracts', group: 'g-contracts', land: 'procurement', name: L('Contract management', 'Gérer les contrats'), role: L('Plan and coordinate the contracts needed to deliver the outputs.', 'Planifier et coordonner les contrats nécessaires pour livrer les extrants.'),
        tools: L('Procurement plan · Contracts · Payments', 'Plan de passation · Contrats · Paiements') },
      { id: 'monitor', group: 'g-monitoring', land: 'evm', name: L('Monitoring and control', 'Suivre et contrôler'), role: L('With the plan and its baseline set, track the activities and produce reports.', 'Une fois le plan et sa référence établis, suivre les activités et produire les rapports.'),
        tools: L('Budget and cash flow · Earned value · Reports', 'Budget et trésorerie · Valeur acquise · Rapports') }
    ];
  };
  /* modules shown for a choice: stage id (or 'all'), and whether the later stages stay visible */
  A.stageHidden = function (stageId, only) {
    var st = A.STAGES(), i = st.findIndex(function (s) { return s.id === stageId; }), hidden = [];
    if (i < 0) return hidden;
    st.forEach(function (s, k) { if (k < i || (only && k > i)) hidden.push(s.group); });
    return hidden;
  };
  A.applyStage = function (stageId, only) {
    var st = A.STAGES().find(function (s) { return s.id === stageId; });
    A.ui.hidden = new Set(A.stageHidden(stageId, only)); A.ui.lastSub = {};
    A.go(st ? st.land : 'project');
  };

  A.langSelect = function (onchange) {
    var sel = h('select.in.langsel', { 'aria-label': 'Language', onchange: function () { A.setLang(sel.value); if (onchange) onchange(); } }, A.LANGS.map(function (l) { return h('option', { value: l[0] }, l[1]); }));
    sel.value = A.lang; return sel;
  };

  /* ---------- new project: what do you want to start with? ---------- */
  A.newProjectWizard = function (back) {
    var st = { name: '', stage: 'all', only: false }, body = h('div.wiz'), dlg;
    function draw() {
      var stages = A.STAGES(), i = stages.findIndex(function (s) { return s.id === st.stage; });
      body.textContent = '';
      var name = h('input.in', { type: 'text', placeholder: L('Name of the project', 'Nom du projet'), value: st.name, oninput: function () { st.name = name.value; } });
      body.appendChild(A.field(L('Project name', 'Nom du projet'), name));
      body.appendChild(h('p.wiz-q', L('What do you want to start with? Choose the whole cycle, or the stage where your project stands today.', 'Par où voulez-vous commencer ? Choisir le cycle complet, ou l’étape où se trouve votre projet aujourd’hui.')));
      body.appendChild(h('button.wiz-all' + (st.stage === 'all' ? '.on' : ''), { type: 'button', data: { stage: 'all' }, onclick: function () { st.stage = 'all'; draw(); } },
        h('span.wiz-num', '★'), h('span', h('b', L('The whole project, from start to end', 'Le projet complet, du début à la fin')), h('small', L('From the problem analysis to the monitoring reports. Every module is shown.', 'De l’analyse du problème aux rapports de suivi. Tous les modules sont affichés.')))));
      body.appendChild(h('div.wiz-flow', stages.map(function (s, k) {
        var state = st.stage === 'all' ? '.in' : k === i ? '.on' : (k > i && !st.only) ? '.in' : '.off';
        return h('button.wiz-stage.s' + (k + 1) + state, { type: 'button', data: { stage: s.id }, onclick: function () { st.stage = s.id; draw(); } },
          h('span.wiz-num', String(k + 1)), h('b', s.name), h('small', s.role), h('em', s.tools));
      })));
      if (i >= 0) {
        body.appendChild(h('div.wiz-opt', h('span', L('Show in the menu:', 'Afficher dans le menu :')),
          h('div.seg', h('button' + (st.only ? '' : '.on'), { type: 'button', onclick: function () { st.only = false; draw(); } }, i < stages.length - 1 ? L('this stage and the next ones', 'cette étape et les suivantes') : L('this stage', 'cette étape')),
            i < stages.length - 1 ? h('button' + (st.only ? '.on' : ''), { type: 'button', onclick: function () { st.only = true; draw(); } }, L('this stage only', 'cette étape seulement')) : null)));
      }
      var shown = stages.filter(function (s, k) { return st.stage === 'all' || k === i || (k > i && !st.only); }).map(function (s) { return s.name; });
      body.appendChild(h('p.muted.wiz-sum', L('Shown: Dashboard, Project, ', 'Affichés : Tableau de bord, Projet, ') + shown.join(', ') + '. ' + L('Hidden modules can be shown again at any time from the Dashboard.', 'Les modules masqués peuvent être réaffichés à tout moment depuis le Tableau de bord.')));
    }
    draw();
    dlg = A.dialog({ title: L('Create a new project', 'Créer un nouveau projet'), wide: true, body: body, buttons: [
      { label: back ? L('Back', 'Retour') : L('Cancel', 'Annuler'), onclick: function () { if (back) setTimeout(back, 0); } },
      { label: L('Create the project', 'Créer le projet'), primary: true, onclick: function () {
        var go = function () {
          var p = A.newProject(st.name.trim() || undefined); A.replaceProject(p);
          if (st.stage === 'design') A.edit(function () { A.tree.seed(); });
          A.applyStage(st.stage, st.only);
        };
        A.guarded(go)();
      } }] });
    dlg.el.classList.add('wizdlg');
  };

  /* ---------- start-up window ---------- */
  A.welcome = function () {
    var dlg, body = h('div.start');
    function close() { if (dlg) dlg.close(); }
    function unguarded(fn) { return function () { close(); A.skipGuard = true; try { fn(); } finally { A.skipGuard = false; } }; }
    function draw() {
      var P = A.P, has = !!(P && (P.tasks.length || P.contracts.length || (P.tree && P.tree.nodes.length) || (P.results || []).length || (P.stakeholders || []).length));
      body.textContent = '';
      body.appendChild(h('div.start-top', h('img', { src: 'assets/logo.png', alt: 'SETYM' }), h('div', h('h1', 'Project Atlas'), h('p', L('What would you like to do?', 'Que souhaitez-vous faire ?'))), A.langSelect(function () { draw(); var t = dlg && dlg.el.querySelector('.dlg-head h2'); if (t) t.textContent = L('Welcome', 'Bienvenue'); })));
      body.appendChild(h('div.start-grid',
        h('button.start-card.new', { type: 'button', data: { act: 'new' }, onclick: function () { close(); A.newProjectWizard(A.welcome); } }, h('span.start-ic', A.icon('plus')), h('b', L('Create a new project', 'Créer un nouveau projet')), h('small', L('Choose where to start: design, definition, planning, contracts or monitoring.', 'Choisir par où commencer : conception, définition, planification, contrats ou suivi.'))),
        h('button.start-card', { type: 'button', disabled: !has, data: { act: 'continue' }, onclick: close }, h('span.start-ic', A.icon('open')), h('b', L('Continue an existing project', 'Continuer un projet existant')), h('small', has ? L('Kept in this browser: ', 'Conservé dans ce navigateur : ') + P.name : L('No project is kept in this browser yet.', 'Aucun projet n’est encore conservé dans ce navigateur.'))),
        h('button.start-card', { type: 'button', data: { act: 'open' }, onclick: unguarded(A.fileOpen) }, h('span.start-ic', A.icon('up2')), h('b', L('Upload an existing document', 'Téléverser un document existant')), h('small', L('A Project Atlas file (.atlas), an MS Project XML file or an EVM Tracker file.', 'Un fichier Project Atlas (.atlas), un XML MS Project ou un fichier EVM Tracker.'))),
        h('div.start-card.ex', h('span.start-ic', A.icon('book')), h('b', L('Load an example', 'Charger un exemple')),
          h('button.start-ex', { type: 'button', data: { act: 'kalanga' }, onclick: unguarded(A.loadKalanga) }, h('span', L('Project design and planning', 'Conception et planification de projet')), L('Kalanga Safe Drinking Water in Rural Areas', 'Kalanga : eau potable en milieu rural')),
          h('button.start-ex', { type: 'button', data: { act: 'azuriya' }, onclick: unguarded(A.loadExample) }, h('span', L('Contract management', 'Gestion des contrats')), L('Azuriya Health Project', 'Projet Santé Azuriya')))));
    }
    draw();
    dlg = A.dialog({ title: L('Welcome', 'Bienvenue'), wide: true, body: body, buttons: [] });
    dlg.el.classList.add('startdlg');
    return dlg;
  };
})();
