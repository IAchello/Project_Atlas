/* Project Atlas — procurement planning and contract management logic (no DOM). */
var A = globalThis.A = globalThis.A || {};

/* ---------- reference lists ---------- */
A.pcats = function () {
  return [
    { id: 'works', name: A.L('Works', 'Travaux') },
    { id: 'goods', name: A.L('Goods', 'Biens / fournitures') },
    { id: 'nonconsult', name: A.L('Non-consulting services', 'Services autres que consultants') },
    { id: 'firm', name: A.L('Consulting firm', 'Firme de consultants') },
    { id: 'indiv', name: A.L('Individual consultant', 'Consultant individuel') }
  ];
};
A.ctypes = function () {
  return [
    { id: 'lump', name: A.L('Lump sum', 'Forfait') },
    { id: 'unit', name: A.L('Unit prices', 'Prix unitaires') },
    { id: 'time', name: A.L('Time-based', 'Temps passé') },
    { id: 'hybrid', name: A.L('Time-based / lump sum hybrid', 'Hybride temps passé / forfait') },
    { id: 'turnkey', name: A.L('Turnkey', 'Clé en main') },
    { id: 'reimb', name: A.L('Cost reimbursable', 'Dépenses contrôlées') },
    { id: 'framework', name: A.L('Framework agreement', 'Accord-cadre') }
  ];
};
A.cstatuses = function () {
  return [
    { id: 'planned', name: A.L('Planned', 'Planifié') },
    { id: 'procurement', name: A.L('In procurement', 'En passation') },
    { id: 'signed', name: A.L('Signed', 'Signé') },
    { id: 'ongoing', name: A.L('In progress', 'En cours') },
    { id: 'completed', name: A.L('Completed', 'Terminé') },
    { id: 'terminated', name: A.L('Terminated', 'Résilié') }
  ];
};
/* procurement methods. steps: [english, french, weight, only when prior review] */
/* Procurement and selection methods, after the World Bank Procurement Regulations for IPF Borrowers (7th edition, September 2025).
   Each step: [English, French, indicative duration in calendar weeks, true when the step is a donor review (dropped under post review)]. */
var NO = true;
function bid(doc, bidw, evalw, sign, what) {
  var d = what === 'rfp' ? ['Prepare the request for proposals', 'Préparation de la demande de propositions'] : ['Prepare the bidding documents', "Préparation du dossier d'appel d'offres"];
  var b = what === 'rfp' ? ['Advertisement and preparation of proposals', 'Publication et préparation des propositions'] : ['Advertisement and preparation of bids', 'Publication et préparation des offres'];
  var e = what === 'rfp' ? ['Evaluation of proposals (rated criteria)', 'Évaluation des propositions (critères notés)'] : ['Bid opening and evaluation', 'Ouverture et évaluation des offres'];
  return [[d[0], d[1], doc[0]], ['Donor review of the documents', 'Revue des documents par le bailleur', doc[1], NO], [b[0], b[1], bidw], [e[0], e[1], evalw[0]],
    ['Donor review of the evaluation report', "Revue du rapport d'évaluation par le bailleur", evalw[1], NO], ['Notification of intention to award and standstill', "Notification de l'intention d'attribution et délai d'attente", 2], ['Contract award and signature', 'Attribution et signature du contrat', sign]];
}
var PQ_I = [['Prepare the prequalification documents', 'Préparation du dossier de préqualification', 3], ['Donor review of the prequalification documents', 'Revue du dossier de préqualification par le bailleur', 2, NO], ['Advertisement and preparation of applications', 'Publication et préparation des candidatures', 6],
  ['Evaluation of applications', 'Évaluation des candidatures', 3], ['Donor review of the prequalification report', 'Revue du rapport de préqualification par le bailleur', 2, NO], ['Notification of prequalified applicants', 'Notification des candidats préqualifiés', 1]];
var RFB_AFTER_PQ = [['Finalise the bidding documents', "Finalisation du dossier d'appel d'offres", 1], ['Donor review of the documents', 'Revue des documents par le bailleur', 1, NO], ['Preparation of bids by prequalified firms', 'Préparation des offres par les entreprises préqualifiées', 6], ['Bid opening and evaluation', 'Ouverture et évaluation des offres', 3],
  ['Donor review of the evaluation report', "Revue du rapport d'évaluation par le bailleur", 2, NO], ['Notification of intention to award and standstill', "Notification de l'intention d'attribution et délai d'attente", 2], ['Contract award and signature', 'Attribution et signature du contrat', 3]];
var RFP_2S = [['Prepare the initial selection documents', 'Préparation du dossier de sélection initiale', 3], ['Donor review of the initial selection documents', 'Revue du dossier de sélection initiale par le bailleur', 2, NO], ['Advertisement and preparation of applications', 'Publication et préparation des candidatures', 6],
  ['Evaluation of applications', 'Évaluation des candidatures', 4], ['Donor review of the initial selection report', 'Revue du rapport de sélection initiale par le bailleur', 2, NO], ['Notification of initially selected applicants', 'Notification des candidats retenus', 1],
  ['Finalise the request for proposals', 'Finalisation de la demande de propositions', 2], ['Donor review of the request for proposals', 'Revue de la demande de propositions par le bailleur', 2, NO], ['First-stage technical proposals', 'Propositions techniques de première étape', 8],
  ['First-stage evaluation and clarifications', 'Évaluation de première étape et clarifications', 5], ['Second-stage proposals', 'Propositions de deuxième étape', 6], ['Evaluation of second-stage proposals', 'Évaluation des propositions de deuxième étape', 4],
  ['Donor review of the evaluation report', "Revue du rapport d'évaluation par le bailleur", 3, NO], ['Notification of intention to award and standstill', "Notification de l'intention d'attribution et délai d'attente", 2], ['Contract award and signature', 'Attribution et signature du contrat', 3]];
