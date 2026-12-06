// Moteur : outils, catalogue Parcoursup, création du personnage, lycée, Parcoursup.
(function () {
  const EG = window.EG;
  const R = {
    r: Math.random,
    int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
    n: (m = 0, s = 1) => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return m + s * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); },
    pick: a => a[Math.floor(Math.random() * a.length)],
    ch: p => Math.random() < p
  };
  const cl = (x, a, b) => Math.max(a, Math.min(b, x));
  const r1 = x => Math.round(x * 10) / 10;
  EG.R = R; EG.cl = cl; EG.r1 = r1;
  EG.eur = x => (x < 0 ? '−' : '') + Math.abs(Math.round(x)).toLocaleString('fr-FR') + ' €';
  EG.slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
  EG.cityDep = s => { if (s.includes('|')) { const [n, d] = s.split('|'); return { v: n, dep: d }; } return { v: s, dep: EG.villeInfo(s).dep }; };
  EG.SMIC_H = 9.52; // net horaire 2025 (approx.)

  EG.KINDS = {
    licence: { dur: 3, niv: 3, w: 4, diff: 0.3, t: 'Licence' }, licsel: { dur: 3, niv: 3, w: 5, diff: 0.6, t: 'Licence sélective' },
    las: { dur: 3, niv: 3, w: 5.5, diff: 0.7, t: 'Licence accès santé (L.AS)' }, pass: { dur: 1, niv: 0, w: 7.5, diff: 1.6, t: "Parcours d'accès spécifique santé" },
    but: { dur: 3, niv: 3, w: 5, diff: 0, t: 'Bachelor universitaire de technologie' }, bts: { dur: 2, niv: 2, w: 4.5, diff: -0.4, t: 'Brevet de technicien supérieur' },
    cpge: { dur: 2, niv: 2, w: 8, diff: 3, t: 'Classe préparatoire aux grandes écoles' }, prepaINP: { dur: 2, niv: 2, w: 6, diff: 0.8, t: 'La Prépa des INP' },
    inge5: { dur: 5, niv: 5, w: 5.5, diff: 0.4, t: "Diplôme d'ingénieur (5 ans)" }, inge3: { dur: 3, niv: 5, w: 4.5, diff: 0, t: "Cycle ingénieur (3 ans)" },
    com5: { dur: 5, niv: 5, w: 3.5, diff: -0.5, t: 'Programme grande école (5 ans)' }, com3: { dur: 3, niv: 5, w: 3.5, diff: -0.5, t: 'Programme grande école' },
    bba: { dur: 3, niv: 3, w: 3.5, diff: -0.4, t: 'Bachelor' }, iep: { dur: 5, niv: 5, w: 5, diff: 0.3, t: 'Diplôme d\'IEP' },
    vet: { dur: 6, niv: 5, w: 6.5, diff: 0.6, t: 'Diplôme d\'État de docteur vétérinaire' }, archi: { dur: 5, niv: 5, w: 6, diff: 0.3, t: "Diplôme d'État d'architecte" },
    art: { dur: 5, niv: 5, w: 5, diff: 0, t: 'Diplôme d\'école d\'art (DNSEP)' }, dnmade: { dur: 3, niv: 3, w: 5, diff: 0, t: 'DN MADE' },
    cine: { dur: 3, niv: 3, w: 5.5, diff: 0, t: 'École de cinéma' }, musique: { dur: 5, niv: 5, w: 7, diff: 0.5, t: 'Conservatoire supérieur' },
    theatre: { dur: 3, niv: 3, w: 6, diff: 0.3, t: 'École supérieure de théâtre' }, para: { dur: 3, niv: 3, w: 5, diff: 0.2, t: 'Formation paramédicale' },
    social: { dur: 3, niv: 3, w: 4, diff: -0.2, t: 'Diplôme d\'État du travail social' }, ifsi: { dur: 3, niv: 3, w: 5, diff: 0, t: "Diplôme d'État d'infirmier" },
    med: { dur: 5, niv: 5, w: 7, diff: 0.8, t: 'Études de médecine (2e à 6e année)' }, pharma: { dur: 5, niv: 5, w: 6, diff: 0.5, t: 'Études de pharmacie' },
    dent: { dur: 5, niv: 5, w: 6, diff: 0.5, t: "Études d'odontologie" }, sf: { dur: 4, niv: 5, w: 6, diff: 0.4, t: 'Études de maïeutique (sage-femme)' },
    kine: { dur: 4, niv: 5, w: 5.5, diff: 0.3, t: 'Diplôme d\'État de masseur-kinésithérapeute' }, internat: { dur: 4, niv: 8, w: 7, diff: 0, t: 'Internat de médecine' },
    master: { dur: 2, niv: 5, w: 4.5, diff: 0.2, t: 'Master' }, licpro: { dur: 1, niv: 3, w: 4, diff: -0.3, t: 'Licence professionnelle' },
    ats: { dur: 1, niv: 2, w: 7, diff: 1.5, t: 'Prépa ATS (post-BTS/BUT)' }, dcg: { dur: 3, niv: 3, w: 5, diff: 0.5, t: 'DCG — diplôme de comptabilité et de gestion' },
    dscg: { dur: 2, niv: 5, w: 5, diff: 0.6, t: 'DSCG — diplôme supérieur de comptabilité et de gestion' }, conc: { dur: 1, niv: 0, w: 4, diff: 0, t: 'Formation après concours' }
  };
  EG.KIND_LABEL = { licence: 'Licence', licsel: 'Licence sélective', las: 'L.AS', pass: 'PASS', but: 'BUT', bts: 'BTS', cpge: 'Prépa', prepaINP: 'Prépa intégrée', inge5: 'Ingénieur', inge3: 'Ingénieur', com5: 'Commerce', com3: 'Commerce', bba: 'Bachelor', iep: 'IEP', vet: 'Vétérinaire', archi: 'Architecture', art: 'Art & design', dnmade: 'DN MADE', cine: 'Cinéma', musique: 'Musique', theatre: 'Théâtre', para: 'Paramédical', social: 'Travail social', ifsi: 'Infirmier', dcg: 'Comptabilité' };

  function F(o) {
    const d = EG.depByCode(o.dep); o.r = d ? d.r : 'IDF';
    const K = EG.KINDS[o.k]; o.dur = o.dur || K.dur; o.niv = o.niv != null ? o.niv : K.niv; o.t = o.t || K.t;
    if (o.k === 'art' && o.dur === 3) o.niv = 3;
    o.id = o.id || EG.slug(o.k + '-' + o.n + '-' + o.e + '-' + o.v);
    return o;
  }
  EG.F = F;

  EG.buildCatalog = function () {
    const C = [];
    for (const u of EG.UNIVS) {
      for (const m of EG.MENTIONS) {
        if (!u.dom.includes(m.d)) continue;
        if (m.id === 'scpo' && u.pres < 64) continue;
        const acc = Math.round(cl(93 - m.ten * 45 - Math.max(0, u.pres - 62) * 1.1 - (u.dep === '75' ? 8 : 0), 12, 96));
        C.push(F({ k: 'licence', n: 'Licence ' + m.n, e: u.n, v: u.v, dep: u.dep, acc, frais: 178, pres: u.pres, p: m.p, tags: ['licence', ...m.tags], mention: m.id, univ: u.id }));
        if (m.las && u.dom.includes('M')) C.push(F({ k: 'las', n: 'L.AS — ' + m.n + ' (option accès santé)', e: u.n, v: u.v, dep: u.dep, acc: Math.round(cl(acc - 18, 10, 75)), frais: 178, pres: u.pres, p: ['bio', 'scidur'].includes(m.p) ? 'sante' : m.p, tags: ['licence', ...m.tags], mention: m.id, univ: u.id }));
      }
      if (u.dom.includes('M')) C.push(F({ k: 'pass', n: 'PASS — accès santé (médecine, pharmacie, odontologie, maïeutique, kiné)', e: u.n, v: u.v, dep: u.dep, acc: Math.round(cl(48 - (u.pres - 60) * 0.9 - (u.dep === '75' ? 6 : 0), 14, 55)), frais: 178, pres: u.pres, p: 'sante', tags: ['sante'], univ: u.id }));
    }
    const butBy = Object.fromEntries(EG.BUTS.map(b => [b.c, b]));
    for (const i of EG.IUTS) for (const c of i.specs) {
      const b = butBy[c]; if (!b) continue;
      C.push(F({ k: 'but', n: 'BUT ' + b.n, e: i.n, v: i.v, dep: i.dep, acc: Math.round(cl(EG.BUT_ACC[c] - (i.pres - 58) * 0.6, 8, 85)), frais: 178, pres: i.pres, p: b.p, tags: ['but', ...b.tags], but: c, par: b.par, alt: true }));
    }
    const prefs = EG.DEPS.map(d => ({ v: d.v[0].n, dep: d.c }));
    const bigs = [];
    EG.DEPS.forEach(d => d.v.forEach((v, i) => { if (v.t === 'M' || v.t === 'G' || (i === 0 && v.t === 'V')) bigs.push({ v: v.n, dep: d.c }); }));
    for (const b of EG.BTSS) {
      const cities = b.spread === 'A' ? prefs : b.spread === 'B' ? bigs : b.spread.map(EG.cityDep);
      for (const c of cities) {
        const vi = EG.villeInfo(c.v), big = vi.t === 'M';
        C.push(F({ k: 'bts', n: (b.agri ? 'BTSA ' : 'BTS ') + b.n, e: (b.agri ? 'Lycée agricole public' : 'Lycée public — section de techniciens supérieurs') + ' de ' + c.v, v: c.v, dep: c.dep, acc: Math.round(cl(b.acc - (big ? 8 : 0) - (c.dep === '75' ? 6 : 0), 6, 90)), frais: 0, pres: big ? 56 : 50, p: b.p, tags: ['bts', ...b.tags], bts: b.c, alt: true }));
      }
    }
    for (const c of bigs.filter((x, i) => i % 2 === 0)) C.push(F({ k: 'dcg', n: 'DCG — Diplôme de comptabilité et de gestion', e: 'Lycée public — classe de DCG de ' + c.v, v: c.v, dep: c.dep, acc: 52, frais: 0, pres: 55, p: 'gestion', tags: ['compta', 'gestion', 'dcg'], alt: true }));
    for (const c of EG.CPGES) for (const f of c.fil) {
      const fi = EG.FILIERES[f];
      C.push(F({ k: 'cpge', n: 'CPGE ' + fi.n, e: c.n, v: c.v, dep: c.dep, acc: Math.round(cl(8 + (99 - c.pres) * 1.9 + (fi.techno ? 15 : 0) + (fi.g === 'let' ? 8 : 0), 5, 75)), frais: c.prive ? 2400 : 0, pres: c.pres, p: fi.p, tags: ['cpge'], fil: f, internat: c.internat }));
    }
    for (const e of EG.ECOLES_PB) C.push(F({ k: e.k, n: e.t, e: e.n, v: e.v, dep: e.dep, acc: e.acc, frais: e.frais, pres: e.pres, p: e.p, tags: e.tags, dur: e.dur, t: e.t }));
    const ifsiV = new Map(); EG.DEPS.forEach(d => ifsiV.set(d.v[0].n + '|' + d.c, { v: d.v[0].n, dep: d.c }));
    [['Brest', '29'], ['Reims', '51'], ['Pointe-à-Pitre', '971'], ['Le Havre', '76'], ['Mulhouse', '68'], ['Bayonne', '64']].forEach(x => ifsiV.set(x[0] + '|' + x[1], { v: x[0], dep: x[1] }));
    for (const c of ifsiV.values()) {
      const chu = EG.CHU.includes(c.v);
      C.push(F({ k: 'ifsi', n: "Diplôme d'État d'infirmier (IFSI)", e: 'IFSI du ' + (chu ? 'CHU' : 'centre hospitalier') + ' de ' + c.v, v: c.v, dep: c.dep, acc: c.dep === '75' ? 14 : chu ? 26 : 40, frais: 178, pres: chu ? 62 : 56, p: 'paramed', tags: ['DE_infirmier', 'infirmier', 'sante'] }));
    }
    for (const p of EG.PARAMED) for (const s of p[3]) {
      const c = EG.cityDep(s), k = p[5] || 'para';
      C.push(F({ k, n: p[0], e: (k === 'social' ? 'Institut régional du travail social' : 'Institut de formation') + ' — ' + c.v, v: c.v, dep: c.dep, acc: p[2], frais: k === 'social' ? 180 : 178, pres: 62, p: k === 'social' ? 'social' : 'paramed', tags: p[4], dur: p[1], niv: p[1] >= 5 ? 5 : 3 }));
    }
    for (const s of EG.DNMADE_VILLES) {
      const c = EG.cityDep(s);
      C.push(F({ k: 'dnmade', n: 'DN MADE — Diplôme national des métiers d\'art et du design', e: "Lycée public d'arts appliqués — " + c.v, v: c.v, dep: c.dep, acc: 22, frais: 0, pres: 64, p: 'arts', tags: ['design', 'graphisme', 'arts'] }));
    }
    return C;
  };

  // ---------- Création ----------
  EG.newState = function (o) {
    const pcs = EG.PCS.find(p => p.id === o.pcs), rev = EG.REVENUS[o.rev], dp = EG.DIPL_PARENTS[o.dipl];
    const qm = { centre: 3, resid: 1, qpv: -4, rural: -1 }[o.quartier];
    let ech = rev.base; let pts = 0;
    if (o.fratrie >= 3) pts++; if (o.fratrie >= 4) pts++; if (o.mono) pts++; if (o.quartier === 'rural') pts++;
    if (ech >= -1) ech = cl(ech + pts, -1, 7); else if (ech === -2 && pts >= 2) ech = 0; else ech = -1;
    if (ech === -1 && rev.base === -1 && pts >= 1) ech = 0;
    const fratF = 1 + 0.25 * (o.fratrie - 1);
    const st = {
      niv: Math.round(cl(o.niv != null ? o.niv : 52 + pcs.cult * 0.6 + dp.c * 0.6 + qm + R.n(0, 8), 20, 92)),
      mot: Math.round(cl(62 + R.n(0, 8), 30, 90)), nrj: 78,
      res: Math.round(cl(28 + pcs.res + (o.rev - 4) * 2 + qm, 2, 80)),
      ang: Math.round(cl(38 + pcs.cult * 0.5 + o.rev * 2 + R.n(0, 8), 5, 90)),
      cult: Math.round(cl(50 + pcs.info + dp.c + qm + R.n(0, 6), 10, 95))
    };
    return {
      v: 1, phase: 'lycee_choix', perso: Object.assign({}, o, { ech, aide: Math.round(rev.aide / fratF), cap: Math.round(rev.cap / fratF), csp: o.pcs }),
      age: 15, annee: 2026, st, argent: Math.round(rev.cap > 0 ? 150 : 0), dette: 0, epargne: 0,
      eng: { sport: 0, arts: 0, asso: 0, sci: 0, langues: 0 }, flags: {}, ly: null, ps: null, cur: null, dipl: [], hist: [], log: [],
      job: null, carr: { annees: 0, cumul: 0, sat: [], pics: [] }, pending: null, ev: null
    };
  };
  EG.log = (S, t) => { S.log.unshift({ an: S.annee, age: S.age, t }); if (S.log.length > 160) S.log.length = 160; };
  EG.hist = (S, titre, sous, type) => S.hist.push({ an: S.annee, age: S.age, titre, sous, type });
  EG.home = S => { const d = EG.depByCode(S.perso.dep); const v = d.v.find(x => x.n === S.perso.ville) || d.v[0]; return { dep: d.c, r: d.r, v: v.n, t: v.t, l: v.l }; };

  // ---------- Lycée ----------
  EG.lyceeOptions = function (S) {
    const h = EG.home(S), q = S.perso.quartier, out = [];
    const city = q === 'rural' ? EG.depByCode(h.dep).v[0].n : h.v;
    for (const t of EG.LYCEE_TYPES) {
      if (t.bours && S.perso.ech < 0) continue;
      const frais = t.frais;
      const trop = frais > 0 && S.perso.rev <= 1;
      out.push({ id: t.id, n: t.n + (t.internat ? '' : ' — ' + city), ville: city, pres: t.pres[q], voies: t.voies, frais, agri: !!t.agri, internat: !!t.internat, dispo: !trop, why: trop ? 'Frais de scolarité trop lourds pour ta famille' : '' });
    }
    for (const l of EG.LYCEES_REELS.filter(x => x.dep === h.dep)) {
      const ok = S.st.niv >= l.sel - 4, cher = l.prive && S.perso.rev <= 2;
      out.push({ id: l.id, n: l.n + ' — ' + l.ville, ville: l.ville, pres: l.pres, voies: ['gen', 'techno'].slice(0, l.pres > 80 ? 1 : 2), frais: l.frais, reel: true, dispo: ok && !cher, why: !ok ? 'Dossier de 3e insuffisant (niveau ' + l.sel + ' attendu)' : cher ? 'Frais trop élevés' : '' });
    }
    return out;
  };
  EG.choisirLycee = function (S, opt, bacpro) {
    S.ly = { id: opt.id, n: opt.n, ville: opt.ville, pres: opt.pres, voies: opt.voies, frais: opt.frais, agri: opt.agri, voie: opt.voies.length === 1 && opt.voies[0] === 'pro' ? 'pro' : null, serie: null, bacpro: bacpro || null, spes: [], spesT: [], opts: [], notes: {}, an: 1 };
    if (bacpro) S.ly.voie = 'pro';
    S.phase = 'lycee';
    EG.hist(S, opt.n.split(' — ')[0], S.ly.voie === 'pro' ? 'Bac pro ' + EG.BACPRO.find(b => b.id === bacpro).n : 'Entrée en seconde', 'ly');
    EG.log(S, 'Rentrée en seconde : ' + opt.n + '.');
    S.ev = EG.tirerEvenement(S, 'ly');
  };
  EG.LY_ANNEES = ['Seconde', 'Première', 'Terminale'];
  EG.ACTIVITES = [
    { id: 'sport', n: 'Sport (club, compétition)' }, { id: 'arts', n: 'Pratique artistique (musique, théâtre, dessin)' },
    { id: 'asso', n: 'Engagement associatif / délégué' }, { id: 'sci', n: 'Club scientifique, robotique, olympiades' }, { id: 'langues', n: 'Langues, échanges, séjours' }
  ];
  // Points : travail, job, activité, repos (total 10)
  EG.calcNote = function (S, pts, w, diff, extra = 0) {
    let n = 4 + S.st.niv * 0.13 + (pts.trav >= w ? (pts.trav - w) * 0.45 : (pts.trav - w) * 0.8) + (S.st.nrj - 50) * 0.03 + (S.st.mot - 50) * 0.025 - diff + extra + R.n(0, 1.1);
    if (pts.job > 3) n -= (pts.job - 3) * 0.3;
    return cl(r1(n), 0, 20);
  };
  EG.applyPts = function (S, pts, note, intensite) {
    const st = S.st, act = pts.act || 'sport';
    st.niv = cl(st.niv + (pts.trav - 3) * 1.3 * (1 - st.niv / 135) + (intensite || 0), 5, 100);
    const charge = pts.trav + pts.job + pts.eng;
    st.nrj = cl(st.nrj + (pts.repos - 2.5) * 7 - Math.max(0, charge - 8) * 5 + (act === 'sport' ? pts.eng : 0), 0, 100);
    st.mot = cl(st.mot + (note - 11) * 1.6 + (pts.repos - 2) * 2 + (act === 'arts' ? pts.eng * 0.8 : 0) + R.n(0, 3), 0, 100);
    st.res = cl(st.res + pts.eng * (act === 'asso' ? 1.8 : 0.8) + pts.job * 0.4, 0, 100);
    if (act === 'langues') st.ang = cl(st.ang + pts.eng * 2.2, 0, 100);
    st.ang = cl(st.ang + 1, 0, 100);
    S.eng[act] = (S.eng[act] || 0) + pts.eng;
    if (act === 'sci') st.niv = cl(st.niv + pts.eng * 0.3, 0, 100);
    st.niv = Math.round(st.niv); st.nrj = Math.round(st.nrj); st.mot = Math.round(st.mot); st.res = Math.round(st.res); st.ang = Math.round(st.ang);
  };
  EG.jouerAnneeLycee = function (S, pts) {
    const ly = S.ly, an = ly.an, pres = ly.pres;
    const w = ly.voie === 'pro' ? 3.5 : 4 + (pres - 55) / 20;
    const diff = (pres - 55) / 25 + (ly.voie === 'techno' ? -0.4 : 0) + (ly.voie === 'pro' ? -0.6 : 0);
    if (S.ev && S.ev.choisi) EG.appliquerEffets(S, S.ev.choisi.e);
    let note = EG.calcNote(S, pts, w, diff);
    if (S.st.nrj < 15) { note = cl(note - 1.5, 0, 20); EG.log(S, 'Grosse fatigue en fin d\'année : les résultats s\'en ressentent.'); }
    EG.applyPts(S, pts, note, (pres - 50) / 18);
    const gain = pts.job * 52 * 4.5 * EG.SMIC_H * 0.8; // job étudiant (≈ 4,5 h / semaine par point)
    S.argent += Math.round(gain) + Math.round(S.perso.aide * 0.15 * 12);
    const res = { an, note, gain: Math.round(gain), details: [] };
    const key = ['seconde', 'premiere', 'terminale'][an - 1];
    ly.notes[key] = note;
    if (an === 2 && ly.voie !== 'pro') {
      const fr = cl(r1(note + (S.st.cult - 55) / 12 + R.n(0, 1.6)), 2, 20), oral = cl(r1(note + (S.st.mot - 50) / 15 + R.n(0, 2)), 2, 20);
      const ma = cl(r1(note + (ly.voie === 'gen' && ly.spes.includes('maths') ? 0.8 : -0.5) + R.n(0, 1.8)), 1, 20);
      ly.eaf = { ecrit: fr, oral, maths: ma };
      res.details.push(['Bac de français — écrit', fr], ['Bac de français — oral', oral], ['Épreuve anticipée de mathématiques', ma]);
    }
    if (ly.voie === 'pro') res.details.push(['Période de formation en milieu professionnel', 'validée']);
    if (an === 3) { /* bac calculé après Parcoursup */ }
    EG.log(S, EG.LY_ANNEES[an - 1] + ' : moyenne ' + note.toFixed(1).replace('.', ',') + '/20.');
    S.ev = null;
    return res;
  };
  EG.calcBac = function (S) {
    const ly = S.ly, cc = ((ly.notes.premiere || 10) + (ly.notes.terminale || 10)) / 2;
    const ep = [];
    const base = ly.notes.terminale;
    const e = (lbl, b) => { const x = cl(r1(base + b + R.n(0, 1.6)), 0, 20); ep.push([lbl, x]); return x; };
    if (ly.voie === 'pro') { e('Épreuves professionnelles', 1); e('Épreuves générales', -0.5); }
    else {
      if (ly.eaf) { ep.push(['Français écrit (1re)', ly.eaf.ecrit], ['Français oral (1re)', ly.eaf.oral], ['Mathématiques anticipées (1re)', ly.eaf.maths]); }
      e('Philosophie', (S.st.cult - 55) / 15 - 0.8);
      (ly.voie === 'gen' ? ly.spesT.map(s => EG.SPES.find(x => x.id === s).n) : ['Spécialité 1 de la série', 'Spécialité 2 de la série']).forEach(n => e('Spécialité — ' + n, 0.4));
      e('Grand oral', (S.st.mot - 50) / 12 + (S.st.res - 30) / 30);
    }
    const moyEp = ep.reduce((a, b) => a + b[1], 0) / ep.length;
    const bac = r1(cc * 0.4 + moyEp * 0.6);
    let mention = bac >= 18 ? 'Très bien avec les félicitations du jury' : bac >= 16 ? 'Très bien' : bac >= 14 ? 'Bien' : bac >= 12 ? 'Assez bien' : bac >= 10 ? 'Sans mention' : bac >= 8 ? 'Rattrapage' : 'Ajourné';
    let ok = bac >= 10;
    if (bac >= 8 && bac < 10) { ok = R.ch(0.62); mention = ok ? 'Admis au second groupe (rattrapage)' : 'Ajourné après rattrapage'; }
    ly.bac = { note: bac, mention, ok, ep, cc: r1(cc) };
    return ly.bac;
  };

  // ---------- Parcoursup ----------
  EG.fit = function (S, p) {
    const P = EG.PROFILS[p] || EG.PROFILS.gen, ly = S.ly;
    if (!ly || p === 'gen') return 0;
    if (ly.voie === 'gen') {
      let sc = 0; for (const s of ly.spesT) sc += (P.s[s] || 0);
      for (const s of ly.spes) if (!ly.spesT.includes(s)) sc += (P.s[s] || 0) * 0.5;
      for (const o of ly.opts) sc += (P.s[o] || 0);
      let b = cl(sc - 5, -7, 6);
      if (P.req === 'maths' && !ly.spesT.includes('maths')) b -= (ly.opts.includes('mcomp') && p !== 'mpsi' && p !== 'ecg') ? 3 : 9;
      return b;
    }
    if (ly.voie === 'techno') { const w = (P.t || {})[ly.serie] || 0; return cl((w - 3) * 2, -10, 5); }
    if (ly.voie === 'pro') { const bp = EG.BACPRO.find(b => b.id === ly.bacpro); return (P.pro || []).includes(bp.dom) ? 3 : -10; }
    return 0;
  };
  EG.dossierPS = function (S, f) {
    const ly = S.ly, moy = ((ly.notes.premiere || 10) + (ly.notes.terminale || ly.notes.premiere || 10)) / 2;
    let D = (moy + (ly.pres - 55) / 18) * 4.5 + EG.fit(S, f.p) + (S.ps ? S.ps.lettre : 2);
    const e = S.eng, engT = e.sport + e.arts + e.asso + e.sci + e.langues;
    D += Math.min(4, engT / 5);
    const sel = f.acc < 60 || f.k !== 'licence';
    if (sel && S.perso.ech >= 0) D += 2;
    if (sel && S.flags.cordees) D += 2;
    if (S.flags.cgeneral && sel) D += 3;
    if (f.k === 'but' && ly.voie === 'techno' && EG.fit(S, f.p) >= 0) D += 6;
    if (f.k === 'bts' && ly.voie === 'pro' && EG.fit(S, f.p) > 0) D += 9;
    if (f.k === 'bts' && ly.voie === 'techno' && EG.fit(S, f.p) >= 0) D += 4;
    if (ly.voie === 'pro' && !['bts', 'social', 'ifsi', 'dcg'].includes(f.k)) D -= 6;
    if (['art', 'dnmade', 'musique', 'theatre', 'cine'].includes(f.k)) D += (e.arts - 5) * 1.4;
    if (f.mention === 'staps') D += (e.sport - 4) * 0.8;
    if (f.k === 'licence' && f.acc >= 55 && f.r === EG.home(S).r) D += 6;
    return D;
  };
  // Les grandes universités étrangères ne sont jamais « larges » : leur taux réel est plafonné selon le prestige
  EG.accEff = f => f.r === 'ETR' && f.pres >= 90 ? Math.min(f.acc, Math.round(12 + (100 - f.pres) * 1.6)) : f.acc;
  EG.seuil = f => { const a = EG.accEff(f); return 32 + (100 - a) * 0.55 + (a < 15 ? 4 : 0) + (a < 8 ? 3 : 0) + (a < 30 ? (30 - a) * 0.45 : 0); };
  // Part d'aléa des formations ultra-sélectives : même un dossier parfait n'est pas sûr d'être pris
  EG.plafond = f => cl(0.02 + EG.accEff(f) * (f.k === 'cpge' ? 5.5 : ['inge5', 'licsel', 'pass', 'las'].includes(f.k) ? 4.5 : 3.6) / 100, 0.06, 1);
  EG.chanceLabel = function (S, f) {
    const m = EG.dossierPS(S, f) - EG.seuil(f), cap = EG.plafond(f);
    if (f.k === 'licence' && f.acc >= 55) return m > -12 ? ['Très bonnes', 'ok'] : ['Incertaines', 'mid'];
    let i = m > 6 ? 0 : m > 0 ? 1 : m > -6 ? 2 : m > -12 ? 3 : 4;
    if (cap < 0.4) i = Math.max(i, 2); else if (cap < 0.75) i = Math.max(i, 1);
    return [['Très bonnes', 'ok'], ['Correctes', 'ok2'], ['Incertaines', 'mid'], ['Faibles', 'low'], ['Très faibles', 'bad']][i];
  };
  EG.lancerParcoursup = function (S) {
    S.phase = 'parcoursup';
    S.ps = S.ps && S.ps.reorient ? Object.assign(S.ps, { voeux: [], res: null, tour: 0 }) : { voeux: [], lettre: 2, res: null, tour: 0, reorient: false };
  };
  EG.resultatsPS = function (S) {
    const ps = S.ps; ps.res = [];
    for (const id of ps.voeux) {
      const f = EG.CATI[id]; if (!f) continue;
      let m = EG.dossierPS(S, f) - EG.seuil(f) + R.n(0, 4.5);
      if (!R.ch(EG.plafond(f))) m -= 25;
      let st;
      if (f.k === 'licence' && f.acc >= 55) st = m > -4 ? 'oui' : m > -14 ? 'ouisi' : 'attente';
      else st = m > 0 ? 'oui' : m > -5 ? 'attente' : 'non';
      const rang = st === 'attente' ? Math.max(1, Math.round(-m * (f.acc < 20 ? 40 : 18) + R.int(1, 30))) : 0;
      ps.res.push({ id, st, m, rang });
    }
    ps.tour = 1;
  };
  EG.tourSuivantPS = function (S) {
    const ps = S.ps; ps.tour++;
    for (const r of ps.res) if (r.st === 'attente') {
      r.m += 0.3 + R.r() * 0.8;
      r.rang = Math.max(1, Math.round(r.rang * (0.55 + R.r() * 0.3)));
      if (r.m > 0) { r.st = 'oui'; r.rang = 0; }
    }
  };
  EG.phaseComplementaire = function (S) {
    const h = EG.home(S);
    const ok = EG.CAT.filter(f => f.r !== 'ETR' && ((f.k === 'licence' && f.acc >= 70) || (f.k === 'bts' && f.acc >= 55) || (f.k === 'but' && f.acc >= 55)) && EG.fit(S, f.p) >= -2).sort(() => R.r() - 0.5);
    return [...ok.filter(f => f.r === h.r).slice(0, 8), ...ok.filter(f => f.r !== h.r).slice(0, 10)];
  };
})();
