// Carrière politique : militant, élu municipal, maire, député, ministre, Premier ministre, président de la République.
// Les élections suivent le calendrier réel : municipales tous les 6 ans (2026, 2032…), présidentielle et législatives tous les 5 ans (2027, 2032…).
(function () {
  const EG = window.EG, R = EG.R, cl = EG.cl;

  EG.METIERS.push(
    { id: 'depute', n: 'Député(e)', sec: 'Politique', st: 'pol', req: 'evo', sal: [91.7, 91.7, 91.7], int: 8, str: 8, evo: [], pmin: 0 },
    { id: 'ministre', n: 'Ministre', sec: 'Politique', st: 'pol', req: 'evo', sal: [121.6, 121.6, 121.6], int: 9, str: 10, evo: [], pmin: 0 },
    { id: 'pm', n: 'Premier(ère) ministre', sec: 'Politique', st: 'pol', req: 'evo', sal: [181.7, 181.7, 181.7], int: 9, str: 10, evo: [], pmin: 0 },
    { id: 'president', n: 'Président(e) de la République', sec: 'Politique', st: 'pol', req: 'evo', sal: [181.7, 181.7, 181.7], int: 10, str: 10, evo: [], pmin: 0 },
    { id: 'ex_ministre', n: 'Consultant(e) et conférencier(ère), ancien(ne) ministre', sec: 'Politique', st: 'ind', req: 'evo', sal: [95, 130, 160], int: 7, str: 5, evo: [], pmin: 0 },
    { id: 'ex_president', n: 'Ancien(ne) président(e) : conférences, livres, Conseil constitutionnel', sec: 'Politique', st: 'ind', req: 'evo', sal: [220, 260, 300], int: 8, str: 4, evo: [], pmin: 0 }
  );
  EG.NET.pol = 0.8;

  EG.FAMILLES = [['gauche', 'Un parti de gauche'], ['ecolo', 'Un parti écologiste'], ['centre', 'Un parti du centre'], ['droite', 'Un parti de droite']];
  const RANG = { conseiller: 2, maire: 3, depute: 4, ministre: 5, pm: 6, president: 7 };
  const PLEIN = ['depute', 'ministre', 'pm', 'president'];
  const INDEM = { P: 12000, V: 26000, G: 48000, M: 68000 };
  const anM = y => (y - 2026) % 6 === 0, anL = y => (y - 2027) % 5 === 0;
  const prochain = (y, f) => { while (!f(y)) y++; return y; };
  const pct = p => Math.max(1, Math.round(p * 100)) + ' %';

  EG.polActif = S => !!(S.pol && !S.pol.retire);
  EG.polVille = S => S.pol.v;
  EG.polTaille = S => EG.villeInfo(S.pol.v).t || 'V';
  EG.polTitre = function (S) {
    const P = S.pol; if (!P) return '';
    switch (P.mandat) {
      case 'conseiller': return 'Conseiller(ère) municipal(e) de ' + P.v;
      case 'maire': return 'Maire de ' + P.v;
      case 'depute': return 'Député(e), élu(e) autour de ' + P.v;
      case 'ministre': return P.porte || 'Ministre';
      case 'pm': return 'Premier(ère) ministre';
      case 'president': return 'Président(e) de la République';
    }
    return P.best >= 5 ? 'Sans mandat (ancien(ne) ' + (P.best >= 7 ? 'président(e)' : P.best >= 6 ? 'Premier(ère) ministre' : 'ministre') + ')' : 'Militant(e), sans mandat';
  };

  // Atouts du parcours : science politique, droit, Sciences Po, INSP, réseau, notoriété
  EG.polProfil = function (S) {
    const t = EG.tags(S), etabs = S.dipl.map(d => (d.etab || '') + ' ' + d.n).join(' ');
    let p = 0;
    if (t.has('politique') || t.has('admin_publique')) p += 5;
    if (t.has('droit')) p += 2;
    if (/Sciences Po/.test(etabs)) p += 5;
    if (t.has('INSP') || /INSP|service public/.test(etabs)) p += 8;
    if (/polytechnique|normalien|HEC/.test(etabs)) p += 2;
    p += S.st.res / 12 + (S.noto || 0) / 6 + Math.min(5, (S.eng.asso || 0) * 0.3);
    return Math.round(p);
  };
  EG.polChance = function (S, type, inc) {
    const usure = Math.pow(0.7, (S.pol.ech && S.pol.ech[type === 'investiture' || type === 'election' ? 'president' : type]) || 0);
    return usure * chance0(S, type, inc);
  };
  const chance0 = function (S, type, inc) {
    const P = S.pol, w = P.poids, pr = EG.polProfil(S), ag = S.age <= 60 ? 1 : S.age <= 66 ? 0.55 : S.age <= 71 ? 0.25 : 0.08;
    switch (type) {
      case 'conseiller': return cl(0.45 + w / 200 + pr / 100 + (inc ? 0.15 : 0), 0.25, 0.9);
      case 'maire': return cl({ P: 0.3, V: 0.2, G: 0.12, M: 0.07 }[EG.polTaille(S)] + (w - 30) / 250 + pr / 150 + (inc ? 0.3 : 0), 0.03, 0.8);
      case 'depute': return w < 30 && !inc ? 0 : cl(0.005 + (w - 40) / 400 + pr / 220 + (P.mandat === 'maire' ? 0.05 : 0) + (P.best >= 5 ? 0.06 : 0) + (inc ? 0.35 : 0), 0.02, 0.7);
      case 'ministre': return cl(0.001 + (w - 60) / 4000 + pr / 2500 + (P.mandat === 'depute' ? 0.002 : 0), 0.002, 0.025);
      case 'pm': return cl(0.005 + (w - 75) / 1500 + pr / 2000, 0.003, 0.03);
      case 'investiture': return inc ? 1 : ag * cl(0.01 + (w - 65) / 250 + pr / 400 + (P.mandat === 'pm' ? 0.12 : P.mandat === 'ministre' ? 0.05 : 0) + (P.best >= 5 ? 0.04 : 0), 0.004, 0.35);
      case 'election': return inc ? cl(0.3 + (w - 70) / 300, 0.15, 0.5) : ag * cl(0.1 + (w - 70) / 400 + (S.noto || 0) / 800 + (P.mandat === 'pm' ? 0.05 : 0), 0.04, 0.32);
      case 'president': return chance0(S, 'investiture', inc) * chance0(S, 'election', inc);
    }
    return 0;
  };

  // ---------- Décisions proposées ----------
  const ac1 = EG.actionsCarriere;
  EG.actionsCarriere = function (S) {
    const j = S.job, P = S.pol, y = S.annee;
    if (j && j.talent) return ac1(S);
    const enFrance = !(j && j.pays);
    const pol = [];
    if (!EG.polActif(S)) {
      if (enFrance && S.age >= 18) pol.push({ id: 'pol_adherer', l: P ? 'Revenir en politique' : 'M\'engager en politique', d: 'Adhérer à un parti et militer, en parallèle de ton travail. Premier pas vers les élections.' });
    } else if (enFrance || (j && j.pol)) {
      pol.push({ id: 'pol_militer', l: 'Militer et me faire connaître', d: 'Réunions, terrain, médias : ton poids dans le parti augmente, ta forme baisse' });
      const m = P.mandat, M = anM(y), L = anL(y);
      if (M && !PLEIN.includes(m)) {
        if (!m) pol.push({ id: 'pol_cand:conseiller', l: 'Être candidat(e) aux municipales à ' + P.v, d: 'Figurer sur une liste · chances ≈ ' + pct(EG.polChance(S, 'conseiller')) });
        else pol.push({ id: 'pol_cand:maire', l: (m === 'maire' ? 'Me représenter à la mairie de ' : 'Conduire une liste : devenir maire de ') + P.v, d: 'Chances ≈ ' + pct(EG.polChance(S, 'maire', m === 'maire')) });
      }
      if (L && (m === 'depute' || m === 'ministre' || m === 'pm' || m === 'president' || P.poids >= 55 && P.best >= 4)) {
        const inc = m === 'president';
        if (inc && P.termes >= 2) { /* pas de troisième mandat */ }
        else if (P.poids < 55 && !inc) pol.push({ id: 'x', l: 'Me présenter à l\'élection présidentielle', d: 'Il faut au moins 55 de poids dans ton parti', off: true });
        else pol.push({ id: 'pol_cand:president', l: inc ? 'Briguer un second mandat présidentiel' : 'Me présenter à l\'élection présidentielle', d: (inc ? '' : 'Obtenir l\'investiture de ton parti (≈ ' + pct(EG.polChance(S, 'investiture')) + '), puis gagner · ') + 'chances au total ≈ ' + pct(EG.polChance(S, 'president', inc)) });
      }
      if (L && m !== 'president' && m !== 'pm' && m !== 'ministre' && (m === 'depute' || m === 'maire' || m === 'conseiller' || P.best >= 3 || P.poids >= 40)) {
        const c = EG.polChance(S, 'depute', m === 'depute');
        pol.push(c ? { id: 'pol_cand:depute', l: m === 'depute' ? 'Me représenter aux législatives' : 'Me présenter aux législatives', d: 'Siéger à l\'Assemblée nationale (non cumulable avec un mandat de maire) · chances ≈ ' + pct(c) } : { id: 'x', l: 'Me présenter aux législatives', d: 'Ton parti ne t\'investit pas : il faut au moins 30 de poids', off: true });
      }
      if ((m === 'depute' || (m === 'maire' && ['G', 'M'].includes(EG.polTaille(S))) || (!m && P.best >= 5)) && P.poids >= 45) pol.push({ id: 'pol_gouv', l: 'Me rendre ministrable', d: 'Espérer un ministère au prochain remaniement · chances ≈ ' + pct(EG.polChance(S, 'ministre')) });
      if (m === 'ministre') pol.push(j.anc >= 2 ? { id: 'pol_pm', l: 'Viser Matignon', d: 'Devenir Premier(ère) ministre · chances ≈ ' + pct(EG.polChance(S, 'pm')) } : { id: 'x', l: 'Viser Matignon', d: 'Possible après 2 ans au gouvernement', off: true });
      const cands = pol.filter(a => a.id.startsWith('pol_cand') && !a.off);
      if (!cands.length && !M && !L && !PLEIN.includes(m)) {
        const pM = prochain(y, anM), pL = prochain(y, anL);
        pol.push({ id: 'x', l: 'Prochaines élections', d: 'Municipales en ' + pM + ' · législatives et présidentielle en ' + pL, off: true });
      }
    }
    // Mandat à plein temps : le mandat remplace le métier
    if (j && j.pol) {
      const a = [{ id: 'normal', l: 'Exercer mon mandat sereinement', d: 'Garder des forces et une vie à côté' }, { id: 'pol_fond', l: 'Me rendre incontournable', d: 'Plus de poids et de visibilité, beaucoup de fatigue' }];
      return [...a, ...pol, { id: 'pol_quitter', l: 'Quitter la vie politique', d: P.ancienJob ? 'Retrouver ton métier : ' + P.ancienJob.n : 'Chercher un emploi' }];
    }
    const a = ac1(S);
    const urg = pol.filter(x => x.id.startsWith('pol_cand') || x.id === 'pol_gouv' || x.id === 'pol_pm');
    const rest = pol.filter(x => !urg.includes(x));
    const devant = EG.polActif(S) ? [...urg, ...rest.filter(x => x.id === 'pol_militer')] : (EG.tags(S).has('politique') ? rest : []);
    const fin = rest.filter(x => !devant.includes(x));
    a.splice(Math.min(2, a.length), 0, ...devant);
    a.push(...fin);
    if (EG.polActif(S)) a.push({ id: 'pol_quitter', l: 'Quitter la vie politique', d: 'Rendre ta carte et tes mandats' });
    return a;
  };

  // ---------- Changements de mandat ----------
  function pleinTemps(S, id, emp, v, label) {
    const P = S.pol, m = EG.metier(id);
    if (S.job && !S.job.pol) P.ancienJob = Object.assign({}, S.job);
    S.job = { id, n: label || m.n, st: 'pol', v, dep: EG.villeInfo(v).dep, sal: Math.round(m.sal[0] * 1000), mult: 1, anc: 0, perf: 60, emp, pol: true };
    S.phase = 'carriere';
  }
  function finPleinTemps(S, res, ex) {
    const P = S.pol;
    if (P.ancienJob) { S.job = Object.assign({}, P.ancienJob); P.ancienJob = null; res.lignes.push('Tu retrouves ton métier : ' + S.job.n + '.'); }
    else if (ex) { const m = EG.metier(ex); S.job = { id: ex, n: m.n, st: m.st, v: 'Paris', dep: '75', sal: Math.round(m.sal[0] * 1000), mult: 1, anc: 0, perf: 60, emp: 'À ton compte' }; res.lignes.push('Nouvelle vie : ' + m.n + '.'); }
    else { S.carr.dernierSal = S.job ? S.job.sal : 0; S.job = null; res.lignes.push('Tu dois maintenant retrouver un emploi.'); }
  }
  const exPour = P => P.best >= 7 ? 'ex_president' : P.best >= 5 ? 'ex_ministre' : null;
  function setMandat(S, m) { const P = S.pol; P.mandat = m; if (m) P.best = Math.max(P.best, RANG[m]); P.depuis = S.annee; }
  function portefeuille(S) {
    const t = EG.tags(S), L = [];
    if (t.has('medecine') || t.has('sante')) L.push('Ministre de la Santé');
    if (t.has('droit')) L.push('Garde des Sceaux, ministre de la Justice');
    if (t.has('finance') || t.has('eco')) L.push('Ministre de l\'Économie et des Finances');
    if (t.has('education') || t.has('enseignement')) L.push('Ministre de l\'Éducation nationale');
    if (t.has('agri') || t.has('agriculture')) L.push('Ministre de l\'Agriculture');
    if (t.has('international')) L.push('Ministre des Affaires étrangères');
    if (S.tal && EG.disc(S.tal.d).type === 'sport') L.push('Ministre des Sports');
    if (S.tal && EG.disc(S.tal.d).type === 'art') L.push('Ministre de la Culture');
    L.push('Ministre de l\'Intérieur', 'Ministre du Travail', 'Ministre de la Transition écologique', 'Ministre des Armées', 'Ministre du Logement', 'Ministre de l\'Industrie');
    return R.ch(0.6) ? L[0] : R.pick(L);
  }
  const vague = () => R.n(0, 0.05);
  const echec = (P, t) => { P.ech = P.ech || {}; P.ech[t] = (P.ech[t] || 0) + 1; };

  function election(S, type, res, inc) {
    const P = S.pol, y = S.annee - 1;
    if (type === 'conseiller') {
      if (R.ch(EG.polChance(S, 'conseiller', inc))) { if (!inc) { setMandat(S, 'conseiller'); EG.hist(S, 'Conseiller(ère) municipal(e)', 'Municipales ' + y + ' · ' + P.v, 'pol'); } res.lignes.push(inc ? 'Municipales : tu es réélu(e) conseiller(ère) municipal(e).' : 'Municipales : ta liste l\'emporte, tu entres au conseil municipal de ' + P.v + '.'); P.poids += 4; }
      else { res.lignes.push(inc ? 'Municipales : ta liste est battue, tu perds ton siège.' : 'Municipales : ta liste est battue.'); if (inc) setMandat(S, null); P.poids -= 3; }
    } else if (type === 'maire') {
      const p = EG.polChance(S, 'maire', inc);
      if (R.ch(p)) { if (!inc) { setMandat(S, 'maire'); EG.hist(S, 'Maire de ' + P.v, 'Municipales ' + y, 'pol'); } res.lignes.push(inc ? 'Municipales : tu es réélu(e) maire de ' + P.v + ' avec ' + (50 + R.r() * 15).toFixed(1).replace('.', ',') + ' % des voix.' : 'Municipales : tu es élu(e) maire de ' + P.v + ' !'); P.poids += ['G', 'M'].includes(EG.polTaille(S)) ? 10 : 6; S.noto = cl((S.noto || 0) + (['G', 'M'].includes(EG.polTaille(S)) ? 6 : 1), 0, 100); }
      else { res.lignes.push(inc ? 'Municipales : tu perds la mairie, tu restes dans l\'opposition municipale.' : 'Municipales : ta liste arrive deuxième. Tu siégeras dans l\'opposition.'); setMandat(S, 'conseiller'); P.poids -= 4; echec(P, 'maire'); }
    } else if (type === 'depute') {
      const p = cl(EG.polChance(S, 'depute', inc) + vague(), 0.02, 0.8);
      if (R.ch(p)) {
        if (P.mandat === 'maire') res.lignes.push('Non-cumul des mandats : tu laisses ton fauteuil de maire.');
        setMandat(S, 'depute'); pleinTemps(S, 'depute', 'Assemblée nationale', P.v, 'Député(e), élu(e) autour de ' + P.v);
        res.lignes.push(inc ? 'Législatives : tu es réélu(e) député(e).' : 'Législatives : tu es élu(e) député(e) ! Direction l\'Assemblée nationale.');
        if (!inc) EG.hist(S, 'Député(e)', 'Législatives ' + y, 'pol');
        P.poids += 8; S.noto = cl((S.noto || 0) + 3, 0, 100);
      } else {
        res.lignes.push(inc ? 'Législatives : tu es battu(e) et perds ton siège.' : 'Législatives : tu es battu(e) au second tour.'); P.poids -= 6; echec(P, 'depute');
        if (inc) { setMandat(S, null); finPleinTemps(S, res, exPour(P)); }
      }
    } else if (type === 'president') {
      const p1 = EG.polChance(S, 'investiture', inc);
      if (!R.ch(p1)) { res.lignes.push('Présidentielle : ton parti choisit un(e) autre candidat(e).'); P.poids -= 4; return false; }
      if (!inc) res.lignes.push('Ton parti te désigne candidat(e) à l\'élection présidentielle.');
      const p2 = cl(EG.polChance(S, 'election', inc) + vague(), 0.02, 0.6);
      if (R.ch(p2)) {
        const sc = (50.5 + R.r() * 16).toFixed(1).replace('.', ',');
        res.lignes.push(inc ? 'Présidentielle : tu es réélu(e) avec ' + sc + ' % des voix au second tour.' : 'Présidentielle : tu l\'emportes au second tour avec ' + sc + ' % des voix. Tu es élu(e) président(e) de la République !');
        setMandat(S, 'president'); P.termes = (P.termes || 0) + 1;
        if (!inc) pleinTemps(S, 'president', 'Palais de l\'Élysée', 'Paris'); else S.job.anc = 0;
        EG.hist(S, inc ? 'Réélection à l\'Élysée' : 'Président(e) de la République', 'Présidentielle ' + y, 'pol');
        P.poids = 95; S.noto = cl(Math.max(S.noto || 0, 85) + 5, 0, 100);
        return true;
      }
      const tour1 = R.ch(0.55);
      res.lignes.push(inc ? 'Présidentielle : tu es battu(e). Tu quittes l\'Élysée.' : tour1 ? 'Présidentielle : éliminé(e) au premier tour avec ' + (6 + R.r() * 14).toFixed(1).replace('.', ',') + ' % des voix.' : 'Présidentielle : battu(e) au second tour avec ' + (40 + R.r() * 9.5).toFixed(1).replace('.', ',') + ' % des voix.');
      S.noto = cl((S.noto || 0) + (tour1 ? 3 : 8), 0, 100); P.poids -= inc ? 10 : tour1 ? 8 : 3; if (!inc) echec(P, 'president');
      if (inc) { setMandat(S, null); P.ancienJob = null; finPleinTemps(S, res, 'ex_president'); }
      return false;
    }
    return true;
  }
  function quitterGouv(S, res, raison) {
    const P = S.pol;
    res.lignes.push(raison);
    if (P.siege) { setMandat(S, 'depute'); pleinTemps(S, 'depute', 'Assemblée nationale', P.v, 'Député(e), élu(e) autour de ' + P.v); res.lignes.push('Tu retrouves ton siège à l\'Assemblée nationale.'); }
    else { setMandat(S, null); finPleinTemps(S, res, exPour(P)); }
  }

  // ---------- Une année de vie politique ----------
  const anc1 = EG.anneeCarriere;
  EG.anneeCarriere = function (S, act, opt) {
    const y = S.annee, pre = [];
    if (act === 'pol_adherer') {
      const fam = EG.FAMILLES.find(f => f[0] === opt) || EG.FAMILLES[2];
      const v = S.job && !S.job.pays && !S.job.pol ? S.job.v : EG.home(S).v;
      if (S.pol) { S.pol.retire = false; S.pol.fam = fam[0]; S.pol.v = v; S.pol.poids = Math.max(S.pol.poids, 15); }
      else S.pol = { fam: fam[0], v, poids: cl(8 + EG.polProfil(S) / 2, 5, 35), mandat: null, best: 1, termes: 0, ancienJob: null, depuis: y, debut: y };
      pre.push('Tu prends ta carte : ' + fam[1].toLowerCase() + ', section de ' + v + '.');
      EG.hist(S, 'Engagement politique', fam[1] + ' · ' + v, 'pol');
    }
    if (act === 'pol_quitter' && S.pol) {
      const P = S.pol, r = { lignes: pre };
      pre.push('Tu quittes la vie politique.');
      if (P.mandat && PLEIN.includes(P.mandat)) { setMandat(S, null); finPleinTemps(S, r, exPour(P)); } else setMandat(S, null);
      P.retire = true;
    }
    const P = EG.polActif(S) ? S.pol : null;
    if (P) {
      if (!P.mandat && S.job && !S.job.pays && !S.job.pol) P.v = S.job.v;
      if (S.job && S.job.pays && ['conseiller', 'maire'].includes(P.mandat)) { pre.push('Tu pars à l\'étranger : tu démissionnes de ton mandat local.'); setMandat(S, null); }
      if (P.mandat === 'maire' || P.mandat === 'conseiller') {
        const b = P.mandat === 'maire' ? INDEM[EG.polTaille(S)] || 20000 : 2400, net = Math.round(b * 0.85);
        S.argent += net; S.carr.cumul += net;
        if (P.mandat === 'maire') { pre.push('Indemnité de maire : ' + EG.eur(net) + ' net sur l\'année.'); S.st.nrj = cl(S.st.nrj - (['G', 'M'].includes(EG.polTaille(S)) ? 7 : 3), 0, 100); }
      }
      if (act === 'pol_militer') {
        const g = (3 + R.r() * 3 + S.st.res / 50) * (1 - P.poids / 110);
        P.poids += g; S.st.nrj = cl(S.st.nrj - 9, 0, 100); S.st.res = cl(S.st.res + 2, 0, 100);
        if (S.job && !S.job.pol) S.job.perf = cl(S.job.perf - 4, 0, 100);
        pre.push('Une année de militantisme : ton poids dans le parti augmente.');
      }
      if (act === 'pol_fond') { P.poids += 5 * (1 - P.poids / 110); S.st.nrj = cl(S.st.nrj - 12, 0, 100); S.noto = cl((S.noto || 0) + 1, 0, 100); }
    }
    const base = act && act.startsWith('pol_') ? (act === 'pol_fond' ? 'fond' : 'normal') : act;
    const res = anc1(S, base, opt);
    if (res.redirect) return res;
    res.lignes.unshift(...pre);
    if (P && !P.retire) {
      const M = anM(y), L = anL(y), cand = act && act.startsWith('pol_cand:') ? act.slice(9) : null, avant = P.mandat;
      let president = false;
      if (cand === 'president' || (L && P.mandat === 'president')) {
        if (P.mandat === 'president' && P.termes >= 2) { res.lignes.push('Fin de ton second mandat : la Constitution t\'interdit d\'en briguer un troisième.'); setMandat(S, null); P.ancienJob = null; finPleinTemps(S, res, 'ex_president'); }
        else president = election(S, 'president', res, P.mandat === 'president');
      }
      if (!president) {
        if (cand && cand !== 'president') election(S, cand, res, P.mandat === cand);
        else if (M && (P.mandat === 'conseiller' || P.mandat === 'maire')) election(S, P.mandat, res, true);
        if (L && avant === 'depute' && P.mandat === 'depute' && cand !== 'depute') election(S, 'depute', res, true);
        if (L && (avant === 'ministre' || avant === 'pm') && P.mandat === avant) { P.siege = false; if (R.ch(0.65)) quitterGouv(S, res, 'Nouvelle législature : un nouveau gouvernement est formé sans toi.'); }
      }
      if (act === 'pol_gouv' && P.mandat !== 'president') {
        if (R.ch(EG.polChance(S, 'ministre'))) {
          P.siege = P.mandat === 'depute'; P.porte = portefeuille(S); setMandat(S, 'ministre');
          pleinTemps(S, 'ministre', 'Gouvernement', 'Paris', P.porte);
          res.lignes.push('Remaniement : tu es nommé(e) ' + P.porte + ' !'); EG.hist(S, P.porte, 'Gouvernement · ' + y, 'pol');
          P.poids += 8; S.noto = cl((S.noto || 0) + 10, 0, 100);
        } else res.lignes.push('Remaniement : ton nom circule, mais tu n\'es pas appelé(e) au gouvernement.');
      } else if (act === 'pol_pm' && P.mandat === 'ministre') {
        if (R.ch(EG.polChance(S, 'pm'))) {
          setMandat(S, 'pm'); pleinTemps(S, 'pm', 'Hôtel de Matignon', 'Paris');
          res.lignes.push('Le chef de l\'État te nomme Premier(ère) ministre !'); EG.hist(S, 'Premier(ère) ministre', 'Matignon · ' + y, 'pol');
          P.poids += 10; S.noto = cl((S.noto || 0) + 15, 0, 100);
        } else res.lignes.push('Un(e) autre est nommé(e) à Matignon.');
      } else if ((P.mandat === 'ministre' || P.mandat === 'pm') && P.mandat === avant && !L && S.job.anc >= 1 && R.ch(P.mandat === 'pm' ? 0.28 : 0.22)) {
        quitterGouv(S, res, P.mandat === 'pm' ? 'Le président change de Premier ministre : tu quittes Matignon.' : 'Remaniement : tu quittes le gouvernement.');
      }
      // Affaires
      if (P.mandat && R.ch(0.02)) {
        res.lignes.push('Une affaire judiciaire éclabousse ta carrière.'); P.poids -= 18; S.noto = cl((S.noto || 0) - 4, 0, 100);
        if (P.mandat === 'ministre' || P.mandat === 'pm') { P.siege = false; quitterGouv(S, res, 'Tu dois démissionner du gouvernement.'); }
      }
      // Poids et notoriété
      const bonus = { conseiller: 1, maire: ['G', 'M'].includes(EG.polTaille(S)) ? 3 : 1.5, depute: 2, ministre: 3, pm: 4, president: 0 }[P.mandat];
      if (bonus != null) P.poids += bonus * (1 - P.poids / 110); else if (act !== 'pol_militer' && act !== 'pol_adherer') P.poids -= 2;
      S.noto = cl((S.noto || 0) + ({ depute: 0.8, ministre: 4, pm: 6, president: 3 }[P.mandat] || 0), 0, 100);
      P.poids = Math.round(cl(P.poids, 0, 100) * 10) / 10;
    }
    // Un élu en fonction peut aller au bout de son mandat après 64 ans
    const prolonge = S.pol && !S.pol.retire && S.pol.mandat && S.pol.mandat !== 'conseiller';
    if (S.phase === 'fin' && prolonge && S.age < 75) {
      S.phase = 'carriere';
      if (S.hist.length && S.hist[S.hist.length - 1].titre === 'Retraite') S.hist.pop();
    } else if (S.phase === 'carriere' && S.age >= 64 && !prolonge) { S.phase = 'fin'; if (!S.hist.length || S.hist[S.hist.length - 1].titre !== 'Retraite') EG.hist(S, 'Retraite', 'À ' + S.age + ' ans', 'fin'); }
    if (S.age >= 75 && S.phase === 'carriere') { S.phase = 'fin'; EG.hist(S, 'Retraite', 'À ' + S.age + ' ans', 'fin'); }
    return res;
  };

  // ---------- Bilan ----------
  const tv0 = EG.titreVie;
  EG.titreVie = function (S) {
    const P = S.pol, b = P ? P.best : 0;
    if (b >= 7) return ['Président(e) de la République', 'Tu as dirigé le pays' + (P.termes >= 2 ? ' pendant deux mandats.' : '.')];
    if (b >= 6) return ['Premier(ère) ministre', 'Tu as dirigé le gouvernement de la France.'];
    if (b >= 5) return ['Ministre', 'Tu as siégé au gouvernement.'];
    const t = tv0(S);
    if (b >= 4 && ['Vie modeste', 'Vie stable', 'Vie aisée'].includes(t[0])) return ['Élu(e) de la Nation', 'Tu as siégé à l\'Assemblée nationale.'];
    return t;
  };
})();
