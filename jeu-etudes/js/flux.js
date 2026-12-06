// Enchaînement des phases du lycée et de Parcoursup.
(function () {
  const EG = window.EG, R = EG.R;
  EG.passerAnneeLycee = function (S) {
    const ly = S.ly;
    if (ly.an === 1 && ly.voie !== 'pro') { S.phase = 'orientation'; return; }
    if (ly.an === 2 && ly.voie === 'gen') { S.phase = 'terminale'; return; }
    if (ly.an === 3) { EG.lancerParcoursup(S); return; }
    ly.an++; S.age++; S.annee++; S.phase = 'lycee'; S.ev = EG.tirerEvenement(S, 'ly');
  };
  EG.orienter = function (S, voie, choix) {
    const ly = S.ly; ly.voie = voie;
    if (voie === 'gen') ly.spes = choix.slice(0, 3); else ly.serie = choix;
    const lbl = voie === 'gen' ? 'Première générale : ' + ly.spes.map(s => EG.SPES.find(x => x.id === s).n).join(', ') : 'Première ' + EG.SERIES.find(x => x.id === choix).n.split(' — ')[0];
    EG.log(S, lbl + '.'); EG.hist(S, voie === 'gen' ? 'Première générale' : 'Première ' + choix, voie === 'gen' ? ly.spes.map(s => EG.SPES.find(x => x.id === s).n.split(' ')[0]).join(' · ') : EG.SERIES.find(x => x.id === choix).n.split(' — ')[1], 'ly');
    ly.an = 2; S.age++; S.annee++; S.phase = 'lycee'; S.ev = EG.tirerEvenement(S, 'ly');
  };
  // Conseil de classe : risque de refus de la voie générale si la moyenne est faible
  EG.avisConseil = S => { const n = S.ly.notes.seconde; return n >= 10 ? 'favorable' : n >= 8.5 ? 'reserve' : 'defavorable'; };
  EG.choisirTerminale = function (S, spesT, opts) {
    const ly = S.ly; ly.spesT = spesT; ly.opts = opts;
    EG.log(S, 'Terminale : spécialités ' + spesT.map(s => EG.SPES.find(x => x.id === s).n).join(' et ') + (opts.length ? ' + ' + opts.map(o => EG.OPTIONS_TLE.find(x => x.id === o).n).join(', ') : '') + '.');
    ly.an = 3; S.age++; S.annee++; S.phase = 'lycee'; S.ev = EG.tirerEvenement(S, 'ly');
  };
  EG.passerTerminaleTechnoPro = function (S) { S.ly.an = 3; S.age++; S.annee++; S.phase = 'lycee'; S.ev = EG.tirerEvenement(S, 'ly'); };
  EG.validerVoeux = function (S) {
    const ps = S.ps;
    if (!ps.reorient) {
      const bac = EG.calcBac(S);
      EG.log(S, 'Baccalauréat : ' + bac.note.toFixed(1).replace('.', ',') + '/20 — ' + bac.mention + '.');
      if (bac.ok) { EG.hist(S, 'Baccalauréat', bac.mention + ' (' + bac.note.toFixed(1).replace('.', ',') + ')', 'ly'); if (bac.note >= 16 && S.perso.ech >= 0) { S.argent += 900; EG.log(S, 'Aide au mérite pour les bacheliers boursiers mention très bien (+900 €).'); } }
    }
    EG.resultatsPS(S);
    S.phase = 'ps_resultats';
  };
  EG.accepterVoeu = function (S, f) {
    if (!S.ps.reorient) { S.age++; S.annee++; }
    S.ps.accepte = f.id;
    EG.commencer(S, f);
  };
  EG.redoublerTerminale = function (S) { S.ly.an = 3; S.age++; S.annee++; S.ly.notes.terminale = null; S.ps = null; S.phase = 'lycee'; S.ev = null; EG.log(S, 'Tu redoubles ta terminale.'); };
  EG.vieActiveApresBac = function (S) { if (!S.ps || !S.ps.reorient) { S.age++; S.annee++; } S.phase = 'emploi'; S.offres = null; S.lastNotes = [S.ly.notes.terminale || 10]; };
})();