var RFQ = [['Prepare the request for quotations', 'Préparation de la demande de cotations', 1], ['Quotation period', 'Délai de remise des cotations', 2], ['Evaluation of quotations', 'Évaluation des cotations', 1], ['Purchase order or contract signature', 'Bon de commande ou signature du contrat', 1]];
var DIRECT = [['Justification and specifications', 'Justification et spécifications', 2], ['Donor review of the justification', 'Revue de la justification par le bailleur', 2, NO], ['Proposal and negotiation', 'Proposition et négociation', 2], ['Contract signature', 'Signature du contrat', 2]];
function shortlist(tor, reoi, evalw, rev) {
  return [['Terms of reference and request for expressions of interest', "Termes de référence et appel à manifestations d'intérêt", tor], ['Expression of interest period', "Délai de manifestation d'intérêt", reoi], ['Evaluation of expressions of interest and shortlist', "Évaluation des manifestations d'intérêt et liste restreinte", evalw],
    ['Donor review of the shortlist and the request for proposals', 'Revue de la liste restreinte et de la demande de propositions par le bailleur', rev, NO]];
}
function consult(sl, prop, tech, rev, fin, stand, neg) {
  var out = sl.concat([['Preparation of proposals', 'Préparation des propositions', prop], ['Technical evaluation', 'Évaluation technique', tech], ['Donor review of the technical evaluation', "Revue de l'évaluation technique par le bailleur", rev, NO]]);
  if (fin) out.push(['Financial opening and final evaluation', 'Ouverture financière et évaluation finale', fin]);
  return out.concat([['Notification of intention to award and standstill', "Notification de l'intention d'attribution et délai d'attente", stand], ['Negotiations', 'Négociations', neg], ['Donor review of the draft contract', 'Revue du projet de contrat par le bailleur', 1, NO], ['Contract signature', 'Signature du contrat', 1]]);
}
var SL_I = shortlist(3, 2, 2, 2), SL_N = shortlist(2, 2, 1, 1);
var CQS = [['Terms of reference and request for expressions of interest', "Termes de référence et appel à manifestations d'intérêt", 2], ['Expression of interest period', "Délai de manifestation d'intérêt", 2], ['Comparison of qualifications', 'Comparaison des qualifications', 1], ['Donor review of the selection', 'Revue de la sélection par le bailleur', 1, NO],
  ['Proposal of the selected firm', 'Proposition du cabinet retenu', 2], ['Evaluation and negotiation', 'Évaluation et négociation', 2], ['Contract signature', 'Signature du contrat', 1]];
