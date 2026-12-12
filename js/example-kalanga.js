/* Project Atlas — built-in example: Kalanga Safe Drinking Water in Rural Areas (design and planning case study).
   Built from the participants' case: problem tree, objectives, results chain, logical framework, stakeholders, risks,
   WBS, the operational plan of the first training workshop, and the earned value status at month 12. */
var A = globalThis.A = globalThis.A || {};

A.buildKalanga = function () {
  var L = A.L, saved = A.P;
  var p = A.newProject(L('Kalanga Safe Drinking Water in Rural Areas', 'Kalanga : eau potable en milieu rural'));
  A.P = p;
  p.client = L('Ministry of Water Resources, Republic of Kalanga', 'Ministère des Ressources en eau, République du Kalanga');
  p.financier = 'AMDD';
  p.start = '2027-01-04'; p.currency = 'USD'; p.wbsPrefix = '1';
  p.categories = [{ id: 1, name: L('Works', 'Travaux') }, { id: 2, name: L('Goods', 'Biens') }, { id: 3, name: L('Consultants and studies', 'Consultants et études') }, { id: 4, name: L('Training and community mobilisation', 'Formation et mobilisation communautaire') }, { id: 5, name: L('Program management', 'Gestion du programme') }];
  var MO = 20, K = {}, cal = new A.Calendar(p);
  function add(key, level, name, extra) { var t = A.ops.insert(null, name, level, extra); K[key] = t; return t; }
  function work(key, level, name, months, cost, cat, extra) {
    var e = { dur: Math.round(months * MO), unit: months % 1 ? 'd' : 'mo', fixed: cost, cat: cat };
    if (extra) for (var k in extra) e[k] = extra[k];
    return add(key, level, name, e);
  }
  function day(key, name, days, cost) { return add(key, 3, name, { dur: days, unit: 'd', fixed: cost, cat: 4, accrual: 'start' }); }
  function link(key, pkey, type, lag, unit) { K[key].preds.push({ id: K[pkey].id, type: type || 'FS', lag: Math.round((lag || 0) * (unit === 'd' ? 1 : MO)), lunit: unit === 'd' ? 'd' : 'mo' }); }
  function at(key, month) { K[key].ctype = 'SNET'; K[key].cdate = A.toISO(cal.dateOf(month * MO)); }

  /* ---- WBS: one component per output ---- */
  add('c1', 0, L('Water points built or rehabilitated', 'Points d’eau construits ou réhabilités'));
  work('ident', 1, L('Identification of potential sites', 'Identification des sites potentiels'), 1, 60000, 3);
  work('hydro', 1, L('Hydrogeological study of potential sites', 'Étude hydrogéologique des sites potentiels'), 2, 250000, 3);
  work('bore', 1, L('Build 25 new boreholes with human-powered pumps', 'Construire 25 nouveaux forages équipés de pompes à motricité humaine'), 12, 1400000, 1,
    { notes: L('Three-point estimate for one water point (optimistic / most likely / pessimistic, in days): survey and siting 5 / 8 / 20; procure the drilling contractor 20 / 30 / 60; drilling and test pumping 4 / 6 / 15; pump installation and platform 3 / 5 / 12; water quality test and handover 2 / 4 / 10. PERT expected total: 60.5 days.', 'Estimation à trois points pour un point d’eau (optimiste / probable / pessimiste, en jours) : étude et implantation 5 / 8 / 20 ; passation du marché de forage 20 / 30 / 60 ; forage et essai de pompage 4 / 6 / 15 ; installation de la pompe et margelle 3 / 5 / 12 ; analyse de l’eau et remise 2 / 4 / 10. Total attendu PERT : 60,5 jours.') });
  work('rehab', 1, L('Rehabilitate 15 existing water points', 'Réhabiliter 15 points d’eau existants'), 8, 450000, 1);
  work('test', 1, L('Functional testing and acceptance of structures', 'Essais de fonctionnement et réception des ouvrages'), 1.5, 100000, 3);
  work('fix', 1, L('Corrective actions in case of non-compliance', 'Actions correctives en cas de non-conformité'), 1, 50000, 1);
  add('m_wp', 1, L('40 water points in service', '40 points d’eau en service'), { ms: true, dur: 0 });

  add('c2', 0, L('Village water management committees formed', 'Comités villageois de gestion de l’eau formés'));
  add('ws', 1, L('First training workshop for village committee leaders (3 days)', 'Premier atelier de formation des responsables de comités villageois (3 jours)'), { cat: 4 });
  add('ws_prep', 2, L('Workshop preparation', 'Préparation de l’atelier'));
  day('w1', L('Selection of training topic and content', 'Choix du thème et du contenu de la formation'), 2, 0);
  day('w2', L('Confirmation of lead trainer', 'Confirmation du formateur principal'), 3, 200);
  day('w3', L('Compile list of potential villages and sites', 'Établir la liste des villages et sites possibles'), 2, 0);
  day('w4', L('Select training site', 'Choisir le lieu de formation'), 2, 0);
  day('w5', L("Planning the trainer's travel", 'Planifier le déplacement du formateur'), 2, 0);
  day('w6', L("Booking the trainer's travel", 'Réserver le déplacement du formateur'), 1, 0);
  day('w7', L('Preparing and sending awareness materials', 'Préparer et envoyer les supports de sensibilisation'), 4, 2000);
  day('w8', L('Registration of village committee members', 'Inscription des membres des comités villageois'), 4, 0);
  day('w9', L('Last-minute logistical arrangements', 'Derniers préparatifs logistiques'), 2, 500);
  add('w10', 2, L('Workshop delivery (3 days)', 'Tenue de l’atelier (3 jours)'), { dur: 3, unit: 'd', cat: 4 });
  work('facil', 1, L('Recruit and train community facilitators', 'Recruter et former les animateurs communautaires'), 3, 90000, 4);
  work('outreach', 1, L('Community outreach (meetings, posters, local radio)', 'Sensibilisation communautaire (réunions, affiches, radio locale)'), 6, 120000, 4);
  work('gov', 1, L('Establish local water governance mechanisms', 'Mettre en place les mécanismes locaux de gouvernance de l’eau'), 6, 114000, 4);
  work('train', 1, L('Train village committees on maintenance', 'Former les comités villageois à l’entretien'), 8, 180000, 4);
  add('m_com', 1, L('42 committees active', '42 comités actifs'), { ms: true, dur: 0 });

  add('c3', 0, L('Water quality monitoring and hygiene', 'Suivi de la qualité de l’eau et hygiène'));
  work('wq', 1, L('Establish the water quality monitoring system (regular testing)', 'Mettre en place le système de suivi de la qualité de l’eau (analyses régulières)'), 8, 236000, 2);
  work('hyg', 1, L('Develop and distribute hygiene awareness materials', 'Élaborer et diffuser les supports de sensibilisation à l’hygiène'), 5, 100000, 4);

  add('c4', 0, L('Program management', 'Gestion du programme'));
  add('pmu', 1, L('Program coordination, monitoring and evaluation', 'Coordination, suivi et évaluation du programme'), { loe: true, rate: 25000, cat: 5 });
  work('mtr', 1, L('Mid-term review', 'Revue à mi-parcours'), 1, 30000, 3);
  work('audit', 1, L('External audits', 'Audits externes'), 1, 40000, 3);
  work('eval', 1, L('Conduct the final program evaluation', 'Réaliser l’évaluation finale du programme'), 2, 80000, 3);

  /* ---- logic ---- */
  link('hydro', 'ident'); link('bore', 'hydro'); link('rehab', 'ident'); at('rehab', 4);
  link('test', 'bore'); link('test', 'rehab'); link('fix', 'test', 'SS', 1); link('m_wp', 'test'); link('m_wp', 'fix');
  link('w2', 'w1', 'FS', 0, 'd'); link('w4', 'w3', 'FS', 0, 'd'); link('w5', 'w2', 'FS', 0, 'd'); link('w5', 'w4', 'FS', 0, 'd'); link('w6', 'w5', 'FS', 0, 'd');
  link('w7', 'w1', 'FS', 0, 'd'); link('w7', 'w4', 'FS', 0, 'd'); link('w8', 'w7', 'FS', 0, 'd'); link('w9', 'w6', 'FS', 0, 'd'); link('w9', 'w8', 'FS', 0, 'd'); link('w10', 'w9', 'FS', 0, 'd');
  link('outreach', 'facil', 'SS', 2); at('gov', 8); link('gov', 'outreach', 'SS', 2); at('train', 10); link('train', 'facil'); link('m_com', 'train'); link('m_com', 'gov');
  at('wq', 3); at('hyg', 8); link('hyg', 'facil');
  at('mtr', 18); at('audit', 24); at('eval', 34);

  /* ---- resources of the operational plan (8 hours a day) ---- */
  function res(name, rate, per, type, group) { var r = A.newResource(name, type || 'work'); r.rate = rate; r.per = per; r.group = group || ''; p.resources.push(r); return r; }
  var team = L('Program team', 'Équipe du programme');
  var CP = res(L('Program Coordinator (CP)', 'Coordonnateur du programme (CP)'), 50, 'h', 'work', team), FM = res(L('Lead Trainer (FM)', 'Formateur principal (FM)'), 40, 'h', 'work', team), VH = res(L('Vehicle', 'Véhicule'), 100, 'd', 'work', L('Logistics', 'Logistique'));
  function asg(key, r, units) { p.assignments.push({ task: K[key].id, res: r.id, units: units || 100 }); }
  asg('w1', FM); asg('w2', CP); asg('w2', FM, 50); asg('w3', CP); asg('w4', CP); asg('w4', FM); asg('w5', CP); asg('w6', FM);
  asg('w7', CP, 50); asg('w7', FM); asg('w8', FM); asg('w9', CP); asg('w9', FM); asg('w9', VH); asg('w10', FM); asg('w10', VH);

  /* ---- contracts and their procurement ---- */
  var defs = [['hydro', 'firm', 'CQS', 'lump', 2, 'C-01', 20, 0], ['bore', 'works', 'RFBN', 'unit', 4, 'W-01', 15, 10], ['rehab', 'works', 'RFBN', 'unit', 4, 'W-02', 15, 10], ['eval', 'firm', 'CQS', 'lump', 2.5, 'C-02', 0, 0]];
  defs.forEach(function (d) {
    var t = K[d[0]], c = A.newContract(t.name);
    c.pcat = d[1]; c.method = d[2]; c.ctype = d[3]; c.lead = d[4] * MO; c.estimate = t.fixed; c.ref = d[5]; c.advPct = d[6]; c.retPct = d[7]; c.review = d[1] === 'works' ? 'prior' : 'post';
    p.contracts.push(c); t.contract = c.id; A.generateProcurement(c); K['c_' + d[0]] = c;
  });
  var evalFirst = A.procTasks(K.c_eval).find(function (x) { return x.procStep === 1; }); evalFirst.ctype = 'SNET'; evalFirst.cdate = A.toISO(cal.dateOf(31.5 * MO)); K.eval.ctype = 'ASAP'; K.eval.cdate = '';
  p.tasks.forEach(function (t) { if (t.procSum) t.collapsed = true; });

  /* ---- the budget is USD 4,200,000: the workshop is costed from its resources, the rest of the committee component absorbs the difference ---- */
  A.recalc();
  K.facil.fixed = Math.round(K.facil.fixed - (A.S.total - 4200000));
  A.recalc();
  p.contracts.forEach(function (c) {
    A.generatePayments(c); var o = A.contractInfo(c);
    c.milestones.push({ id: A.uid(), name: c.pcat === 'works' ? L('Provisional acceptance of the water points', 'Réception provisoire des points d’eau') : L('Final report accepted', 'Rapport final accepté'), due: A.toISO(o.planEnd), actual: '', status: 'planned' });
  });

  /* ---- project definition ---- */
  p.definition = Object.assign(A.pm.newDefinition(), {
    problem: L('Households in the Vaïna region do not have reliable access to drinking water: more than 35 % of water points are out of service or work poorly, and village water committees are absent or inactive in 36 of the 42 villages.', 'Les ménages de la région de Vaïna n’ont pas un accès fiable à l’eau potable : plus de 35 % des points d’eau sont hors service ou fonctionnent mal, et les comités villageois de l’eau sont absents ou inactifs dans 36 des 42 villages.'),
    goal: L('To contribute to improving public health and living conditions in the Vaïna region.', 'Contribuer à l’amélioration de la santé publique et des conditions de vie dans la région de Vaïna.'),
    beneficiaries: L('60,000 direct beneficiaries among the 85,000 residents of 42 villages; women and girls first, who spend 3 hours a day collecting water.', '60 000 bénéficiaires directs parmi les 85 000 habitants de 42 villages ; d’abord les femmes et les filles, qui consacrent 3 heures par jour à la collecte de l’eau.'),
    scope: L('25 new boreholes with human-powered pumps, 15 rehabilitated water points, 42 village water management committees formed and trained, a water quality monitoring system, hygiene awareness.', '25 nouveaux forages équipés de pompes à motricité humaine, 15 points d’eau réhabilités, 42 comités villageois de gestion de l’eau formés, un système de suivi de la qualité de l’eau, la sensibilisation à l’hygiène.'),
    exclusions: L('Piped networks and household connections; road access to remote villages; sanitation works.', 'Réseaux d’adduction et branchements domestiques ; accès routier aux villages isolés ; ouvrages d’assainissement.'),
    success: L('40 water points in service by month 18 and 42 active committees, within 36 months and USD 4,200,000; 90 % of tested water points comply with the quality standard.', '40 points d’eau en service au mois 18 et 42 comités actifs, en 36 mois et 4 200 000 USD ; 90 % des points d’eau analysés conformes à la norme de qualité.'),
    constraints: L('Rainy season; difficult topography; only 8 field teams in the two partner NGOs for 42 villages; long delivery times for spare parts.', 'Saison des pluies ; relief difficile ; seulement 8 équipes de terrain dans les deux ONG partenaires pour 42 villages ; longs délais de livraison des pièces de rechange.'),
    sponsor: p.client, version: '1.0' });

  /* ---- stakeholders ---- */
  function sh(name, kind, interests, interest, power, attitude, support, desired, actions, what, info, means, freq, owner) {
    var s = A.pm.newStakeholder(name); Object.assign(s, { kind: kind, interests: interests, interest: interest, power: power, attitude: attitude, support: support, desired: desired, actions: actions, what: what, info: info, means: means, freq: freq, owner: owner }); p.stakeholders.push(s);
  }
  var coord = L('Program coordinator', 'Coordonnateur du programme'), q = L('Quarterly', 'Trimestriel'), mth = L('Monthly', 'Mensuel');
  sh(L('Ministry of Water Resources (project owner)', 'Ministère des Ressources en eau (maître d’ouvrage)'), 'internal', L('National water policy delivered; visible results in Vaïna', 'Politique nationale de l’eau mise en œuvre ; résultats visibles à Vaïna'), 3, 3, 'fav', 2, 3, L('(+) Approvals, staff, policy support · (−) Slow decisions', '(+) Approbations, personnel, appui politique · (−) Décisions lentes'), L('Steering committee; joint field visits', 'Comité de pilotage ; visites de terrain conjointes'), L('Progress, risks, decisions needed', 'Avancement, risques, décisions attendues'), L('Steering committee, report', 'Comité de pilotage, rapport'), q, coord);
  sh(L('AMDD (funder)', 'AMDD (bailleur)'), 'external', L('Results for 60,000 beneficiaries; compliance and value for money', 'Résultats pour 60 000 bénéficiaires ; conformité et bon usage des fonds'), 3, 3, 'fav', 2, 2, L('(+) Timely disbursements · (−) Suspension if reporting is weak', '(+) Décaissements à temps · (−) Suspension si les rapports sont faibles'), L('Reliable reports and audited accounts', 'Rapports fiables et comptes audités'), L('Results, budget, earned value', 'Résultats, budget, valeur acquise'), L('Progress report', 'Rapport d’avancement'), q, coord);
  sh(L('NGO Eau et Vie Kalanga (technical implementation)', 'ONG Eau et Vie Kalanga (mise en œuvre technique)'), 'internal', L('Deliver the water points; keep its field teams', 'Livrer les points d’eau ; conserver ses équipes de terrain'), 3, 2, 'fav', 2, 3, L('(+) Technical know-how · (−) High staff turnover', '(+) Savoir-faire technique · (−) Forte rotation du personnel'), L('Clear contract, shared plan, weekly coordination', 'Contrat clair, plan partagé, coordination hebdomadaire'), L('Work plan, site issues', 'Plan de travail, problèmes de chantier'), L('Coordination meeting', 'Réunion de coordination'), L('Weekly', 'Hebdomadaire'), coord);
  sh(L('NGO Terre Solidaire (community mobilisation)', 'ONG Terre Solidaire (mobilisation communautaire)'), 'internal', L('Communities own their water points', 'Les communautés s’approprient leurs points d’eau'), 3, 2, 'fav', 2, 3, L('(+) Trust of the villages · (−) Only a few field teams', '(+) Confiance des villages · (−) Peu d’équipes de terrain'), L('Recruit and train community facilitators early', 'Recruter et former tôt les animateurs communautaires'), L('Mobilisation plan, committee status', 'Plan de mobilisation, état des comités'), L('Coordination meeting', 'Réunion de coordination'), L('Weekly', 'Hebdomadaire'), coord);
  sh(L('Local authorities of the 42 villages', 'Autorités locales des 42 villages'), 'external', L('Water for their village; recognition', 'De l’eau pour leur village ; reconnaissance'), 3, 2, 'fav', 1, 2, L('(+) Land for the sites, mobilisation · (−) Disputes over site selection', '(+) Terrains pour les sites, mobilisation · (−) Litiges sur le choix des sites'), L('Transparent site selection criteria; village meetings', 'Critères de choix des sites transparents ; réunions villageoises'), L('Site selection, schedule of works', 'Choix des sites, calendrier des travaux'), L('Village meetings, local radio', 'Réunions villageoises, radio locale'), mth, L('Community facilitators', 'Animateurs communautaires'));
  sh(L('Village water management committees (to be established)', 'Comités villageois de gestion de l’eau (à créer)'), 'external', L('Working pumps; clear role and means', 'Des pompes qui fonctionnent ; un rôle et des moyens clairs'), 3, 1, 'neutral', 0, 3, L('(+) Daily maintenance and fee collection · (−) Inactivity after the program', '(+) Entretien quotidien et collecte des cotisations · (−) Inactivité après le programme'), L('Training, tool kits, simple rules, follow-up visits', 'Formation, trousses à outils, règles simples, visites de suivi'), L('Maintenance duties, fee management', 'Tâches d’entretien, gestion des cotisations'), L('Training workshops', 'Ateliers de formation'), q, L('Lead trainer', 'Formateur principal'));
  sh(L('Households, women and girls first', 'Ménages, d’abord les femmes et les filles'), 'external', L('Safe water nearby; less time and money spent on water', 'Une eau saine à proximité ; moins de temps et d’argent consacrés à l’eau'), 3, 1, 'fav', 1, 2, L('(+) Use and care of the water points · (−) Reluctance to pay the maintenance fee', '(+) Usage et soin des points d’eau · (−) Réticence à payer la cotisation d’entretien'), L('Explain what the fee pays for; involve women in the committees', 'Expliquer à quoi sert la cotisation ; associer les femmes aux comités'), L('Hygiene, fee, who to call for a breakdown', 'Hygiène, cotisation, qui appeler en cas de panne'), L('Meetings, posters, local radio', 'Réunions, affiches, radio locale'), mth, L('Community facilitators', 'Animateurs communautaires'));
  sh(L('Informal water vendors', 'Vendeurs d’eau informels'), 'external', L('Keep their income from selling water', 'Conserver leurs revenus de la vente d’eau'), 2, 1, 'unfav', -2, 0, L('(−) Rumours against the new water points', '(−) Rumeurs contre les nouveaux points d’eau'), L('Offer roles as pump caretakers or spare-part resellers', 'Proposer des rôles de gardiens de pompe ou de revendeurs de pièces'), L('Opportunities linked to the program', 'Possibilités liées au programme'), L('Individual meetings', 'Rencontres individuelles'), L('As needed', 'Au besoin'), L('Community facilitators', 'Animateurs communautaires'));
  sh(L('Drilling contractors and pump suppliers', 'Entreprises de forage et fournisseurs de pompes'), 'external', L('Fair competition; payment on time', 'Concurrence loyale ; paiement à temps'), 2, 2, 'neutral', 0, 1, L('(+) Quality works · (−) Late delivery of drilling equipment', '(+) Travaux de qualité · (−) Livraison tardive du matériel de forage'), L('Clear bidding documents; works planned outside the rainy season', 'Dossiers d’appel d’offres clairs ; travaux planifiés hors saison des pluies'), L('Procurement plan, payment status', 'Plan de passation, état des paiements'), L('Notices, site meetings', 'Avis, réunions de chantier'), mth, coord);
  sh(L('Regional health directorate', 'Direction régionale de la santé'), 'external', L('Fewer waterborne diseases among children', 'Moins de maladies hydriques chez les enfants'), 2, 2, 'fav', 1, 2, L('(+) Health data, hygiene messages', '(+) Données de santé, messages d’hygiène'), L('Share water quality results; joint hygiene campaign', 'Partager les résultats de qualité de l’eau ; campagne d’hygiène conjointe'), L('Water quality results', 'Résultats de qualité de l’eau'), L('Data exchange', 'Échange de données'), q, L('Monitoring and evaluation officer', 'Responsable du suivi-évaluation'));

  /* ---- results chain and logical framework ---- */
  function result(level, text, parent, task, assumptions, risk) { var r = A.pm.newResult(level, text); r.parent = parent ? parent.id : 0; r.task = task ? task.id : 0; r.assumptions = assumptions || ''; r.risk = risk || 'low'; p.results.push(r); return r; }
  function ind(r, text, unit, base, target, actual, source, method, freq, owner) { r.indicators.push(Object.assign(A.pm.newIndicator(text), { unit: unit, baseline: base, target: target, actual: actual == null ? '' : actual, source: source, method: method, freq: freq, owner: owner })); }
  var me = L('Monitoring and evaluation officer', 'Responsable du suivi-évaluation'), yearly = L('Yearly', 'Annuel');
  var imp = result('impact', L('Public health and living conditions in the Vaïna region are improved', 'La santé publique et les conditions de vie dans la région de Vaïna sont améliorées'), null, null, L('Health services and hygiene campaigns continue in the region.', 'Les services de santé et les campagnes d’hygiène se poursuivent dans la région.'), 'moderate');
  ind(imp, L('Waterborne disease rate among under-five children, compared with the national average', 'Taux de maladies hydriques chez les enfants de moins de cinq ans, par rapport à la moyenne nationale'), L('ratio', 'ratio'), '2', '1.2', null, L('Regional health statistics', 'Statistiques sanitaires régionales'), L('Document review', 'Revue documentaire'), yearly, me);
  var outc = result('outcome', L('Households in the Vaïna region have sustainable access to safe drinking water', 'Les ménages de la région de Vaïna ont un accès durable à l’eau potable'), imp, null, L('Communities agree to pay the maintenance fee. Spare parts remain available in the region.', 'Les communautés acceptent de payer la cotisation d’entretien. Les pièces de rechange restent disponibles dans la région.'), 'high');
  ind(outc, L('Number of people with access to a functional water point', 'Nombre de personnes ayant accès à un point d’eau fonctionnel'), L('people', 'personnes'), '0', '60000', '21000', L('Program survey', 'Enquête du programme'), L('Household survey', 'Enquête auprès des ménages'), yearly, me);
  ind(outc, L('Time spent each day by women and girls collecting water', 'Temps consacré chaque jour par les femmes et les filles à la collecte de l’eau'), L('hours', 'heures'), '3', '1', null, L('Program survey', 'Enquête du programme'), L('Household survey', 'Enquête auprès des ménages'), yearly, me);
  ind(outc, L('Share of household income spent on buying water', 'Part du revenu des ménages consacrée à l’achat d’eau'), '%', '4', '1', null, L('Program survey', 'Enquête du programme'), L('Household survey', 'Enquête auprès des ménages'), yearly, me);
  var o1 = result('output', L('1.1 Water points are built or rehabilitated', '1.1 Les points d’eau sont construits ou réhabilités'), outc, K.c1, L('Drilling equipment is delivered before the rainy season. Groundwater is not contaminated on the selected sites.', 'Le matériel de forage est livré avant la saison des pluies. La nappe n’est pas contaminée sur les sites retenus.'), 'high');
  ind(o1, L('Number of water points built or rehabilitated and in service', 'Nombre de points d’eau construits ou réhabilités et en service'), L('water points', 'points d’eau'), '0', '40', '14', L('Acceptance reports', 'Procès-verbaux de réception'), L('Site visit', 'Visite de site'), mth, L('Eau et Vie Kalanga', 'Eau et Vie Kalanga'));
  var o2 = result('output', L('1.2 Village water management committees are formed', '1.2 Les comités villageois de gestion de l’eau sont formés'), outc, K.c2, L('Partner NGO staff remain in place. Village leaders support the committees.', 'Le personnel des ONG partenaires reste en place. Les chefs de village soutiennent les comités.'), 'moderate');
  ind(o2, L('Number of villages with a trained and active committee', 'Nombre de villages dotés d’un comité formé et actif'), L('villages', 'villages'), '6', '42', '18', L('Committee registers', 'Registres des comités'), L('Follow-up visits', 'Visites de suivi'), q, L('Terre Solidaire', 'Terre Solidaire'));
  var o3 = result('output', L('1.3 A water quality monitoring system is established', '1.3 Un système de suivi de la qualité de l’eau est établi'), outc, K.wq, L('The regional laboratory has reagents and trained staff.', 'Le laboratoire régional dispose de réactifs et de personnel formé.'), 'moderate');
  ind(o3, L('Share of tested water points that comply with the quality standard', 'Part des points d’eau analysés conformes à la norme de qualité'), '%', '0', '90', '81', L('Laboratory test reports', 'Rapports d’analyse du laboratoire'), L('Regular testing', 'Analyses régulières'), q, me);
  var o4 = result('output', L('1.4 Households adopt safe hygiene and water handling practices', '1.4 Les ménages adoptent de bonnes pratiques d’hygiène et de manipulation de l’eau'), outc, K.hyg, L('Households can afford clean storage containers.', 'Les ménages peuvent se procurer des récipients de stockage propres.'), 'low');
  ind(o4, L('Share of households that store drinking water safely', 'Part des ménages qui stockent l’eau de boisson de façon sûre'), '%', '30', '70', null, L('Program survey', 'Enquête du programme'), L('Household survey', 'Enquête auprès des ménages'), yearly, me);
  [[o1, K.ident], [o1, K.hydro], [o1, K.bore], [o1, K.rehab], [o1, K.test], [o2, K.facil], [o2, K.outreach], [o2, K.gov], [o2, K.train], [o3, K.wq], [o4, K.hyg]].forEach(function (a) { result('activity', a[1].name, a[0], a[1]); });
  p.kpis.push(Object.assign(A.pm.newIndicator(L('Share of water points in service', 'Part des points d’eau en service'), 'kpi'), { unit: '%', baseline: '65', target: '95', actual: '74', source: L('Water point inventory', 'Inventaire des points d’eau'), freq: q, owner: me }));
  p.kpis.push(Object.assign(A.pm.newIndicator(L('Average time to repair a broken pump', 'Délai moyen de réparation d’une pompe en panne'), 'kpi'), { unit: L('days', 'jours'), baseline: '45', target: '7', source: L('Committee registers', 'Registres des comités'), freq: q, owner: me }));

  /* ---- risks ---- */
  function rk(ref, kind, cat, cause, event, cons, pr, im, strat, resp, owner, trig, cost, pct, task) {
    var r = A.pm.newRisk(); Object.assign(r, { ref: ref, kind: kind, category: cat, cause: cause, event: event, consequence: cons, prob: pr, impact: im, strategy: strat, response: resp, owner: owner, trigger: trig, costImpact: cost, probPct: pct, task: task ? task.id : 0, review: A.toISO(A.toDay(p.start) + 90) }); p.risks.push(r);
  }
  rk('R01', 'threat', 'procurement', L('drilling equipment is imported and roads close in the rainy season', 'le matériel de forage est importé et les routes ferment à la saison des pluies'), L('deliveries of drilling equipment may be delayed', 'les livraisons de matériel de forage peuvent être retardées'), L('push the boreholes beyond month 18', 'repousser les forages au-delà du mois 18'), 4, 4, 'mitigate', L('Launch the works tender at project start; delivery dates and delay damages in the contract; drill the remote sites first in the dry season.', 'Lancer l’appel d’offres des travaux dès le démarrage ; dates de livraison et pénalités de retard au contrat ; forer d’abord les sites isolés en saison sèche.'), coord, L('Supplier misses the first delivery date', 'Le fournisseur manque la première date de livraison'), 120000, 50, K.bore);
  rk('R02', 'threat', 'social', L('some communities are reluctant to pay for water they used to get for free', 'certaines communautés sont réticentes à payer une eau qu’elles obtenaient gratuitement'), L('communities may refuse to pay the maintenance fee', 'les communautés peuvent refuser de payer la cotisation d’entretien'), L('leave the committees without funds and the pumps without maintenance', 'laisser les comités sans fonds et les pompes sans entretien'), 3, 5, 'mitigate', L('Agree the fee with each village before works start; show what it pays for; involve women in fee management.', 'Convenir de la cotisation avec chaque village avant les travaux ; montrer à quoi elle sert ; associer les femmes à sa gestion.'), L('Terre Solidaire', 'Terre Solidaire'), L('Less than half of the households pay after three months', 'Moins de la moitié des ménages paient après trois mois'), 60000, 40, K.gov);
  rk('R03', 'threat', 'hr', L('partner NGOs offer short contracts and lower pay than other employers', 'les ONG partenaires offrent des contrats courts et des salaires inférieurs aux autres employeurs'), L('trained field staff may leave during the program', 'le personnel de terrain formé peut partir pendant le programme'), L('delay the training of committees', 'retarder la formation des comités'), 3, 3, 'mitigate', L('Contracts for the program duration; train two people per role; hand-over notes.', 'Contrats sur la durée du programme ; former deux personnes par poste ; notes de passation.'), coord, L('Two departures in one quarter', 'Deux départs dans un trimestre'), 30000, 35, K.train);
  rk('R04', 'threat', 'environmental', L('latrines and livestock are close to some of the planned sites', 'des latrines et du bétail sont proches de certains sites prévus'), L('groundwater may be contaminated in certain areas', 'la nappe peut être contaminée dans certaines zones'), L('make new water points unfit for drinking', 'rendre de nouveaux points d’eau impropres à la consommation'), 2, 5, 'avoid', L('Hydrogeological study and water test before drilling; reserve sites; protection perimeter around each water point.', 'Étude hydrogéologique et analyse de l’eau avant forage ; sites de réserve ; périmètre de protection autour de chaque point d’eau.'), L('Eau et Vie Kalanga', 'Eau et Vie Kalanga'), L('A test fails the quality standard', 'Une analyse ne respecte pas la norme de qualité'), 90000, 20, K.hydro);
  rk('R05', 'threat', 'operational', L('several villages can only be reached on foot in the rainy season', 'plusieurs villages ne sont accessibles qu’à pied à la saison des pluies'), L('repairs and follow-up visits may be late', 'les réparations et les visites de suivi peuvent être tardives'), L('keep water points out of service for weeks', 'laisser des points d’eau hors service pendant des semaines'), 3, 3, 'mitigate', L('Stock of spare parts in each cluster of villages; local pump caretakers trained.', 'Stock de pièces de rechange par groupe de villages ; gardiens de pompe locaux formés.'), L('Eau et Vie Kalanga', 'Eau et Vie Kalanga'), L('Repair time above 15 days', 'Délai de réparation supérieur à 15 jours'), 25000, 40, K.rehab);
  rk('R06', 'opportunity', 'financial', L('the regional council is preparing its own water budget', 'le conseil régional prépare son propre budget pour l’eau'), L('the region may co-finance preventive maintenance', 'la région peut cofinancer l’entretien préventif'), L('secure maintenance after the program ends', 'assurer l’entretien après la fin du programme'), 2, 4, 'enhance', L('Share cost data and results with the council; invite it to the steering committee.', 'Partager les coûts et les résultats avec le conseil ; l’inviter au comité de pilotage.'), coord, L('Council budget session', 'Session budgétaire du conseil'), 80000, 25, null);

  /* ---- problem tree and objectives tree ---- */
  function note(kind, parent, text, goal) { var n = A.tree.add(kind, parent ? parent.id : 0, text); n.goal = goal || ''; return n; }
  var core = note('core', null, L('Households in the Vaïna region do not have reliable access to drinking water', 'Les ménages de la région de Vaïna n’ont pas un accès fiable à l’eau potable'), outc.text);
  var e1 = note('effect', core, L('The waterborne disease rate among under-five children is twice the national average', 'Le taux de maladies hydriques chez les enfants de moins de cinq ans est le double de la moyenne nationale'), L('Waterborne diseases among under-five children are reduced', 'Les maladies hydriques chez les enfants de moins de cinq ans reculent'));
  var e0 = note('effect', e1, L('Poor public health and living conditions in the Vaïna region', 'Santé publique et conditions de vie dégradées dans la région de Vaïna'), imp.text);
  var e2 = note('effect', core, L('Women and girls spend 3 hours a day collecting water', 'Les femmes et les filles consacrent 3 heures par jour à la collecte de l’eau'), L('Women and girls spend less than one hour a day collecting water', 'Les femmes et les filles consacrent moins d’une heure par jour à la collecte de l’eau'));
  var e2a = note('effect', e2, L('Girls miss school and women have less time for income-generating activities', 'Les filles manquent l’école et les femmes ont moins de temps pour les activités génératrices de revenus'), L('Girls attend school and women develop income-generating activities', 'Les filles vont à l’école et les femmes développent des activités génératrices de revenus'));
  var e3 = note('effect', core, L('Households spend 4 % of their income buying water from informal vendors', 'Les ménages dépensent 4 % de leur revenu pour acheter de l’eau à des vendeurs informels'), L('Households spend less than 1 % of their income on water', 'Les ménages consacrent moins de 1 % de leur revenu à l’eau'));
  var c1 = note('cause', core, L('More than 35 % of water points are out of service or functioning poorly', 'Plus de 35 % des points d’eau sont hors service ou fonctionnent mal'), o1.text);
  var c1a = note('cause', c1, L('Pumps are old and preventive maintenance is virtually nonexistent', 'Les pompes sont vieilles et l’entretien préventif est presque inexistant'), L('Pumps are replaced or repaired and maintained preventively', 'Les pompes sont remplacées ou réparées et entretenues de façon préventive'));
  var c1a1 = note('cause', c1a, L('The preventive maintenance budget is insufficient', 'Le budget d’entretien préventif est insuffisant'), L('A maintenance fund exists in each village', 'Un fonds d’entretien existe dans chaque village'));
  var c1b = note('cause', c1, L('Long delivery times for spare parts in remote villages', 'Longs délais de livraison des pièces de rechange dans les villages isolés'), L('Spare parts are stocked close to the villages', 'Des pièces de rechange sont stockées près des villages'));
  var c1b1 = note('cause', c1b, L('Topography makes access to some villages difficult for repairs', 'Le relief rend l’accès à certains villages difficile pour les réparations'), L('Local pump caretakers carry out the first repairs', 'Des gardiens de pompe locaux assurent les premières réparations'));
  var c2 = note('cause', core, L('Village water committees are absent or inactive in 36 of the 42 villages', 'Les comités villageois de l’eau sont absents ou inactifs dans 36 des 42 villages'), o2.text);
  var c2a = note('cause', c2, L('Committees lack technical training in maintenance', 'Les comités manquent de formation technique à l’entretien'), L('Committees are trained in maintenance', 'Les comités sont formés à l’entretien'));
  var c2b = note('cause', c2, L('The two NGOs have only 8 field teams for 42 villages', 'Les deux ONG n’ont que 8 équipes de terrain pour 42 villages'), L('Community facilitators are recruited and trained', 'Des animateurs communautaires sont recrutés et formés'));
  var c2c = note('cause', c2, L('Some communities are reluctant to pay a maintenance fee', 'Certaines communautés sont réticentes à payer une cotisation d’entretien'), L('Communities agree on and pay a maintenance fee', 'Les communautés conviennent d’une cotisation d’entretien et la paient'));
  var c3 = note('cause', core, L('Water quality is not tested regularly', 'La qualité de l’eau n’est pas analysée régulièrement'), o3.text);
  var c4 = note('cause', core, L('Unsafe hygiene and water handling practices in households', 'Pratiques d’hygiène et de manipulation de l’eau peu sûres dans les ménages'), o4.text);
  note('note', null, L('Parking lot: the topography cannot be changed by the program. Treat it as a risk.', 'À traiter plus tard : le relief ne peut pas être changé par le programme. Le traiter comme un risque.'));
  /* one factor can feed several others */
  A.tree.linksOf(c2a).push(c1a.id); A.tree.linksOf(c2c).push(c1a1.id); A.tree.linksOf(e1).push(e2a.id);
  A.tree.autoLayout();
  imp.fromNode = e0.id; outc.fromNode = core.id; o1.fromNode = c1.id; o2.fromNode = c2.id; o3.fromNode = c3.id; o4.fromNode = c4.id;

  /* ---- baseline, then the status at month 6 and month 12 ---- */
  A.setBaseline();
  function status(month, rows) {
    var st = A.evm.addStatus(A.toISO(cal.dateOf(month * MO) - 1)); if (!st) return;
    rows.forEach(function (r) { st.pct[K[r[0]].id] = r[1]; st.ac[K[r[0]].id] = r[2]; });
    ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9', 'w10'].forEach(function (k) { st.pct[K[k].id] = 100; st.ac[K[k].id] = Math.round((A.S.info.get(K[k].id) || {}).cost || 0); });
    A.procTasks(K.c_hydro).concat(A.procTasks(K.c_bore), A.procTasks(K.c_rehab)).forEach(function (t) { st.pct[t.id] = 100; });
    return st;
  }
  status(6, [['ident', 100, 60000], ['hydro', 100, 260000], ['bore', 5, 110000], ['rehab', 15, 80000], ['facil', 100, 78000], ['outreach', 45, 50000], ['wq', 30, 60000], ['pmu', Math.round(600 / 36), 150000]]);
  var st12 = status(12, [['ident', 100, 60000], ['hydro', 100, 260000], ['bore', 20, 380000], ['rehab', 48, 250000], ['facil', 100, 216000 - 92000 - 29000 - Math.round(A.S.info.get(K.ws.id).cost)], ['outreach', 80, 92000], ['gov', 25, 29000], ['wq', 100, 180000], ['hyg', 66, 70000], ['pmu', Math.round(1200 / 36), 300000]]);
  if (st12) st12.note = L('Coordination meeting of 14 March: the Mbara pump is non-compliant, training is delayed in three villages, USD 15,000 reallocated from awareness to water quality monitoring.', 'Réunion de coordination du 14 mars : la pompe de Mbara est non conforme, la formation est retardée dans trois villages, 15 000 USD réaffectés de la sensibilisation au suivi de la qualité de l’eau.');
  A.evm.sync();
  A.P = saved;
  return p;
};
