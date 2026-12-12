/* Project Atlas — Dashboard, Resources, Budget & cash flow, Reports, Project settings. */
var A = globalThis.A = globalThis.A || {};
(function () {
  var h = A.h, L = A.L, kpi = function () { return A.kpi.apply(null, arguments); };
  function months(days) { return A.fmtNum(days / A.P.calendar.daysPerMonth, 1).replace(/[.,]0$/, ''); }
  function cumBaseline(per) {
    var b = A.P.baseline; if (!b) return null;
    var S = A.S, cal = S.cal, out = per.map(function () { return 0; });
    S.nodes.forEach(function (n) {
      var bt = b.tasks[n.id]; if (!bt || !bt.own) return;
      var dur = bt.EF - bt.ES;
      per.forEach(function (p, j) {
        var i0 = cal.idxOf(p.d0), i1 = cal.idxOf(p.d1);
        if (dur <= 0 || n.summary) { if (bt.start >= p.d0 && bt.start < p.d1) out[j] += bt.own; }
        else { var lo = Math.max(bt.ES, i0), hi = Math.min(bt.EF, i1); if (hi > lo) out[j] += bt.own * (hi - lo) / dur; }
      });
    });
    var run = 0; return out.map(function (v) { run += v; return run; });
  }
  function sCurve(step, height) {
    var cf = A.tableCashflow(step, 'category'), per = cf.periods, labels = per.map(function (p) { return p.label; });
    var series = [{ name: L('Planned cost (current plan)', 'Coût prévu (plan actuel)'), color: A.SERIES[0], values: cf.cum }];
    var base = cumBaseline(per);
    if (base && base.some(function (v, i) { return Math.abs(v - cf.cum[i]) > 1; })) series.push({ name: L('Baseline', 'Référence'), color: A.cssVar('--muted'), values: base, dash: true });
    var pay = A.phasePayments(per), run = 0, paidCum = pay.paid.map(function (v) { run += v; return run; });
    if (run > 0) {
      var today = A.toDay(A.P.statusDate) || A.toDay(A.todayISO()), upTo = 0; per.forEach(function (p, i) { if (p.d0 <= today) upTo = i + 1; });
      series.push({ name: L('Paid to contractors', 'Payé aux titulaires'), color: A.SERIES[2], values: paidCum, upTo: upTo });
    }
    return A.lineChart({ labels: labels, series: series, height: height || 240, title: L('Cumulative cost', 'Coût cumulé') });
  }

  /* ---------- Dashboard ---------- */
  /* show / hide modules and their sub-components */
  A.modulesPanel = function () {
    var ui = A.ui, open = !!ui.modOpen;
    var det = h('details.card.modules', { open: open || null, ontoggle: function (e) { ui.modOpen = e.target.open; } },
      h('summary', A.icon('gear'), ' ' + L('Show / hide modules', 'Afficher / masquer les modules'), h('span.muted', '  ' + L('choose the parts of Project Atlas you use; hidden ones leave the menu, their data is kept', 'choisir les parties de Project Atlas utilisées ; celles masquées quittent le menu, leurs données sont conservées'))));
    var grid = h('div.mod-grid');
    A.NAV().forEach(function (g) {
      var shown = g.fixed || !ui.hidden.has(g.id);
      var box = h('div.mod' + (shown ? '' : '.off'), h('label.chk.mod-head', h('input', { type: 'checkbox', checked: shown, disabled: g.fixed, onchange: function (e) { A.setShown(g.id, e.target.checked); } }), h('b', g.name), g.fixed ? h('span.muted.small', L(' always shown', ' toujours affiché')) : null));
      (g.subs || []).forEach(function (s) {
        box.appendChild(h('label.chk.mod-sub', h('input', { type: 'checkbox', checked: !ui.hidden.has(s[0]), disabled: !shown, onchange: function (e) {
          if (!e.target.checked && A.visibleSubs(g).length === 1) { if (g.fixed) { e.target.checked = true; A.toast(L('This category always keeps at least one part.', 'Cette catégorie garde toujours au moins une partie.')); return; } A.setShown(g.id, false); ui.hidden.add(s[0]); return; } // last part hidden: hide the category
          A.setShown(s[0], e.target.checked);
        } }), s[1]));
      });
      grid.appendChild(box);
    });
    det.appendChild(grid);
    det.appendChild(h('div.list-bar', A.btn('expand', L('Show everything', 'Tout afficher'), function () { ui.hidden = new Set(); A.setShown('dashboard', true); }, { ghost: true }),
      A.btn(null, L('Planning only', 'Planification seulement'), function () { ui.hidden = new Set(['g-design', 'g-definition', 'g-contracts', 'evm']); A.setShown('g-planning', true); }, { ghost: true, title: L('Project, WBS, Gantt, resources, budget and reports', 'Projet, WBS, Gantt, ressources, budget et rapports') })));
    return det;
  };
  A.views.dashboard = function (root) {
    var P = A.P, S = A.S, cur = P.currency;
    root.appendChild(A.modulesPanel());
    if (!P.tasks.length) {
      root.appendChild(h('div.welcome',
        h('h1', L('Welcome to Project Atlas', 'Bienvenue dans Project Atlas')),
        h('p', L('Plan a project from its work breakdown structure to its Gantt chart, resources, budget, procurement plan and contracts.', "Planifier un projet depuis sa structure de découpage (WBS) jusqu'à son diagramme de Gantt, ses ressources, son budget, son plan de passation et ses contrats.")),
        h('div.welcome-actions',
          A.btn('child', L('Start with the WBS', 'Commencer par le WBS'), function () { A.go('wbs'); }, { primary: true }),
          A.btn('plus', L('Start with the task list', 'Commencer par la liste des tâches'), function () { A.go('gantt'); }),
          A.btn('book', L('Load the example: Kalanga Safe Drinking Water', 'Charger l’exemple : Kalanga, eau potable'), function () { A.loadKalanga(); }),
          A.btn('book', L('Load the example: Azuriya Health Project', "Charger l'exemple : Projet Santé Azuriya"), function () { A.loadExample(); }),
          A.btn('open', L('Open a file…', 'Ouvrir un fichier…'), function () { A.fileOpen(); })),
        h('ol.steps',
          h('li', h('b', L('Project', 'Projet')), L(' — name, start date, currency, working days, budget lines.', ' — nom, date de début, devise, jours ouvrés, lignes budgétaires.')),
          h('li', h('b', 'WBS'), L(' — break the project into components and work packages. Each box is a task.', ' — découper le projet en composantes et lots de travaux. Chaque case est une tâche.')),
          h('li', h('b', 'Gantt'), L(' — durations, links, costs and resources; Atlas computes dates and the critical path.', ' — durées, liens, coûts et ressources ; Atlas calcule les dates et le chemin critique.')),
          h('li', h('b', L('Procurement and contracts', 'Passation et contrats')), L(' — methods, procurement steps, then milestones, payments, guarantees and amendments.', ' — méthodes, étapes de passation, puis jalons, paiements, garanties et avenants.')),
          h('li', h('b', L('Budget and reports', 'Budget et rapports')), L(' — budget by component and category, cash-flow plan, printable reports.', ' — budget par composante et catégorie, plan de trésorerie, rapports imprimables.')))));
      return;
    }
    var crit = S.nodes.filter(function (n) { return n.crit && !n.summary && !n.isMs; }).sort(function (a, b) { return a.ES - b.ES; }), alerts = A.allAlerts(), over = A.overallocations(S);
    var b = P.baseline, slip = b ? S.finish - b.finish : 0, dcost = b ? S.total - b.total : 0;
    var today = A.toDay(P.statusDate) || A.toDay(A.todayISO()), late = S.nodes.filter(function (n) { return !n.summary && !n.isLoe && n.pct < 100 && n.finish < today; });
    root.appendChild(h('div.kpis',
      kpi(L('Start', 'Début'), A.fmtDate(S.start), P.financier || P.client || ''),
      kpi(L('Finish', 'Fin'), A.fmtDate(S.finish), b ? (slip === 0 ? L('on baseline ', 'conforme à la référence ') + b.name : (slip > 0 ? '+' : '') + slip + L(' days vs ', ' jours / ') + b.name) : months(S.PF) + L(' months', ' mois')),
      kpi(L('Duration', 'Durée'), months(S.PF) + L(' months', ' mois'), A.fmtNum(S.PF) + L(' working days', ' jours ouvrés')),
      kpi(L('Total cost', 'Coût total'), A.money(S.total), cur + (b && Math.abs(dcost) > 0.5 ? ' · ' + (dcost > 0 ? '+' : '') + A.money(dcost) + L(' vs baseline', ' / référence') : '')),
      kpi(L('Progress', 'Avancement'), Math.round(S.pct) + ' %', late.length ? late.length + L(' tasks late', ' tâches en retard') : L('no task late', 'aucune tâche en retard')),
      kpi(L('Contracts', 'Contrats'), String(P.contracts.length), alerts.length ? alerts.length + L(' alerts', ' alertes') : L('no alert', 'aucune alerte'))));
    var grid = h('div.dash'); root.appendChild(grid);
    grid.appendChild(h('div.card.wide', h('div.card-head', h('h2', L('Cumulative cost', 'Coût cumulé') + ' (' + cur + ')'), h('span.sp'), A.btn(null, L('Budget and cash flow', 'Budget et trésorerie'), function () { A.go('finance'); }, { ghost: true })), sCurve(A.ui.cfStep === 'month' ? 'month' : 'quarter', 230)));
    /* budget by component */
    var comps = S.nodes.filter(function (n) { return !n.parent; });
    grid.appendChild(h('div.card', h('div.card-head', h('h2', L('Components', 'Composantes'))),
      h('table.data', h('thead', h('tr', h('th', ''), h('th.r', L('Cost', 'Coût')), h('th', L('Progress', 'Avancement')))),
        h('tbody', comps.map(function (n) {
          return h('tr', h('td', n.wbs + '  ' + n.t.name), h('td.r', A.money(n.cost)), h('td', h('div.meter', { title: Math.round(n.pct) + ' %' }, h('i', { style: { width: Math.round(n.pct) + '%' } }))));
        })))));
    /* critical path */
    grid.appendChild(h('div.card', h('div.card-head', h('h2', L('Critical path', 'Chemin critique')), h('span.muted', crit.length + L(' tasks', ' tâches'))),
      crit.length ? h('ul.tasklist', crit.slice(0, 9).map(function (n) {
        return h('li', h('a', { href: '#', onclick: function (e) { e.preventDefault(); A.goToTask(n.id); } }, n.wbs + '  ' + n.t.name), h('span.muted', '  ' + A.fmtDate(n.start) + ' → ' + A.fmtDate(n.finish)));
      }), crit.length > 9 ? h('li.muted', '… +' + (crit.length - 9)) : null) : h('p.muted', L('No critical task.', 'Aucune tâche critique.'))));
    /* attention */
    var lastSt = A.evm.sorted().slice(-1)[0], stripD = lastSt ? A.ragStrip(lastSt) : null;
    if (stripD) grid.appendChild(h('div.card.wide.slim', h('b', L('Status report ', 'Rapport d’état ') + A.fmtDate(lastSt.date) + ' : '), stripD));
    var items = [];
    if (S.cycle) items.push(h('div.alert.bad', A.icon('warn'), L('Tasks depend on each other in a loop: see the Gantt.', 'Des tâches dépendent les unes des autres en boucle : voir le Gantt.')));
    S.nodes.forEach(function (n) { if (n.conflict) items.push(h('div.alert.warn', A.icon('warn'), n.wbs + ' ' + n.t.name + L(': the date constraint conflicts with its links.', ' : la contrainte de date est en conflit avec ses liens.'))); });
    alerts.slice(0, 8).forEach(function (a) { items.push(h('div.alert.' + a.level, A.icon('warn'), h('a', { href: '#', onclick: function (e) { e.preventDefault(); A.ui.contractId = a.contract.id; A.go('contracts'); } }, a.contract.ref || a.contract.title), ' — ' + a.text)); });
    over.forEach(function (o) { items.push(h('div.alert.warn', A.icon('warn'), o.res.name + L(' is over-allocated (', ' est en surcharge (') + Math.round(o.peak) + ' % ' + L('from ', 'à partir du ') + A.fmtDate(o.day) + ')')); });
    late.slice(0, 5).forEach(function (n) { items.push(h('div.alert.warn', A.icon('warn'), n.wbs + ' ' + n.t.name + L(' should have finished on ', ' aurait dû finir le ') + A.fmtDate(n.finish))); });
    grid.appendChild(h('div.card', h('div.card-head', h('h2', L('Needs attention', 'Points d’attention'))), items.length ? h('div.alerts', items) : h('p.muted', L('Nothing to report.', 'Rien à signaler.'))));
  };

  /* ---------- Resources ---------- */
  A.views.resources = function (root) {
    var P = A.P, S = A.S, ui = A.ui, cur = P.currency;
    var costOf = new Map(), countOf = new Map();
    P.assignments.forEach(function (a) {
      var n = S.info.get(a.task), r = A.resById(a.res); if (!n || !r) return;
      costOf.set(r.id, (costOf.get(r.id) || 0) + A.assignCost(a, r, n.dur)); countOf.set(r.id, (countOf.get(r.id) || 0) + 1);
    });
    var over = A.overallocations(S), overIds = new Set(over.map(function (o) { return o.res.id; }));
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('Resource sheet', 'Tableau des ressources')), h('span.muted', L('people, equipment, materials and cost items', 'personnes, équipements, matériaux et postes de coût'))),
      A.listEditor({
        id: 'res', rows: function () { return A.P.resources; },
        cols: [{ k: 'name', label: L('Name', 'Nom') },
          { k: 'type', label: L('Type', 'Type'), type: 'select', w: 130, options: [{ id: 'work', name: L('Work (people, equipment)', 'Travail (personnes, équipements)') }, { id: 'material', name: L('Material', 'Matériau') }, { id: 'cost', name: L('Cost item', 'Poste de coût') }],
            set: function (r, v) { r.type = v; if (v === 'material') { r.per = 'u'; if (r.max === 100) r.max = 0; } else if (v === 'work') { if (r.per === 'u') r.per = 'd'; r.unit = ''; if (!r.max) r.max = 100; } else { r.per = 'u'; r.unit = ''; r.max = 0; } } },
          { k: 'group', label: L('Group', 'Groupe'), w: 150 },
          { k: 'account', label: L('Accounting category', 'Catégorie comptable'), w: 160, placeholder: L('e.g. 6411 Salaries', 'p. ex. 6411 Salaires') },
          { k: 'max', label: L('Capacity', 'Capacité'), type: 'num', w: 120, render: function (r, i, fk) {
            if (r.type === 'cost') return h('span.muted', '—');
            return h('div.cap', A.live(function () { return A.P.resources[i]; }, 'max', 'num', { fk: fk, zero: true }), h('span.unit', r.type === 'work' ? '%' : (r.unit || L('units', 'unités'))));
          } },
          { k: 'rate', label: L('Rate', 'Taux') + ' (' + cur + ')', type: 'num', w: 110 },
          { k: 'per', label: L('Per', 'Par'), type: 'select', w: 100, options: [{ id: 'h', name: L('hour', 'heure') }, { id: 'd', name: L('day', 'jour') }, { id: 'w', name: L('week', 'semaine') }, { id: 'mo', name: L('month', 'mois') }, { id: 'u', name: L('unit', 'unité') }],
            disabled: function (r) { return r.type !== 'work'; }, lockTitle: function (r) { return r.type === 'material' ? L('Materials are priced per unit', 'Les matériaux sont tarifés à l’unité') : L('Cost items are entered as an amount on each task', 'Les postes de coût sont saisis en montant sur chaque tâche'); } },
          { k: 'perUse', label: L('Cost per use', 'Coût par utilisation'), type: 'num', w: 120 },
          { k: 'unit', label: L('Unit', 'Unité'), w: 100, placeholder: L('t, m³, kit…', 't, m³, kit…'), disabled: function (r) { return r.type !== 'material'; }, lockTitle: function () { return L('Only materials have a unit', 'Seuls les matériaux ont une unité'); } },
          { k: 'x', label: L('Tasks', 'Tâches'), ro: true, w: 60, get: function (r) { return countOf.get(r.id) || ''; } },
          { k: 'y', label: L('Cost', 'Coût'), ro: true, w: 110, get: function (r) { return costOf.get(r.id) ? A.money(costOf.get(r.id)) : ''; } }],
        rowClass: function (r) { return overIds.has(r.id) ? '.late' : ''; },
        add: function () { return A.newResource(L('New resource', 'Nouvelle ressource'), 'work'); },
        del: function (r) { A.P.assignments = A.P.assignments.filter(function (a) { return a.res !== r.id; }); },
        addLabel: L('Add resource', 'Ajouter une ressource')
      }),
      h('p.muted', L('Work resources: capacity in % (100 % = one full-time person), rate per hour, day, week or month applied to the time assigned. Materials: capacity is the quantity available for the project, rate per unit. Assign resources from the Resources column of the Gantt or in a task’s details.',
        'Ressources de travail : capacité en % (100 % = une personne à temps plein), taux par heure, jour, semaine ou mois appliqué au temps affecté. Matériaux : la capacité est la quantité disponible pour le projet, taux à l’unité. Affecter les ressources depuis la colonne Ressources du Gantt ou dans les détails d’une tâche.'))));
    if (over.length) root.appendChild(h('div.banner.warn', A.icon('warn'), L('Over-allocated: ', 'En surcharge : ') + over.map(function (o) { return o.res.name + (o.qty ? ' (' + A.fmtNum(o.peak, o.peak % 1 ? 1 : 0) + ' ' + (o.res.unit || L('units', 'unités')) + L(' assigned for ', ' affectées pour ') + A.fmtNum(o.res.max) + L(' available)', ' disponibles)') : ' (' + Math.round(o.peak) + ' % ' + L('from ', 'dès le ') + A.fmtDate(o.day) + ')'); }).join(' · ')));
    var work = P.resources.filter(function (r) { return r.type === 'work'; });
    if (!work.length) return;
    if (!work.some(function (r) { return r.id === ui.resId; })) ui.resId = (over[0] ? over[0].res : work[0]).id;
    var r = A.resById(ui.resId), per = A.periods(S, ui.resStep || 'month'), load = A.resourceLoad(S, r.id, per), cap = r.max || 100;
    var sel = h('select.in.sm', { onchange: function () { ui.resId = +sel.value; A.refresh(); } }, work.map(function (x) { return h('option', { value: x.id, selected: x.id === r.id }, x.name + (overIds.has(x.id) ? ' ⚠' : '')); }));
    var within = load.map(function (l) { return Math.min(l.peak, cap); }), excess = load.map(function (l) { return Math.max(0, l.peak - cap); });
    var chart = A.stackedBars({ labels: per.map(function (p) { return p.label; }), height: 220, title: L('Resource load', 'Charge de la ressource'),
      series: [{ name: L('Allocated, within capacity (%)', 'Affecté, dans la capacité (%)'), color: A.SERIES[0], values: within }, { name: L('Over capacity (%)', 'Au-delà de la capacité (%)'), color: A.SERIES[7], values: excess }] });
    var rows = P.assignments.filter(function (a) { return a.res === r.id; }).map(function (a) { return { a: a, n: S.info.get(a.task) }; }).filter(function (x) { return x.n; }).sort(function (x, y) { return x.n.ES - y.n.ES; });
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('Workload', 'Plan de charge')), sel, h('span.muted', L('highest allocation in each month, capacity ', 'affectation maximale de chaque mois, capacité ') + cap + ' %')),
      chart,
      h('table.data', h('thead', h('tr', h('th', L('Task', 'Tâche')), h('th', L('Start', 'Début')), h('th', L('Finish', 'Fin')), h('th.r', L('Units', 'Unités')), h('th.r', L('Work (days)', 'Travail (jours)')))),
        h('tbody', rows.length ? rows.map(function (x) {
          return h('tr', h('td', h('a', { href: '#', onclick: function (e) { e.preventDefault(); A.goToTask(x.n.id); } }, x.n.wbs + '  ' + x.n.t.name)), h('td', A.fmtDate(x.n.start)), h('td', A.fmtDate(x.n.finish)), h('td.r', x.a.units + ' %'), h('td.r', A.fmtNum(x.n.dur * x.a.units / 100, 1)));
        }) : h('tr', h('td.empty', { colspan: 5 }, L('Not assigned to any task.', 'Affectée à aucune tâche.')))))));
  };

  /* ---------- Budget & cash flow ---------- */
  function seg(cur, opts, set) {
    return h('div.seg', opts.map(function (o) { return h('button' + (cur === o[0] ? '.on' : ''), { type: 'button', onclick: function () { set(o[0]); A.refresh(); } }, o[1]); }));
  }
  A.views.finance = function (root) {
    var P = A.P, S = A.S, ui = A.ui, cur = P.currency;
    if (!P.tasks.length) { root.appendChild(h('div.empty-state', h('h3', L('No cost yet', 'Aucun coût pour le moment')), h('p', L('Enter costs in the Cost column of the Gantt.', 'Saisir les coûts dans la colonne Coût du Gantt.')))); return; }
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('Budget by component and budget line', 'Budget par composante et ligne budgétaire') + ' (' + cur + ')')),
      h('div.scroll-x', A.simpleTable(A.tableBudget(), { totalRows: 1, dash: true })),
      h('p.muted', L('A task takes the budget line of its nearest parent unless it has its own. Budget lines are defined in the Project tab.', 'Une tâche prend la ligne budgétaire de son parent le plus proche, sauf si elle a la sienne. Les lignes budgétaires sont définies dans l’onglet Projet.'))));
    var cf = A.tableCashflow(ui.cfStep, ui.cfBy), labels = cf.periods.map(function (p) { return p.label; });
    var controls = h('div.tg', seg(ui.cfStep, [['month', L('Monthly', 'Mensuel')], ['quarter', L('Quarterly', 'Trimestriel')], ['year', L('Yearly', 'Annuel')]], function (v) { ui.cfStep = v; }),
      seg(ui.cfBy, [['category', L('By budget line', 'Par ligne budgétaire')], ['component', L('By component', 'Par composante')]], function (v) { ui.cfBy = v; }));
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('Cash-flow plan', 'Plan de trésorerie') + ' (' + cur + ')'), h('span.sp'), controls),
      h('h3.ch-title', L('Planned spending per period', 'Dépenses prévues par période')),
      A.stackedBars({ labels: labels, height: 250, title: L('Planned spending per period', 'Dépenses prévues par période'), series: cf.groups.map(function (g, i) { return { name: g.label, color: A.SERIES[i % A.SERIES.length], values: g.v }; }) }),
      h('h3.ch-title', L('Cumulative', 'Cumul')),
      sCurve(ui.cfStep, 230),
      h('div.scroll-x', A.simpleTable(A.tableCashflowRows(ui.cfStep, ui.cfBy), { totalRows: 2, dash: true, cls: 'tight' })),
      h('p.muted', L('Costs are spread over each task’s working days (or placed at its start or end, as set in the task details). Contract payment schedules are managed in the Contracts tab.',
        'Les coûts sont répartis sur les jours ouvrés de chaque tâche (ou placés au début ou à la fin, selon les détails de la tâche). Les échéanciers de paiement des contrats sont gérés dans l’onglet Contrats.'))));
  };

  /* ---------- Reports ---------- */
  function dictRows() {
    var rows = [[L('Code', 'Code'), L('WBS element', 'Élément du WBS'), L('Duration', 'Durée'), L('Start', 'Début'), L('Finish', 'Fin'), L('Cost', 'Coût') + ' (' + A.P.currency + ')', A.catLabel(), L('Contract', 'Contrat')]];
    A.S.nodes.forEach(function (n) {
      if (n.t.proc && !n.t.procSum) return;
      var c = A.contractById(n.t.contract || n.t.proc), cat = A.catById(n.cat);
      rows.push([n.wbs, n.t.name, n.isMs ? '' : A.fmtDurT(n.dur, n.t), A.fmtDate(n.start), A.fmtDate(n.finish), Math.round(n.cost), cat ? cat.name : '', c ? (c.ref || '') : '']);
    });
    return rows;
  }
  A.buildReport = function () {
    var P = A.P, S = A.S, r = A.ui.report, cur = P.currency, out = h('div.report');
    function page(title, content, land) { out.appendChild(h('section.page' + (land ? '.land' : ''), h('header.rh', h('span.brand', 'Project Atlas'), h('span', P.name), h('span', A.fmtDate(P.statusDate || A.todayISO()))), h('h2', title), content)); }
    if (r.summary) {
      var crit = S.nodes.filter(function (n) { return n.crit && !n.summary && !n.isMs; }).sort(function (a, b) { return a.ES - b.ES; });
      page(L('Project summary', 'Synthèse du projet'), h('div',
        h('div.kpis', kpi(L('Start', 'Début'), A.fmtDate(S.start)), kpi(L('Finish', 'Fin'), A.fmtDate(S.finish)), kpi(L('Duration', 'Durée'), months(S.PF) + L(' months', ' mois')),
          kpi(L('Total cost', 'Coût total'), A.money(S.total), cur), kpi(L('Progress', 'Avancement'), Math.round(S.pct) + ' %'), kpi(L('Contracts', 'Contrats'), String(P.contracts.length))),
        P.client || P.financier || P.manager ? h('p', [P.client, P.financier, P.manager].filter(Boolean).join(' · ')) : null,
        h('h3', L('Critical path', 'Chemin critique')),
        A.simpleTable([[L('Code', 'Code'), L('Task', 'Tâche'), L('Duration', 'Durée'), L('Start', 'Début'), L('Finish', 'Fin')]].concat(crit.map(function (n) { return [n.wbs, n.t.name, A.fmtDurT(n.dur, n.t), A.fmtDate(n.start), A.fmtDate(n.finish)]; })), { num: false })));
    }
    if (r.wbs) page(L('Work breakdown structure', 'Structure de découpage du projet (WBS)'), h('div.fit', { html: A.wbsSVG({ dir: 'h', depth: A.ui.wbsDepth, cost: true, steps: false, fold: true, sel: null }).svg.replace(/ width="[^"]*" height="[^"]*"/, '') }), true);
    if (r.dictionary) page(L('WBS dictionary', 'Dictionnaire du WBS'), A.simpleTable(dictRows(), { num: false, cls: 'tight' }), true);
    if (r.gantt) {
      var rows = A.visibleRows(), per = 34;
      for (var i = 0; i < rows.length; i += per)
        page(L('Gantt chart', 'Diagramme de Gantt') + (rows.length > per ? ' (' + (i / per + 1) + '/' + Math.ceil(rows.length / per) + ')' : ''), h('div.fit', { html: A.ganttSVG(rows.slice(i, i + per), { base: A.ui.showBase }) }), true);
    }
    if (r.budget) page(L('Budget by component and budget line', 'Budget par composante et ligne budgétaire') + ' (' + cur + ')', A.simpleTable(A.tableBudget(), { totalRows: 1, dash: true }));
    if (r.cashflow) {
      var cf = A.tableCashflow('quarter', 'category');
      page(L('Cash-flow plan by quarter', 'Plan de trésorerie trimestriel') + ' (' + cur + ')', h('div',
        A.stackedBars({ labels: cf.periods.map(function (p) { return p.label; }), height: 240, series: cf.groups.map(function (g, i) { return { name: g.label, color: A.SERIES[i % A.SERIES.length], values: g.v }; }) }),
        A.simpleTable(A.tableCashflowRows('quarter', 'category'), { totalRows: 2, dash: true, cls: 'tight' })), true);
    }
    if (r.procurement && P.contracts.length) {
      var name = function (list, id) { var o = list.find(function (x) { return x.id === id; }); return o ? o.name : ''; };
      page(L('Procurement plan', 'Plan de passation des marchés'), A.simpleTable([[L('Ref.', 'Réf.'), L('Contract', 'Contrat'), L('Category', 'Catégorie'), L('Estimate', 'Estimation') + ' (' + cur + ')', L('Method', 'Méthode'), L('Review', 'Revue'), L('Contract type', 'Type de contrat'), L('Launch', 'Lancement'), L('Signature', 'Signature'), L('Start', 'Début'), L('End', 'Fin')]]
        .concat(P.contracts.map(function (c) {
          var o = A.contractInfo(c);
          return [c.ref, c.title, name(A.pcats(), c.pcat), A.money(c.estimate), A.methodShort(A.effMethod(c)), A.effReview(c) === 'prior' ? L('Prior', 'A priori') : L('Post', 'A posteriori'), name(A.ctypes(), c.ctype), A.fmtDate(o.launch), c.sign ? A.fmtDate(c.sign) : A.fmtDate(o.signPlan), A.fmtDate(o.start), A.fmtDate(o.revEnd)];
        })), { num: false, cls: 'tight' }), true);
    }
    if (r.contracts && P.contracts.length) {
      var al = A.allAlerts();
      page(L('Contract status', 'Suivi des contrats') + ' (' + cur + ')', h('div', A.simpleTable([[L('Ref.', 'Réf.'), L('Contract', 'Contrat'), L('Contractor', 'Titulaire'), L('Original', 'Initial'), L('Revised', 'Révisé'), L('Paid', 'Payé'), L('Balance', 'Solde'), L('End', 'Fin'), L('Revised end', 'Fin révisée'), L('Progress', 'Avancement'), L('Status', 'Statut')]]
        .concat(P.contracts.map(function (c) {
          var o = A.contractInfo(c), st = A.cstatuses().find(function (x) { return x.id === c.status; });
          return [c.ref, c.title, c.contractor || '—', A.money(o.base), A.money(o.revised), A.money(o.paid), A.money(o.balance), A.fmtDate(o.end), A.fmtDate(o.revEnd), Math.round(o.pct) + ' %', st ? st.name : ''];
        })), { num: false, cls: 'tight' }),
        al.length ? h('div', h('h3', L('Alerts', 'Alertes')), h('ul', al.map(function (a) { return h('li', (a.contract.ref || a.contract.title) + ' — ' + a.text); }))) : null), true);
    }
    if (r.tree && A.tree.get().nodes.length) {
      page(L('Problem tree', 'Arbre à problèmes'), h('div.fit', { html: A.treeSVG(false).svg.replace(/ width="[^"]*" height="[^"]*"/, '') }), true);
      if (A.tree.summary().withGoal) page(L('Objectives tree', 'Arbre des objectifs'), h('div.fit', { html: A.treeSVG(true).svg.replace(/ width="[^"]*" height="[^"]*"/, '') }), true);
      page(L('Problem and objectives analysis', 'Analyse des problèmes et des objectifs'), A.simpleTable(A.tree.table(), { num: false, cls: 'tight wrap' }), true);
    }
    if (r.forms && P.contracts.length) {
      P.contracts.forEach(function (c) { if (r.contractForm && r.contractForm !== 'all' && r.contractForm !== c.id) return; page(L('Contract planning form — ', 'Formulaire de planification du contrat — ') + (c.ref ? c.ref + ' · ' : '') + c.title, A.contractFormPage(c)); });
    }
    if (r.definition && ((P.results || []).length || (P.definition && (P.definition.goal || P.definition.problem)))) {
      var d = A.pm.definition(), defRows = [[L('Problem or need', 'Problème ou besoin'), d.problem], [L('Goal (impact)', 'Finalité (impact)'), d.goal], [L('Beneficiaries', 'Bénéficiaires'), d.beneficiaries], [L('Scope', 'Périmètre'), d.scope], [L('Out of scope', 'Hors périmètre'), d.exclusions], [L('Success criteria', 'Critères de succès'), d.success], [L('Constraints', 'Contraintes'), d.constraints]].filter(function (x) { return x[1]; });
      page(L('Project definition', 'Définition du projet'), h('div', defRows.length ? h('table.data.deftab', h('tbody', defRows.map(function (x) { return h('tr', h('th', x[0]), h('td', x[1])); }))) : null, h('h3', L('Results chain', 'Chaîne de résultats')), A.resultsChain()));
      if ((P.results || []).length) {
        var lf = [[L('Level', 'Niveau'), L('Narrative summary', 'Résumé narratif'), L('Indicators', 'Indicateurs'), L('Means of verification', 'Moyens de vérification'), L('Critical assumptions', 'Hypothèses critiques')]];
        A.pm.sortedResults().forEach(function (x) { lf.push([A.pm.levelName(x.level), x.text, x.indicators.map(function (i) { return '• ' + i.text + (i.target ? ' (' + L('target ', 'cible ') + i.target + (i.unit ? ' ' + i.unit : '') + ')' : ''); }).join('\n'), x.indicators.map(function (i) { return i.source ? '• ' + i.source : ''; }).filter(Boolean).join('\n'), x.assumptions]); });
        page(L('Logical framework', 'Cadre logique'), A.simpleTable(lf, { num: false, cls: 'wrap' }), true);
        page(L('Results framework and indicators', 'Cadre de résultats et indicateurs'), A.simpleTable(A.pm.tables().results, { num: false, cls: 'tight' }), true);
      }
      if ((P.kpis || []).length) page(L('Key performance indicators', 'Indicateurs clés de performance'), A.simpleTable(A.pm.tables().kpis, { num: false, cls: 'tight' }), true);
    }
    if (r.stakeholders && (P.stakeholders || []).length) {
      page(L('Stakeholder analysis', 'Analyse des parties prenantes'), h('div', h('div.fit', { html: A.stakeholderMatrixSVG() }), h('ol.sh-legend', P.stakeholders.map(function (s) { return h('li', s.name); }))), true);
      page(L('Stakeholder analysis grid', 'Grille d’analyse des parties prenantes'), A.simpleTable(A.pm.tables().stakeholders.map(function (row) { return row.slice(0, 13); }), { num: false, cls: 'tight wrap' }), true);
      page(L('Engagement and advocacy sheets', 'Fiches d’engagement et de plaidoyer'), h('div.adv', P.stakeholders.map(function (s, i) { return A.advocacyCard(s, i, false); })), true);
      page(L('Communication plan', 'Plan de communication'), A.simpleTable([[L('Who?', 'Qui ?'), L('Approach', 'Approche'), L('What? Information needs', 'Quoi ? Besoins d’information'), L('How? Means', 'Comment ? Moyens'), L('When? Frequency', 'Quand ? Fréquence'), L('Person in charge', 'Responsable')]]
        .concat(P.stakeholders.map(function (s) { return [s.name, (A.pm.strategies().find(function (x) { return x.id === A.pm.strategyOf(s); }) || {}).name, s.info, s.means, s.freq, s.owner]; })), { num: false, cls: 'wrap' }), true);
    }
    if (r.risks && (P.risks || []).length) {
      var rsum = A.pm.riskSummary();
      page(L('Risk register', 'Registre des risques'), h('div', h('div.kpis', A.kpi(L('Active risks', 'Risques actifs'), String(rsum.open)), A.kpi(L('Very high / high', 'Très élevé / élevé'), String(rsum.byBand.vh + rsum.byBand.h)), A.kpi(L('Contingency reserve', 'Réserve pour aléas'), A.money(rsum.reserve), cur), A.kpi(L('Open issues', 'Problèmes ouverts'), String(rsum.issuesOpen))),
        h('div.rm-wrap', h('div', { html: A.riskMatrixSVG() }), A.simpleTable(A.pm.tables().risks.map(function (row) { return [row[0], row[3], row[4], row[5], row[6], row[8], row[10], row[18]]; }), { num: false, cls: 'tight wrap' }))), true);
      if (A.pm.tables().actions.length > 1) page(L('Risk response control plan', 'Plan de contrôle des réponses aux risques'), A.simpleTable(A.pm.tables().actions, { num: false, cls: 'tight wrap' }), true);
      if ((P.issues || []).length) page(L('Issue log', 'Journal des problèmes'), A.simpleTable(A.pm.tables().issues, { num: false, cls: 'tight wrap' }), true);
    }
    if (r.evm && (P.statuses || []).length) {
      var ss = A.evm.sorted(), ms = ss.map(function (s) { return A.evm.metrics(S, s); }), sel = ms.find(function (m) { return m.st.date === A.ui.evmSel; }) || ms[ms.length - 1];
      page(L('Earned value at ', 'Valeur acquise au ') + A.fmtDate(sel.day) + ' (' + cur + ')', h('div', A.evmKpis(S, sel), A.evmChartS(S, ms, sel)), true);
      page(L('Earned value — summary by status date', 'Valeur acquise — synthèse par date d’état') + ' (' + cur + ')', A.evmSummaryCard(ms), true);
      if (sel.st.report) page(L('Status report at ', 'Rapport d’état au ') + A.fmtDate(sel.day), A.statusReportPage(sel.st, S));
    }
    if (!out.children.length) out.appendChild(h('p.muted.pad', L('Tick at least one section.', 'Cocher au moins une section.')));
    return out;
  };
  A.views.reports = function (root) {
    var r = A.ui.report;
    var opts = [['summary', L('Project summary', 'Synthèse du projet')], ['wbs', L('WBS diagram', 'Diagramme WBS')], ['dictionary', L('WBS dictionary', 'Dictionnaire du WBS')], ['gantt', L('Gantt chart', 'Diagramme de Gantt')],
      ['budget', L('Budget', 'Budget')], ['cashflow', L('Cash-flow plan', 'Plan de trésorerie')], ['procurement', L('Procurement plan', 'Plan de passation')], ['contracts', L('Contract status', 'Suivi des contrats')], ['forms', L('Contract planning forms', 'Formulaires de planification des contrats')], ['evm', L('Earned value', 'Valeur acquise')], ['tree', L('Problem tree', 'Arbre à problèmes')], ['definition', L('Definition & logframe', 'Définition et cadre logique')], ['stakeholders', L('Stakeholders', 'Parties prenantes')], ['risks', L('Risks & issues', 'Risques et problèmes')]];
    root.appendChild(h('div.toolbar.noprint',
      h('div.tg', A.btn('print', L('Print or save as PDF', 'Imprimer ou enregistrer en PDF'), function () { if (!A.blocked()) window.print(); }, { primary: true })),
      h('div.tg', opts.map(function (o) { return h('label.chk', h('input', { type: 'checkbox', checked: r[o[0]], onchange: function (e) { r[o[0]] = e.target.checked; A.refresh(); } }), o[1]); }),
        r.forms && A.P.contracts.length ? h('select.in.sm', { title: L('Which contract forms to print', 'Formulaires à imprimer'), onchange: function (e) { r.contractForm = e.target.value === 'all' ? 'all' : +e.target.value; A.refresh(); } },
          h('option', { value: 'all', selected: !r.contractForm || r.contractForm === 'all' }, L('All contracts', 'Tous les contrats')), A.P.contracts.map(function (c) { return h('option', { value: c.id, selected: r.contractForm === c.id }, (c.ref ? c.ref + ' · ' : '') + c.title); })) : null),
      h('div.tg', A.btn('down2', 'Excel', function () { A.exportXLSX(); }), A.btn('down2', 'CSV', function () { A.download(A.fileName('.csv'), A.toCSV(A.tableTasks()), 'text/csv'); }, { title: L('Task list as CSV', 'Liste des tâches en CSV') }))));
    root.appendChild(h('p.muted.pad.noprint', L('Preview of the printed report. The Gantt chart follows what is folded or unfolded in the Gantt tab. In the print dialog choose “Save as PDF” to get a PDF file.',
      'Aperçu du rapport imprimé. Le Gantt suit ce qui est réduit ou développé dans l’onglet Gantt. Dans la boîte d’impression, choisir « Enregistrer au format PDF » pour obtenir un fichier PDF.')));
    root.appendChild(A.buildReport());
  };

  /* ---------- Project settings ---------- */
  function currencySel() {
    var cur = A.P.currency || '', list = A.CURRENCIES.slice(); if (cur && list.indexOf(cur) < 0) list.unshift(cur);
    var sel = h('select.in', { 'data-fk': 'p:currency', onchange: function () {
      if (sel.value !== '__other') { A.commitLater(function () { A.P.currency = sel.value; }); return; }
      A.promptText(L('Currency or unit of cost', 'Devise ou unité de coût'), cur, function (v) { if (v) A.edit(function () { A.P.currency = v; }); else A.refresh(); });
    } }, list.map(function (c) { return h('option', { value: c, selected: c === cur }, c); }), h('option', { value: '__other' }, L('Other…', 'Autre…')));
    return sel;
  }
  function projCommon() {
    var g = function () { return A.P; };
    return { P: A.P, F: A.field, I: function (k, type, opts) { return A.live(g, k, type, Object.assign({ fk: 'p:' + k }, opts || {})); },
      C: function (k, type, opts) { return A.live(function () { return A.P.calendar; }, k, type, Object.assign({ fk: 'cal:' + k }, opts || {})); } };
  }
  A.views.project = function (root) {
    var o = projCommon(), P = o.P, F = o.F, I = o.I, S = A.S;
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('General information', 'Informations générales'))),
      h('div.form',
        h('div.cols4', F(L('Project name', 'Nom du projet'), I('name'), null, 'span2'), F(L('Project manager', 'Chef de projet'), I('manager')), F(L('WBS code of the project', 'Code WBS du projet'), I('wbsPrefix'), L('“1” gives 1.1, 1.2…; empty gives 1, 2…', '« 1 » donne 1.1, 1.2… ; vide donne 1, 2…'))),
        h('div.cols4', F(L('Client / executing agency', 'Maître d’ouvrage / agence d’exécution'), I('client'), null, 'span2'), F(L('Financing', 'Financement'), I('financier')), h('div')))));
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('At a glance', 'En bref')), h('span.muted', L('computed from the plan', 'calculé d’après le plan'))),
      h('div.kpis.small', A.kpi(L('Start', 'Début'), A.fmtDate(S.start), ''), A.kpi(L('Finish', 'Fin'), A.fmtDate(S.finish), A.fmtNum(S.PF / P.calendar.daysPerMonth, 1).replace(/[.,]0$/, '') + L(' months', ' mois')),
        A.kpi(L('Total cost', 'Coût total'), A.money(S.total), P.currency), A.kpi(L('Tasks', 'Tâches'), String(P.tasks.length), S.nodes.filter(function (n) { return !n.parent; }).length + L(' components', ' composantes')),
        A.kpi(L('Contracts', 'Contrats'), String(P.contracts.length), ''), A.kpi(L('Resources', 'Ressources'), String(P.resources.length), '')),
      h('p.muted', L('Dates, working days and holidays are under “Time-related definitions”; currency, budget lines and procurement thresholds under “Budget-related definitions”; online sharing, files and examples under “Sharing & data”.',
        'Dates, jours ouvrés et fériés sont sous « Définitions liées au temps » ; devise, lignes budgétaires et seuils de passation sous « Définitions liées au budget » ; partage en ligne, fichiers et exemples sous « Partage et données ».'))));
  };
  A.views['proj-time'] = function (root) {
    var o = projCommon(), P = o.P, F = o.F, I = o.I, C = o.C;
    var dn = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return new Date(Date.UTC(2023, 0, 1 + i)).toLocaleDateString(A.locale(), { weekday: 'short', timeZone: 'UTC' }); });
    var warn = P.calendar.daysPerWeek !== P.calendar.workDays.length;
    if (warn) root.appendChild(h('div.banner.warn', A.icon('warn'), L('“Days per week” differs from the number of working days ticked: durations typed in weeks will not match calendar weeks.', '« Jours par semaine » diffère du nombre de jours ouvrés cochés : les durées saisies en semaines ne correspondront pas aux semaines du calendrier.')));
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('Dates', 'Dates'))),
      h('div.form', h('div.cols4', F(L('Start date', 'Date de début'), I('start', 'date')), F(L('Status date', 'Date d’état'), I('statusDate', 'date'), L('for progress and alerts; today if empty', 'pour l’avancement et les alertes ; aujourd’hui si vide')),
        F(L('Durations shown in', 'Durées affichées en'), I('durUnit', 'select', { options: [{ id: 'auto', name: L('the unit typed for each task', 'l’unité saisie pour chaque tâche') }, { id: 'd', name: L('days', 'jours') }, { id: 'w', name: L('weeks', 'semaines') }, { id: 'mo', name: L('months', 'mois') }] }), L('in the Gantt, the WBS and the reports', 'dans le Gantt, le WBS et les rapports')), h('div')))));
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('Working time', 'Temps de travail'))),
      h('div.form',
        h('div.field', h('span.lbl', L('Working days', 'Jours ouvrés')), h('div.days', [1, 2, 3, 4, 5, 6, 0].map(function (d) {
          return h('label.chk', h('input', { type: 'checkbox', checked: P.calendar.workDays.indexOf(d) >= 0, onchange: function (e) {
            var on = e.target.checked; A.edit(function () { var w = A.P.calendar.workDays.filter(function (x) { return x !== d; }); if (on) w.push(d); if (!w.length) return false; A.P.calendar.workDays = w.sort(); });
          } }), dn[d]);
        }))),
        h('div.cols4', F(L('Hours per day', 'Heures par jour'), C('hoursPerDay', 'num')), F(L('Days per week', 'Jours par semaine'), C('daysPerWeek', 'num'), L('1 week of duration', '1 semaine de durée')), F(L('Days per month', 'Jours par mois'), C('daysPerMonth', 'num'), L('1 month of duration = 20 working days, as in MS Project', '1 mois de durée = 20 jours ouvrés, comme dans MS Project')), h('div')))));
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('Holidays and non-working periods', 'Jours fériés et périodes non travaillées'))),
      A.listEditor({ id: 'hol', rows: function () { return A.P.calendar.holidays; },
        cols: [{ k: 'name', label: L('Name', 'Nom') }, { k: 'from', label: L('From', 'Du'), type: 'date', w: 170 }, { k: 'to', label: L('To (included)', 'Au (inclus)'), type: 'date', w: 170 }],
        add: function () { return { name: L('Holiday', 'Jour férié'), from: A.P.start, to: A.P.start }; }, addLabel: L('Add holiday', 'Ajouter un jour férié'), empty: L('No holiday defined.', 'Aucun jour férié défini.') })));
  };
  A.views['proj-budget'] = function (root) {
    var o = projCommon(), F = o.F, I = o.I;
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('Currency and forecasting', 'Devise et prévisions'))),
      h('div.form', h('div.cols4', F(L('Currency', 'Devise'), currencySel()),
        F(L('Earned value forecast (EAC)', 'Prévision de la valeur acquise (EAC)'), I('eacMethod', 'select', { options: [{ id: 'cpi', name: 'EAC = AC + (BAC − EV) / CPI' }, { id: 'budget', name: 'EAC = AC + (BAC − EV)' }, { id: 'spicpi', name: 'EAC = AC + (BAC − EV) / (CPI × SPI)' }] }), null, 'span2'), h('div')))));
    root.appendChild(h('div.card', h('div.card-head', h('h2', A.catLabel(true)), h('span.muted', L('as in the financing agreement or the budget', 'comme dans l’accord de financement ou le budget'))),
      A.listEditor({ id: 'cat', rows: function () { return A.P.categories; }, cols: [{ k: 'name', label: A.catLabel() }],
        add: function () { return { id: A.uid(), name: L('New budget line', 'Nouvelle ligne budgétaire') }; }, del: function (c) { A.P.tasks.forEach(function (t) { if (t.cat === c.id) t.cat = 0; }); }, addLabel: L('Add budget line', 'Ajouter une ligne budgétaire') })));
    root.appendChild(A.thresholdsCard(false));
  };
  A.views['proj-sharing'] = function (root) {
    root.appendChild(A.cloud.settingsCard());
    root.appendChild(h('div.card', h('div.card-head', h('h2', L('Files and examples', 'Fichiers et exemples'))),
      h('div.list-bar', A.btn('save', L('Save to a file', 'Enregistrer dans un fichier'), A.fileSave), A.btn('open', L('Open a file…', 'Ouvrir un fichier…'), A.fileOpen), A.btn('down2', L('Export MS Project XML', 'Exporter en XML MS Project'), A.exportXML), A.btn('down2', L('Export to Excel', 'Exporter vers Excel'), A.exportXLSX),
        A.btn('up2', L('Import tasks from Excel / CSV…', 'Importer des tâches Excel / CSV…'), A.importSheet)),
      h('div.list-bar', A.btn('book', L('Load the example: Azuriya Health Project', 'Charger l’exemple : Projet Santé Azuriya'), A.loadExample), A.btn('book', L('Load the example: Project ABCDE', 'Charger l’exemple : Projet ABCDE'), A.loadABCDE), A.btn('file', L('New project', 'Nouveau projet'), A.fileNew)),
      h('p.muted', L('Your work is kept automatically in this browser. A file is the way to keep a copy or hand it over; online sharing is the way to work with others.', 'Votre travail est conservé automatiquement dans ce navigateur. Un fichier permet d’en garder une copie ou de le transmettre ; le partage en ligne permet de travailler à plusieurs.'))));
  };
})();