var CDS = [['Justification and terms of reference', 'Justification et termes de référence', 1], ['Donor review of the justification', 'Revue de la justification par le bailleur', 2, NO], ['Proposal of the firm', 'Proposition du cabinet', 2], ['Negotiation', 'Négociation', 1], ['Contract signature', 'Signature du contrat', 1]];
var IND_O = [['Terms of reference and advertisement', 'Termes de référence et publication', 1], ['Application period', 'Délai de candidature', 2], ['Comparison of qualifications', 'Comparaison des qualifications', 1], ['Donor review of the selection', 'Revue de la sélection par le bailleur', 1, NO], ['Negotiation and contract signature', 'Négociation et signature du contrat', 1]];
var IND_L = [['Terms of reference and invitation of at least three candidates', "Termes de référence et invitation d'au moins trois candidats", 1], ['Application period', 'Délai de candidature', 1], ['Comparison of qualifications', 'Comparaison des qualifications', 1], ['Donor review of the selection', 'Revue de la sélection par le bailleur', 1, NO], ['Negotiation and contract signature', 'Négociation et signature du contrat', 1]];
var IND_D = [['Terms of reference and justification', 'Termes de référence et justification', 1], ['Donor review of the justification', 'Revue de la justification par le bailleur', 1, NO], ['Negotiation and contract signature', 'Négociation et signature du contrat', 1]];
var GW = ['works', 'goods', 'nonconsult'];
A.METHODS = [
  { id: 'RFB', short: ['RFB-I', 'AOI'], en: 'Request for bids, international open competition', fr: "Appel d'offres international ouvert", for: GW, steps: bid([5, 2], 7, [4, 2], 3), alt: { goods: bid([3, 2], 6, [3, 2], 2), nonconsult: bid([3, 2], 6, [3, 2], 2) },
    use: ['Large or complex contracts likely to interest foreign firms. Default above the international threshold.', "Marchés importants ou complexes susceptibles d'intéresser des entreprises étrangères. Méthode par défaut au-dessus du seuil international."] },
  { id: 'RFBN', short: ['RFB-N', 'AON'], en: 'Request for bids, national open competition', fr: "Appel d'offres national ouvert", for: GW, steps: bid([3, 2], 5, [3, 2], 3),
    use: ['Contracts unlikely to interest foreign firms, advertised in the national press and portal.', "Marchés peu susceptibles d'intéresser des entreprises étrangères, publiés au niveau national."] },
  { id: 'RFBPQ', short: ['RFB+PQ', 'AOI+PQ'], en: 'Request for bids with prequalification', fr: "Appel d'offres avec préqualification", for: GW, steps: PQ_I.concat(RFB_AFTER_PQ),
    use: ['Large or complex works: only firms with proven capacity are invited to bid.', 'Travaux importants ou complexes : seules les entreprises à la capacité démontrée sont invitées à soumissionner.'] },
  { id: 'RFP', short: ['RFP', 'DP'], en: 'Request for proposals, single stage with rated criteria', fr: 'Demande de propositions, une étape avec critères notés', for: GW, steps: bid([7, 3], 9, [5, 3], 4, 'rfp'),
    use: ['When the solution is left to the proposers and quality is scored together with the price.', 'Lorsque la solution est laissée aux proposants et que la qualité est notée avec le prix.'] },
  { id: 'RFP2', short: ['RFP-2S', 'DP-2E'], en: 'Request for proposals, two stages after initial selection', fr: 'Demande de propositions, deux étapes après sélection initiale', for: GW, steps: RFP_2S,
    use: ['Complex plants, information systems or design-build contracts whose requirements are refined with the proposers.', 'Installations complexes, systèmes d’information ou conception-réalisation dont les exigences sont affinées avec les proposants.'] },
  { id: 'LIM', short: ['LC', 'CR'], en: 'Limited competition, by invitation', fr: 'Concurrence restreinte, sur invitation', for: GW, steps: bid([3, 2], 4, [2, 2], 2),
    use: ['Only a limited number of firms can deliver, or other exceptional reasons justify no advertisement.', "Seul un nombre limité d'entreprises peut livrer, ou d'autres raisons exceptionnelles justifient l'absence de publicité."] },
  { id: 'RFQ', short: ['RFQ', 'DC'], en: 'Request for quotations', fr: 'Demande de cotations', for: GW, steps: RFQ,
    use: ['Small value, off-the-shelf goods, standard commodities or simple works: compare at least three quotations.', 'Faible montant, fournitures disponibles sur étagère ou travaux simples : comparer au moins trois cotations.'] },
  { id: 'DIR', short: ['DS', 'SD'], en: 'Direct selection', fr: 'Sélection directe', for: GW, steps: DIRECT,
    use: ['One firm only: extension of an existing contract, sole source, emergency. Must be justified.', "Une seule entreprise : extension d'un marché existant, source unique, urgence. À justifier."] },
  { id: 'QCBS', short: ['QCBS', 'SFQC'], en: 'Quality- and cost-based selection', fr: 'Sélection fondée sur la qualité et le coût', for: ['firm'], steps: consult(SL_I, 5, 3, 2, 1, 2, 2),
    use: ['Default method for consulting firms: shortlist of 5 to 8 firms, quality and cost both scored.', 'Méthode par défaut pour les cabinets : liste restreinte de 5 à 8 cabinets, qualité et coût notés.'] },
  { id: 'QCBSN', short: ['QCBS-N', 'SFQC-N'], en: 'Quality- and cost-based selection, national shortlist', fr: 'Sélection fondée sur la qualité et le coût, liste restreinte nationale', for: ['firm'], steps: consult(SL_N, 4, 2, 1, 1, 2, 1),
    use: ['Same method with national advertisement and a shortlist of national firms.', 'Même méthode avec publicité nationale et liste restreinte de cabinets nationaux.'] },
  { id: 'QBS', short: ['QBS', 'SFQ'], en: 'Quality-based selection', fr: 'Sélection fondée sur la qualité', for: ['firm'], steps: consult(SL_I, 5, 3, 2, 0, 2, 2),
    use: ['Complex or highly specialised assignments where quality is paramount: only the best technical proposal is negotiated.', 'Missions complexes ou très spécialisées où la qualité prime : seule la meilleure proposition technique est négociée.'] },
  { id: 'FBS', short: ['FBS', 'SBD'], en: 'Fixed-budget selection', fr: 'Sélection dans le cadre d’un budget déterminé', for: ['firm'], steps: consult(SL_I, 5, 2, 2, 1, 2, 2),
    use: ['Simple, precisely defined assignment with a fixed budget: best technical proposal within the budget.', 'Mission simple et bien définie avec un budget fixe : meilleure proposition technique dans le budget.'] },
  { id: 'LCS', short: ['LCS', 'SMC'], en: 'Least-cost selection', fr: 'Sélection au moindre coût', for: ['firm'], steps: consult(SL_I, 5, 2, 2, 1, 2, 2),
    use: ['Standard or routine assignments (audits, simple designs): lowest price among proposals above the minimum quality score.', 'Missions standard ou courantes (audits, études simples) : prix le plus bas parmi les propositions au-dessus de la note minimale.'] },
  { id: 'CQS', short: ['CQS', 'SQC'], en: "Consultant's qualification-based selection", fr: 'Sélection fondée sur les qualifications du consultant', for: ['firm'], steps: CQS,
    use: ['Small assignments: no shortlist, the best qualified firm is invited to submit a proposal.', 'Petites missions : pas de liste restreinte, le cabinet le mieux qualifié est invité à remettre une proposition.'] },
  { id: 'CDS', short: ['CDS', 'SD'], en: 'Direct selection of a consulting firm', fr: "Sélection directe d'un cabinet", for: ['firm'], steps: CDS,
    use: ['Continuation of previous work, sole qualified firm or emergency. Must be justified.', 'Suite de travaux antérieurs, seul cabinet qualifié ou urgence. À justifier.'] },
  { id: 'ICS', short: ['IC-O', 'CI-O'], en: 'Individual consultant, open competitive selection', fr: 'Consultant individuel, sélection concurrentielle ouverte', for: ['indiv'], steps: IND_O,
    use: ['Default for individual consultants: advertisement, comparison of qualifications.', 'Méthode par défaut pour les consultants individuels : publicité, comparaison des qualifications.'] },
  { id: 'ILS', short: ['IC-L', 'CI-R'], en: 'Individual consultant, limited competitive selection', fr: 'Consultant individuel, sélection concurrentielle restreinte', for: ['indiv'], steps: IND_L,
    use: ['When qualified individuals are already known: invite at least three.', 'Lorsque des personnes qualifiées sont déjà connues : en inviter au moins trois.'] },
  { id: 'IDS', short: ['IC-D', 'CI-D'], en: 'Individual consultant, direct selection', fr: 'Consultant individuel, sélection directe', for: ['indiv'], steps: IND_D,
    use: ['Continuation of a previous assignment, very short assignment or emergency. Must be justified.', 'Suite d’une mission antérieure, mission très courte ou urgence. À justifier.'] }
];
/* methods of the versions before 2.4 */
A.METHOD_OLD = { ICB: 'RFB', NCB: 'RFBN', DC: 'DIR', SSS: 'CDS', IC: 'ICS' };
A.migrateMethod = function (c) { var n = A.METHOD_OLD[c.method]; if (n) c.method = c.method === 'SSS' && c.pcat === 'indiv' ? 'IDS' : n; };
A.methodById = function (id) { return A.METHODS.find(function (m) { return m.id === id; }) || null; };
A.methodName = function (id) { var m = A.methodById(id); return m ? A.L(m.en, m.fr) : (id || ''); };
A.methodShort = function (id) { var m = A.methodById(id); return m ? (A.lang === 'fr' ? m.short[1] : m.short[0]) : (id || ''); };
A.methodSteps = function (m, pcat, review) { var st = (m.alt && m.alt[pcat]) || m.steps; return review === 'post' ? st.filter(function (s) { return !s[3]; }) : st; };
/* indicative lead time in working days (calendar weeks x working days per week) */
A.methodWeeks = function (m, pcat, review) { return A.methodSteps(m, pcat, review).reduce(function (a, s) { return a + s[2]; }, 0); };
A.methodLead = function (c) { var m = A.methodById(A.effMethod(c)); return m ? A.methodWeeks(m, c.pcat, A.effReview(c)) * ((A.P && A.P.calendar.daysPerWeek) || 5) : 0; };
A.methodsTable = function () {
  var L = A.L, rows = [[L('Code', 'Code'), L('Method', 'Méthode'), L('For', 'Pour'), L('When to use it', 'Quand l’utiliser'), L('Weeks, prior review', 'Semaines, revue a priori'), L('Weeks, post review', 'Semaines, revue a posteriori')]];
  A.METHODS.forEach(function (m) {
    var cats = m.for.map(function (k) { var o = A.pcats().find(function (x) { return x.id === k; }); return o ? o.name : k; }).join(', ');
    rows.push([A.methodShort(m.id), A.L(m.en, m.fr), cats, A.L(m.use[0], m.use[1]), A.methodWeeks(m, m.for[0], 'prior'), A.methodWeeks(m, m.for[0], 'post')]);
  });
  return rows;
};

