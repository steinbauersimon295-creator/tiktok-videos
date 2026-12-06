// Extensions : territoires, études et emplois à l'étranger, talents (sport, scène), carrières d'exception.
(function () {
  const EG = window.EG, R = EG.R, cl = EG.cl, r1 = EG.r1;

  // ---------- Métiers d'exception ----------
  EG.METIERS.push(
    { id: 'tal', n: 'Carrière de talent', sec: 'Sport et scène', st: 'ind', req: 'evo', sal: [0, 0, 0], int: 9, str: 6, evo: [], pmin: 0 },
    { id: 'entraineur', n: 'Entraîneur(e) / coach professionnel(le)', sec: 'Sport', st: 'priv', req: 'evo', sal: [32, 55, 90], int: 8, str: 6, evo: [], pmin: 0 },
    { id: 'consultant_media', n: 'Consultant(e) et animateur(trice) télé', sec: 'Médias', st: 'ind', req: 'evo', sal: [70, 140, 220], int: 8, str: 5, evo: [], pmin: 0 },
    { id: 'pdg', n: 'Directeur(trice) général(e) d\'un grand groupe', sec: 'Direction générale', st: 'priv', req: 'evo', sal: [450, 1300, 3800], int: 8, str: 9, evo: [], pmin: 0 },
    { id: 'investisseur', n: 'Investisseur(se) — business angel', sec: 'Finance', st: 'ind', req: 'evo', sal: [0, 0, 0], int: 8, str: 3, evo: [], pmin: 0 }
  );
  ['dir_commercial', 'dir_marketing', 'daf', 'associe_conseil', 'banquier_affaires', 'cto', 'dir_usine', 'drh', 'dir_juridique'].forEach(id => { const m = EG.metier(id); if (m && !m.evo.includes('pdg')) m.evo.push('pdg'); });

  // ---------- Villes étrangères ----------
  const vi0 = EG.villeInfo;
  EG.villeInfo = n => { const e = EG.VILLES_ETR[n]; return e ? { n, t: 'M', l: e[1], dep: 'ETR', r: 'ETR', pays: e[0] } : vi0(n); };
  EG.paysDe = v => { const e = EG.VILLES_ETR[v]; return e ? EG.PAYS[e[0]] : null; };

  // ---------- Création ----------
  const DIPL_PCS = { cadre: 4, prof: 4, chef: 2, inter: 3, artisan: 1, agri: 1, employe: 1, ouvrier: 1, chomage: 0 };
  const newState0 = EG.newState;
  EG.newState = function (o) {
    const d = EG.depByCode(o.dep), di = EG.depInfo(o.dep);
    o = Object.assign({ ville: d.v[0].n, quartier: o.quartier || EG.tirerMilieu(o.dep), fratrie: R.pick([1, 2, 2, 2, 3, 3, 4]), mono: R.ch(0.15) }, o);
    if (o.dipl == null) o.dipl = cl(DIPL_PCS[o.pcs] + R.pick([-1, 0, 0, 1]), 0, 5);
    if (o.niv != null) o.niv = Math.round(cl(o.niv - (di.pauv - 14) * 0.25, 20, 95));
    const S = newState0(o);
    S.v = 2;
    S.st.res = Math.round(cl(S.st.res + (di.dens === 'U' ? 3 : di.dens === 'R' ? -3 : 0), 2, 90));
    S.noto = 0; S.tal = null;
    if (o.passion) EG.initTalent(S, o.passion);
    return S;
  };
  EG.apercuDepart = function (o) {
    const rev = EG.REVENUS[o.rev]; let ech = rev.base;
    if (ech >= -1) ech = cl(ech, -1, 7); else ech = -1;
    return { ech, aide: rev.aide, cap: rev.cap };
  };

  // ---------- Talents ----------
  const TH = () => EG.TAL_SEUILS;
  EG.initTalent = function (S, id) {
    // Une passion sur trois cache une pépite (potentiel énorme) ; les autres restent souvent prometteuses
    const pot = Math.round(cl(R.ch(0.35) ? R.n(89, 6) : R.n(60, 14), 20, 99));
    S.tal = { d: id, pot, niv: Math.round(cl(pot * 0.38 + R.n(0, 5), 5, 45)), st: 0, pro: false, fini: false, struct: null, best: 0, bless: 0, ans: 0 };
    S.tal.st = S.tal.niv >= TH()[1] ? 1 : 0;
  };
  EG.talLabel = S => { const t = S.tal, D = EG.disc(t.d); return D.paliers[t.st]; };
  EG.talAnnee = function (S, tp, ctx, intensite) {
    const t = S.tal; if (!t || t.fini) return null;
    const D = EG.disc(t.d), sport = D.type === 'sport', out = { lignes: [], avant: t.st, nivAvant: t.niv };
    const age = S.age;
    let ageF = age < D.pic[0] ? 1.05 : age <= D.pic[1] ? 0.85 : 0.55 - (age - D.pic[1]) * 0.22;
    let g;
    if (tp <= 0) g = -1.8;
    else {
      g = tp * 1.55 * (0.42 + t.pot / 115) * ageF * (t.st >= 2 ? 1.2 : 1) * (ctx === 'sup' && sport ? 0.9 : 1);
      if (g > 0) g *= cl((t.pot + 4 - t.niv) / 16, 0.04, 1);
    }
    if (age > D.pic[1]) g -= (age - D.pic[1]) * (sport ? 1.3 : 0.25);
    g += R.n(0, 1.3) * cl((t.pot + 4 - t.niv) / 10, 0.15, 1);
    t.niv = Math.round(cl(t.niv + g, 0, 100) * 10) / 10;
    if (sport) S.eng.sport = (S.eng.sport || 0) + tp; else S.eng.arts = (S.eng.arts || 0) + tp;
    // Blessures
    if (sport && tp > 0 && (t.pro || t.st >= 2) && R.ch(0.05 + (intensite === 'fond' ? 0.04 : 0) + (age > 30 ? 0.03 : 0))) {
      t.bless++;
      if (R.ch(0.25)) { t.niv = Math.max(0, t.niv - R.int(8, 18)); out.lignes.push('Blessure grave : de longs mois d\'absence.'); if (t.pro && R.ch(0.25)) { t.finForcee = 1; out.lignes.push('Les médecins te déconseillent de reprendre au haut niveau.'); } }
      else { t.niv = Math.max(0, t.niv - 3); out.lignes.push('Petite blessure, vite soignée.'); }
    }
    // Paliers
    const cap = t.pro ? 6 : 2, nx = t.st + 1;
    if (nx <= cap && t.niv >= TH()[nx]) {
      const di = EG.depInfo(S.perso.dep);
      let p = 0.32 + (t.niv - TH()[nx]) / 22 + S.st.res / 500 + (di.dens === 'U' ? 0.05 : di.dens === 'R' ? -0.04 : 0) + (S.perso.dep.length === 3 ? -0.05 : 0);
      p *= [1, 1, 1, 0.85, 0.6, 0.4, 0.3][nx] * (!sport ? [1, 1, 1, 0.9, 0.55, 0.3, 0.22][nx] : 1);
      if (R.ch(cl(p, 0.04, 0.85))) {
        t.st = nx;
        if (nx === 2 && !t.struct) t.struct = R.pick(D.structs);
        out.lignes.push(nx === 2 ? (sport ? 'Repéré(e) ! Tu intègres ' + t.struct + '.' : 'Tu sors du lot : ' + D.paliers[2].toLowerCase() + '.') : 'Nouveau palier : ' + D.paliers[nx] + ' !');
        if (nx >= 4) S.noto = cl(S.noto + [0, 0, 0, 0, 8, 14, 22][nx], 0, 100);
      }
    } else if (t.st > 0 && t.niv < TH()[t.st] - 5 && R.ch(0.45)) { t.st--; out.lignes.push('Tu redescends d\'un niveau : ' + D.paliers[t.st] + '.'); }
    // Succès surprise (scène, web)
    if (!sport && t.pro && t.st >= 4 && S.age > 25 && R.ch(0.14)) { t.st--; S.noto = cl(S.noto - 8, 0, 100); out.lignes.push('Le public se lasse : ton dernier projet ne marche pas.'); }
    else if (!sport && t.pro && t.st >= 3 && t.st < 4 && S.age < 45 && R.ch(0.012 + Math.max(0, t.niv - TH()[t.st]) / 500 + S.noto / 2000)) {
      t.st++; S.noto = cl(S.noto + 12, 0, 100);
      out.lignes.push(t.d === 'contenu' ? 'Une vidéo devient virale : des millions de vues !' : t.d === 'comedie' ? 'Un rôle te révèle au grand public.' : 'Un titre explose sur les plateformes de streaming !');
    }
    // Notoriété
    const gainN = t.pro ? [0, 0, 0.5, 2, 5, 9, 14][t.st] : t.st >= 2 ? 0.5 : 0;
    S.noto = Math.round(cl(S.noto * (t.pro ? 0.97 : 0.9) + gainN * (0.6 + R.r() * 0.8), 0, 100) * 10) / 10;
    t.best = Math.max(t.best, t.st); t.ans++;
    out.apres = t.st; out.gain = r1(t.niv - out.nivAvant);
    return out;
  };
  EG.peutPro = S => { const t = S.tal; if (!t || t.pro || t.fini) return false; const D = EG.disc(t.d); if (D.type === 'art') return S.age >= 17; return t.niv >= TH()[3] - 4 && S.age <= D.fin - 6; };
  EG.passerPro = function (S) {
    const t = S.tal, D = EG.disc(t.d), h = EG.home(S);
    t.pro = true;
    if (D.type === 'sport') { t.st = Math.max(t.st, t.niv >= TH()[3] ? 3 : 2); if (!t.struct) t.struct = R.pick(D.structs); }
    const emp = D.type === 'sport' ? t.struct : t.st >= 3 ? R.pick(D.structs) : 'En indépendant';
    if (S.job) EG.quitterEmploi(S, 'talent');
    S.job = { id: 'tal', talent: true, n: D.n + ' — ' + D.paliers[t.st], st: 'ind', v: D.type === 'sport' ? h.v : 'Paris', dep: '75', sal: 0, mult: 1, anc: 0, perf: 50, emp };
    if (D.type === 'sport') S.job.dep = h.dep;
    S.phase = 'carriere'; S.cur = null; S.sortie = null; S.offres = null; S.candEmploi = null;
    EG.hist(S, D.type === 'sport' ? D.n + ' : passage pro' : D.n + ' : à plein temps', emp, 'star');
    EG.log(S, 'Tu fais de ta passion ton métier : ' + D.n + ' (' + emp + ').');
  };
  EG.talentAnneePro = function (S, act, res) {
    const t = S.tal, D = EG.disc(t.d), j = S.job, sport = D.type === 'sport';
    const tp = act === 't_fond' ? 9 : act === 't_leger' ? 4 : 7;
    if (act === 't_fond') S.st.nrj = cl(S.st.nrj - 10, 0, 100); else if (act === 't_leger') S.st.nrj = cl(S.st.nrj + 10, 0, 100);
    if (act === 't_transfert') {
      if (R.ch(cl(0.35 + (t.niv - TH()[t.st]) / 30 + S.noto / 200, 0.1, 0.85))) {
        j.mult = r1(j.mult * (1.15 + R.r() * 0.25) * 100) / 100; j.emp = R.pick(D.structs.filter(x => x !== j.emp)) || j.emp;
        res.lignes.push((sport ? 'Transfert : tu rejoins ' : 'Tu signes avec ') + j.emp + '.'); S.st.res = cl(S.st.res + 5, 0, 100);
      } else res.lignes.push('Aucune offre intéressante cette année.');
    }
    const r = EG.talAnnee(S, tp, 'pro', act === 't_fond' ? 'fond' : '');
    res.lignes.push(...r.lignes);
    // Revenus de la saison
    const spons = t.st >= 4 ? Math.round(S.noto * S.noto * 130) : 0;
    j.sal = Math.round(D.sal[t.st] * j.mult * Math.exp(R.n(0, 0.28)) + spons);
    if (!sport && t.st <= 1) j.sal = Math.round(j.sal + 9000); // petits boulots à côté
    j.n = D.n + ' — ' + D.paliers[t.st];
    if (spons > 50000) res.lignes.push('Contrats publicitaires : ' + EG.eur(spons) + '.');
    // Fin de carrière
    const finAge = D.fin + (t.pot > 80 ? 1 : 0);
    const galere = !sport && t.st <= 2 && S.age >= 26 && R.ch(0.3);
    if (galere) res.lignes.push('Impossible d\'en vivre : tu raccroches.');
    if (t.finForcee || galere || (sport && (S.age >= finAge || (S.age >= 24 && t.niv < TH()[3] - 10))) || (!sport && S.age >= finAge)) {
      if (!galere) res.lignes.push(sport ? 'Fin de ta carrière sportive.' : 'Tu prends ta retraite artistique.');
      res.finTalent = true;
    }
  };
  EG.finTalent = function (S) {
    const t = S.tal, D = EG.disc(t.d);
    t.pro = false; t.fini = true; S.carr.dernierSal = S.job ? S.job.sal : 0;
    EG.hist(S, 'Fin de carrière', D.n + ' · meilleur niveau : ' + D.paliers[t.best], 'star');
    S.job = null;
    S.phase = 'sortie'; S.sortie = EG.reconversion(S);
  };
  EG.reconversion = function (S) {
    const t = S.tal, D = EG.disc(t.d), items = [];
    if (t.best >= 3) items.push({ type: 'job_direct', id: 'r-entraineur', label: D.type === 'sport' ? 'Devenir entraîneur(e)' : 'Enseigner et transmettre', sous: 'Ton expérience vaut de l\'or', m: 'entraineur', mult: 1 + t.best * 0.35 });
    if (S.noto >= 30) items.push({ type: 'job_direct', id: 'r-media', label: 'Consultant(e) et animateur(trice) télé', sous: 'Ta notoriété ouvre les plateaux', m: 'consultant_media', mult: 0.6 + S.noto / 60 });
    items.push({ type: 'job_direct', id: 'r-boite', label: 'Créer mon entreprise', sous: 'Marque, salle, label, restaurant…', m: 'entrepreneur', mult: 0.35 + S.noto / 120 });
    items.push({ type: 'emploi', id: 'emploi', label: 'Chercher un emploi', sous: 'Avec ton niveau : ' + EG.NIV_LABEL[EG.nivMax(S)] });
    items.push({ type: 'reprise', id: 'reprise', label: 'Reprendre des études', sous: 'Masters, concours, formations' });
    return { mode: 'auto', titre: 'Et après ' + D.n.toLowerCase() + ' ?', intro: 'Meilleur niveau atteint : ' + D.paliers[t.best] + '. Place à la reconversion.', groups: [{ t: 'Reconversion', items }] };
  };

  // ---------- Hooks lycée / supérieur ----------
  const jal0 = EG.jouerAnneeLycee;
  EG.jouerAnneeLycee = function (S, pts) {
    const res = jal0(S, pts);
    if (S.tal && !S.tal.fini) {
      res.talent = EG.talAnnee(S, (pts.act === 'talent' ? pts.eng : 0) + (pts.act !== 'talent' ? 0.5 : 0), 'ly');
      if (S.tal.st >= 2 && EG.disc(S.tal.d).type === 'sport') { S.st.niv = cl(S.st.niv - 1, 0, 100); }
    }
    return res;
  };
  const jas0 = EG.jouerAnneeSup;
  EG.jouerAnneeSup = function (S, sel) {
    const tp = sel.pts.act === 'talent' ? sel.pts.eng : 0;
    const res = jas0(S, sel);
    if (S.tal && !S.tal.fini) { S.age--; res.talent = EG.talAnnee(S, tp, 'sup'); S.age++; }
    return res;
  };

  // ---------- Kinds étrangers et catalogue ----------
  Object.assign(EG.KINDS, {
    etr: { dur: 3, niv: 3, w: 5, diff: 0.4, t: 'Bachelor à l\'étranger' }, etrm: { dur: 2, niv: 5, w: 5, diff: 0.5, t: 'Master à l\'étranger' },
    etrmed: { dur: 6, niv: 8, w: 7, diff: 0.7, t: 'Médecine dans l\'Union européenne' }, etrsante: { dur: 5, niv: 5, w: 6, diff: 0.5, t: 'Santé dans l\'Union européenne' },
    etrart: { dur: 3, niv: 3, w: 6, diff: 0.3, t: 'École d\'art à l\'étranger' }, ncaa: { dur: 4, niv: 3, w: 4, diff: 0.2, t: 'Université américaine avec bourse sportive' }
  });
  Object.assign(EG.KIND_LABEL, { etr: 'Étranger', etrm: 'Master à l\'étranger', etrmed: 'Médecine (UE)', etrsante: 'Santé (UE)', etrart: 'Art (étranger)', ncaa: 'Bourse sportive' });
  const FE = o => { const f = EG.F(Object.assign({ dep: 'ETR' }, o)); f.r = 'ETR'; f.pays = EG.VILLES_ETR[f.v][0]; return f; };
  EG.FE = FE;
  const bc0 = EG.buildCatalog;
  EG.buildCatalog = function () {
    const C = bc0();
    for (const u of EG.UNIS_ETR) {
      const pk = EG.VILLES_ETR[u[1]][0], P = EG.PAYS[pk];
      for (const l of u[4]) for (const pr of (EG.PROG_ETR[l] || [])) {
        C.push(FE({ k: 'etr', n: pr[0], e: u[0], v: u[1], acc: u[3], frais: u[5] || P.fb, pres: u[2], p: pr[1], tags: pr[2], dur: pk === 'US' ? 4 : u[1] === 'Édimbourg' || u[1] === 'Saint Andrews' || u[1] === 'Glasgow' ? 4 : 3, niv: 3, aide: u[6] }));
      }
    }
    for (const s of EG.SPECIAUX_ETR) {
      const k = s[10] === 'med' ? 'etrmed' : s[10] === 'art' ? 'etrart' : s[10] === 'gen' ? 'etr' : 'etrsante';
      C.push(FE({ k, n: s[0], e: s[1], v: s[2], pres: s[3], acc: s[4], frais: s[5], dur: s[6], niv: s[7], p: s[8], tags: s[9] }));
    }
    for (const n of EG.NCAA) C.push(FE({ k: 'ncaa', n: 'Bourse sportive NCAA — études et sport universitaire', e: n[0], v: n[1], pres: 86, acc: 6, frais: 0, p: 'sport', tags: ['sport', 'international', 'gestion'] }));
    const fr = {}; EG.UNIVS.forEach(u => { if (u.frais) fr[u.id] = u.frais; });
    C.forEach(f => { if (f.univ && fr[f.univ] && (f.k === 'licence' || f.k === 'las' || f.k === 'pass')) f.frais = fr[f.univ]; });
    const seen = {}; C.forEach(f => { if (seen[f.id]) f.id += '-' + (++seen[f.id]); else seen[f.id] = 1; });
    return C;
  };
  const dps0 = EG.dossierPS;
  EG.dossierPS = function (S, f) {
    let D = dps0(S, f);
    if (f.r !== 'ETR') return D;
    const P = EG.PAYS[f.pays];
    if (P.lg === 'en') D += (S.st.ang - 65) / 5; else if (P.lg !== 'fr') D += (S.st.ang - 70) / 5;
    const t = S.tal, D2 = t ? EG.disc(t.d) : null;
    if (f.k === 'ncaa') D += t && D2.type === 'sport' ? (t.niv - 50) * 1.1 : -40;
    if (f.k === 'etrart') D += t && D2.type === 'art' ? (t.niv - 45) * 0.7 : (S.eng.arts - 6) * 1.2;
    return D;
  };
  const ff0 = EG.fraisFormation;
  EG.fraisFormation = function (S, f) {
    if (f.r !== 'ETR') return ff0(S, f);
    let fr = f.frais || 0;
    if (f.aide) fr *= [0, 0, 0.03, 0.08, 0.2, 0.45, 0.8, 1, 1][S.perso.rev];
    return Math.round(fr);
  };
  const cs0 = EG.chanceSup;
  EG.chanceSup = function (S, f) {
    const c = cs0(S, f);
    if (f.r !== 'ETR') return c;
    const P = EG.PAYS[f.pays];
    return cl(c * (P.lg === 'en' ? cl(0.55 + (S.st.ang - 50) / 60, 0.3, 1.2) : 1), 0.02, 0.95);
  };

  // ---------- Débouchés : étranger, talent ----------
  const DOM_NOM = { S: 'MSc Sciences et recherche', T: 'MSc Engineering et Computer Science', E: 'MSc Finance et Management', D: 'LLM Droit international et des affaires', H: 'Master Affaires internationales et politiques publiques', L: 'MA Langues, médias et communication', A: 'MA Arts, design et création' };
  const gs0 = EG.genSorties;
  EG.genSorties = function (S, adulte) {
    const so = gs0(S, adulte), t = EG.tags(S), niv = EG.nivMax(S), hasMaster = S.dipl.some(d => d.niv >= 5);
    const autres = so.groups.find(g => g.t === 'Autres choix');
    if (niv >= 3 && !hasMaster) {
      const letters = Object.keys(EG.LETTRE_DOM).filter(l => EG.LETTRE_DOM[l].some(x => t.has(x)));
      const items = [];
      for (const m of EG.MASTERS_ETR) {
        const l = letters.find(x => m[4].includes(x)); if (!l) continue;
        const pk = EG.VILLES_ETR[m[1]][0], P = EG.PAYS[pk];
        const f = FE({ k: 'etrm', n: DOM_NOM[l], e: m[0], v: m[1], pres: m[2], acc: m[3], frais: P.fm, dur: m[5], niv: 5, p: 'gen', tags: ['master', 'international', ...EG.LETTRE_DOM[l].filter(x => t.has(x)), ...(l === 'E' ? ['finance', 'gestion'] : l === 'T' ? ['ingenieur'] : [])] });
        items.push({ type: 'form', id: f.id, label: m[0], sous: DOM_NOM[l] + ' · ' + m[1] + ' (' + P.n + ')', f, chance: EG.chanceSup(S, f) });
      }
      if (items.length) so.groups.splice(so.groups.length - 1, 0, { t: 'Masters à l\'étranger', items });
    }
    if (EG.peutPro(S) && autres) {
      const D = EG.disc(S.tal.d);
      autres.items.unshift({ type: 'talent', id: 'talent', label: D.type === 'sport' ? 'Passer professionnel(le) en ' + D.n.toLowerCase() : 'Me lancer à plein temps : ' + D.n.toLowerCase(), sous: 'Niveau actuel : ' + EG.talLabel(S) });
    }
    return so;
  };
  const cso0 = EG.choisirSortie;
  EG.choisirSortie = function (S, it) {
    if (it.type === 'talent') return EG.passerPro(S);
    if (it.type === 'reprise') { S.phase = 'sortie'; S.sortie = EG.genSorties(S, true); return; }
    if (it.type === 'job_direct') {
      const m = EG.metier(it.m), h = EG.home(S);
      EG.prendreEmploi(S, { id: m.id, m, v: h.v, mult: it.mult || 1, sal: Math.round(m.sal[0] * 1000 * (it.mult || 1)), chance: 1, emp: it.m === 'entrepreneur' ? 'À ton compte' : it.m === 'consultant_media' ? 'Chaîne de télévision' : 'Club / structure' });
      if (it.m === 'entrepreneur') { S.boite = { val: 80000 + S.noto * 20000, parts: 1 }; S.dette += 15000; }
      return;
    }
    return cso0(S, it);
  };

  // ---------- Emploi : marché local, frontaliers, étranger ----------
  const go0 = EG.genOffres;
  EG.genOffres = function (S, ville) {
    if (ville) return EG.offresVille(S, ville);
    const out = go0(S), h = EG.home(S), di = EG.depInfo(h.dep), RI = EG.REG_INFO[h.r] || { sec: [] }, t = EG.tags(S);
    for (const o of out) {
      const vi = EG.villeInfo(o.v);
      if (vi.r === h.r && RI.sec.includes(o.m.sec)) { o.chance = cl(o.chance * 1.15, 0.03, 0.97); o.mult = r1(o.mult * 1.04 * 100) / 100; o.local = 1; }
      if (vi.dep === h.dep) o.chance = cl(o.chance * cl(1 - (di.chom - 7) / 30, 0.55, 1.1), 0.03, 0.97);
      o.sal = Math.round(o.m.sal[0] * 1000 * o.mult);
    }
    const intl = t.has('international') || S.st.ang >= 60, front = EG.FRONTALIER[h.dep];
    const extra = [];
    // Pays des dernières études : on y a un visa étudiant, un réseau et la langue
    const etu = [...S.dipl].reverse().find(d => d.etab && EG.CAT && EG.CAT.some(f => f.e === d.etab && f.r === 'ETR')) || null;
    const lf = S.lastF && S.lastF.r === 'ETR' ? S.lastF : etu ? EG.CAT.find(f => f.e === etu.etab && f.r === 'ETR') : null;
    if (lf) {
      const hub = EG.HUB_EMPLOI[lf.v] || lf.v, P = EG.paysDe(hub) || EG.PAYS[lf.pays], v2 = EG.VILLES_ETR[hub] ? hub : lf.v;
      for (const o of out) {
        if (o.m.st !== 'priv' || !R.ch(0.55)) continue;
        const mult = r1(o.mult / EG.facteurVille(o.v) * P.sal * (0.95 + EG.presMax(S) / 400) * 100) / 100;
        extra.push(Object.assign({}, o, { id: o.m.id + '@' + v2, v: v2, mult, sal: Math.round(o.m.sal[0] * 1000 * mult), chance: cl(o.chance * (P.lg === 'en' && S.st.ang < 50 ? 0.75 : 0.95), 0.03, 0.95), etr: P.n, local: 0 }));
      }
    }
    for (const o of out) {
      if (o.m.st !== 'priv') continue;
      let v = null;
      if (front && R.ch(0.3)) v = front === 'Monaco' ? 'Monaco' : front === 'Karlsruhe' ? 'Karlsruhe' : front;
      else if (intl && EG.SECTEURS_ETR.includes(o.m.sec) && R.ch(0.35)) v = R.pick(EG.VILLES_JOB_ETR);
      if (!v || !EG.VILLES_ETR[v]) continue;
      const P = EG.paysDe(v), mult = r1(o.mult / EG.facteurVille(o.v) * P.sal * 100) / 100;
      extra.push(Object.assign({}, o, { id: o.m.id + '@' + v, v, mult, sal: Math.round(o.m.sal[0] * 1000 * mult), chance: cl(o.chance * (t.has('international') ? 0.9 : 0.7) * (P.lg === 'en' || P.lg === 'de' ? cl((S.st.ang - 40) / 40, 0.3, 1) : 1), 0.03, 0.9), etr: P.n }));
    }
    const vus = new Set(); return out.concat(extra).filter(o => !vus.has(o.id) && vus.add(o.id)).sort((a, b) => b.sal - a.sal);
  };
  // Offres dans une ville choisie par le joueur (France ou étranger)
  EG.offresVille = function (S, ville) {
    const base = go0(S), t = EG.tags(S), P = EG.paysDe(ville), h = EG.home(S), RI = EG.REG_INFO[h.r] || { sec: [] }, vi = EG.villeInfo(ville);
    const out = [];
    for (const o of base) {
      if (P && o.m.st !== 'priv') continue;
      const fac0 = o.m.st === 'pub' ? 1 : EG.facteurVille(o.v);
      let mult = o.m.st === 'pub' ? o.mult : o.mult / fac0 * (P ? P.sal : EG.facteurVille(ville));
      let chance = o.chance;
      if (P) chance = cl(chance * (t.has('international') ? 0.9 : 0.7) * (P.lg === 'en' || P.lg === 'de' ? cl((S.st.ang - 40) / 40, 0.3, 1) : P.lg === 'fr' ? 1 : cl((S.st.ang - 50) / 40, 0.25, 0.9)), 0.03, 0.9);
      else if (RI.sec.includes(o.m.sec) && vi.r === h.r) chance = cl(chance * 1.15, 0.03, 0.97);
      mult = r1(mult * 100) / 100;
      out.push(Object.assign({}, o, { id: o.m.id + (P ? '@' + ville : ''), v: ville, mult, sal: Math.round(o.m.sal[0] * 1000 * mult), chance, etr: P ? P.n : undefined, local: !P && vi.r === h.r && RI.sec.includes(o.m.sec) ? 1 : 0 }));
    }
    return out.sort((a, b) => b.sal - a.sal);
  };
  const pe0 = EG.prendreEmploi;
  EG.prendreEmploi = function (S, o) {
    pe0(S, o);
    S.job.id = o.m.id;
    const P = EG.paysDe(o.v); if (P) { S.job.pays = EG.VILLES_ETR[o.v][0]; S.flags.expat = 1; }
  };

  // ---------- Carrière : talents, entreprises, sommets ----------
  const ac0 = EG.actionsCarriere;
  EG.actionsCarriere = function (S) {
    const j = S.job;
    if (j && j.talent) {
      const D = EG.disc(S.tal.d), sport = D.type === 'sport';
      return [
        { id: 't_normal', l: sport ? 'Saison sérieuse' : 'Créer avec régularité', d: 'Progresser sans s\'épuiser' },
        { id: 't_fond', l: 'Tout donner', d: sport ? 'Progression maximale, risque de blessure accru' : 'Sortir plus, tourner plus, viser le succès' },
        { id: 't_leger', l: 'Lever le pied', d: 'Récupérer, vie personnelle' },
        { id: 't_transfert', l: sport ? 'Changer de club' : 'Changer de label ou d\'agent', d: 'Meilleur contrat si ton niveau suit' },
        { id: 't_stop', l: 'Arrêter et me reconvertir', d: 'Entraîneur, médias, entreprise, études…' }
      ];
    }
    const a = ac0(S);
    if (j && j.id === 'entrepreneur' && S.boite && S.boite.val >= 400000) a.splice(2, 0, { id: 'vendre', l: 'Vendre mon entreprise', d: 'Valorisation ≈ ' + EG.eur(S.boite.val) + ' · ta part : ' + Math.round(S.boite.parts * 100) + ' %' });
    a.forEach(x => {
      if (x.id === 'promo:pdg') { if (j.anc < 6) { x.off = true; x.d = 'Possible après 6 ans dans le poste'; } else { x.p = cl(0.01 + j.perf / 3000 + S.st.res / 4000 + EG.presMax(S) / 4000, 0.01, 0.07); x.d = 'Chances ≈ ' + Math.round(x.p * 100) + ' % par an'; } }
    });
    if (S.tal && !S.tal.pro && !S.tal.fini && EG.peutPro(S)) a.unshift({ id: 't_lancer', l: 'Vivre de ma passion : ' + EG.disc(S.tal.d).n.toLowerCase(), d: 'Quitter mon poste pour tenter ma chance' });
    if (!j || j.st === 'priv') { /* rien */ }
    return a;
  };
  const anc0 = EG.anneeCarriere;
  EG.anneeCarriere = function (S, act, opt) {
    if (act === 't_lancer') { EG.passerPro(S); return { redirect: true }; }
    if (act === 't_stop' && S.job && S.job.talent) { EG.finTalent(S); return { redirect: true }; }
    if (act === 'vendre' && S.boite) {
      const g = Math.round(S.boite.val * S.boite.parts * 0.7);
      S.epargne += g; S.noto = cl(S.noto + (g > 1e8 ? 20 : g > 1e7 ? 8 : 2), 0, 100);
      EG.log(S, 'Tu vends ton entreprise : ' + EG.eur(g) + ' après impôts.');
      EG.hist(S, 'Vente de ton entreprise', EG.eur(g), g >= 5e6 ? 'star' : 'pro');
      const m = EG.metier('investisseur');
      S.job = { id: 'investisseur', n: m.n, st: 'ind', v: S.job.v, dep: S.job.dep, sal: 0, mult: 1, anc: 0, perf: 60, emp: 'Ton fonds' };
      S.boite = null; act = 'normal';
    }
    const prevP = S.job && act === 'demenager' && opt ? EG.paysDe(S.job.v) : null;
    const res = anc0(S, act, opt);
    if (res.redirect) return res;
    if (act === 'demenager' && opt && S.job) {
      const nP = EG.paysDe(opt);
      if (S.job.st === 'priv') S.job.mult = r1(S.job.mult * (nP ? nP.sal : 1) / (prevP ? prevP.sal : 1) * 100) / 100;
      S.job.pays = nP ? EG.VILLES_ETR[opt][0] : undefined;
    }
    if (res.finTalent) { res.redirectApres = true; }
    // Entreprise : valorisation
    if (S.job && S.job.id === 'entrepreneur') {
      const b = S.boite || (S.boite = { val: 60000, parts: 1 }), bonus = S.st.res / 1500 + EG.presMax(S) / 2000;
      const x = R.r(), pf = (S.job.anc <= 5 ? 0.15 : 0.07) - bonus / 2;
      if (x < pf) { res.lignes.push('Ton entreprise fait faillite.'); S.dette += 10000; S.carr.dernierSal = 30000; S.job = null; S.boite = null; }
      else if (x > 0.97 - bonus / 3) { b.val *= 4 + R.r() * 3; b.parts *= 0.75; res.lignes.push('Levée de fonds majeure : ton entreprise vaut ' + EG.eur(b.val) + '.'); S.noto = cl(S.noto + 4, 0, 100); }
      else if (x > 0.82 - bonus) b.val *= 1.4 + R.r() * 0.4;
      else if (x > 0.42) b.val *= 0.97 + R.r() * 0.08;
      else b.val *= 0.8;
      if (S.boite && b.val > 2e8 && R.ch(0.12)) { b.val = Math.max(b.val, 1e9 + R.r() * 2e9); res.lignes.push('Ton entreprise devient une licorne : valorisée plus d\'un milliard !'); S.noto = cl(S.noto + 18, 0, 100); EG.hist(S, 'Licorne', EG.eur(b.val), 'star'); }
      if (S.boite) b.val = Math.round(b.val);
    } else if (!S.job || S.job.id !== 'entrepreneur') S.boite = S.job && S.job.id === 'entrepreneur' ? S.boite : null;
    if (S.job && S.job.id === 'pdg') S.noto = cl(S.noto + 1.5, 0, 100);
    if (!S.job || !S.job.talent) S.noto = Math.round(S.noto * 0.97 * 10) / 10;
    return res;
  };

  // ---------- Bilan de vie ----------
  EG.titreVie = function (S) {
    const pat = S.epargne - S.dette, n = S.noto, cum = S.carr.cumul;
    if (n >= 80 || pat >= 5e7) return ['Légende', 'Ton nom restera : une trajectoire hors du commun.'];
    if (n >= 55) return ['Star', 'Le grand public te connaît.'];
    if (pat >= 1e7) return ['Fortune', 'Tu fais partie des plus grosses fortunes du pays.'];
    if (pat >= 2e6 || cum >= 6e6) return ['Grande réussite', 'Une carrière brillante et une belle aisance financière.'];
    if (cum >= 2.4e6) return ['Vie aisée', 'Des revenus confortables tout au long de ta carrière.'];
    if (cum >= 1.3e6) return ['Vie stable', 'Une carrière solide, sans excès.'];
    return ['Vie modeste', 'Un parcours fait d\'obstacles et de débrouille.'];
  };
})();
