// Moteur (suite) : événements, études supérieures, débouchés, concours, emploi, carrière, économie.
(function () {
  const EG = window.EG, R = EG.R, cl = EG.cl, r1 = EG.r1, F = EG.F;
  const STATS = ['niv', 'mot', 'nrj', 'res', 'ang', 'cult'];

  // ---------- Événements ----------
  EG.tirerEvenement = function (S, ctx) {
    if (!R.ch(0.85)) return null;
    S.flags.seen = S.flags.seen || [];
    const pool = EG.EVENTS.filter(e => (e.ctx === ctx || e.ctx === 'any') && !S.flags.seen.includes(e.id) && (() => { try { return e.c(S); } catch (x) { return false; } })());
    if (!pool.length) return null;
    const e = R.pick(pool);
    if (!['bde', 'job_soir', 'velo', 'forum', 'grippe', 'tel', 'benevolat', 'garde', 'cours_donnes'].includes(e.id)) S.flags.seen.push(e.id);
    return { id: e.id, t: e.t, o: e.o, choisi: null };
  };
  EG.optionPossible = (S, o) => !o.e.needArgent || S.argent >= o.e.needArgent || S.perso.rev >= 6;
  EG.appliquerEffets = function (S, e) {
    if (!e) return;
    const parentsPaient = e.needArgent && S.argent < e.needArgent && S.perso.rev >= 6;
    for (const k in e) {
      const v = e[k];
      if (STATS.includes(k)) S.st[k] = Math.round(cl(S.st[k] + v, 0, 100));
      else if (k === 'argent') { if (!(parentsPaient && v < 0)) S.argent += v; }
      else if (k.startsWith('eng.')) S.eng[k.slice(4)] += v;
      else if (k.startsWith('f_')) S.flags[k.slice(2)] = v;
      else if (k === 'rnd_cgeneral') { if (R.ch(v)) { S.flags.cgeneral = 1; EG.log(S, 'Distinction au Concours général / aux Olympiades !'); } }
      else if (k === 'aide') S.perso.aide = Math.round(S.perso.aide * (1 + v));
      else if (k === 'ech') S.perso.ech = Math.min(7, Math.max(S.perso.ech, 0) + v);
    }
  };

  // ---------- Diplômes, tags ----------
  EG.tags = function (S) {
    const t = new Set();
    S.dipl.forEach(d => d.tags.forEach(x => t.add(x)));
    if (S.ly && S.ly.bac && S.ly.bac.ok && S.ly.voie === 'pro') { const bp = EG.BACPRO.find(b => b.id === S.ly.bacpro); t.add('bp_' + bp.dom); }
    ['permis', 'management', 'startup', 'recherche'].forEach(f => { if (S.flags[f]) t.add(f); });
    (S.flags.cpf || []).forEach(x => t.add(x));
    if (S.carr.infXp >= 2) t.add('infirmier_xp');
    if (S.carr.annees >= 5 && EG.nivMax(S) >= 5) t.add('xp5');
    return t;
  };
  EG.nivMax = S => S.dipl.length ? Math.max(...S.dipl.map(d => d.niv)) : (S.ly && S.ly.bac && S.ly.bac.ok ? 0 : -1);
  EG.presMax = S => S.dipl.length ? Math.max(...S.dipl.map(d => d.pres || 50)) : (S.ly ? Math.round(S.ly.pres * 0.7) : 40);
  EG.diplome = function (S, nom, niv, tags, pres, etab) {
    S.dipl.push({ n: nom, niv, tags: [...new Set(tags)], pres, etab, an: S.annee });
    EG.log(S, 'Diplôme obtenu : ' + nom + (etab ? ' (' + etab + ')' : '') + '.');
  };
  EG.moyCursus = S => { const n = (S.cur && S.cur.notes.length) ? S.cur.notes : (S.lastNotes || [S.ly ? S.ly.notes.terminale || 11 : 11]); return n.reduce((a, b) => a + b, 0) / n.length; };
  EG.NIV_LABEL = { '-1': 'Sans diplôme', 0: 'Bac', 2: 'Bac+2', 3: 'Bac+3', 4: 'Bac+4', 5: 'Bac+5', 8: 'Bac+8' };

  // ---------- Études ----------
  EG.commencer = function (S, f, opt = {}) {
    S.cur = { f, an: opt.start || 1, start: opt.start || 1, notes: [], choix: {}, alt: false, logement: null, redouble: 0, cube: !!opt.cube, tagsPlus: [] };
    S.phase = 'etudes'; S.sortie = null;
    EG.hist(S, f.n.replace(/ \(.*\)$/, ''), f.e + ' · ' + f.v, 'sup');
    EG.log(S, 'Inscription : ' + f.n + ' — ' + f.e + ', ' + f.v + '.');
    S.ev = EG.tirerEvenement(S, 'sup');
  };
  EG.logementOptions = function (S) {
    const f = S.cur.f, vi = EG.villeInfo(f.v), h = EG.home(S);
    const memeDep = vi.dep === h.dep || (h.r === 'IDF' && vi.r === 'IDF');
    const o = [];
    if (memeDep) o.push({ id: 'parents', n: 'Rester chez mes parents', loyer: 0, apl: 0, d: vi.n === h.v ? 'Le plus économique' : 'Trajets quotidiens fatigants' });
    if (f.k === 'cpge' && f.internat) o.push({ id: 'internat', n: "Internat du lycée", loyer: 190, apl: 0, d: 'Repas compris, ambiance studieuse' });
    if (f.paie) o.push({ id: 'fonction', n: "Logement de l'école", loyer: 250, apl: 0, d: 'Proposé aux élèves rémunérés' });
    if (vi.r === 'ETR') {
      o.push({ id: 'crous', n: 'Résidence universitaire du campus', loyer: Math.round(vi.l * 0.85), apl: 0, d: 'Pratique pour démarrer' });
      o.push({ id: 'coloc', n: 'Colocation', loyer: Math.round(vi.l * 0.68), apl: 0, d: 'Moins cher, vie sociale' });
      o.push({ id: 'studio', n: 'Studio', loyer: vi.l, apl: 0, d: 'Loyer moyen à ' + vi.n });
      return o;
    }
    const crous = vi.n === 'Paris' ? 460 : vi.t === 'M' ? 360 : 300;
    o.push({ id: 'crous', n: 'Résidence universitaire CROUS', loyer: crous, apl: 110, d: S.perso.ech >= 0 ? 'Prioritaire (boursier) : bonnes chances' : 'Non boursier : peu de places' });
    o.push({ id: 'coloc', n: 'Colocation', loyer: Math.round(vi.l * 0.72), apl: 100, d: 'Moins cher, vie sociale' });
    o.push({ id: 'studio', n: 'Studio meublé', loyer: vi.l, apl: S.perso.rev <= 4 ? 170 : 90, d: 'Loyer moyen à ' + vi.n });
    return o;
  };
  EG.fraisFormation = function (S, f) {
    const rv = S.perso.rev, b = S.perso.ech >= 0;
    if (f.frais === -1) return b ? 0 : [0, 0, 1000, 2600, 5200, 8100, 11200, 13600, 14900][rv];
    if (f.frais === -2) return b ? 0 : [0, 0, 250, 800, 1500, 2600, 3600, 4500, 5200][rv];
    let fr = f.frais || 0;
    if (b && fr <= 700) return 0; // exonération des boursiers dans le public
    if (b && fr > 5000) fr = Math.round(fr * 0.65); // bourses d'établissement
    return fr;
  };
  EG.budget = function (S, sel) {
    const f = S.cur.f, lg = (EG.logementOptions(S).find(x => x.id === sel.logement) || {}), vi = EG.villeInfo(f.v), h = EG.home(S);
    const rev = [], dep = [];
    const parents = sel.logement === 'parents';
    const aide = Math.round(S.perso.aide * (parents ? 0.35 : 1)) * 12; if (aide) rev.push(['Aide de ta famille', aide]);
    const paid = f.paie || 0;
    const P = f.r === 'ETR' ? EG.PAYS[f.pays] : null;
    if (S.perso.ech >= 0 && !paid && f.k !== 'conc' && f.k !== 'internat' && (!P || P.ue)) rev.push(['Bourse CROUS (' + EG.echLabel(S.perso.ech) + ')', EG.BOURSE[S.perso.ech]]);
    if (sel.job && !sel.altOK) rev.push(['Job étudiant', Math.round(sel.job * 4.5 * 4.33 * EG.SMIC_H * 10)]);
    if (sel.altOK) rev.push(["Salaire d'alternant(e)", (f.niv >= 5 || S.cur.an >= 4 ? 1350 : 1050) * 12]);
    if (paid) rev.push([f.k === 'internat' ? "Salaire d'interne (avec gardes)" : f.k === 'conc' && f.tags.includes('docteur') ? 'Contrat doctoral' : 'Rémunération (élève fonctionnaire / solde)', paid * 12]);
    if (lg.apl && !paid) rev.push(['Aide au logement (APL)', lg.apl * 12]);
    if (lg.loyer) dep.push(['Loyer — ' + lg.n.toLowerCase(), lg.loyer * 12]);
    dep.push(['Alimentation, téléphone, vie courante', (P ? Math.round(P.vie * 0.36) : parents ? 120 : lg.id === 'internat' ? 130 : 290) * 12]);
    if (P) dep.push(['Voyages et assurance santé', P.ue ? 700 : 2200]);
    dep.push(['Transports', (parents && vi.n !== h.v ? 75 : 30) * 12]);
    const fr = sel.altOK ? 0 : EG.fraisFormation(S, f); if (fr) dep.push(['Frais de scolarité', fr]);
    if (!paid && S.perso.ech < 0 && !sel.altOK) dep.push(['CVEC (contribution vie étudiante)', 105]);
    if (sel.erasmus) dep.push(['Surcoût du semestre à l\'étranger (après bourse Erasmus+)', 1500]);
    const tr = rev.reduce((a, b) => a + b[1], 0), td = dep.reduce((a, b) => a + b[1], 0);
    return { rev, dep, tr, td, solde: tr - td };
  };
  EG.peutAlternance = S => { const f = S.cur.f, k = f.k, an = S.cur.an; return (f.alt && ['bts', 'but', 'dcg'].includes(k)) || (k === 'master' && an === 2) || (k === 'inge3' && an >= 2) || ((k === 'com5' && an >= 4) || (k === 'com3' && an >= 2)) || k === 'licpro' || (k === 'inge5' && an >= 4) || (k === 'dscg'); };
  EG.choixAnnee = function (S) {
    const c = S.cur, f = c.f, k = f.k, an = c.an;
    const maj = (list, q) => ({ id: 'majeure', q, o: list.map(m => ({ l: m[0], set: m[0], tags: m[1] })) });
    if ((k === 'licence' || k === 'las' || k === 'licsel') && an === 2) return { id: 'erasmus', q: 'Partir un semestre en Erasmus+ ?', o: [{ l: 'Oui, un semestre en Europe', set: 1, e: { ang: 12, res: 4, mot: 5 } }, { l: 'Non, je reste', set: 0 }] };
    if ((k === 'licence' || k === 'las' || k === 'licsel') && an === 3) return { id: 'parcours', q: 'Quel parcours en L3 ?', o: [
      { l: 'Parcours approfondi (vise un master sélectif)', set: 'approfondi' }, { l: "Parcours métiers de l'enseignement (prépare CRPE / CAPES)", set: 'enseignement', tags: ['education'] },
      { l: 'Parcours professionnalisant avec stage long', set: 'pro', e: { res: 6 } }] };
    if (k === 'but' && an === 2 && f.par) return { id: 'parcours', q: 'Choisis ton parcours de BUT', o: f.par.map(p => ({ l: p, set: p })) };
    if (k === 'bts' && an === 1) return { id: 'stage', q: 'Où fais-tu ton stage de première année ?', o: [{ l: 'Dans une PME locale', set: 'pme', e: { res: 3 } }, { l: 'Dans un grand groupe', set: 'groupe', e: { res: 5, nrj: -3 } }, { l: "À l'étranger (Erasmus+ stage)", set: 'etranger', e: { ang: 10, res: 3, argent: -600 } }] };
    if (k === 'cpge' && an === 2) {
      const fil = f.fil, moy = c.notes[0] || 10, star = moy >= 11.5;
      const map = { MPSI: ['MP', 'PSI'], MP2I: ['MPI', 'MP'], PCSI: ['PC', 'PSI'], PTSI: ['PT'], BCPST: ['BCPST'], TSI: ['TSI'], ECG: ['ECG'], ECT: ['ECT'], AL: ['AL'], BL: ['BL'], CHARTES: ['CHARTES'] };
      const o = [];
      map[fil].forEach(x => { o.push({ l: x + (['ECG', 'ECT', 'AL', 'BL', 'CHARTES', 'BCPST', 'TSI'].includes(x) ? ' — 2e année' : ''), set: x }); if (star && ['MP', 'PC', 'PSI', 'PT', 'MPI'].includes(x)) o.push({ l: x + '* (classe étoile, plus exigeante)', set: x + '*', e: { nrj: -5 } }); });
      if (fil === 'AL') o[0].l = 'Khâgne A/L (préparation ENS Ulm / Lyon)';
      return { id: 'classe', q: 'Dans quelle classe de deuxième année ?', o };
    }
    if (k === 'inge5' && an === 3) return maj(EG.MAJEURES.inge, 'Choisis ta spécialité d\'ingénieur');
    if (k === 'inge3' && an === 2) return maj(EG.MAJEURES.inge, 'Choisis ta spécialité d\'ingénieur');
    if ((k === 'inge5' && an === 4) || (k === 'inge3' && an === 3) || (k === 'com5' && an === 4) || (k === 'iep' && an === 5)) return { id: 'option', q: 'Option de fin de cursus', o: [
      { l: 'Double diplôme à l\'étranger', set: 'dd', e: { ang: 12, res: 6, argent: -3000 }, tags: ['international'] }, { l: 'Année de césure en entreprise', set: 'cesure', e: { res: 8, argent: 9000 } },
      { l: 'Stage de fin d\'études dans un grand groupe', set: 'stage', e: { res: 5, argent: 5000 } }, { l: 'Parcours recherche (vers une thèse)', set: 'recherche', e: { niv: 3 }, tags: ['recherche'] }] };
    if (k === 'com5' && an === 3) return maj(EG.MAJEURES.com, 'Choisis ta majeure');
    if (k === 'com3' && an === 2) return maj(EG.MAJEURES.com, 'Choisis ta majeure');
    if (k === 'bba' && an === 2) return maj(EG.MAJEURES.com, 'Choisis ta spécialisation');
    if (k === 'iep' && an === 3) return { id: 'troisieme', q: 'Ta troisième année à l\'étranger (obligatoire)', o: [
      { l: 'Une université européenne', set: 'europe', e: { ang: 10, res: 4, argent: -1500 } }, { l: 'Amérique du Nord', set: 'amerique', e: { ang: 18, res: 6, argent: -5000 } },
      { l: 'Asie', set: 'asie', e: { ang: 12, res: 6, argent: -3000 } }, { l: 'Stage dans une ambassade ou une ONG', set: 'stage', e: { res: 10, ang: 8 } }] };
    if (k === 'iep' && an === 4) return maj(EG.MAJEURES.iep, 'Quel master ?');
    if (k === 'archi' && an === 4) return maj(EG.MAJEURES.archi, 'Mention de ton master d\'architecture');
    if (k === 'master' && an === 2) return { id: 'm2', q: 'Comment fais-tu ton M2 ?', o: [{ l: 'Stage de fin d\'études de 6 mois', set: 'stage', e: { res: 5, argent: 3800 } }, { l: 'Mémoire de recherche', set: 'recherche', tags: ['recherche'], e: { niv: 3 } }, { l: 'En alternance (si je trouve une entreprise)', set: 'alt' }] };
    if (k === 'pharma' && an === 3) return { id: 'filiere', q: 'Quelle filière de pharmacie ?', o: [{ l: 'Officine', set: 'officine' }, { l: 'Industrie', set: 'industrie', e: { res: 4 } }, { l: 'Internat (biologie médicale)', set: 'internat', tags: ['spe_med_bio'], e: { nrj: -6 } }] };
    if (k === 'ifsi' && an === 2) return { id: 'stage', q: 'Quel stage long cette année ?', o: [{ l: 'Urgences', set: 'urg', e: { nrj: -4, res: 3 } }, { l: 'Psychiatrie', set: 'psy', e: { mot: 2 } }, { l: 'Pédiatrie', set: 'ped', e: { mot: 3 } }, { l: 'Bloc opératoire', set: 'bloc', e: { res: 2 } }] };
    if (k === 'med' && an === 3) return { id: 'recherche', q: 'Valider un master 1 de sciences en parallèle ?', o: [{ l: 'Oui (parcours recherche)', set: 1, e: { niv: 3, nrj: -6 }, tags: ['recherche'] }, { l: 'Non', set: 0 }] };
    if (k === 'vet' && an === 4) return { id: 'filiere', q: 'Orientation vétérinaire', o: [{ l: 'Animaux de compagnie', set: 'canine' }, { l: 'Rurale (élevage)', set: 'rurale', e: { mot: 3 } }, { l: 'Équine', set: 'equine' }] };
    return null;
  };
  EG.configAnnee = function (S) {
    const f = S.cur.f, K = EG.KINDS[f.k];
    return { w: K.w, diff: K.diff + (f.pres - 60) / 40, titre: f.n, an: S.cur.an, dur: f.dur };
  };
  // Résoudre une année du supérieur. sel = {pts, logement, alt, choix, pret}
  EG.jouerAnneeSup = function (S, sel) {
    const c = S.cur, f = c.f, cfg = EG.configAnnee(S), pts = sel.pts, res = { notes: [], lignes: [] };
    if (S.ev && S.ev.choisi) EG.appliquerEffets(S, S.ev.choisi.e);
    const ch = EG.choixAnnee(S);
    if (ch && sel.choix != null) {
      const o = ch.o[sel.choix];
      if (o) { c.choix[ch.id] = o.set; if (o.e) EG.appliquerEffets(S, o.e); if (o.tags) c.tagsPlus.push(...o.tags); res.lignes.push(ch.q + ' → ' + o.l); }
      if (ch.id === 'm2' && o && o.set === 'alt') sel.alt = true;
      if (ch.id === 'erasmus' && o && o.set) sel.erasmus = true;
    }
    c.logement = sel.logement;
    if (sel.logement === 'crous' && !c.crousOK) { c.crousOK = R.ch(S.perso.ech >= 0 ? 0.75 : 0.25); if (!c.crousOK) { c.logement = sel.logement = 'studio'; res.lignes.push('Pas de place en résidence CROUS : tu prends un studio.'); } }
    sel.altOK = false;
    if (sel.alt && EG.peutAlternance(S)) {
      const p = cl(0.3 + S.st.res / 200 + f.pres / 300 + (EG.moyCursus(S) - 10) / 30 + (S.flags.forceAlt ? 0.5 : 0) + (S.flags.permis ? 0.08 : 0), 0.1, 0.95);
      sel.altOK = R.ch(p);
      res.lignes.push(sel.altOK ? 'Tu as signé un contrat d\'alternance.' : "Aucune entreprise ne t'a pris(e) en alternance : année classique.");
    }
    if (sel.altOK) { pts.job = 0; pts.trav = Math.min(pts.trav, 6); }
    const b = EG.budget(S, sel);
    let extra = 0;
    if (c.choix.classe && c.choix.classe.includes('*')) extra -= 0.6;
    if (sel.altOK) { extra -= 0.3; S.st.res = cl(S.st.res + 7, 0, 100); c.altFait = true; }
    let note = EG.calcNote(S, pts, cfg.w, cfg.diff, extra);
    if (S.st.nrj < 15) { note = cl(note - 1.8, 0, 20); res.lignes.push('Épuisement en fin d\'année : tes résultats chutent.'); }
    const intens = { cpge: 4, med: 2, pass: 2, las: 1, inge5: 1, inge3: 1, prepaINP: 2, ats: 3, internat: 1 }[f.k] || 0;
    EG.applyPts(S, pts, note, intens + (f.pres - 60) / 25);
    if (sel.altOK) S.st.nrj = cl(S.st.nrj - 4, 0, 100);
    S.argent += b.solde + (sel.pret || 0);
    if (sel.pret) { S.dette += sel.pret; S.perso.pretTotal = (S.perso.pretTotal || 0) + sel.pret; res.lignes.push('Prêt étudiant souscrit : ' + EG.eur(sel.pret) + '.'); }
    if (S.argent < 0) { S.dette += -S.argent; res.lignes.push('Découvert de ' + EG.eur(-S.argent) + ' transformé en crédit à la consommation.'); S.argent = 0; S.st.mot = cl(S.st.mot - 10, 0, 100); S.flags.creditConso = 1; }
    res.budget = b;
    c.notes.push(note); res.note = note;
    // validation
    const seuil = f.k === 'cpge' ? 7 : 10;
    let ok = note >= seuil;
    if (!ok && ['licence', 'las', 'licsel', 'but', 'master'].includes(f.k) && note >= 9 && R.ch(0.4)) { ok = true; res.lignes.push('Année validée par compensation.'); }
    res.ok = ok;
    S.age++; S.annee++;
    S.ev = null;
    if (!ok) {
      c.echec = true;
      EG.log(S, f.n + ' — année ' + c.an + ' non validée (' + note.toFixed(1).replace('.', ',') + '/20).');
      res.fin = false; return res;
    }
    EG.log(S, f.n + ' — année ' + c.an + ' validée (' + note.toFixed(1).replace('.', ',') + '/20).');
    if (f.k === 'pass' || (f.k === 'las' && c.an <= 2 && note >= 13)) res.santeTentative = true;
    if (c.an >= f.dur) { res.fin = true; EG.finirProgramme(S, res); }
    else { c.an++; res.fin = false; S.ev = EG.tirerEvenement(S, 'sup'); }
    return res;
  };
  EG.finirProgramme = function (S, res) {
    const c = S.cur, f = c.f, tags = [...f.tags, ...c.tagsPlus];
    const maj = c.choix.majeure, mt = maj ? (Object.values(EG.MAJEURES).flat().find(m => m[0] === maj) || [0, []])[1] : [];
    tags.push(...mt);
    S.lastNotes = c.notes.slice(); S.lastF = f;
    const dn = { licence: 'Licence', licsel: 'Licence', las: 'Licence', but: 'BUT', bts: 'BTS', bba: 'Bachelor', dnmade: 'DN MADE', master: 'Master', licpro: 'Licence professionnelle', dcg: 'DCG', dscg: 'DSCG' }[f.k];
    const add = (n, niv, t) => EG.diplome(S, n, niv, t, f.pres, f.e);
    switch (f.k) {
      case 'pass': S.sortie = EG.resultatsSante(S, 'pass'); S.phase = 'sortie'; return;
      case 'cpge': add('Deux années de CPGE (' + f.fil + ', 120 ECTS)', 2, [...tags, ...({ sci: ['maths', 'physique'], bio: ['bio', 'chimie'], eco: ['eco', 'maths'], let: ['lettres', 'histoire'] })[EG.FILIERES[f.fil].g]]);
        S.sortie = EG.concoursPrepa(S); S.phase = 'sortie'; return;
      case 'prepaINP': add('Prépa des INP validée', 2, ['maths', 'physique']); S.sortie = EG.concoursINP(S); S.phase = 'sortie'; return;
      case 'ats': add('Prépa ATS', 2, tags); S.sortie = EG.concoursATS(S); S.phase = 'sortie'; return;
      case 'med': add('Diplôme de formation approfondie en sciences médicales', 5, ['medecine']); S.sortie = EG.edn(S); S.phase = 'sortie'; return;
      case 'internat': add('Doctorat en médecine — ' + f.n.replace('Internat — ', ''), 8, tags); break;
      case 'pharma': add('Diplôme d\'État de docteur en pharmacie', 5, [...tags, 'pharmacien']); break;
      case 'dent': add('Diplôme d\'État de docteur en chirurgie dentaire', 5, [...tags, 'chirurgien_dentiste']); break;
      case 'sf': add('Diplôme d\'État de sage-femme', 5, [...tags, 'sage_femme']); break;
      case 'kine': add('Diplôme d\'État de masseur-kinésithérapeute', 5, [...tags, 'kine_DE']); break;
      case 'vet': add('Diplôme d\'État de docteur vétérinaire', 5, [...tags, 'veterinaire_DE']); break;
      case 'archi': add('Diplôme d\'État d\'architecte (grade de master)', 5, [...tags, 'architecture']); break;
      case 'inge5': case 'inge3': add('Diplôme d\'ingénieur' + (maj ? ' — ' + maj : ''), 5, [...tags, 'ingenieur']); break;
      case 'com5': case 'com3': add('Diplôme de grande école de commerce (grade de master)' + (maj ? ' — ' + maj : ''), 5, [...tags, 'grande_ecole', 'commerce', 'gestion']); break;
      case 'iep': add('Diplôme de ' + (f.e.startsWith('Sciences Po —') ? 'Sciences Po' : f.e) + (maj ? ' — ' + maj : ''), 5, [...tags, 'politique', 'iep']); break;
      case 'conc': { const cc = EG.CONCOURS.find(x => x.id === f.conc); add(cc ? cc.n.replace(/^Concours (de |d')?/, 'Lauréat : ') : f.n, Math.max(EG.nivMax(S), f.niv), tags); break; }
      case 'ifsi': add('Diplôme d\'État d\'infirmier', 3, tags); break;
      case 'etr': case 'ncaa': add('Bachelor — ' + f.n.replace(/ —.*$/, '') + ' (' + f.e + ')', 3, tags); break;
      case 'etrm': add('Master — ' + f.n + ' (' + f.e + ')', 5, tags); break;
      case 'etrmed': add('Diplôme de médecin (Union européenne) — ' + f.e, 8, tags); break;
      case 'etrsante': add(f.n.split(' —')[0].split(' (')[0] + ' — diplôme européen (' + f.e + ')', f.niv, tags); break;
      case 'etrart': add(f.n.split(' (')[0] + ' — ' + f.e, f.niv, tags); break;
      default: add((dn || f.t) + ' — ' + f.n.replace(/^(Licence|BUT|BTSA?|Master|Bachelor) /, ''), f.niv, tags);
    }
    S.phase = 'sortie'; S.sortie = EG.genSorties(S);
  };

  // ---------- Débouchés automatiques ----------
  EG.resultatsSante = function (S, mode) {
    const f = S.cur.f, n = S.cur.notes[S.cur.notes.length - 1], u = EG.UNIVS.find(x => x.id === f.univ) || EG.UNIVS[0];
    const sc = n + (S.st.niv - 70) / 15 + R.n(0, 0.6) - (mode === 'las' ? 0.4 : 0);
    const fil = [['med', 'Médecine', 15.0], ['dent', 'Odontologie (chirurgien-dentiste)', 14.4], ['pharma', 'Pharmacie', 12.9], ['sf', 'Maïeutique (sage-femme)', 13.3], ['kine', 'Kinésithérapie (IFMK)', 13.6]];
    const items = [];
    fil.forEach(x => {
      if (sc >= x[2]) {
        const kv = x[0] === 'kine' ? (EG.IFMK.includes(u.v) ? u.v : R.pick(EG.IFMK.slice(0, 12))) : u.v;
        const fo = F({ k: x[0], n: x[1] + (x[0] === 'kine' ? ' — 4 ans en IFMK' : ' — suite des études'), e: x[0] === 'kine' ? 'Institut de formation en masso-kinésithérapie de ' + kv.split('|')[0] : u.n, v: kv.split('|')[0], dep: x[0] === 'kine' ? EG.cityDep(kv).dep : u.dep, acc: 100, frais: x[0] === 'kine' ? 2200 : 178, pres: u.pres, p: 'sante', tags: [] });
        items.push({ type: 'auto', id: 'sante-' + x[0], label: 'Admis(e) en ' + x[1], sous: fo.e + ', ' + fo.v, f: fo, start: 1 });
      }
    });
    const head = mode === 'pass' ? 'Classement PASS : note ' + n.toFixed(1).replace('.', ',') + '/20' : 'Candidature en santé depuis ta L.AS';
    const autres = [];
    if (mode === 'pass') {
      if (n >= 10) EG.MENTIONS.filter(m => m.las && u.dom.includes(m.d)).forEach(m => {
        const lf = EG.CAT.find(x => x.k === 'las' && x.univ === u.id && x.mention === m.id);
        if (lf) autres.push({ type: 'auto', id: 'las2-' + m.id, label: 'Poursuivre en L.AS 2 — ' + m.n, sous: u.n + ' (seconde chance pour la santé)', f: lf, start: 2 });
      });
      autres.push({ type: 'ps', id: 'ps', label: 'Me réorienter via Parcoursup', sous: 'Repartir en première année d\'une autre formation' });
    } else autres.push({ type: 'continuer', id: 'continuer', label: 'Rester en L.AS et continuer ma licence', sous: 'Je retenterai éventuellement' });
    return { mode: 'auto', titre: head, intro: items.length ? 'Félicitations, ton classement t\'ouvre ces filières :' : 'Ton classement ne suffit pas pour les filières de santé cette année.', groups: [{ t: 'Filières de santé', items }, { t: 'Autres possibilités', items: autres }] };
  };
  EG.concoursPrepa = function (S) {
    const c = S.cur, f = c.f, classe = (c.choix.classe || f.fil).replace('*', ''), star = (c.choix.classe || '').includes('*');
    const moy = c.notes.reduce((a, b) => a + b, 0) / c.notes.length;
    // rang aux concours : le niveau de la prépa pèse lourd, et l'écrit garde une vraie part d'aléa
    const sc = r1(moy + 3.2 + (S.st.niv - 80) / 9 + (f.pres - 99) / 8 + (star ? 0.8 : 0) + (c.cube ? 0.7 : 0) + R.n(0, 1.2));
    const banques = EG.BANQUES[classe] || EG.BANQUES.MP;
    const ecoles = EG.ECOLES_PP.filter(e => banques.includes(e.b)).sort((a, b) => b.pres - a.pres);
    const adm = ecoles.filter(e => sc >= e.seuil + (EG.FILIERES[f.fil].techno ? -0.8 : 0));
    const items = adm.map(e => ({ type: 'auto', id: 'pp-' + e.id, label: 'Intégrer ' + e.n, sous: e.v + (e.paie ? ' · rémunéré ' + EG.eur(e.paie) + '/mois' : '') + (e.frais ? ' · ' + EG.eur(e.frais) + '/an' : ''), f: EG.ecolePP(e) }));
    const autres = [];
    if (!c.cube) autres.push({ type: 'cube', id: 'cube', label: 'Cuber : refaire une deuxième année', sous: 'Repasser les concours l\'an prochain (+1 an)' });
    const g = EG.FILIERES[f.fil].g, ments = { sci: ['maths', 'phys', 'info', 'pc'], bio: ['sv', 'chimie', 'svt'], eco: ['eco', 'ecogest', 'gestion'], let: ['lettres', 'hist', 'philo', 'ang', 'socio'] }[g];
    const h = EG.home(S);
    EG.CAT.filter(x => x.k === 'licence' && ments.includes(x.mention)).sort((a, b) => (b.pres + (b.r === h.r ? 12 : 0)) - (a.pres + (a.r === h.r ? 12 : 0))).slice(0, 24)
      .forEach(x => autres.push({ type: 'auto', id: 'l3-' + x.id, label: 'Entrer en L3 par équivalence — ' + x.n.replace('Licence ', ''), sous: x.e, f: x, start: 3 }));
    autres.push({ type: 'emploi', id: 'emploi', label: 'Arrêter et chercher un emploi', sous: 'Avec un niveau bac+2' });
    return { mode: 'auto', titre: 'Résultats des concours — note globale ' + sc.toFixed(1).replace('.', ',') + '/20 (filière ' + classe + (star ? '*' : '') + ')', intro: adm.length ? adm.length + ' école(s) t\'ouvrent leurs portes. Le rang décide : tu choisis la meilleure qui t\'accepte.' : 'Aucune admission cette fois.', groups: [{ t: 'Écoles où tu es admis(e)', items }, { t: 'Autres possibilités', items: autres }] };
  };
  EG.ecolePP = function (e, start) {
    const k = e.b === 'BCE' || e.b === 'ECRI' ? 'com3' : e.b === 'VETO' ? 'vet' : (e.b === 'ENS' || e.b === 'ENSL') ? 'inge3' : e.b === 'BEL' ? 'master' : e.b === 'MIL' ? 'inge3' : 'inge3';
    const f = F({ k, n: k === 'vet' ? 'Cursus vétérinaire (5 ans après prépa)' : k === 'com3' ? 'Programme Grande École' : (e.b === 'ENS' || e.b === 'ENSL') ? 'Scolarité de normalien(ne) (élève fonctionnaire)' : e.b === 'MIL' ? 'Formation d\'officier' : e.b === 'BEL' ? 'Master de l\'école' : 'Cycle ingénieur', e: e.n, v: e.v, dep: e.dep, acc: 100, frais: e.frais, pres: e.pres, p: 'gen', tags: e.tags, dur: k === 'vet' ? 5 : (e.b === 'ENS' || e.b === 'ENSL') ? 4 : k === 'master' ? 2 : 3, niv: 5, paie: e.paie, alt: k === 'inge3' && e.b !== 'MIL' });
    if (e.b === 'ENS' || e.b === 'ENSL') f.tags = [...e.tags, 'recherche', 'normalien'];
    return f;
  };
  EG.concoursINP = function (S) {
    const moy = S.cur.notes.reduce((a, b) => a + b, 0) / S.cur.notes.length, sc = moy + (S.st.niv - 65) / 10 + R.n(0, 0.8);
    const list = ['ensimag', 'n7', 'phelma', 'enseirb', 'ensiacet', 'ensic', 'ensat', 'bsa'].map(id => EG.ECOLES_PP.find(e => e.id === id));
    const items = list.filter(e => sc >= e.seuil - 0.5).map(e => ({ type: 'auto', id: 'inp-' + e.id, label: 'Intégrer ' + e.n, sous: e.v, f: EG.ecolePP(e) }));
    return { mode: 'auto', titre: 'Classement de fin de Prépa des INP — score ' + sc.toFixed(1).replace('.', ','), intro: 'Les écoles du réseau se choisissent selon ton rang.', groups: [{ t: 'Écoles accessibles', items: items.length ? items : list.slice(-2).map(e => ({ type: 'auto', id: 'inp-' + e.id, label: 'Intégrer ' + e.n, sous: e.v, f: EG.ecolePP(e) })) }, { t: 'Autres', items: [{ type: 'emploi', id: 'emploi', label: 'Chercher un emploi', sous: 'Niveau bac+2' }] }] };
  };
  EG.concoursATS = function (S) {
    const sc = S.cur.notes[0] + 2 + (S.st.niv - 60) / 10 + R.n(0, 0.8);
    const list = EG.ECOLES_PP.filter(e => ['CCINP', 'PT', 'MT'].includes(e.b) || ['clille', 'cmed', 'cnantes'].includes(e.id));
    const items = list.filter(e => sc >= e.seuil - 1.5).sort((a, b) => b.pres - a.pres).map(e => ({ type: 'auto', id: 'ats-' + e.id, label: 'Intégrer ' + e.n, sous: e.v, f: EG.ecolePP(e) }));
    return { mode: 'auto', titre: 'Concours ATS — score ' + sc.toFixed(1).replace('.', ','), intro: items.length ? 'Voici les écoles qui t\'acceptent.' : 'Pas d\'admission cette année.', groups: [{ t: 'Écoles', items }, { t: 'Autres', items: [{ type: 'emploi', id: 'emploi', label: 'Chercher un emploi (bac+2)', sous: '' }] }] };
  };
  EG.edn = function (S) {
    const moy = S.cur.notes.reduce((a, b) => a + b, 0) / S.cur.notes.length;
    const sc = moy + (S.st.niv - 75) / 10 + R.n(0, 0.8);
    const frac = cl(1 / (1 + Math.exp((sc - 13.5) / 1.2)), 0.001, 1);
    const rang = Math.max(1, Math.round(frac * 9800));
    return { mode: 'edn', frac, rang, titre: 'Épreuves dématérialisées nationales et ECOS : tu es classé(e) ' + rang.toLocaleString('fr-FR') + 'e sur ≈ 9 800', intro: 'Choisis ta spécialité et ta ville d\'internat. Les spécialités et CHU les plus demandés partent aux mieux classés.' };
  };
  EG.villesInternat = frac => EG.CHU.map(v => { const att = ['Paris', 'Lyon', 'Bordeaux', 'Nantes', 'Rennes', 'Montpellier', 'Toulouse', 'Marseille', 'Lille', 'Nice', 'Grenoble', 'Strasbourg'].includes(v); return { v, att }; });
  EG.choisirInternat = function (S, spe, ville) {
    const c = EG.cityDep(ville === 'Saint-Denis' ? 'Saint-Denis|974' : ville);
    const f = F({ k: 'internat', n: 'Internat — ' + spe.n, e: 'CHU de ' + c.v, v: c.v, dep: c.dep, acc: 100, frais: 0, pres: 80, p: 'gen', tags: ['spe_' + spe.m, 'docteur_med', 'docteur', 'medecine'], dur: spe.dur, niv: 8, paie: 2150 });
    EG.commencer(S, f);
  };

  // ---------- Débouchés généraux ----------
  EG.dossierSup = function (S, f) {
    const moy = EG.moyCursus(S), t = EG.tags(S), last = S.dipl[S.dipl.length - 1] || {};
    let D = moy * 4.5 + ((last.pres || 55) - 60) / 2.5 + S.st.res / 10;
    if (f.pres >= 85 && (last.pres || 55) < 75) D -= (75 - (last.pres || 55)) / 2;
    if (f.from) { if (f.from.includes('*')) D += 1; else if (f.from.some(x => t.has(x))) D += 3; }
    if (S.lastF && S.lastF.k === 'licence' && S.cur && S.cur.choix.parcours === 'approfondi') D += 3;
    if (S.flags.stage_sup) D += 2;
    if (f.tags && f.tags.includes('recherche') && S.flags.recherche) D += 3;
    if (f.k === 'cine' || f.tags.includes('journalisme')) D += S.eng.arts * 0.5 + S.st.cult / 20;
    return D;
  };
  EG.chanceSup = (S, f) => { const m = EG.dossierSup(S, f) - EG.seuil(f); return cl(EG.plafond(f) / (1 + Math.exp(-m / 4.5)), 0.01, 0.97); };
  EG.chanceConcours = function (S, c) {
    const moy = EG.moyCursus(S);
    let b = 0;
    if ((c.id === 'crpe' || c.id === 'capes') && S.cur && S.cur.choix.parcours === 'enseignement') b += 0.25;
    if (c.id === 'doctorat') { b += (S.flags.recherche ? 0.2 : 0) + (moy >= 14 ? 0.25 : moy < 12 ? -0.3 : 0); }
    if (['epl', 'icna'].includes(c.id)) b += (S.st.ang - 60) / 120;
    return cl(c.taux * (0.55 + moy / 22 + (S.st.niv - 60) / 110 + b), 0.02, 0.92);
  };
  EG.MENTION_DE_TAG = { compta: ['gestion', 'ecogest'], gestion: ['gestion', 'aes'], commerce: ['gestion', 'lea'], info: ['info', 'miashs'], reseau: ['info'], elec: ['eea'], meca: ['meca', 'spi'], industrie: ['spi', 'meca'], btp: ['gc'], genie_civil: ['gc'], bio: ['sv'], labo: ['sv', 'chimie'], chimie: ['chimie'], social: ['sde', 'socio'], tourisme: ['geo', 'lea'], communication: ['infocom'], droit: ['droit'], juridique: ['droit'], notariat: ['droit'], langues: ['lea', 'ang'], arts: ['ap'], design: ['ap'], audiovisuel: ['spec'], agri: ['sv'], environnement: ['svt', 'geo'], immobilier: ['droit', 'gestion'], banque: ['ecogest'], assurance: ['ecogest'], logistique: ['gestion'], energie: ['eea'] };
  EG.villesPoursuite = function (S) {
    const h = EG.home(S), out = [], vu = new Set();
    const push = (v, dep) => { if (v && dep && dep !== 'ETR' && !vu.has(v)) { vu.add(v); out.push({ v, dep }); } };
    push(EG.depByCode(h.dep).v[0].n, h.dep);
    if (S.lastF && S.lastF.r !== 'ETR') push(S.lastF.v, S.lastF.dep);
    [['Paris', '75'], ['Lyon', '69'], ['Toulouse', '31'], ['Bordeaux', '33'], ['Lille', '59'], ['Nantes', '44'], ['Marseille', '13'], ['Rennes', '35'], ['Strasbourg', '67'], ['Montpellier', '34'], ['Grenoble', '38'], ['Nice', '06']].forEach(x => push(x[0], x[1]));
    return out;
  };
  EG.genSorties = function (S, adulte) {
    const t = EG.tags(S), niv = EG.nivMax(S), last = S.dipl[S.dipl.length - 1] || null, lk = S.lastF ? S.lastF.k : null, h = EG.home(S);
    const groups = [];
    const add = (g, it) => { let G = groups.find(x => x.t === g); if (!G) { G = { t: g, items: [] }; groups.push(G); } G.items.push(it); };
    const region = x => x.r === h.r || x.dep === '75' || (S.lastF && x.r === S.lastF.r);
    const hasMaster = S.dipl.some(d => d.niv >= 5);
    // Masters (MonMaster)
    if (niv >= 3 && !hasMaster) {
      for (const m of EG.MASTERS) {
        if (!(m.from.includes('*') || m.from.some(x => t.has(x)))) continue;
        for (const u of EG.UNIVS) {
          if (!u.dom.includes(m.d)) continue;
          const f = F({ k: 'master', n: 'Master ' + m.n, e: u.n, v: u.v, dep: u.dep, acc: Math.round(cl(78 - m.sel * 55 - (u.pres - 60) * 0.7, 6, 85)), frais: 254, pres: u.pres, p: 'gen', tags: ['master', ...m.tags], from: m.from, alt: true });
          add('Masters (candidature MonMaster)', { type: 'form', id: f.id, label: f.n, sous: f.e + ' · ' + f.v, f, chance: EG.chanceSup(S, f) });
        }
      }
    }
    const sci = ['info', 'elec', 'meca', 'chimie', 'physique', 'maths', 'genie_civil', 'reseau', 'industrie', 'data', 'energie', 'btp'].some(x => t.has(x));
    if (niv === 3 && ['but', 'licence', 'licsel', 'las'].includes(lk) && sci) {
      EG.ECOLES_PP.filter(e => ['CCINP', 'MT', 'PT'].includes(e.b) || ['minesnancy', 'minesse', 'imtatl', 'clille', 'cnantes', 'cmed', 'clyon', 'telecomp'].includes(e.id)).forEach(e => {
        const f = EG.ecolePP(e); f.acc = Math.round(cl(52 - (e.pres - 65) * 1.5, 5, 50)); f.n = 'Cycle ingénieur — admission sur titre';
        add("Écoles d'ingénieurs (admissions parallèles)", { type: 'form', id: 'ast-' + e.id, label: e.n, sous: f.n + ' · ' + e.v, f, chance: EG.chanceSup(S, f) });
      });
      EG.ECOLES_PB.filter(e => e.k === 'inge5' && e.frais < 1000).slice(0, 18).forEach(e => {
        const f = F({ k: 'inge5', n: 'Cycle ingénieur (entrée en 3e année)', e: e.n, v: e.v, dep: e.dep, acc: 30, frais: e.frais, pres: e.pres, p: 'gen', tags: e.tags });
        add("Écoles d'ingénieurs (admissions parallèles)", { type: 'form', id: 'ast3-' + f.id, label: e.n, sous: 'Entrée en 3e année · ' + e.v, f, chance: EG.chanceSup(S, f), start: 3 });
      });
    }
    if (niv >= 2 && niv <= 3 && !hasMaster && lk !== 'com3' && lk !== 'com5') {
      EG.ECOLES_PP.filter(e => ['BCE', 'ECRI'].includes(e.b) && (niv === 3 || e.pres <= 82)).forEach(e => {
        const f = EG.ecolePP(e); f.acc = Math.round(cl(60 - (e.pres - 60) * 1.6, 3, 55)); f.n = niv === 3 ? 'Programme Grande École — entrée en master (AST / Passerelle 2 / Tremplin 2)' : 'Programme Grande École — admission parallèle (Passerelle 1 / Tremplin 1)';
        add('Écoles de commerce (admissions parallèles)', { type: 'form', id: 'astc-' + e.id, label: e.n, sous: (niv === 3 ? 'Entrée en 2e année' : 'Entrée en 1re année') + ' · ' + e.v, f, chance: EG.chanceSup(S, f), start: niv === 3 ? 2 : 1 });
      });
    }
    if (niv === 3 && !hasMaster) {
      const sp = F({ k: 'iep', n: 'Master de Sciences Po (entrée en 4e année)', e: 'Sciences Po — Paris', v: 'Paris', dep: '75', acc: 14, frais: -1, pres: 94, p: 'gen', tags: ['politique'] });
      add('Sciences Po et IEP (entrée en master)', { type: 'form', id: 'scpo-m', label: 'Sciences Po — masters', sous: 'Affaires publiques, droit, finance, journalisme, RI… · Paris', f: sp, chance: EG.chanceSup(S, sp), start: 4 });
      EG.ECOLES_PB.filter(e => e.k === 'iep' && e.frais === -2).forEach(e => {
        const f = F({ k: 'iep', n: 'Entrée en 4e année d\'IEP', e: e.n, v: e.v, dep: e.dep, acc: 18, frais: -2, pres: e.pres, p: 'gen', tags: ['politique'] });
        add('Sciences Po et IEP (entrée en master)', { type: 'form', id: 'iep4-' + f.id, label: e.n, sous: 'Entrée en 4e année · ' + e.v, f, chance: EG.chanceSup(S, f), start: 4 });
      });
      [['Centre de formation des journalistes (CFJ)', '75', 'Paris', 6, 7200, 88], ['École supérieure de journalisme de Lille (ESJ)', '59', 'Lille', 5, 3200, 86], ['CELSA — journalisme', '92', 'Neuilly-sur-Seine', 5, 600, 84],
        ["IPJ Dauphine-PSL", '75', 'Paris', 7, 5200, 80], ['IJBA — Institut de journalisme Bordeaux Aquitaine', '33', 'Bordeaux', 6, 254, 76], ['CUEJ — Centre universitaire d\'enseignement du journalisme', '67', 'Strasbourg', 6, 254, 76],
        ['École de journalisme de Toulouse (EJT)', '31', 'Toulouse', 10, 5500, 70], ['EJCM — École de journalisme et de communication d\'Aix-Marseille', '13', 'Marseille', 8, 254, 70],
        ['IFP — Institut français de presse (Paris-Panthéon-Assas)', '75', 'Paris', 6, 254, 78], ['École de journalisme de Sciences Po', '75', 'Paris', 6, -1, 86], ['École de journalisme de Grenoble (EJdG)', '38', 'Grenoble', 12, 254, 66]]
        .forEach(j => { const f = F({ k: 'master', n: 'Master de journalisme (école reconnue par la profession)', e: j[0], v: j[2], dep: j[1], acc: j[3], frais: j[4], pres: j[5], p: 'gen', tags: ['journalisme', 'communication', 'master'] }); add('Écoles de journalisme reconnues', { type: 'form', id: f.id, label: j[0], sous: j[2], f, chance: EG.chanceSup(S, f) }); });
    }
    if (niv >= 2 && niv <= 3 && !hasMaster && (S.eng.arts >= 3 || t.has('audiovisuel') || t.has('cinema') || t.has('arts'))) {
      [['La Fémis — École nationale supérieure des métiers de l\'image et du son', '75', 'Paris', 3, 4, 96], ['École nationale supérieure Louis-Lumière', '93', 'Saint-Denis', 5, 3, 90]].forEach(c => {
        const f = F({ k: 'cine', n: 'Formation supérieure cinéma (concours bac+2)', e: c[0], v: c[2], dep: c[1], acc: c[3], frais: 500, pres: c[5], p: 'gen', tags: ['cinema', 'audiovisuel'], dur: c[4], niv: 5 });
        add('Écoles de cinéma', { type: 'form', id: f.id, label: c[0], sous: c[2], f, chance: EG.chanceSup(S, f) });
      });
    }
    if (niv === 2 && lk !== 'cpge' && lk !== 'prepaINP') {
      const doms = [...new Set([...t].flatMap(x => EG.MENTION_DE_TAG[x] || []))];
      EG.villesPoursuite(S).forEach(c => {
        const lp = F({ k: 'licpro', n: 'Licence professionnelle — ' + (last ? last.n.replace(/^(BTSA?|BTS|DCG) — ?/, '') : 'métiers'), e: 'IUT / université de ' + c.v, v: c.v, dep: c.dep, acc: c.v === 'Paris' ? 40 : 55, frais: 178, pres: c.v === 'Paris' ? 62 : 56, p: 'gen', tags: [...(last ? last.tags : []), 'licpro'], alt: true });
        add('Poursuivre jusqu\'à bac+3', { type: 'form', id: lp.id, label: lp.n, sous: lp.e, f: lp, chance: EG.chanceSup(S, lp) });
      });
      EG.CAT.filter(x => x.k === 'licence' && doms.includes(x.mention)).sort((a, b) => (region(b) ? 1 : 0) - (region(a) ? 1 : 0) || b.pres - a.pres).slice(0, 30).forEach(x => add('Poursuivre jusqu\'à bac+3', { type: 'form', id: 'l3-' + x.id, label: 'L3 — ' + x.n.replace('Licence ', ''), sous: x.e, f: Object.assign({}, x, { acc: 55 }), chance: EG.chanceSup(S, Object.assign({}, x, { acc: 55 })), start: 3 }));
      if (['elec', 'meca', 'industrie', 'btp', 'energie', 'reseau', 'chimie', 'maintenance', 'genie_civil'].some(x => t.has(x))) {
        EG.villesPoursuite(S).slice(0, 8).forEach(c => {
          const a = F({ k: 'ats', n: 'Prépa ATS — ingénierie industrielle (1 an)', e: 'Lycée public — classe ATS de ' + c.v, v: c.v, dep: c.dep, acc: 45, frais: 0, pres: 60, p: 'gen', tags: ['maths', 'physique'] });
          add('Poursuivre jusqu\'à bac+3', { type: 'form', id: a.id, label: a.n, sous: 'Vise les écoles d\'ingénieurs · ' + c.v, f: a, chance: EG.chanceSup(S, a) });
        });
      }
    }
    if ((lk === 'dcg' || (t.has('compta') && niv === 3)) && !hasMaster) {
      EG.villesPoursuite(S).forEach(c => {
        const d = F({ k: 'dscg', n: 'DSCG — diplôme supérieur de comptabilité et de gestion', e: 'Lycée / université de ' + c.v, v: c.v, dep: c.dep, acc: 45, frais: 178, pres: 58, p: 'gen', tags: ['compta', 'audit'], alt: true });
        add('Poursuivre jusqu\'à bac+5', { type: 'form', id: d.id, label: d.n, sous: 'Voie de l\'expertise comptable · ' + c.v, f: d, chance: EG.chanceSup(S, d) });
      });
    }
    // Concours
    for (const c of EG.CONCOURS) {
      if (c.niv > niv) continue;
      if (c.tags.length && !c.tags.some(x => t.has(x))) continue;
      if (t.has(c.titre)) continue;
      if ((c.id === 'mba' || c.id === 'iade') && !adulte) continue;
      if (c.id === 'deas' && niv >= 3) continue;
      add('Concours et formations professionnalisantes', { type: 'conc', id: 'c-' + c.id, label: c.n, sous: c.d + (c.paie ? ' · rémunéré ≈ ' + EG.eur(c.paie) + '/mois' : ''), c, chance: EG.chanceConcours(S, c) });
    }
    const autres = [{ type: 'emploi', id: 'emploi', label: 'Entrer dans la vie active', sous: 'Avec ton niveau actuel : ' + EG.NIV_LABEL[niv] }];
    if (!adulte) autres.push({ type: 'cesure', id: 'cesure', label: 'Faire une année de césure / service civique', sous: '≈ 620 €/mois, réseau et expérience, puis nouvelles candidatures' });
    if (!adulte && niv < 3 && S.age < 26) autres.push({ type: 'ps', id: 'ps', label: 'Me réorienter via Parcoursup', sous: 'Repartir en première année' });
    groups.push({ t: 'Autres choix', items: autres });
    return { mode: 'cand', titre: adulte ? 'Reprendre des études ou passer un concours' : 'Et maintenant ?', intro: 'Coche jusqu\'à 12 candidatures (formations et concours), puis envoie-les. Les choix « Autres » ne demandent pas de candidature.', groups, adulte: !!adulte };
  };
  EG.candidater = function (S, items) {
    const out = [];
    for (const it of items) {
      let ok;
      if (it.type === 'form') ok = R.ch(EG.chanceSup(S, it.f));
      else if (it.type === 'conc') ok = R.ch(it.chance);
      out.push(Object.assign({}, it, { ok }));
    }
    S.sortie.res = out;
    out.forEach(o => EG.log(S, (o.ok ? 'Admis(e) : ' : 'Refusé(e) : ') + o.label + '.'));
    return out;
  };
  EG.choisirSortie = function (S, it) {
    if (it.type === 'form' || it.type === 'auto') {
      if (S.job) EG.quitterEmploi(S, 'reprise');
      EG.commencer(S, it.f, { start: it.start || 1 });
    } else if (it.type === 'conc') {
      const c = it.c, h = EG.home(S);
      const v = ['gp', 'gend', 'lieut', 'commissaire', 'dgfipc', 'dgfipi'].includes(c.id) ? R.pick(['Paris', 'Lyon', 'Nîmes', 'Toulouse', 'Roubaix', 'Rouen']) : c.id === 'enm' ? 'Bordeaux' : c.id === 'insp' ? 'Strasbourg' : ['epl', 'icna'].includes(c.id) ? 'Toulouse' : EG.depByCode(h.dep).v[0].n;
      const f = F({ k: 'conc', conc: c.id, n: c.n, e: c.d.split('.')[0], v, dep: EG.villeInfo(v).dep, acc: 100, frais: c.id === 'mba' ? 80000 : c.id === 'crfpa' ? 1800 : 0, pres: c.id === 'mba' ? 92 : EG.presMax(S), p: 'gen', tags: [c.titre, ...(c.id === 'doctorat' ? ['docteur', 'recherche'] : [])], dur: Math.max(1, Math.ceil(c.dur)), niv: Math.max(EG.nivMax(S), c.nivFin), paie: c.paie });
      if (S.job) EG.quitterEmploi(S, 'reprise');
      EG.commencer(S, f);
    } else if (it.type === 'emploi') { S.phase = 'emploi'; S.offres = null; }
    else if (it.type === 'cesure') {
      S.age++; S.annee++; S.argent += 620 * 10; S.st.res = cl(S.st.res + 8, 0, 100); S.st.mot = cl(S.st.mot + 8, 0, 100); S.st.nrj = cl(S.st.nrj + 15, 0, 100);
      EG.hist(S, 'Année de césure', 'Service civique / expérience', 'pro'); EG.log(S, 'Année de césure en service civique.');
      S.sortie = EG.genSorties(S);
    } else if (it.type === 'ps') { S.ps = { voeux: [], lettre: 2, res: null, tour: 0, reorient: true }; S.phase = 'parcoursup'; S.cur = null; }
    else if (it.type === 'cube') { S.cur.cube = true; S.cur.an = 2; S.cur.notes = [S.cur.notes[0]]; S.dipl.pop(); S.phase = 'etudes'; S.ev = EG.tirerEvenement(S, 'sup'); EG.log(S, 'Tu cubes ta deuxième année de prépa.'); }
    else if (it.type === 'continuer') { S.phase = 'etudes'; S.sortie = null; }
  };
  EG.redoubler = function (S) { S.cur.redouble++; S.cur.notes.pop(); S.cur.echec = false; S.phase = 'etudes'; S.ev = EG.tirerEvenement(S, 'sup'); EG.log(S, 'Redoublement : tu recommences l\'année.'); };
  EG.peutRedoubler = S => S.cur && S.cur.redouble < 1 && !['pass', 'cpge', 'conc'].includes(S.cur.f.k);
  EG.abandon = function (S) {
    const c = S.cur;
    if (c && c.f.k === 'cpge' && c.notes.length >= 1) EG.diplome(S, 'Une année de CPGE (60 ECTS)', 0, [], c.f.pres, c.f.e);
    S.lastNotes = c ? c.notes.slice() : null; S.lastF = c ? c.f : null;
    S.phase = 'sortie'; S.sortie = EG.genSorties(S);
  };

  // ---------- Emploi ----------
  EG.accessible = function (S, m) {
    const t = EG.tags(S), niv = EG.nivMax(S);
    if (m.pmin && EG.presMax(S) < m.pmin) return false;
    return m.req.split('|').some(alt => {
      if (alt === 'evo') return false;
      let n = 0, tg = alt;
      if (alt.includes(':')) { const p = alt.split(':'); n = +p[0]; tg = p[1]; }
      if (niv < n) return false;
      if (niv < 0 && n === 0 && tg === '') return true;
      if (!tg) return true;
      return tg.split('+').every(x => t.has(x));
    });
  };
  EG.employabilite = function (S) {
    const moy = EG.moyCursus(S);
    return 32 + moy * 2 + EG.presMax(S) / 3 + S.st.res / 4 + (S.cur && S.cur.altFait ? 8 : 0) + (S.flags.stage_sup ? 4 : 0) + Math.min(10, S.carr.annees * 1.5) + (S.flags.offrePro ? 6 : 0) + (S.st.ang - 50) / 10;
  };
  EG.facteurVille = v => { const vi = EG.villeInfo(v); return vi.n === 'Paris' ? 1.13 : vi.r === 'IDF' ? 1.08 : vi.t === 'M' ? 1.0 : vi.t === 'G' ? 0.97 : 0.94; };
  EG.genOffres = function (S) {
    const E = EG.employabilite(S), h = EG.home(S), out = [];
    const grandes = ['Paris', 'Lyon', 'Nantes', 'Toulouse', 'Bordeaux', 'Lille', 'Marseille', 'Rennes', 'Strasbourg', 'Montpellier', 'Grenoble', 'Nice'];
    const villesPriv = [...new Set(['Paris', 'Paris', S.lastF && S.lastF.r !== 'ETR' ? S.lastF.v : h.v, EG.depByCode(h.dep).v[0].n, ...grandes])];
    for (const m of EG.METIERS) {
      if (!EG.accessible(S, m)) continue;
      const titre = /^0:[A-Za-z_]+$/.test(m.req.split('|')[0]) && m.req.split('|')[0] !== '0:';
      const Dm = 30 + (m.sal[0] - 22) * 0.9 + m.pmin / 4;
      const chance = titre ? 0.97 : cl(1 / (1 + Math.exp(-(E - Dm) / 7)), 0.05, 0.95);
      let v;
      if (m.st === 'pub') v = R.ch(['prof_ecoles', 'prof_capes', 'prof_eps', 'gardien_paix', 'officier_police'].includes(m.id) ? 0.6 : 0.3) ? R.pick(['Créteil', 'Versailles', 'Saint-Denis', 'Paris']) : R.ch(0.5) ? h.v : R.pick(grandes);
      else if (m.st === 'lib' || m.st === 'ind') v = R.ch(0.45) ? h.v : (S.lastF && S.lastF.r !== 'ETR' && R.ch(0.5) ? S.lastF.v : R.pick(grandes));
      else v = R.pick(villesPriv);
      const fac = m.st === 'pub' ? (EG.villeInfo(v).r === 'IDF' ? 1.03 : 1) : EG.facteurVille(v);
      const pm = m.st === 'pub' ? 1 : (0.9 + EG.presMax(S) / 250);
      const mult = r1(pm * fac * (m.st === 'pub' ? 1 : 0.95 + R.r() * 0.1) * 100) / 100;
      const emp = m.st === 'pub' ? 'Fonction publique' : m.st === 'lib' ? 'Exercice libéral / collaboration' : m.st === 'ind' ? 'À ton compte' : R.pick(['Grand groupe', 'PME', 'Entreprise de taille intermédiaire', 'Start-up', 'Cabinet']);
      out.push({ id: m.id, m, v, mult, sal: Math.round(m.sal[0] * 1000 * mult), chance, emp });
    }
    return out.sort((a, b) => b.sal - a.sal);
  };
  EG.postuler = function (S, offres) {
    const res = offres.map(o => Object.assign({}, o, { ok: R.ch(o.chance) }));
    S.candEmploi = res;
    return res;
  };
  EG.prendreEmploi = function (S, o) {
    S.job = { id: o.id, n: o.m.n, st: o.m.st, v: o.v, dep: EG.villeInfo(o.v).dep, sal: o.sal, mult: o.mult, anc: 0, perf: 50, emp: o.emp };
    S.phase = 'carriere'; S.offres = null; S.candEmploi = null;
    if (o.id === 'infirmier') S.carr.infStart = S.annee;
    EG.hist(S, o.m.n, o.emp + ' · ' + o.v, 'pro');
    EG.log(S, 'Embauche : ' + o.m.n + ' (' + o.emp + ', ' + o.v + ') — ' + EG.eur(o.sal) + ' brut par an.');
  };
  EG.quitterEmploi = function (S, raison) { if (!S.job) return; EG.log(S, 'Tu quittes ton poste de ' + S.job.n + (raison === 'reprise' ? ' pour reprendre des études.' : '.')); S.carr.dernierSal = S.job.sal; S.job = null; };

  // ---------- Carrière ----------
  EG.cibleSal = (m, anc) => { const [d, mi, f] = m.sal; return (anc <= 10 ? d + (mi - d) * anc / 10 : mi + (f - mi) * Math.min(1, (anc - 10) / 20)) * 1000; };
  EG.NET = { priv: 0.78, pub: 0.82, lib: 0.66, ind: 0.74 };
  EG.impot = function (net) {
    const r = net * 0.9, B = [[11497, 0], [29315, 0.11], [83823, 0.3], [180294, 0.41], [Infinity, 0.45]];
    let imp = 0, prev = 0; for (const [lim, t] of B) { if (r > prev) imp += (Math.min(r, lim) - prev) * t; prev = lim; }
    return Math.round(imp);
  };
  EG.actionsCarriere = function (S) {
    const j = S.job, a = [];
    if (!j) {
      a.push({ id: 'chercher', l: 'Chercher un emploi', d: 'Envoyer des candidatures' });
      a.push({ id: 'reprise', l: 'Reprendre des études ou passer un concours', d: 'Masters, concours de la fonction publique, formations…' });
      a.push({ id: 'cpf', l: 'Me former (CPF)', d: 'Obtenir une certification' });
      return a;
    }
    const m = EG.metier(j.id);
    a.push({ id: 'normal', l: 'Faire mon travail sereinement', d: 'Équilibre vie pro / vie perso' });
    a.push({ id: 'fond', l: "M'investir à fond", d: 'Meilleure évaluation, plus de fatigue' });
    if (j.st === 'priv') { a.push({ id: 'augm', l: 'Négocier une augmentation', d: 'Selon ta performance' }); a.push({ id: 'changer', l: "Changer d'entreprise", d: 'Même métier, nouvel employeur (souvent +5 à 15 %)' }); }
    if (S.flags.chasseur && j.st === 'priv') a.push({ id: 'chasseur', l: "Accepter l'offre du chasseur de têtes", d: '+12 à 20 % de salaire' });
    for (const id of m.evo) {
      const t = EG.metier(id); if (!t) continue;
      const need = t.sal[0] > m.sal[1] * 1.3 ? 6 : 3;
      if (j.anc < need) { a.push({ id: 'x', l: 'Évoluer vers : ' + t.n, d: 'Possible après ' + need + ' ans dans le poste', off: true }); continue; }
      let p = cl(0.12 + j.perf / 220 + S.st.res / 300 + (j.anc - need) * 0.04 + (S.flags.management ? 0.1 : 0), 0.05, 0.75);
      let d = 'Chances ≈ ' + Math.round(p * 100) + ' %';
      if (id === 'pharmacien_tit') d += ' · rachat d\'officine financé par un prêt de ≈ 450 000 €';
      if (id === 'notaire') d += ' · achat de parts ≈ 180 000 € (prêt)';
      a.push({ id: 'promo:' + id, l: 'Évoluer vers : ' + t.n, d, p });
    }
    if (['infirmier'].includes(j.id)) a.push({ id: 'promo:infirmier_lib', l: 'Passer infirmier(ère) libéral(e)', d: 'Après 2 ans d\'exercice (règle de la profession)', p: j.anc >= 2 ? 0.9 : 0, off: j.anc < 2 });
    if (!['ind', 'lib'].includes(j.st)) a.push({ id: 'compte', l: 'Me mettre à mon compte / créer mon entreprise', d: 'Risqué mais potentiellement lucratif' });
    a.push({ id: 'cpf', l: 'Me former (CPF)', d: 'Certification : management, data, langues…' });
    a.push({ id: 'reprise', l: 'Reprendre des études / passer un concours', d: 'Quitte ton poste le temps de la formation' });
    a.push({ id: 'demenager', l: 'Déménager', d: 'Changer de ville (salaires et loyers changent)' });
    a.push({ id: 'demission', l: 'Démissionner', d: 'Repartir de zéro' });
    return a;
  };
  EG.CPF = [['management', 'Certification en management d\'équipe'], ['data', 'Formation data analyse (Python, SQL)'], ['web', 'Formation développement web'], ['cyber', 'Certification cybersécurité'], ['anglais_c1', 'Anglais niveau C1 (TOEIC 945+)'], ['gestion', 'Gestion de projet (certification PMP)'], ['immobilier', 'Carte professionnelle immobilier'], ['permis', 'Permis de conduire']];
  EG.anneeCarriere = function (S, act, opt) {
    const res = { lignes: [] }; const j = S.job;
    S.age++; S.annee++;
    if (act === 'chercher') { S.phase = 'emploi'; S.offres = null; S.age--; S.annee--; return { redirect: true }; }
    if (act === 'reprise') { S.age--; S.annee--; S.phase = 'sortie'; S.sortie = EG.genSorties(S, true); return { redirect: true }; }
    if (act === 'cpf' && opt) { S.flags.cpf = [...new Set([...(S.flags.cpf || []), opt])]; if (opt === 'permis') S.flags.permis = 1; if (opt === 'management') S.flags.management = 1; if (opt === 'anglais_c1') S.st.ang = cl(S.st.ang + 20, 0, 100); res.lignes.push('Formation suivie : ' + (EG.CPF.find(c => c[0] === opt) || [0, opt])[1] + '.'); }
    let brut = 0;
    if (j && !j.talent) {
      const m = EG.metier(j.id);
      if (act === 'fond') { j.perf = cl(j.perf + 12, 0, 100); S.st.nrj = cl(S.st.nrj - 14, 0, 100); }
      else if (act === 'normal' || act === 'cpf') { j.perf = cl(j.perf + 2, 0, 100); S.st.nrj = cl(S.st.nrj + 10, 0, 100); }
      if (act === 'augm') { if (R.ch(cl(j.perf / 120, 0.1, 0.8))) { const g = 0.03 + R.r() * 0.05; j.mult = r1(j.mult * (1 + g) * 100) / 100; res.lignes.push('Augmentation obtenue : +' + Math.round(g * 100) + ' %.'); S.st.mot = cl(S.st.mot + 5, 0, 100); } else { res.lignes.push('Augmentation refusée.'); S.st.mot = cl(S.st.mot - 6, 0, 100); } }
      if (act === 'changer' || act === 'chasseur') { const g = act === 'chasseur' ? 0.12 + R.r() * 0.08 : 0.04 + R.r() * 0.11; j.mult = r1(j.mult * (1 + g) * 100) / 100; j.emp = R.pick(['Grand groupe', 'PME', 'Start-up', 'Entreprise de taille intermédiaire', 'Cabinet']); j.perf = 50; S.st.res = cl(S.st.res + 4, 0, 100); res.lignes.push('Nouvel employeur (' + j.emp + ') : +' + Math.round(g * 100) + ' %.'); S.flags.chasseur = 0; EG.hist(S, m.n, 'Nouvel employeur · ' + j.v, 'pro'); }
      if (act && act.startsWith('promo:')) {
        const id = act.slice(6), t = EG.metier(id), o = (opt && opt.p != null) ? opt.p : 0.4;
        if (R.ch(o)) {
          j.id = id; j.n = t.n; j.st = t.st; j.anc = 0; j.perf = 55;
          j.mult = t.st === 'pub' ? 1 : Math.max(j.mult, (j.sal * 1.1) / (t.sal[0] * 1000));
          if (id === 'pharmacien_tit') S.dette += 450000; if (id === 'notaire') S.dette += 180000;
          res.lignes.push('Promotion : tu deviens ' + t.n + ' !'); S.st.mot = cl(S.st.mot + 10, 0, 100);
          EG.hist(S, t.n, 'Promotion · ' + j.v, 'pro');
        } else { res.lignes.push('Candidature à ' + t.n + ' non retenue cette année.'); S.st.mot = cl(S.st.mot - 4, 0, 100); }
      }
      if (act === 'compte') {
        const t = EG.tags(S);
        const cible = ['electricien', 'plombier', 'mecanicien', 'macon', 'boulanger', 'coiffeur', 'estheticien', 'paysagiste', 'chef_chantier', 'menuisier', 'chef_atelier'].includes(j.id) ? 'artisan' : j.id === 'cuisinier' || j.id === 'chef_cuisine' ? 'restaurateur' : j.id === 'architecte' ? 'architecte_lib' : j.id === 'infirmier' ? 'infirmier_lib' : j.id === 'avocat' ? 'avocat_associe' : 'entrepreneur';
        const tm = EG.metier(cible);
        j.id = cible; j.n = tm.n + (cible === 'avocat_associe' ? ' (ton propre cabinet)' : ''); j.st = tm.st; j.anc = 0; j.perf = 50; j.emp = 'À ton compte';
        j.mult = cible === 'entrepreneur' ? 0.25 + (t.has('startup') ? 0.2 : 0) : 0.85;
        S.dette += cible === 'entrepreneur' ? 15000 : 25000;
        res.lignes.push('Tu te lances : ' + j.n + '. Emprunt de départ souscrit.'); EG.hist(S, j.n, 'Création · ' + j.v, 'pro');
      }
      if (act === 'demenager' && opt) {
        const vi = EG.villeInfo(opt), avant = EG.facteurVille(j.v); j.v = opt; j.dep = vi.dep;
        if (j.st === 'priv') j.mult = r1(j.mult / avant * EG.facteurVille(opt) * 100) / 100;
        res.lignes.push('Tu t\'installes à ' + opt + '.');
      }
      if (act === 'demission') { EG.quitterEmploi(S, 'demission'); S.st.mot = cl(S.st.mot + 3, 0, 100); }
    }
    // Événement de l'année
    if (S.job && !S.job.talent && R.ch(0.33)) {
      const pool = EG.EVENTS_PRO.filter(e => { try { return e.c(S); } catch (x) { return false; } });
      const e = pool.length ? R.pick(pool) : null;
      if (e && R.ch(Math.min(1, e.p || 1))) {
        res.lignes.push(e.t); const x = e.e;
        if (x.licencie) { S.carr.dernierSal = S.job.sal; S.job = null; S.carr.chomage = 1; }
        if (x.argent) S.argent += x.argent;
        ['mot', 'nrj', 'res'].forEach(k => { if (x[k]) S.st[k] = cl(S.st[k] + x[k], 0, 100); });
        if (S.job) { if (x.perf) S.job.perf = cl(S.job.perf + x.perf, 0, 100); if (x.mult) S.job.mult = r1(S.job.mult * (1 + x.mult) * 100) / 100; if (x.gel) S.job.gel = 1; }
        if (x.f_chasseur) S.flags.chasseur = 1; if (x.f_management) S.flags.management = 1;
      }
    }
    if (S.job && S.job.talent) EG.talentAnneePro(S, act, res);
    // Revenus
    const jj = S.job;
    let net = 0;
    if (jj) {
      const m = EG.metier(jj.id);
      jj.anc++; S.carr.annees++;
      if (jj.id === 'infirmier') S.carr.infXp = (S.carr.infXp || 0) + 1;
      if (jj.id === 'entrepreneur') {
        const r = R.r() + S.st.res / 400 + (S.flags.startup ? 0.08 : 0);
        if (false) { res.lignes.push('Ta start-up dépose le bilan.'); S.dette += 10000; S.carr.dernierSal = 30000; S.job = null; }
        else if (r > 0.7) { jj.mult = Math.min(3, jj.mult * 1.45); res.lignes.push('Ton entreprise décolle : chiffre d\'affaires en forte hausse.'); }
        else jj.mult = Math.min(3, jj.mult * 1.08);
      }
      if (S.job && jj.talent) { brut = jj.sal; net = brut * 0.72; }
      else if (S.job) {
        let cible = EG.cibleSal(m, jj.anc) * jj.mult;
        if (jj.st === 'lib' || jj.st === 'ind') jj.sal = Math.round(cible * (0.9 + R.r() * 0.2));
        else if (jj.gel) { jj.gel = 0; }
        else jj.sal = Math.round(Math.max(jj.sal * 1.006, cible));
        brut = jj.sal;
        net = brut * EG.NET[jj.st];
      }
    }
    if (!S.job) {
      const are = S.carr.chomage && S.carr.chomage <= 2 && S.carr.dernierSal ? S.carr.dernierSal * 0.78 * 0.57 : 7300;
      net = are; S.carr.chomage = (S.carr.chomage || 0) + 1;
      res.lignes.push(S.carr.dernierSal && S.carr.chomage <= 3 ? 'Allocation chômage (ARE).' : 'Revenu de solidarité active (RSA).');
      S.st.mot = cl(S.st.mot - 6, 0, 100);
    } else S.carr.chomage = 0;
    const imp = Math.round(EG.impot(net) * (S.job && S.job.pays ? EG.PAYS[S.job.pays].imp : 1));
    const ville = S.job ? S.job.v : EG.home(S).v, vi = EG.villeInfo(ville);
    const nm = net / 12, loyer = Math.round(Math.min(vi.l * (S.age >= 30 ? 1.7 : 1.35), Math.max(vi.l * 0.8, nm * 0.3))) * 12;
    const vie = Math.round(cl(450 + nm * 0.22, 620, 1500)) * 12;
    let dispo = net - imp - loyer - vie;
    const train = Math.max(0, dispo) * 0.35;
    let remb = 0;
    if (S.dette > 0) { remb = Math.min(S.dette, Math.max(1500, S.dette * (S.dette > 100000 ? 0.085 : 0.15))); S.dette = Math.round(S.dette - remb + (S.dette - remb) * 0.02); }
    const epargne = dispo - train - remb;
    S.epargne = Math.round((S.epargne + S.argent) * 1.025 + epargne); S.argent = 0;
    if (S.epargne < 0) { S.dette += -S.epargne; S.epargne = 0; }
    S.carr.cumul += net;
    const m2 = S.job ? EG.metier(S.job.id) : null;
    const sat = S.job ? cl(Math.round(m2.int * 8 - m2.str * (act === 'fond' ? 3.6 : 2.4) + Math.min(25, (net / 1000 - 20) * 0.6) + (S.st.nrj - 50) / 4), 0, 100) : 15;
    S.carr.sat.push(sat); S.carr.pics.push({ age: S.age, net: Math.round(net), pat: Math.round(S.epargne - S.dette) });
    S.st.nrj = cl(S.st.nrj + 3 - (m2 ? m2.str - 5 : 0), 0, 100);
    S.st.mot = cl(S.st.mot + (sat - 55) / 8, 0, 100);
    res.fin = { brut, net: Math.round(net), imp, loyer, vie, train: Math.round(train), remb: Math.round(remb), epargne: Math.round(epargne), sat };
    if (S.age >= 64) { S.phase = 'fin'; EG.hist(S, 'Retraite', 'À ' + S.age + ' ans', 'fin'); }
    return res;
  };
  EG.categorieFinale = function (S) {
    const j = S.job || (S.carr.dernierJob ? { id: S.carr.dernierJob } : null);
    if (!j) return 0;
    const m = EG.metier(j.id), s = m.sal[1];
    return s >= 70 ? 6 : s >= 48 ? 5 : s >= 36 ? 4 : s >= 28 ? 3 : 2;
  };
})();