/* ---------- thresholds ---------- */
A.suggestMethod = function (c) {
  var th = A.P.thresholds, v = +c.estimate || +c.amount || 0;
  if (c.pcat === 'firm') return 'QCBS';
  if (c.pcat === 'indiv') return 'ICS';
  var t = c.pcat === 'works' ? th.works : th.goods;
  return v >= t.icb ? 'RFB' : v >= t.ncb ? 'RFBN' : 'RFQ';
};
A.suggestReview = function (c) {
  var th = A.P.thresholds, v = +c.estimate || +c.amount || 0;
  var lim = c.pcat === 'works' ? th.works.prior : c.pcat === 'firm' ? th.firm.prior : c.pcat === 'indiv' ? th.indiv.prior : th.goods.prior;
  return v >= lim ? 'prior' : 'post';
};
A.effMethod = function (c) { return c.method || A.suggestMethod(c); };
A.effReview = function (c) { return c.review || A.suggestReview(c); };

/* ---------- procurement steps as tasks ---------- */
A.procTasks = function (c) { return A.P.tasks.filter(function (t) { return t.proc === c.id; }); };
A.contractTasks = function (c) { return A.P.tasks.filter(function (t) { return t.contract === c.id && !t.proc; }); };
/* Create (or rebuild) the procurement steps of a contract as linked tasks ending with the signature milestone.
   Must be called inside A.edit. Returns the summary task. */
A.generateProcurement = function (c) {
  var p = A.P, m = A.methodById(A.effMethod(c)); if (!m) return null;
  var prior = A.effReview(c) === 'prior';
  var old = A.procTasks(c), keep = null, place = null, oldSigId = null;
  if (old.length) {
    var first = old.find(function (t) { return t.procStep === 1; });
    if (first) keep = { ctype: first.ctype, cdate: first.cdate, preds: first.preds };
    var sig = old.find(function (t) { return t.procSig; }); if (sig) oldSigId = sig.id;
    var i0 = A.taskIndex(old[0].id);
    place = { index: i0, level: p.tasks[i0].level };
    var ids = new Set(old.map(function (t) { return t.id; }));
    p.tasks = p.tasks.filter(function (t) { return !ids.has(t.id); });
    p.tasks.forEach(function (t) { t.preds = t.preds.filter(function (l) { return !ids.has(l.id); }); });
    if (place.index > p.tasks.length) place.index = p.tasks.length;
  }
  var linked = A.contractTasks(c);
  if (!place) {
    var pi = c.procParent ? A.taskIndex(c.procParent) : -1;
    if (pi >= 0) place = { index: A.blockEnd(pi), level: p.tasks[pi].level + 1 };
    else if (linked.length) { var li = A.taskIndex(linked[0].id); place = { index: li, level: p.tasks[li].level }; }
    else place = { index: p.tasks.length, level: 0 };
  }
  var steps = A.methodSteps(m, c.pcat, prior ? 'prior' : 'post');
  var total = +c.lead > 0 ? Math.round(c.lead) : A.methodLead(c);
  var wsum = steps.reduce(function (a, s) { return a + s[2]; }, 0);
  var durs = steps.map(function (s) { return Math.max(1, Math.round(total * s[2] / wsum)); });
  var diff = total - durs.reduce(function (a, b) { return a + b; }, 0), k = 0;
  while (diff !== 0 && k < 500) { // make the steps add up exactly to the lead time
    var j = k % durs.length;
    if (diff > 0) { durs[j]++; diff--; } else if (durs[j] > 1) { durs[j]--; diff++; }
    k++;
  }
  var at = place.index, lv = place.level;
  var sum = A.ops.insert(at++, A.L('Procurement: ', 'Passation : ') + c.title, lv, { proc: c.id, procSum: true, cat: 0 });
  var prev = null;
  steps.forEach(function (s, i) {
    var t = A.ops.insert(at++, A.L(s[0], s[1]), lv + 1, { proc: c.id, procStep: i + 1, dur: durs[i], unit: 'd' });
    if (prev) t.preds = [{ id: prev.id, type: 'FS', lag: 0, lunit: 'd' }];
    else if (keep) { t.ctype = keep.ctype; t.cdate = keep.cdate; t.preds = keep.preds.filter(function (l) { return A.taskById(l.id); }); }
    prev = t;
  });
  var sigT = A.ops.insert(at++, A.L('Contract signed: ', 'Contrat signé : ') + c.title, lv + 1, { proc: c.id, procSig: true, ms: true, dur: 0 });
  sigT.preds = [{ id: prev.id, type: 'FS', lag: 0, lunit: 'd' }];
  /* the contract's tasks start after signature (plus mobilisation) */
  var linkedSet = new Set(linked.map(function (t) { return t.id; }));
  linked.forEach(function (t) {
    var i = A.taskIndex(t.id), parentInContract = false;
    for (var q = i - 1, l = t.level; q >= 0 && l > 0; q--) if (p.tasks[q].level < l) { l = p.tasks[q].level; if (linkedSet.has(p.tasks[q].id)) parentInContract = true; }
    if (parentInContract) return;
    t.preds = t.preds.filter(function (x) { return x.id !== oldSigId; });
    t.preds.push({ id: sigT.id, type: 'FS', lag: Math.round(+c.mobil || 0), lunit: (+c.mobil || 0) % A.P.calendar.daysPerMonth === 0 && c.mobil ? 'mo' : 'd' });
  });
  if (c.status === 'planned') c.status = 'planned';
  return sum;
};
A.removeProcurement = function (c) {
  var ids = A.procTasks(c).map(function (t) { return t.id; });
  if (ids.length) A.ops.remove(ids);
};

/* ---------- contract figures derived from the schedule and the records ---------- */
A.contractInfo = function (c) {
  var S = A.S, today = A.toDay(A.P.statusDate) || A.toDay(A.todayISO());
  var o = { c: c, planStart: null, planEnd: null, launch: null, signPlan: null, pct: 0, alerts: [] };
  var w = 0, d = 0;
  A.contractTasks(c).forEach(function (t) {
    var n = S.info.get(t.id); if (!n) return;
    if (o.planStart == null || n.start < o.planStart) o.planStart = n.start;
    if (o.planEnd == null || n.finish > o.planEnd) o.planEnd = n.finish;
    if (!n.summary) { w += n.w || 1; d += (n.w || 1) * n.pct; }
  });
  o.pct = w ? d / w : 0;
  A.procTasks(c).forEach(function (t) {
    var n = S.info.get(t.id); if (!n) return;
    if (t.procSum) o.launch = n.start;
    if (t.procSig) o.signPlan = n.start;
  });
  o.base = +c.amount || +c.estimate || 0;
  o.delta = 0; o.days = 0; o.penalties = 0; o.pendingClaims = 0;
  c.changes.forEach(function (ch) {
    if (ch.status === 'approved') {
      if (ch.type === 'penalty') o.penalties += Math.abs(+ch.amount || 0);
      else { o.delta += +ch.amount || 0; o.days += +ch.days || 0; }
    } else if (ch.status !== 'rejected') o.pendingClaims += Math.abs(+ch.amount || 0);
  });
  o.revised = o.base + o.delta;
  o.start = A.toDay(c.start) != null ? A.toDay(c.start) : o.planStart;
  var end0 = A.toDay(c.end) != null ? A.toDay(c.end) : o.planEnd;
  o.end = end0; o.revEnd = end0 != null ? end0 + o.days : null;
  o.invoiced = 0; o.paid = 0; o.scheduled = 0;
  c.payments.forEach(function (pm) {
    o.scheduled += +pm.amount || 0;
    if (pm.status === 'invoiced' || pm.status === 'paid') o.invoiced += +pm.invoiced || +pm.amount || 0;
    if (pm.status === 'paid') o.paid += +pm.paid || +pm.amount || 0;
    var due = A.toDay(pm.due);
    if (pm.status !== 'paid' && due != null && due < today)
      o.alerts.push({ level: pm.status === 'invoiced' ? 'bad' : 'warn', text: A.L('Payment overdue: ', 'Paiement en retard : ') + pm.label + ' (' + A.fmtDate(due) + ')' });
  });
  o.balance = o.revised - o.paid;
  c.milestones.forEach(function (ms) {
    var due = A.toDay(ms.due);
    if (ms.status !== 'done' && !ms.actual && due != null && due < today)
      o.alerts.push({ level: 'bad', text: A.L('Milestone overdue: ', 'Jalon en retard : ') + ms.name + ' (' + A.fmtDate(due) + ')' });
  });
  c.guarantees.forEach(function (g) {
    var ex = A.toDay(g.expiry); if (ex == null || g.status === 'released') return;
    var gname = A.guaranteeName(g.type);
    if (ex < today) o.alerts.push({ level: 'bad', text: gname + A.L(' has expired (', ' expirée (') + A.fmtDate(ex) + ')' });
    else if (ex - today <= (+g.alertDays || 30)) o.alerts.push({ level: 'warn', text: gname + A.L(' expires in ', ' expire dans ') + (ex - today) + A.L(' days', ' jours') });
    else if (g.type !== 'bid' && o.revEnd != null && ex < o.revEnd) o.alerts.push({ level: 'warn', text: gname + A.L(' expires before the contract end date', ' expire avant la fin du contrat') });
  });
  if (o.revEnd != null && o.revEnd < today && c.status !== 'completed' && c.status !== 'terminated' && (c.status === 'ongoing' || c.status === 'signed'))
    o.alerts.push({ level: 'bad', text: A.L('Contract end date has passed', 'La date de fin du contrat est dépassée') });
  if (o.scheduled && Math.abs(o.scheduled - o.revised) > 0.5)
    o.alerts.push({ level: 'info', text: A.L('Payment schedule differs from the revised amount by ', "L'échéancier diffère du montant révisé de ") + A.money(o.scheduled - o.revised) });
  if (c.plan) { var pl = A.contractPlan(c, o); o.plan = pl; pl.alerts.forEach(function (a) { o.alerts.push(a); }); }
  return o;
};
/* Build a standard payment schedule: advance at start, equal interim payments, retention released at the end.
   Called inside A.edit. */
A.generatePayments = function (c, nInterim) {
  var o = A.contractInfo(c), base = o.revised;
  var start = A.toDay(c.sign) != null ? A.toDay(c.sign) : (o.signPlan != null ? o.signPlan : o.start);
  var s = o.start != null ? o.start : start, e = o.revEnd != null ? o.revEnd : s;
  if (s == null) { s = A.S.start; e = A.S.finish; start = s; }
  var adv = Math.max(0, +c.advPct || 0) / 100, ret = Math.max(0, +c.retPct || 0) / 100;
  nInterim = Math.max(1, Math.round(nInterim || Math.max(1, Math.round((e - s) / 91))));
  var list = [];
  function add(label, type, day, amount) { list.push({ id: A.uid(), label: label, type: type, due: A.toISO(Math.round(day)), amount: Math.round(amount * 100) / 100, status: 'planned', invoiced: 0, paid: 0, paidDate: '' }); }
  if (adv) add(A.L('Advance payment', 'Avance de démarrage') + ' (' + (+c.advPct) + ' %)', 'advance', start != null ? start : s, base * adv);
  var rest = base * (1 - adv - ret);
  for (var i = 1; i <= nInterim; i++)
    add(i === nInterim && !ret ? A.L('Final payment', 'Paiement final') : A.L('Interim payment ', 'Décompte ') + i, i === nInterim && !ret ? 'final' : 'interim', s + (e - s) * i / nInterim, rest / nInterim);
  if (ret) add(A.L('Release of retention', 'Libération de la retenue') + ' (' + (+c.retPct) + ' %)', 'retention', e, base * ret);
  c.payments = list;
};
/* all contract alerts of the project */
A.allAlerts = function () {
  var out = [];
  A.P.contracts.forEach(function (c) { A.contractInfo(c).alerts.forEach(function (a) { if (a.level !== 'info') out.push({ contract: c, level: a.level, text: a.text }); }); });
  return out;
};
/* payments per period, planned and paid: used for the disbursement curve */
A.phasePayments = function (periods) {
  var plan = periods.map(function () { return 0; }), paid = periods.map(function () { return 0; });
  function slot(day) { var k = -1; for (var i = 0; i < periods.length; i++) if (day >= periods[i].d0 && day < periods[i].d1) k = i; return k; }
  A.P.contracts.forEach(function (c) {
    c.payments.forEach(function (pm) {
      var d = A.toDay(pm.due), k = d != null ? slot(d) : -1;
      if (k >= 0) plan[k] += +pm.amount || 0;
      if (pm.status === 'paid') { var pd = A.toDay(pm.paidDate) != null ? A.toDay(pm.paidDate) : d, j = pd != null ? slot(pd) : -1; if (j >= 0) paid[j] += +pm.paid || +pm.amount || 0; }
    });
  });
  return { plan: plan, paid: paid };
};

/* ---------- contract planning form (version 2.3): sections A to N of the SETYM contract planning form ---------- */
A.newContractPlan = function () {
  return {
    /* A identification */ program: '', finSource: '', loan: '', planRef: '', conditions: '', law: '', language: '', effective: '',
    /* B parties */ employer: '', manager: '', engineer: '', jv: '', rep: '', subs: '', limits: '',
    /* C price and payment */ cur2: '', fxAmount: 0, fxRate: '', tax: 'excl', taxAmount: 0, budgetLine: '', payBasis: '', certDays: 28, payDays: 56, lateRate: '', advStart: 20, advRate: 25, minIpc: 0, retLimit: 5, retRelease: '', retGuarantee: '',
    /* D sums and contingency */ dayworks: 0, physCont: 10, priceCont: 5, contHolder: '', contApproval: '', contAlert: 75, provSums: [],
    /* E price adjustment */ adjust: false, adjMethod: '', baseDate: '', adjFreq: '', coefA: 0.15, adjCap: '', indexSource: '', indices: [],
    /* F schedule */ timeDays: 0, sectional: false, progDue: 28, progApproved: '', progFreq: '', ldRate: '', ldCap: 10, bonus: '', dnp: 365,
    /* H quality */ qpDue: '', qpApproved: '', itp: '', qAuthority: '', holdPoints: '', matApproval: '', testsCompletion: '', ncr: '',
    /* I performance, personnel, ESHS */ reportDay: 10, cesmp: '', grievance: false, evalFreq: '', kpis: [], personnel: [],
    /* J variations */ voProcedure: '', voAlert: 10, voAmend: 15, veShare: 50,
    /* K claims */ noticeDays: 28, detailDays: 84, determDays: 42, claimAlert: 7, claims: [],
    /* L disputes */ board: '', members: '', boardDays: 84, nodDays: 28, amicableDays: 28, arbRules: '', seat: '', disputes: [],
    /* M contract risks */ risks: [],
    /* N documents, approval and closure */ preparedBy: '', reviewedBy: '', approvedBy: '', donorNO: '', attachments: '', takingOver: '', finalCert: '', released: false, rating: '', lessons: ''
  };
};
A.planLists = function () {
  var L = A.L, o = function (pairs) { return [{ id: '', name: L('Select…', 'Choisir…') }].concat(pairs.map(function (p) { return { id: p[0], name: p[1] }; })); };
  return {
    conditions: o([['fidic-red', L('FIDIC Red Book (works, employer design)', 'FIDIC Livre rouge (travaux, conception du maître d’ouvrage)')], ['fidic-yellow', L('FIDIC Yellow Book (design-build)', 'FIDIC Livre jaune (conception-construction)')], ['fidic-silver', L('FIDIC Silver Book (EPC / turnkey)', 'FIDIC Livre argent (EPC / clé en main)')], ['fidic-white', L('FIDIC White Book (consultants)', 'FIDIC Livre blanc (consultants)')], ['wb-sbd', L('World Bank standard bidding document', 'Dossier type de la Banque mondiale')], ['national', L('National standard conditions', 'Conditions générales nationales')], ['other', L('Other', 'Autre')]]),
    tax: o([['excl', L('Amount excludes taxes', 'Montant hors taxes')], ['incl', L('Amount includes taxes', 'Montant toutes taxes comprises')], ['exempt', L('Exempt (financing agreement)', 'Exonéré (accord de financement)')]]),
    payBasis: o([['measured', L('Measured quantities (unit prices)', 'Quantités mesurées (prix unitaires)')], ['milestones', L('Milestones / deliverables', 'Jalons / livrables')], ['monthly', L('Monthly progress (lump sum)', 'Avancement mensuel (forfait)')], ['time', L('Time spent and expenses', 'Temps passé et dépenses')], ['delivery', L('On delivery and acceptance', 'À la livraison et à la réception')]]),
    retRelease: o([['half-to', L('Half at taking-over, half at the end of the defects period', 'Moitié à la réception, moitié à la fin de la garantie')], ['all-dnp', L('All at the end of the defects notification period', 'Tout à la fin du délai de garantie')], ['all-to', L('All at taking-over against a guarantee', 'Tout à la réception contre garantie')], ['other', L('Other', 'Autre')]]),
    holder: o([['employer', L('Employer', 'Maître d’ouvrage')], ['piu', L('Project implementation unit', 'Unité de gestion du projet')], ['ministry', L('Ministry of Finance', 'Ministère des Finances')], ['donor', L('Donor (unallocated category)', 'Bailleur (catégorie non allouée)')]]),
    adjMethod: o([['formula', L('Formula with indices (FIDIC 13.7)', 'Formule à indices (FIDIC 13.7)')], ['actual', L('Actual cost changes (legislation)', 'Variations réelles de coût (législation)')], ['fixed', L('Fixed percentage per year', 'Pourcentage fixe par an')]]),
    freq: o([['monthly', L('Monthly', 'Mensuel')], ['quarterly', L('Quarterly', 'Trimestriel')], ['ipc', L('With each interim payment', 'À chaque décompte')], ['yearly', L('Yearly', 'Annuel')]]),
    progFreq: o([['monthly', L('Monthly', 'Mensuel')], ['quarterly', L('Quarterly', 'Trimestriel')], ['change', L('After every change', 'À chaque changement')]]),
    voProcedure: o([['instruct', L('Engineer instructs, then values (FIDIC 13.3)', 'L’ingénieur instruit, puis évalue (FIDIC 13.3)')], ['proposal', L('Contractor proposal, then approval', 'Proposition de l’entreprise, puis approbation')], ['amendment', L('Formal amendment for every change', 'Avenant formel pour chaque changement')]]),
    voOrigin: o([['employer', L('Employer instruction', 'Instruction du maître d’ouvrage')], ['engineer', L('Engineer instruction', 'Instruction de l’ingénieur')], ['contractor', L('Contractor proposal', 'Proposition de l’entreprise')], ['unforeseen', L('Unforeseen conditions', 'Conditions imprévues')], ['claim', L('Agreed claim', 'Réclamation acceptée')], ['ve', L('Value engineering', 'Ingénierie de la valeur')]]),
    funded: o([['contract', L('Within the contract price', 'Dans le prix du contrat')], ['provsum', L('Provisional sum', 'Somme provisionnelle')], ['contingency', L('Contingency', 'Imprévus')], ['budget', L('Additional budget', 'Budget supplémentaire')]]),
    claimant: o([['contractor', L('Contractor', 'Entreprise')], ['employer', L('Employer', 'Maître d’ouvrage')]]),
    claimStatus: o([['notified', L('Notified', 'Notifiée')], ['detailed', L('Fully detailed claim submitted', 'Réclamation détaillée soumise')], ['determination', L('Under determination', 'En cours de décision')], ['agreed', L('Agreed', 'Acceptée')], ['rejected', L('Rejected', 'Rejetée')], ['dispute', L('Referred to dispute', 'Portée en litige')], ['withdrawn', L('Withdrawn', 'Retirée')]]),
    board: o([['dab1', L('Standing board, one member', 'Comité permanent, un membre')], ['dab3', L('Standing board, three members', 'Comité permanent, trois membres')], ['adhoc', L('Ad hoc board', 'Comité ad hoc')], ['none', L('None (direct amicable settlement)', 'Aucun (règlement amiable direct)')]]),
    arbRules: o([['icc', 'ICC'], ['uncitral', L('UNCITRAL', 'CNUDCI')], ['ohada', L('OHADA (CCJA)', 'OHADA (CCJA)')], ['national', L('National arbitration rules', 'Règles nationales d’arbitrage')], ['courts', L('National courts', 'Tribunaux nationaux')]]),
    disputeStatus: o([['open', L('Open', 'Ouvert')], ['decided', L('Board decision issued', 'Décision du comité rendue')], ['settled', L('Settled', 'Réglé')], ['arbitration', L('In arbitration', 'En arbitrage')], ['closed', L('Closed', 'Clos')]]),
    rating: o([['excellent', L('Excellent', 'Excellent')], ['satisfactory', L('Satisfactory', 'Satisfaisant')], ['partial', L('Partially satisfactory', 'Partiellement satisfaisant')], ['unsatisfactory', L('Unsatisfactory', 'Insatisfaisant')]]),
    riskCat: o([['schedule', L('Schedule', 'Délais')], ['cost', L('Cost', 'Coût')], ['quality', L('Quality', 'Qualité')], ['eshs', L('ESHS', 'ESHS')], ['legal', L('Legal / contractual', 'Juridique / contractuel')], ['financial', L('Financial', 'Financier')], ['performance', L('Contractor performance', 'Performance de l’entreprise')]]),
    riskStatus: o([['open', L('Open', 'Ouvert')], ['monitored', L('Monitored', 'Surveillé')], ['occurred', L('Occurred', 'Survenu')], ['closed', L('Closed', 'Fermé')]])
  };
};
A.guaranteeName = function (type) {
  return {
    bid: A.L('Bid security', 'Garantie de soumission'),
    advance: A.L('Advance payment guarantee', "Garantie de restitution d'avance"),
    performance: A.L('Performance security', 'Garantie de bonne exécution'),
    retention: A.L('Retention money guarantee', 'Garantie de retenue'),
    eshs: A.L('ESHS performance security', 'Garantie de performance ESHS'),
    car: A.L("Contractor's all risks insurance", 'Assurance tous risques chantier'),
    tpl: A.L('Third-party liability insurance', 'Assurance responsabilité civile'),
    wc: A.L("Workers' compensation insurance", 'Assurance accidents du travail'),
    pi: A.L('Professional indemnity insurance', 'Assurance responsabilité professionnelle')
  }[type] || type;
};
A.guaranteeTypes = function () { return ['bid', 'advance', 'performance', 'retention', 'eshs', 'car', 'tpl', 'wc', 'pi'].map(function (x) { return { id: x, name: A.guaranteeName(x) }; }); };
A.changeName = function (type) {
  return {
    amendment: A.L('Amendment', 'Avenant'),
    variation: A.L('Variation order', 'Ordre de modification'),
    extension: A.L('Extension of time', 'Prolongation de délai'),
    adjustment: A.L('Price adjustment', 'Révision de prix'),
    claim: A.L('Claim', 'Réclamation'),
    penalty: A.L('Delay damages / penalty', 'Pénalité de retard')
  }[type] || type;
};
A.changeTypes = function () { return ['variation', 'amendment', 'extension', 'adjustment', 'claim', 'penalty'].map(function (x) { return { id: x, name: A.changeName(x) }; }); };
/* figures computed from the planning form (the "Auto" fields); o = A.contractInfo(c) */
A.contractPlan = function (c, o) {
  o = o || A.contractInfo(c);
  var p = c.plan || (c.plan = A.newContractPlan()), today = A.toDay(A.P.statusDate) || A.toDay(A.todayISO()), r = { p: p };
  r.base = o.base; r.tax = p.tax === 'excl' ? (+p.taxAmount || 0) : 0; r.totalTax = p.tax === 'incl' ? r.base : r.base + r.tax;
  r.contingency = r.base * ((+p.physCont || 0) + (+p.priceCont || 0)) / 100;
  r.approved = 0; r.pending = 0; r.adjust = 0; r.contUsed = 0; r.provUsed = 0;
  c.changes.forEach(function (ch) {
    if (ch.type === 'penalty') return;
    if (ch.status === 'approved') { if (ch.type === 'adjustment') r.adjust += +ch.amount || 0; else { r.approved += +ch.amount || 0; if (ch.funded === 'contingency') r.contUsed += +ch.amount || 0; } }
    else if (ch.status !== 'rejected') r.pending += Math.abs(+ch.amount || ch.estimate || 0);
  });
  r.revised = r.base + r.approved + r.adjust; r.changePct = r.base ? (r.revised - r.base) / r.base * 100 : 0;
  r.contPct = r.contingency ? r.contUsed / r.contingency * 100 : 0;
  r.provTotal = 0; r.provInstructed = 0; (p.provSums || []).forEach(function (s) { r.provTotal += +s.amount || 0; r.provInstructed += +s.instructed || 0; });
  r.coefSum = +p.coefA || 0; (p.indices || []).forEach(function (i) { r.coefSum += +i.coef || 0; });
  var start = o.start;
  r.completion = start != null && +p.timeDays ? start + Math.round(+p.timeDays) : o.end;
  r.eot = o.days; r.revCompletion = r.completion != null ? r.completion + r.eot : null;
  r.dnpEnd = r.revCompletion != null && +p.dnp ? r.revCompletion + Math.round(+p.dnp) : null;
  r.progDue = start != null && +p.progDue ? start + Math.round(+p.progDue) : null;
  r.claims = (p.claims || []).map(function (k) {
    var aware = A.toDay(k.aware), x = { k: k, noticeDue: aware != null ? aware + (+p.noticeDays || 0) : null, detailDue: aware != null ? aware + (+p.detailDays || 0) : null };
    var detail = A.toDay(k.detailed); x.determDue = detail != null ? detail + (+p.determDays || 0) : null;
    x.late = !k.notice && x.noticeDue != null && x.noticeDue < today; x.soon = !k.notice && x.noticeDue != null && !x.late && x.noticeDue - today <= (+p.claimAlert || 0);
    return x;
  });
  r.claimed = 0; r.claimedDays = 0; r.claims.forEach(function (x) { if (x.k.status !== 'rejected' && x.k.status !== 'withdrawn') { r.claimed += +x.k.amount || 0; r.claimedDays += +x.k.days || 0; } });
  r.disputes = (p.disputes || []).map(function (d) { var ref = A.toDay(d.referred), dec = A.toDay(d.decision); return { d: d, decisionDue: ref != null ? ref + (+p.boardDays || 0) : null, nodDue: dec != null ? dec + (+p.nodDays || 0) : null }; });
  r.kpiWeight = 0; (p.kpis || []).forEach(function (k) { r.kpiWeight += +k.weight || 0; });
  r.alerts = [];
  if (r.contingency && r.contPct >= (+p.contAlert || 100)) r.alerts.push({ level: 'warn', text: A.L('Contingency used: ', 'Imprévus consommés : ') + Math.round(r.contPct) + ' %' });
  if (r.base && Math.abs(r.changePct) >= (+p.voAmend || 1e9)) r.alerts.push({ level: 'bad', text: A.L('Cumulative change ', 'Changement cumulé ') + A.fmtNum(r.changePct, 1) + A.L(' %: a contract amendment is required', ' % : un avenant au contrat est requis') });
  else if (r.base && Math.abs(r.changePct) >= (+p.voAlert || 1e9)) r.alerts.push({ level: 'warn', text: A.L('Cumulative change reaches ', 'Le changement cumulé atteint ') + A.fmtNum(r.changePct, 1) + ' %' });
  r.claims.forEach(function (x) { if (x.late) r.alerts.push({ level: 'bad', text: A.L('Claim notice deadline passed: ', 'Délai de notification de réclamation dépassé : ') + (x.k.ref || '') + ' ' + (x.k.event || '') }); else if (x.soon) r.alerts.push({ level: 'warn', text: A.L('Claim notice due by ', 'Réclamation à notifier avant le ') + A.fmtDate(x.noticeDue) + ': ' + (x.k.ref || '') + ' ' + (x.k.event || '') }); });
  r.disputes.forEach(function (x) { if (x.d.status === 'open' && x.decisionDue != null && x.decisionDue < today) r.alerts.push({ level: 'warn', text: A.L('Dispute board decision overdue: ', 'Décision du comité de règlement en retard : ') + (x.d.ref || '') }); });
  if (p.adjust && (p.indices || []).length && Math.abs(r.coefSum - 1) > 0.005) r.alerts.push({ level: 'info', text: A.L('Price adjustment coefficients add up to ', 'Les coefficients de révision totalisent ') + A.fmtNum(r.coefSum, 2) + A.L(' instead of 1', ' au lieu de 1') });
  if ((p.kpis || []).length && Math.abs(r.kpiWeight - 100) > 0.5) r.alerts.push({ level: 'info', text: A.L('KPI weights add up to ', 'Les pondérations des KPI totalisent ') + A.fmtNum(r.kpiWeight) + ' %' });
  if (r.progDue != null && !p.progApproved && r.progDue < today && (c.status === 'signed' || c.status === 'ongoing')) r.alerts.push({ level: 'warn', text: A.L('Baseline programme not yet approved (due ', 'Programme de référence non encore approuvé (attendu le ') + A.fmtDate(r.progDue) + ')' });
  return r;
};
/* a "Contract risk" row of section M, optionally linked to a project risk */
A.newContractRisk = function () { return { id: A.uid(), risk: '', category: 'schedule', prob: 3, impact: 3, owner: '', mitigation: '', status: 'open', link: 0 }; };
