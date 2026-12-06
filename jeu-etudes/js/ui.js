// Interface du jeu
(function () {
  const EG = window.EG, R = EG.R, cl = EG.cl;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
  const big = x => { const a = Math.abs(x); return (x < 0 ? '−' : '') + (a >= 1e9 ? nf(a / 1e9) + ' Md€' : a >= 1e6 ? nf(a / 1e6) + ' M€' : a >= 1e4 ? Math.round(a / 1000) + ' k€' : Math.round(a).toLocaleString('fr-FR') + ' €'); };
  const KEY = 'trajectoires-v2';
  let S = null;
  const U = { cr: null, bilan: null, ps: { tab: 'local', dom: '', q: '', n: 12 }, sel: new Set(), grp: null, q: '', n: 10, y: null, yKey: '', car: { act: null, opt: '' }, jobTab: 'tout', selJob: new Set() };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const load = () => { try { const x = localStorage.getItem(KEY); return x ? JSON.parse(x) : null; } catch (e) { return null; } };
  const PCS_COURT = { cadre: 'Cadre, ingénieur, libéral', prof: 'Enseignant(e)', chef: "Chef(fe) d'entreprise", inter: 'Technicien(ne), infirmier(e)…', artisan: 'Artisan, commerçant(e)', agri: 'Agriculteur(trice)', employe: 'Employé(e)', ouvrier: 'Ouvrier(ère)', chomage: 'Sans emploi' };
  const chip = (t, c = '') => `<span class="chip ${c}">${esc(t)}</span>`;
  const pill = (txt, cls) => `<span class="pill ${cls}">${esc(txt)}</span>`;
  const chanceCls = c => c > 0.6 ? 'ok' : c > 0.35 ? 'mid' : 'bad';

  // ---------- Bandeau : jauges ----------
  function stats() {
    const el = $('#stats'), who = $('#who');
    if (!S) { el.innerHTML = ''; who.textContent = ''; return; }
    const t = S.st, forme = (t.mot + t.nrj) / 2;
    who.innerHTML = `<b>${esc(S.perso.prenom)}</b><span>${S.age} ans · ${esc(EG.depByCode(S.perso.dep).n)}</span>`;
    const g = (l, v, c = '') => `<div class="g ${c}"><span>${l}</span><i><i style="width:${cl(v, 0, 100)}%"></i></i></div>`;
    const pat = S.argent + S.epargne - S.dette;
    let h = g('Niveau', t.niv) + g('Forme', forme, forme < 30 ? 'warn' : '') + g('Réseau', t.res);
    if (S.tal && !S.tal.fini && S.phase !== 'fin' && S.age <= EG.disc(S.tal.d).fin) h += g(EG.disc(S.tal.d).n, S.tal.niv, 'gold');
    if (S.noto >= 1) h += g('Célébrité', S.noto, 'gold');
    h += `<div class="g money ${pat < 0 ? 'neg' : ''}"><span>${S.job || S.phase === 'fin' ? 'Patrimoine' : 'Argent'}</span><b>${big(S.job || S.phase === 'fin' ? pat : S.argent - S.dette)}</b></div>`;
    el.innerHTML = h;
  }
  // ---------- Image principale : la ligne de vie ----------
  const PH = { ly: 'Lycée', sup: 'Études', pro: 'Carrière', star: 'Talent', pol: 'Politique', fin: 'Fin' };
  function ligne() {
    const el = $('#ligne');
    if (!S) { el.hidden = true; return; }
    el.hidden = false;
    const X = a => cl((a - 15) / (65 - 15) * 100, 0, 100);
    const H = S.hist;
    let seg = '';
    for (let i = 0; i < H.length; i++) {
      const a = H[i].age, b = i + 1 < H.length ? H[i + 1].age : S.age;
      if (b > a || i === H.length - 1) seg += `<i class="seg ${H[i].type}" style="left:${X(a)}%;width:${Math.max(0.6, X(Math.max(b, a + 0.4)) - X(a))}%"></i>`;
    }
    const st = H.map((h, i) => `<button class="sta ${h.type} ${i === H.length - 1 ? 'last' : ''}" style="left:${X(h.age)}%" data-a="sta" data-i="${i}" aria-label="${esc(h.titre)}"></button>`).join('');
    const last = H[H.length - 1] || { titre: '', sous: '' };
    const ticks = [15, 18, 25, 35, 45, 55, 65].map(a => `<span style="left:${X(a)}%">${a}</span>`).join('');
    const pos = X(S.age);
    el.innerHTML = `<div class="lw"><div class="rail">${seg}${st}<span class="moi" style="left:${pos}%"><b>${S.age}</b></span></div><div class="ticks">${ticks}</div>
      <div class="cap ${pos > 60 ? 'droite' : ''}" style="--x:${pos}%"><small>${esc(PH[last.type] || '')} · ${last.an || ''}</small><b>${esc(last.titre)}</b><span>${esc(last.sous || '')}</span></div></div>`;
  }

  // ---------- Départ : une vie tirée au sort ----------
  const PRENOMS = ['Camille', 'Léa', 'Emma', 'Inès', 'Chloé', 'Manon', 'Jade', 'Louise', 'Sarah', 'Lina', 'Yasmine', 'Clara', 'Maëlys', 'Anaïs', 'Zoé', 'Aya', 'Océane', 'Fatoumata', 'Elsa', 'Mila', 'Nour', 'Lucie', 'Romane', 'Salomé',
    'Lucas', 'Hugo', 'Nathan', 'Enzo', 'Louis', 'Gabriel', 'Adam', 'Mohamed', 'Théo', 'Rayan', 'Jules', 'Noah', 'Mathis', 'Yanis', 'Tom', 'Kylian', 'Ethan', 'Sacha', 'Ibrahim', 'Maxime', 'Kevin', 'Antoine', 'Malik', 'Paul'];
  const PCS_POIDS = { cadre: 19, prof: 5, chef: 2, inter: 20, artisan: 7, agri: 1.5, employe: 24, ouvrier: 18, chomage: 7 };
  const REV_PCS = { cadre: 6, prof: 5, chef: 6, inter: 4, artisan: 4, agri: 3, employe: 2, ouvrier: 2, chomage: 0 };
  const tirage = poids => { const e = Object.entries(poids), t = e.reduce((a, x) => a + x[1], 0); let r = R.r() * t; for (const [k, w] of e) { if ((r -= w) <= 0) return k; } return e[0][0]; };
  function tirerVie() {
    const dep = tirage(Object.fromEntries(Object.entries(EG.DEP_INFO).map(([k, v]) => [k, v[0]])));
    const di = EG.depInfo(dep), p = (di.pauv - 14) / 20;
    const w = Object.assign({}, PCS_POIDS);
    ['ouvrier', 'employe', 'chomage'].forEach(k => w[k] *= Math.max(0.3, 1 + p));
    ['cadre', 'prof', 'chef'].forEach(k => w[k] *= Math.max(0.3, 1 - p * 0.8) * (di.dens === 'U' ? 1.3 : di.dens === 'R' ? 0.7 : 1));
    w.agri *= di.dens === 'R' ? 4 : di.dens === 'U' ? 0.1 : 1;
    const pcs = tirage(w), rev = Math.round(cl(REV_PCS[pcs] + R.n(0, 1.3), 0, 8));
    const passion = R.ch(0.4) ? R.pick(EG.DISCIPLINES).id : null;
    let quartier = EG.tirerMilieu(dep); if (quartier === 'qpv' && rev >= 5) quartier = R.ch(0.5) ? 'centre' : 'resid';
    return { dep, region: EG.depByCode(dep).r, pcs, rev, passion, prenom: R.pick(PRENOMS), talent: Math.round(R.n(0, 8)), quartier, fratrie: R.pick([1, 2, 2, 2, 3, 3, 4]), mono: R.ch(0.15) };
  }
  function nivBase(c) { const p = EG.PCS.find(x => x.id === c.pcs); return Math.round(cl(56 + p.cult * 0.8 + (c.rev - 3) * 1.2 + c.talent, 20, 92)); }
  function carteFrance(c) {
    const tiles = Object.entries(EG.DEP_INFO).filter(([k, v]) => v[4] != null).map(([k, v]) => {
      const d = EG.depByCode(k), col = EG.REG_INFO[d.r].c, on = d.r === c.region, sel = k === c.dep;
      return `<span class="tile ${on ? 'on' : ''} ${sel ? 'sel' : ''}" style="grid-column:${v[4] + 1};grid-row:${v[5] + 1};--c:${col}" title="${esc(d.n)}">${k}</span>`;
    }).join('');
    const dom = ['971', '972', '973', '974', '976'].map(k => { const d = EG.depByCode(k); return `<span class="tile dom ${d.r === c.region ? 'on' : ''} ${k === c.dep ? 'sel' : ''}" style="--c:${EG.REG_INFO[d.r].c}">${esc(d.n)}</span>`; }).join('');
    return `<div class="carte"><div class="tiles">${tiles}</div><div class="doms"><span>Outre-mer</span>${dom}</div></div>`;
  }
  const vies = () => { try { return JSON.parse(localStorage.getItem(KEY + '-vies') || '[]'); } catch (e) { return []; } };
  function archiver() {
    if (!S || S.archive) return; S.archive = 1;
    const l = vies(); l.unshift({ p: S.perso.prenom, dep: S.perso.dep, t: EG.titreVie(S)[0], d: EG.NIV_LABEL[EG.nivMax(S)], m: S.epargne - S.dette, j: (S.hist.filter(h => h.type === 'pro' || h.type === 'star' || h.type === 'pol').pop() || {}).titre || '' });
    try { localStorage.setItem(KEY + '-vies', JSON.stringify(l.slice(0, 8))); } catch (e) { }
  }
  function vCreation() {
    const c = U.cr || (U.cr = tirerVie());
    const RI = EG.REG_INFO[c.region], d = EG.depByCode(c.dep), di = EG.depInfo(c.dep), reg = EG.REGIONS.find(r => r.id === c.region);
    const ap = EG.apercuDepart(c), n = nivBase(c), D = c.passion ? EG.disc(c.passion) : null;
    const fam = (c.mono ? 'Famille monoparentale' : 'Deux parents') + (c.fratrie > 1 ? ', ' + c.fratrie + ' enfants' : ', enfant unique');
    const pv = vies();
    return `<section class="crea tir"><div class="crea-g"><div class="crea-carte">${carteFrance(c)}</div>
      <div class="fiche"><small class="sur">Ta prochaine vie</small><h1>${esc(c.prenom)}, 15 ans</h1>
        <p class="desc">Grandit ${EG.MILIEU_PHRASE[c.quartier]}, ${c.dep.length === 3 ? 'à' : 'dans le département'} <b>${esc(d.n)}</b> (${esc(reg.n)}).</p>
        <div class="depcard" style="--c:${RI.c}"><div class="kpi3"><div><b>${di.pop >= 1000 ? nf(di.pop / 1000) + ' M' : di.pop + ' k'}</b><span>habitants</span></div><div><b>${nf(di.pauv)} %</b><span>pauvreté</span></div><div><b>${nf(di.chom)} %</b><span>chômage</span></div></div>
          <p>${esc(EG.DENS_LABEL[di.dens])}${di.trait ? '. ' + esc(di.trait) + '.' : '.'} ${esc(RI.d)}</p></div>
        <dl class="vie-l">
          <div><dt>Parent</dt><dd>${esc(PCS_COURT[c.pcs])}</dd></div>
          <div><dt>Foyer</dt><dd>${esc(EG.REVENUS[c.rev].n)} · ${esc(fam)}</dd></div>
          <div><dt>Bourse</dt><dd>${ap.ech >= 0 ? EG.eur(EG.BOURSE[ap.ech]) + ' par an' : 'Aucune'} · aide des parents ${EG.eur(ap.aide)}/mois</dd></div>
          <div><dt>Passion</dt><dd>${D ? `<b class="or-t">${esc(D.n)}</b> · potentiel inconnu` : 'Aucune en particulier'}</dd></div>
        </dl>
        <div class="note-gde"><span>Niveau scolaire en fin de 3e</span><b class="note">${n}<small>/100</small></b></div>
        <div class="nav2"><button class="sec" data-a="tirer">Tirer une autre vie</button><button class="go" data-a="creer">Vivre cette vie</button></div>
      </div></div>
      ${pv.length ? `<div class="vies"><span class="lab">Tes vies précédentes</span><ul>${pv.map(v => `<li><b>${esc(v.t)}</b><span>${esc(v.p)} · ${esc(EG.depByCode(v.dep).n)} · ${esc(v.d)}${v.j ? ' · ' + esc(v.j) : ''} · ${big(v.m)}</span></li>`).join('')}</ul></div>` : ''}</section>`;
  }
  function lancerVie(c) {
    S = EG.newState({ prenom: c.prenom, dep: c.dep, pcs: c.pcs, rev: c.rev, niv: nivBase(c), passion: c.passion, quartier: c.quartier, fratrie: c.fratrie, mono: c.mono });
    const dn = EG.depByCode(c.dep).n;
    EG.log(S, S.perso.prenom + ' a 15 ans et grandit ' + EG.MILIEU_PHRASE[S.perso.quartier] + ' (' + dn + ').');
    EG.hist(S, 'Fin de troisième', dn, 'ly');
    U.cr = null; U.bilan = null; U.yKey = ''; U.sel = new Set(); U.grp = null; U.car.act = null; U.ps = { tab: 'local', dom: '', q: '', n: 12, ou: '' };
  }
  // ---------- Lycée ----------
  function vLyceeChoix() {
    const ops = EG.lyceeOptions(S);
    U.bacpro = U.bacpro || EG.BACPRO.find(b => !b.agri).id;
    return `<section class="carte-p"><h1>Ton lycée</h1><p class="desc">Tu grandis ${EG.MILIEU_PHRASE[S.perso.quartier]}, ${S.perso.dep.length === 3 ? 'en ' : 'dans le département '}${esc(EG.depByCode(S.perso.dep).n)}. Dossier de 3e : <b>${S.st.niv}/100</b>.</p>
      <div class="liste">${ops.map((o, i) => `<div class="item ${o.dispo ? '' : 'off'}"><div class="it-t"><b>${esc(o.n.split(' — ')[0])}</b>${o.frais ? pill(EG.eur(o.frais) + '/an', 'neutre') : ''}</div>
        <div class="presl"><span>Prestige</span><i><i style="width:${o.pres}%"></i></i></div>
        ${o.dispo ? `<div class="btns">${o.voies.includes('gen') || o.voies.includes('techno') ? `<button data-a="lycee" data-i="${i}">Général et techno</button>` : ''}${o.voies.includes('pro') ? `<button class="sec" data-a="lycee" data-i="${i}" data-pro="1">Bac pro</button><select data-c="bacpro" aria-label="Spécialité du bac pro">${EG.BACPRO.filter(b => !b.agri || o.agri).map(b => `<option value="${b.id}" ${U.bacpro === b.id ? 'selected' : ''}>${esc(b.n)}</option>`).join('')}</select>` : ''}</div>` : `<p class="why">${esc(o.why)}</p>`}</div>`).join('')}</div></section>`;
  }
  function presets(w) {
    const t = S.tal && !S.tal.fini && !S.tal.pro, jobOk = S.age >= 16 && !(U.y && U.y.alt);
    const mk = (id, l, d, trav, job, eng, act) => { trav = cl(Math.round(trav), 0, 10); let rep = 10 - trav - job - eng; if (rep < 0) { eng = Math.max(0, eng + rep); rep = 10 - trav - job - eng; } return { id, l, d, pts: { trav, job, eng, repos: Math.max(0, rep), act } }; };
    const actDef = t ? 'talent' : 'sport';
    const P = [mk('bosse', 'Bûcheur', 'Tout pour les notes', Math.min(9, Math.ceil(w) + 2), 0, 1, actDef), mk('equi', 'Équilibré', 'Notes et forme', Math.min(8, Math.round(w)), 0, 2, actDef)];
    if (t) P.push(mk('passion', 'Passion d\'abord', EG.disc(S.tal.d).n + ' en priorité', Math.max(2, Math.round(w) - 2), 0, 5, 'talent'));
    P.push(mk('engage', 'Engagé', 'Réseau et dossier', Math.max(2, Math.round(w) - 1), 0, 4, 'asso'));
    if (jobOk) P.push(mk('job', 'Petit boulot', 'Gagner de l\'argent', Math.max(2, Math.round(w) - 1), 3, 1, actDef));
    P.push(mk('cool', 'Tranquille', 'Recharger les batteries', Math.max(2, Math.round(w) - 2), 0, 2, actDef));
    return P;
  }
  const reste = () => 10 - U.y.pts.trav - U.y.pts.job - U.y.pts.eng - U.y.pts.repos;
  function stepper(k, lbl, dis) {
    const v = U.y.pts[k];
    return `<div class="pt ${dis ? 'dis' : ''}"><span>${lbl}</span><div class="stp"><button data-a="pt" data-k="${k}" data-d="-1" ${dis || v <= 0 ? 'disabled' : ''} aria-label="moins">−</button><output>${v}</output><button data-a="pt" data-k="${k}" data-d="1" ${dis || reste() <= 0 ? 'disabled' : ''} aria-label="plus">+</button></div></div>`;
  }
  function styleAnnee(w) {
    const P = presets(w);
    if (!U.y.preset) { const d = P.find(x => x.id === 'equi'); U.y.preset = 'equi'; U.y.pts = Object.assign({}, d.pts); }
    const acts = EG.ACTIVITES.slice(); if (S.tal && !S.tal.fini && !S.tal.pro) acts.unshift({ id: 'talent', n: 'Ma passion : ' + EG.disc(S.tal.d).n });
    return `<div class="bloc"><span class="lab">Ton année</span><div class="presets">${P.map(p => `<button class="preset ${U.y.preset === p.id ? 'on' : ''}" data-a="preset" data-c="${p.id}"><b>${p.l}</b><small>${esc(p.d)}</small></button>`).join('')}</div>
      <details class="ajust" ${U.y.preset === 'perso' ? 'open' : ''}><summary>Ajuster heure par heure ${reste() ? `<em>${reste()} point${reste() > 1 ? 's' : ''} à placer</em>` : ''}</summary>
        ${stepper('trav', 'Travail perso (charge ≈ ' + Math.round(w) + ')')}${stepper('job', 'Job étudiant', S.age < 16 || U.y.alt)}${stepper('eng', 'Activités')}${stepper('repos', 'Repos')}
        <label class="act">Activité <select data-c="act">${acts.map(a => `<option value="${a.id}" ${U.y.pts.act === a.id ? 'selected' : ''}>${esc(a.n)}</option>`).join('')}</select></label></details></div>`;
  }
  function eventCard() {
    if (!S.ev) return '';
    return `<div class="evt"><p>${esc(S.ev.t)}</p><div class="opts">${S.ev.o.map((o, i) => `<button class="opt ${S.ev.choisi === o ? 'on' : ''}" data-a="ev" data-i="${i}" ${EG.optionPossible(S, o) ? '' : 'disabled'}>${esc(o.l)}</button>`).join('')}</div></div>`;
  }
  function initY(key, base) { if (U.yKey !== key) { U.yKey = key; U.y = base; U.bilan = null; } }
  function vLycee() {
    const ly = S.ly, an = ly.an;
    initY('ly' + S.annee + an, { pts: null, preset: null });
    if (U.bilan) return vBilanLycee();
    const w = ly.voie === 'pro' ? 3.5 : 4 + (ly.pres - 55) / 20;
    const sub = ly.voie === 'gen' && an >= 2 ? (an === 3 ? ly.spesT : ly.spes).map(s => EG.SPES.find(x => x.id === s).n).join(' · ') : ly.voie === 'techno' ? EG.SERIES.find(x => x.id === ly.serie).n.split(' — ')[0] : ly.voie === 'pro' ? 'Bac pro ' + EG.BACPRO.find(b => b.id === ly.bacpro).n : ly.n.split(' — ')[0];
    const stl = styleAnnee(w);
    const pret = !reste() && !(S.ev && !S.ev.choisi);
    return `<section class="carte-p annee"><div class="an-t"><h1>${EG.LY_ANNEES[an - 1]}</h1><p>${esc(sub)}</p></div>
      ${an === 3 ? '<p class="info">Vœux post-bac au printemps, bac en juin.</p>' : ''}
      ${eventCard()}${stl}
      <button class="go" data-a="annee-ly" ${pret ? '' : 'disabled'}>${S.ev && !S.ev.choisi ? 'Réponds d\'abord à la situation' : reste() ? 'Répartis tout ton temps' : 'Vivre cette année'}</button></section>`;
  }
  function echelle(D, st) { return `<ol class="ech">${D.paliers.map((p, i) => `<li class="${i < st ? 'past' : i === st ? 'now' : ''}" title="${esc(p)}"><span>${esc(p)}</span></li>`).join('')}</ol>`; }
  function talentBloc(t) {
    if (!t || !S.tal) return '';
    const D = EG.disc(S.tal.d);
    return `<div class="talb"><div class="tb-t"><b>${esc(D.n)}</b><span class="${t.gain >= 0 ? 'plus' : 'neg'}">${t.gain >= 0 ? '+' : ''}${nf(t.gain)}</span></div>${echelle(D, S.tal.st)}${t.lignes.map(l => `<p>${esc(l)}</p>`).join('')}</div>`;
  }
  function vBilanLycee() {
    const b = U.bilan, ly = S.ly;
    return `<section class="carte-p bilan"><small>Fin de ${EG.LY_ANNEES[b.an - 1].toLowerCase()}</small><div class="note-xl"><b class="note">${nf(b.note)}</b><span>/20</span></div>
      <p class="avis">${b.note >= 16 ? 'Félicitations !' : b.note >= 14 ? 'Compliments.' : b.note >= 12 ? 'Encouragements.' : b.note >= 10 ? 'Peut mieux faire.' : 'Attention, travail insuffisant.'}</p>
      ${b.details.length ? `<div class="mini-notes">${b.details.map(d => `<span>${esc(d[0].replace('Bac de français — ', 'Français '))} <b>${typeof d[1] === 'number' ? nf(d[1]) : esc(d[1])}</b></span>`).join('')}</div>` : ''}
      ${b.gain ? `<p>Ton job t'a rapporté <b>${EG.eur(b.gain)}</b>.</p>` : ''}${talentBloc(b.talent)}
      <button class="go" data-a="suite-ly">${b.an === 3 ? 'Faire mes vœux' : b.an === 1 && ly.voie !== 'pro' ? 'Choisir ma première' : 'Année suivante'}</button></section>`;
  }
  const COMBOS = [['Sciences', ['maths', 'pc', 'svt']], ['Ingénierie', ['maths', 'pc', 'nsi']], ['Économie', ['maths', 'ses', 'hggsp']], ['Lettres', ['hlp', 'llcer', 'hggsp']], ['Santé', ['svt', 'pc', 'maths']]];
  function vOrientation() {
    const ly = S.ly, avis = EG.avisConseil(S); U.spes = U.spes || [];
    const spesDispo = EG.SPES.filter(s => !s.agri || ly.agri);
    const combos = COMBOS.filter(c => c[1].every(x => spesDispo.some(s => s.id === x)));
    if (S.ev && S.ev.id === 'appel') { S.ev = null; }
    return `<section class="carte-p"><h1>Ta première</h1><p class="desc">Moyenne de seconde <b>${nf(ly.notes.seconde)}</b> · avis du conseil : <b>${{ favorable: 'favorable', reserve: 'réservé', defavorable: 'défavorable' }[avis]}</b>${ly.forceTechno ? ' · appel rejeté, voie technologique obligatoire' : ''}</p>
      ${ly.forceTechno ? '' : `<span class="lab">Voie générale · 3 spécialités</span><div class="combos">${combos.map(c => `<button class="sec petit" data-a="combo" data-c="${c[1].join(',')}">${c[0]}</button>`).join('')}</div>
      <div class="chips-sel">${spesDispo.map(s => `<button class="tog ${U.spes.includes(s.id) ? 'on' : ''}" data-a="spe" data-c="${s.id}" ${!U.spes.includes(s.id) && U.spes.length >= 3 ? 'disabled' : ''}>${esc(s.n)}</button>`).join('')}</div>
      <button class="go" data-a="orient-gen" ${U.spes.length === 3 ? '' : 'disabled'}>Première générale</button>`}
      ${ly.voies.includes('techno') ? `<span class="lab">${ly.forceTechno ? 'Voie technologique' : 'Ou voie technologique'}</span><div class="chips-sel">${EG.SERIES.filter(s => !s.agri || ly.agri).map(s => `<button class="tog" data-a="orient-techno" data-s="${s.id}" title="${esc(s.n)}">${esc(s.n.split(' — ')[0])}</button>`).join('')}</div>` : ''}</section>`;
  }
  function vTerminale() {
    const ly = S.ly; U.spesT = U.spesT || []; U.opts = U.opts || [];
    const maths = U.spesT.includes('maths');
    return `<section class="carte-p"><h1>Ta terminale</h1><p class="desc">Moyenne de première <b>${nf(ly.notes.premiere)}</b>. Garde deux spécialités.</p>
      <div class="chips-sel">${ly.spes.map(s => `<button class="tog ${U.spesT.includes(s) ? 'on' : ''}" data-a="speT" data-c="${s}" ${!U.spesT.includes(s) && U.spesT.length >= 2 ? 'disabled' : ''}>${esc(EG.SPES.find(x => x.id === s).n)}</button>`).join('')}</div>
      <span class="lab">Option</span><div class="chips-sel">${EG.OPTIONS_TLE.map(o => { const ok = (!o.need || maths) && (!o.noneed || !maths); return `<button class="tog ${U.opts.includes(o.id) && ok ? 'on' : ''}" data-a="optT" data-c="${o.id}" ${ok ? '' : 'disabled'}>${esc(o.n)}</button>`; }).join('')}</div>
      <button class="go" data-a="terminale" ${U.spesT.length === 2 ? '' : 'disabled'}>Entrer en terminale</button></section>`;
  }

  // ---------- Vœux post-bac ----------
  const DOMS = [['', 'Tous les domaines'], ['sante', 'Santé'], ['sci', 'Sciences et ingénierie'], ['eco', 'Éco et commerce'], ['droit', 'Droit et politique'], ['lettres', 'Lettres, langues, sciences humaines'], ['arts', 'Arts et création'], ['sport', 'Sport'], ['soin', 'Soin et social'], ['court', 'BTS et BUT'], ['prepa', 'Prépas']];
  function domaine(f) {
    const k = f.k, p = f.p;
    if (['pass', 'las', 'etrmed', 'vet'].includes(k)) return 'sante';
    if (['ifsi', 'para', 'social', 'etrsante'].includes(k)) return k === 'etrsante' && f.tags.includes('veterinaire_DE') ? 'sante' : 'soin';
    if (['cpge', 'prepaINP'].includes(k)) return 'prepa';
    if (['bts', 'but', 'dcg'].includes(k)) return 'court';
    if (['art', 'dnmade', 'cine', 'musique', 'theatre', 'archi', 'etrart'].includes(k) || p === 'arts' || p === 'archi') return 'arts';
    if (k === 'ncaa' || p === 'sport') return 'sport';
    if (k === 'iep' || p === 'droit' || p === 'politique') return 'droit';
    if (['com5', 'bba'].includes(k) || ['eco', 'gestion', 'commerce', 'ecg', 'hotel'].includes(p)) return 'eco';
    if (['lettres', 'langues', 'shs', 'psycho', 'social'].includes(p)) return 'lettres';
    if (k === 'inge5' || ['mpsi', 'info', 'scidur', 'bio', 'tech', 'agri'].includes(p)) return 'sci';
    return 'autre';
  }
  const lieu = f => f.r === 'ETR' ? f.v + ', ' + EG.PAYS[f.pays].n : f.v;
  function fcard(f, inV) {
    const ch = EG.chanceLabel(S, f), fr = EG.fraisFormation(S, f);
    return `<div class="fc ${inV ? 'in' : ''}"><div class="fc-h">${chip(EG.KIND_LABEL[f.k] || f.k)}${pill(ch[0], ch[1])}</div><b>${esc(f.n)}</b><span class="fc-e">${esc(f.e)} · ${esc(lieu(f))}</span>
      <div class="fc-b"><span>${fr ? EG.eur(fr) + ' par an' : 'Gratuit'}</span><button class="${inV ? 'sec' : ''} petit" data-a="${inV ? 'unvoeu' : 'voeu'}" data-id="${esc(f.id)}" ${!inV && S.ps.voeux.length >= 10 ? 'disabled' : ''}>${inV ? 'Retirer' : 'Ajouter'}</button></div></div>`;
  }
  function vParcoursup() {
    const ps = S.ps, h = EG.home(S), F = U.ps, ly = S.ly, q = F.q.trim().toLowerCase();
    const ou = F.ou || '';
    const inTab = f => F.tab === 'etr' ? f.r === 'ETR' && (!ou || f.pays === ou) : F.tab === 'local' ? f.r === h.r : f.r !== 'ETR' && (!ou || f.r === ou);
    let list = EG.CAT.filter(f => inTab(f) && (!F.dom || domaine(f) === F.dom) && (!q || (f.n + ' ' + f.e + ' ' + f.v + ' ' + (f.pays ? EG.PAYS[f.pays].n : '')).toLowerCase().includes(q)));
    const CH = { ok: 6, ok2: 5, mid: 4, low: 2, bad: 0 };
    list = list.map(f => [f, EG.fit(S, f.p) * 3 + (CH[EG.chanceLabel(S, f)[1]] || 0) * 1.5 + f.pres / 15 + (f.dep === h.dep ? 4 : 0)]).sort((a, b) => b[1] - a[1]);
    if (!q) { const vu = {}, ve = {}; list.forEach(x => { const n = x[0].n, e = x[0].e; vu[n] = (vu[n] || 0) + 1; ve[e] = (ve[e] || 0) + 1; x[1] -= (vu[n] - 1) * 2.2 + (ve[e] - 1) * 1.2; }); list.sort((a, b) => b[1] - a[1]); }
    list = list.map(x => x[0]);
    const vx = ps.voeux.map(id => EG.CATI[id]).filter(Boolean);
    const tabs = [['local', 'Près de chez toi'], ['france', 'Partout en France'], ['etr', 'À l\'étranger']];
    return `<section class="ps"><div class="ps-h"><h1>${ps.reorient ? 'Nouveaux vœux' : 'Tes vœux'}</h1><p class="desc">Moyennes : première <b>${nf(ly.notes.premiere || 10)}</b>, terminale <b>${nf(ly.notes.terminale || 10)}</b>. Jusqu'à 10 vœux, sans classement.</p></div>
      <div class="tabs">${tabs.map(t => `<button class="tab ${F.tab === t[0] ? 'on' : ''}" data-a="pstab" data-c="${t[0]}">${t[1]}</button>`).join('')}</div>
      ${F.tab === 'etr' ? '<p class="mini">Candidatures hors plateforme (UCAS, Common App, dossiers directs). Frais élevés hors Union européenne ; certaines universités américaines financent les familles modestes.</p>' : ''}
      <div class="filtre">${F.tab === 'local' ? '' : `<select data-c="psou" aria-label="Où">${F.tab === 'etr' ? `<option value="">Tous les pays</option>${Object.entries(EG.PAYS).filter(([k]) => EG.CAT.some(f => f.pays === k)).sort((a, b) => a[1].n.localeCompare(b[1].n)).map(([k, P]) => `<option value="${k}" ${ou === k ? 'selected' : ''}>${esc(P.n)}</option>`).join('')}` : `<option value="">Toutes les régions</option>${EG.REGIONS.map(r => `<option value="${r.id}" ${ou === r.id ? 'selected' : ''}>${esc(r.n)}</option>`).join('')}`}</select>`}<input type="search" id="psq" placeholder="Formation, école, ville…" value="${esc(F.q)}" data-c="psq"><select data-c="psdom" aria-label="Domaine">${DOMS.map(d => `<option value="${d[0]}" ${F.dom === d[0] ? 'selected' : ''}>${d[1]}</option>`).join('')}</select></div>
      <p class="compte">${list.length.toLocaleString('fr-FR')} formations, les plus adaptées en premier</p>
      <div class="fgrid">${list.slice(0, F.n).map(f => fcard(f, ps.voeux.includes(f.id))).join('') || '<p class="vide">Aucune formation ici. Élargis la recherche.</p>'}</div>
      ${list.length > F.n ? `<button class="sec plus" data-a="psplus">Voir plus</button>` : ''}
      <div class="barre"><details class="mes"><summary><b>${vx.length}</b>/10 vœux</summary>${vx.length ? `<ul>${vx.map(f => `<li><span><b>${esc(f.n)}</b><small>${esc(f.e)} · ${esc(lieu(f))}</small></span><button class="x" data-a="unvoeu" data-id="${esc(f.id)}" aria-label="Retirer">×</button></li>`).join('')}</ul>` : '<p class="vide">Aucun vœu pour l\'instant.</p>'}</details>
        <button class="go" data-a="valider-voeux" ${vx.length ? '' : 'disabled'}>${ps.reorient ? 'Valider' : 'Valider et passer le bac'}</button></div></section>`;
  }
  function offrePro() {
    if (!EG.peutPro(S)) return '';
    const D = EG.disc(S.tal.d), sp = D.type === 'sport';
    return `<div class="star-offer"><b>${sp ? 'Un club te propose un contrat' : 'Ta passion peut devenir ton métier'}</b><p>${esc(D.n)} · ${esc(EG.talLabel(S))}</p><button class="or" data-a="pro">${sp ? 'Signer pro' : 'Me lancer'}</button></div>`;
  }
  function vPSResultats() {
    const ps = S.ps, bac = S.ly.bac;
    const bacCard = !ps.reorient ? `<div class="bac"><div><small>Baccalauréat</small><b>${esc(bac.mention)}</b></div><b class="note">${nf(bac.note)}</b></div>` : '';
    if (!ps.reorient && !bac.ok) return `<section class="carte-p">${bacCard}<h1>Bac raté</h1><p class="desc">Tes admissions tombent.</p>${offrePro()}<div class="btns"><button data-a="redoubler-tle">Redoubler la terminale</button><button class="sec" data-a="vie-active">Chercher du travail</button></div></section>`;
    const lbl = { oui: ['Admis(e)', 'ok'], ouisi: ['Admis(e), remise à niveau', 'ok2'], attente: ['Liste d\'attente', 'mid'], non: ['Refusé(e)', 'bad'] };
    const anyOui = ps.res.some(r => r.st === 'oui' || r.st === 'ouisi'), anyAtt = ps.res.some(r => r.st === 'attente');
    const ord = ['oui', 'ouisi', 'attente', 'non'], rows = ps.res.slice().sort((a, b) => ord.indexOf(a.st) - ord.indexOf(b.st));
    return `<section class="carte-p">${bacCard}<h1>Réponses</h1><p class="desc">${ps.tour === 1 ? 'Début juin' : ps.tour === 2 ? 'Mi-juin' : ps.tour === 3 ? 'Début juillet' : 'Mi-juillet'}. Accepter une place est définitif.</p>${offrePro()}
      <div class="liste">${rows.map(r => { const f = EG.CATI[r.id], l = lbl[r.st]; return `<div class="item res ${l[1]}"><div class="it-t"><b>${esc(f.n)}</b>${pill(l[0] + (r.st === 'attente' ? ' · rang ' + r.rang : ''), l[1])}</div><span class="fc-e">${esc(f.e)} · ${esc(lieu(f))}</span>${r.st === 'oui' || r.st === 'ouisi' ? `<div class="btns"><button data-a="accepter" data-id="${esc(f.id)}">Accepter</button></div>` : ''}</div>`; }).join('')}</div>
      <div class="btns">${anyAtt && ps.tour < 4 ? '<button class="sec" data-a="ps-attendre">Attendre la suite</button>' : ''}${!anyOui && (!anyAtt || ps.tour >= 2) ? '<button class="sec" data-a="ps-compl">Places encore libres</button>' : ''}<button class="sec" data-a="vie-active">Chercher du travail</button></div>
      ${U.compl ? `<span class="lab">Places encore libres</span><div class="liste">${U.compl.map(f => `<div class="item"><div class="it-t"><b>${esc(f.n)}</b></div><span class="fc-e">${esc(f.e)} · ${esc(f.v)}</span><div class="btns"><button data-a="accepter" data-id="${esc(f.id)}">Accepter</button></div></div>`).join('')}</div>` : ''}</section>`;
  }

  // ---------- Supérieur ----------
  function pretAuto(b) {
    if (!U.y.autoPret) return 0;
    const besoin = -(b.solde + S.argent) + 300; if (besoin <= 0) return 0;
    const pt = S.perso.pretTotal || 0, cap = Math.max(0, 20000 - pt) + (S.perso.rev >= 3 ? Math.max(0, 40000 - Math.max(0, pt - 20000)) : 0);
    return Math.min(cap, Math.ceil(besoin / 1000) * 1000);
  }
  function vEtudes() {
    const c = S.cur, f = c.f, cfg = EG.configAnnee(S), logs = EG.logementOptions(S);
    // Le bilan s'affiche avant de préparer l'année suivante (l'année civile a déjà changé) ;
    // une année ratée sans bilan (partie rechargée) redemande de choisir : redoubler ou changer de voie.
    if (!U.bilan && c.echec) U.bilan = { ok: false, note: c.notes[c.notes.length - 1] || 0, lignes: [] };
    if (U.bilan) return vBilanSup();
    initY('sup' + S.annee + f.id + c.an, { pts: null, preset: null, logement: c.logement && logs.some(l => l.id === c.logement) ? c.logement : logs[0].id, alt: false, choix: null, autoPret: true });
    const ch = EG.choixAnnee(S), stl = styleAnnee(cfg.w);
    const sel = { pts: U.y.pts, logement: U.y.logement, job: U.y.alt ? 0 : U.y.pts.job, altOK: U.y.alt, erasmus: ch && ch.id === 'erasmus' && U.y.choix === 0 };
    const b = EG.budget(S, sel), pret = pretAuto(b);
    const lg = logs.find(l => l.id === U.y.logement) || logs[0];
    const annee = f.k === 'med' ? (c.an + 1) + 'e année de médecine' : 'année ' + c.an + ' sur ' + f.dur;
    const pr = !reste() && !(S.ev && !S.ev.choisi) && !(ch && U.y.choix == null);
    return `<section class="carte-p annee"><div class="an-t"><h1>${esc(f.n)}</h1><p>${esc(f.e)} · ${esc(lieu(f))} · ${annee}</p></div>
      ${ch ? `<div class="choix"><b>${esc(ch.q)}</b><div class="opts">${ch.o.map((o, i) => `<button class="opt ${U.y.choix === i ? 'on' : ''}" data-a="choixan" data-i="${i}">${esc(o.l)}</button>`).join('')}</div></div>` : ''}
      ${eventCard()}${stl}
      <div class="bloc vie"><div><label class="lab" for="lgt">Logement</label><select id="lgt" data-c="logement">${logs.map(l => `<option value="${l.id}" ${U.y.logement === l.id ? 'selected' : ''}>${esc(l.n)}${l.loyer ? ' · ' + EG.eur(l.loyer) + '/mois' : ''}</option>`).join('')}</select><small>${esc(lg.d)}</small></div>
        ${EG.peutAlternance(S) ? `<label class="sw"><input type="checkbox" data-c="alt" ${U.y.alt ? 'checked' : ''}><span>Alternance</span><small>Salaire et frais payés, si tu trouves une entreprise</small></label>` : ''}</div>
      <div class="budget"><div class="solde"><span>Budget de l'année</span><b class="${b.solde < 0 ? 'neg' : 'plus'}">${b.solde >= 0 ? '+' : ''}${EG.eur(b.solde)}</b></div>
        <label class="sw"><input type="checkbox" data-c="autopret" ${U.y.autoPret ? 'checked' : ''}><span>Emprunter si besoin</span><small>${pret ? 'Prêt prévu : ' + EG.eur(pret) : 'Pas besoin cette année'}</small></label>
        <details><summary>Détail</summary><div class="scroll"><table class="tbl"><tbody>${b.rev.map(r => `<tr><td>${esc(r[0])}</td><td class="num plus">+${EG.eur(r[1])}</td></tr>`).join('')}${b.dep.map(r => `<tr><td>${esc(r[0])}</td><td class="num">−${EG.eur(r[1])}</td></tr>`).join('')}</tbody></table></div></details></div>
      <button class="go" data-a="annee-sup" ${pr ? '' : 'disabled'}>${S.ev && !S.ev.choisi ? 'Réponds d\'abord à la situation' : ch && U.y.choix == null ? 'Fais ton choix' : reste() ? 'Répartis tout ton temps' : 'Vivre cette année'}</button></section>`;
  }
  function vBilanSup() {
    const b = U.bilan, c = S.cur;
    let btns;
    if (b.fin) btns = '<button class="go" data-a="vers-sortie">Voir la suite</button>';
    else if (!b.ok) btns = `<div class="btns">${EG.peutRedoubler(S) ? '<button data-a="redoubler">Redoubler</button>' : ''}<button class="sec" data-a="abandon">Changer de voie</button></div>`;
    else if (b.santeTentative && c.f.k === 'las') btns = '<div class="btns"><button data-a="tenter-sante">Tenter la santé</button><button class="sec" data-a="suite-sup">Continuer la licence</button></div>';
    else btns = '<button class="go" data-a="suite-sup">Année suivante</button>';
    return `<section class="carte-p bilan"><small>${esc(c.f.n)}</small><div class="note-xl"><b class="note ${b.ok ? '' : 'rate'}">${nf(b.note)}</b><span>/20</span></div>
      <p class="avis">${b.ok ? 'Année validée' : 'Année non validée'}</p>
      ${b.lignes.length ? `<ul class="lignes">${b.lignes.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
      ${c.f.k === 'cpge' ? '<p class="mini">En prépa, 9 de moyenne est un bon résultat.</p>' : ''}${talentBloc(b.talent)}
      ${b.ok ? offrePro() : ''}${btns}</section>`;
  }

  // ---------- Débouchés ----------
  function vSortie() {
    const so = S.sortie;
    if (!so) { S.sortie = EG.genSorties(S); return vSortie(); }
    if (so.mode === 'edn') return vEDN();
    if (so.mode === 'auto') return `<section class="carte-p"><h1>${esc(so.titre)}</h1><p class="desc">${esc(so.intro)}</p>${so.groups.filter(g => g.items.length).map(g => `<span class="lab">${esc(g.t)}</span><div class="liste">${g.items.map((it, i) => `<button class="item choixbtn" data-a="sortie-auto" data-g="${esc(g.t)}" data-i="${i}"><b>${esc(it.label)}</b><span class="fc-e">${esc(it.sous || '')}</span></button>`).join('')}</div>`).join('')}</section>`;
    const autres = so.groups.find(g => g.t === 'Autres choix');
    const autresHtml = autres ? `<div class="liste rapide">${autres.items.map((it, i) => `<button class="item choixbtn ${it.type === 'talent' ? 'star' : ''}" data-a="sortie-autre" data-i="${i}"><b>${esc(it.label)}</b><span class="fc-e">${esc(it.sous)}</span></button>`).join('')}</div>` : '';
    if (so.res) {
      const adm = so.res.filter(r => r.ok);
      return `<section class="carte-p"><h1>Résultats</h1><p class="desc">${adm.length ? adm.length + ' réponse' + (adm.length > 1 ? 's' : '') + ' positive' + (adm.length > 1 ? 's' : '') + '.' : 'Aucune réponse positive.'}</p>
        <div class="liste">${so.res.map((r, i) => `<div class="item res ${r.ok ? 'ok' : 'bad'}"><div class="it-t"><b>${esc(r.label)}</b>${pill(r.ok ? 'Admis(e)' : 'Refusé(e)', r.ok ? 'ok' : 'bad')}</div><span class="fc-e">${esc(r.sous)}</span>${r.ok ? `<div class="btns"><button data-a="sortie-res" data-i="${i}">Choisir</button></div>` : ''}</div>`).join('')}</div>
        <span class="lab">Ou bien</span>${autresHtml}</section>`;
    }
    const groups = so.groups.filter(g => g.t !== 'Autres choix' && g.items.length);
    if (!U.grp || !groups.find(g => g.t === U.grp)) U.grp = groups.length ? groups[0].t : null;
    const g = groups.find(x => x.t === U.grp), q = U.q.trim().toLowerCase();
    const h = EG.home(S), ou = U.ou || '';
    const okOu = it => !ou || !it.f || (ou === 'reg' ? it.f.r === h.r : it.f.r === ou);
    let its = g ? g.items.filter(it => okOu(it) && (!q || (it.label + ' ' + it.sous).toLowerCase().includes(q))) : [];
    const sc = it => it.chance * 0.7 + (it.f ? it.f.pres / 140 : 0);
    its = its.slice().sort((a, b) => (U.sel.has(b.id) - U.sel.has(a.id)) || sc(b) - sc(a));
    const last = S.dipl[S.dipl.length - 1];
    return `<section class="carte-p sortie"><h1>${esc(so.titre)}</h1><p class="desc">${last ? 'Dernier diplôme : <b>' + esc(last.n) + '</b>. ' : ''}${groups.length ? 'Coche jusqu\'à 12 candidatures, ou choisis une autre voie.' : ''}</p>
      ${autresHtml}
      ${groups.length ? `<div class="tabs scroll">${groups.map(x => `<button class="tab ${x.t === U.grp ? 'on' : ''}" data-a="grp" data-c="${esc(x.t)}">${esc(x.t.replace(/ \(.*\)$/, ''))} <small>${x.items.length}</small></button>`).join('')}</div>
      <div class="filtre"><select data-c="sou" aria-label="Où"><option value="">Partout</option><option value="reg" ${ou === 'reg' ? 'selected' : ''}>Dans ma région</option>${g && g.items.some(it => it.f && it.f.r === 'ETR') ? `<option value="ETR" ${ou === 'ETR' ? 'selected' : ''}>À l'étranger</option>` : ''}${EG.REGIONS.filter(r => g && g.items.some(it => it.f && it.f.r === r.id)).map(r => `<option value="${r.id}" ${ou === r.id ? 'selected' : ''}>${esc(r.n)}</option>`).join('')}</select><input type="search" id="sq" placeholder="Filtrer…" value="${esc(U.q)}" data-c="sq"></div>
      <div class="liste">${its.slice(0, U.n).map(it => `<label class="item cand ${U.sel.has(it.id) ? 'on' : ''}"><input type="checkbox" data-c="cand" value="${esc(it.id)}" ${U.sel.has(it.id) ? 'checked' : ''} ${!U.sel.has(it.id) && U.sel.size >= 12 ? 'disabled' : ''}><span><span class="it-t"><b>${esc(it.label)}</b>${pill(Math.round(it.chance * 100) + ' %', chanceCls(it.chance))}</span><span class="fc-e">${esc(it.sous)}</span></span></label>`).join('')}</div>
      ${its.length > U.n ? '<button class="sec plus" data-a="splus">Voir plus</button>' : ''}
      <div class="barre"><span class="cpt"><b>${U.sel.size}</b>/12</span><button class="go" data-a="envoyer" ${U.sel.size ? '' : 'disabled'}>Envoyer mes candidatures</button></div>` : ''}</section>`;
  }
  function vEDN() {
    const so = S.sortie; U.chu = U.chu || 'Paris';
    const villes = EG.villesInternat(so.frac), sp = U.spe != null ? EG.SPE_MED[U.spe] : null;
    const villeOk = v => !sp || !v.att || so.frac <= sp.r * 0.75 || (sp.r === 1 && so.frac <= 0.7);
    return `<section class="carte-p"><h1>Classé(e) ${so.rang.toLocaleString('fr-FR')}e</h1><p class="desc">Sur environ 9 800 étudiants. Les spécialités et les villes les plus demandées partent aux mieux classés.</p>
      <span class="lab">Spécialité</span><div class="chips-sel">${EG.SPE_MED.map((s, i) => `<button class="tog ${U.spe === i ? 'on' : ''}" data-a="spemed" data-c="${i}" ${so.frac <= s.r ? '' : 'disabled'}>${esc(s.n)}</button>`).join('')}</div>
      <label class="lab" for="chu">Ville d'internat</label><select id="chu" data-c="chu">${villes.map(v => `<option value="${esc(v.v)}" ${U.chu === v.v ? 'selected' : ''} ${villeOk(v) ? '' : 'disabled'}>${esc(v.v)}</option>`).join('')}</select>
      <button class="go" data-a="internat" ${sp && villeOk(villes.find(v => v.v === U.chu)) ? '' : 'disabled'}>Valider</button></section>`;
  }

  // ---------- Emploi ----------
  function villesJob() {
    const h = EG.home(S), fr = [...new Set([EG.depByCode(h.dep).v[0].n, S.lastF && S.lastF.r !== 'ETR' ? S.lastF.v : null, 'Paris', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Nantes', 'Lille', 'Rennes', 'Strasbourg', 'Montpellier', 'Nice', 'Grenoble', 'Rouen', 'Tours', 'Dijon', 'Clermont-Ferrand', 'Brest', 'Ajaccio'].filter(Boolean))];
    const etr = ['Bruxelles', 'Genève', 'Lausanne', 'Zurich', 'Luxembourg', 'Monaco', 'Londres', 'Dublin', 'Berlin', 'Munich', 'Amsterdam', 'Madrid', 'Barcelone', 'Lisbonne', 'Milan', 'Stockholm', 'Montréal', 'Québec', 'Toronto', 'New York', 'San Francisco', 'Los Angeles', 'Miami', 'Dubaï', 'Singapour', 'Hong Kong', 'Tokyo', 'Shanghai', 'Sydney', 'Casablanca', 'Dakar'];
    return { fr, etr };
  }
  function vEmploi() {
    if (!S.offres) { S.offres = EG.genOffres(S); U.selJob = new Set(); U.jobVille = ''; U.jobTab = 'tout'; save(); }
    if (S.candEmploi) {
      const ok = S.candEmploi.filter(o => o.ok);
      return `<section class="carte-p"><h1>Réponses</h1>${ok.length ? `<div class="liste">${ok.map(o => `<div class="item res ok"><div class="it-t"><b>${esc(o.m.n)}</b>${pill(big(o.sal) + ' brut/an', 'ok')}</div><span class="fc-e">${esc(o.emp)} · ${esc(o.v)}${o.etr ? ', ' + esc(o.etr) : ''} · ≈ ${EG.eur(o.sal * EG.NET[o.m.st] / 12)} net/mois</span><div class="btns"><button data-a="job-ok" data-id="${esc(o.id)}">Accepter</button></div></div>`).join('')}</div>` : '<p class="desc">Personne n\'a dit oui. Développe ton réseau, ou reprends une formation.</p>'}
        <div class="btns"><button class="sec" data-a="job-attente">Chercher encore un an</button><button class="sec" data-a="job-reprise">Reprendre des études</button></div></section>`;
    }
    const q = (U.jf || '').toLowerCase(), h = EG.home(S);
    const tab = o => U.jobTab === 'tout' || (U.jobTab === 'local' ? EG.villeInfo(o.v).r === h.r : U.jobTab === 'etr' ? !!o.etr : false);
    const list = S.offres.filter(o => tab(o) && (!q || (o.m.n + ' ' + o.v + ' ' + o.m.sec).toLowerCase().includes(q)));
    const nEtr = S.offres.filter(o => o.etr).length;
    return `<section class="carte-p"><h1>Trouver un emploi</h1><p class="desc">${S.offres.length} offres ouvertes avec ton profil (${esc(EG.NIV_LABEL[EG.nivMax(S)])}). Six candidatures au plus.</p>
      <div class="tabs"><button class="tab ${U.jobTab === 'tout' ? 'on' : ''}" data-a="jtab" data-c="tout">Tout</button><button class="tab ${U.jobTab === 'local' ? 'on' : ''}" data-a="jtab" data-c="local">Dans ma région</button>${nEtr ? `<button class="tab ${U.jobTab === 'etr' ? 'on' : ''}" data-a="jtab" data-c="etr">À l'étranger <small>${nEtr}</small></button>` : ''}</div>
      <div class="filtre"><select data-c="jville" aria-label="Où chercher"><option value="">Recommandé pour ton profil</option><optgroup label="France">${villesJob().fr.map(v => `<option ${U.jobVille === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</optgroup><optgroup label="Étranger">${villesJob().etr.map(v => `<option ${U.jobVille === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</optgroup></select><input type="search" id="jf" placeholder="Filtrer les métiers…" value="${esc(U.jf || '')}" data-c="jf"></div>
      <div class="liste">${list.map(o => `<label class="item cand ${U.selJob.has(o.id) ? 'on' : ''}"><input type="checkbox" data-c="job" value="${esc(o.id)}" ${U.selJob.has(o.id) ? 'checked' : ''} ${!U.selJob.has(o.id) && U.selJob.size >= 6 ? 'disabled' : ''}><span><span class="it-t"><b>${esc(o.m.n)}</b>${pill(Math.round(o.chance * 100) + ' %', chanceCls(o.chance))}</span><span class="fc-e"><b>${big(o.sal)}</b> brut/an · ${esc(o.v)}${o.etr ? ', ' + esc(o.etr) : ''} · ${esc(o.m.sec)}${o.local ? ' · point fort de ta région' : ''}</span></span></label>`).join('') || '<p class="vide">Rien ici.</p>'}</div>
      <div class="barre"><span class="cpt"><b>${U.selJob.size}</b>/6</span><button class="go" data-a="postuler" ${U.selJob.size ? '' : 'disabled'}>Postuler</button></div></section>`;
  }

  // ---------- Carrière ----------
  function courbe() {
    const p = S.carr.pics; if (p.length < 2) return '';
    const mx = Math.max(...p.map(x => x.net), 1), n = p.length;
    const pts = p.map((x, i) => [(i / (n - 1)) * 100, 100 - (Math.max(0, x.net) / mx) * 88]);
    const d = 'M' + pts.map(q => q[0].toFixed(2) + ',' + q[1].toFixed(2)).join(' L');
    return `<div class="courbe"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="Revenu net par an"><path class="aire" d="${d} L100,100 L0,100 Z"/><path class="trait" d="${d}" vector-effect="non-scaling-stroke"/></svg><div class="cb-l"><span>${p[0].age} ans</span><span>revenu net par an, jusqu'à ${big(mx)}</span><span>${p[n - 1].age} ans</span></div></div>`;
  }
  function villesDem() {
    const l = ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Nantes', 'Lille', 'Rennes', 'Strasbourg', 'Montpellier', 'Nice', 'Grenoble', EG.home(S).v];
    if (S.st.ang >= 55 || EG.tags(S).has('international')) l.push('Londres', 'Genève', 'Zurich', 'Luxembourg', 'Bruxelles', 'Montréal', 'New York', 'San Francisco', 'Berlin', 'Dubaï', 'Singapour');
    return [...new Set(l)];
  }
  function vCarriere() {
    if (U.bilan && U.bilan.car) return vBilanCar();
    const j = S.job, acts = EG.actionsCarriere(S);
    if (!U.car.act || !acts.find(a => a.id === U.car.act && !a.off)) U.car.act = acts.find(a => !a.off).id;
    const tal = j && j.talent, D = tal ? EG.disc(S.tal.d) : null;
    const pays = j && j.pays ? EG.PAYS[j.pays].n : '';
    const sous = U.car.act === 'cpf' ? `<select data-c="caropt" aria-label="Formation">${EG.CPF.map(c => `<option value="${c[0]}" ${U.car.opt === c[0] ? 'selected' : ''}>${esc(c[1])}</option>`).join('')}</select>` :
      U.car.act === 'demenager' ? `<select data-c="caropt" aria-label="Ville">${villesDem().map(v => `<option ${U.car.opt === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>` :
      U.car.act === 'pol_adherer' ? `<select data-c="caropt" aria-label="Famille politique">${EG.FAMILLES.map(f => `<option value="${f[0]}" ${U.car.opt === f[0] ? 'selected' : ''}>${esc(f[1])}</option>`).join('')}</select>` : '';
    const P = S.pol && !S.pol.retire ? S.pol : null, polb = P ? `<div class="boite polb"><span>${esc((EG.FAMILLES.find(f => f[0] === P.fam) || ['', 'Politique'])[1])}</span><b>${esc(EG.polTitre(S))}</b><small>Poids dans le parti</small><i class="jauge"><i style="width:${Math.round(P.poids)}%"></i></i><small>${Math.round(P.poids)}/100</small></div>` : '';
    const prim = acts.slice(0, 4), sec = acts.slice(4);
    const act = a => `<label class="item cand ${U.car.act === a.id ? 'on' : ''} ${a.off ? 'off' : ''}"><input type="radio" name="act" data-c="caract" value="${esc(a.id)}" ${U.car.act === a.id ? 'checked' : ''} ${a.off ? 'disabled' : ''}><span><b>${esc(a.l)}</b><span class="fc-e">${esc(a.d)}</span></span></label>`;
    const hero = j ? `<div class="job ${tal ? 'star' : ''}"><div><small>${esc(j.emp)} · ${esc(j.v)}${pays ? ', ' + esc(pays) : ''}</small><h1>${esc(j.n)}</h1></div><div class="sal"><b>${big(j.sal)}</b><span>brut par an${j.sal ? ' · ≈ ' + EG.eur(j.sal * (tal ? 0.72 : EG.NET[j.st]) / 12) + ' net/mois' : ''}</span></div></div>`
      : `<div class="job"><div><small>${S.annee}</small><h1>Sans emploi</h1></div></div>`;
    return `<section class="carte-p">${hero}
      ${tal ? echelle(D, S.tal.st) : ''}${polb}${S.boite ? `<div class="boite"><span>Valeur de ton entreprise</span><b>${big(S.boite.val)}</b><small>ta part : ${Math.round(S.boite.parts * 100)} %</small></div>` : ''}
      ${courbe()}
      <span class="lab">Cette année</span><div class="liste">${prim.map(act).join('')}</div>${sec.length ? `<details class="plusopt" ${sec.some(a => a.id === U.car.act) ? 'open' : ''}><summary>Autres décisions</summary><div class="liste">${sec.map(act).join('')}</div></details>` : ''}
      ${sous ? `<div class="sous">${sous}</div>` : ''}
      <div class="btns fin"><button class="go" data-a="annee-car">Vivre l'année</button>${j ? '<button class="sec" data-a="auto5">Avancer de 5 ans</button>' : ''}${S.age >= 60 ? '<button class="sec" data-a="retraite">Prendre ma retraite</button>' : ''}</div></section>`;
  }
  function vBilanCar() {
    const b = U.bilan, f = b.fin || {};
    return `<section class="carte-p bilan"><small>${b.n > 1 ? 'Cinq années passent' : 'Bilan de l\'année'} · ${S.age} ans</small>
      ${b.lignes.length ? `<ul class="lignes">${b.lignes.slice(-8).map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : '<p class="desc">' + (b.n > 1 ? 'Cinq années sans histoire.' : 'Une année sans histoire.') + '</p>'}
      <div class="kpi3"><div><b>${big(f.net || 0)}</b><span>revenu net</span></div><div><b class="${f.epargne < 0 ? 'neg' : 'plus'}">${big(f.epargne || 0)}</b><span>épargné</span></div><div><b>${f.sat || 0}/100</b><span>satisfaction</span></div></div>
      <details><summary>Détail du budget</summary><div class="scroll"><table class="tbl"><tbody><tr><td>Impôt</td><td class="num">−${EG.eur(f.imp || 0)}</td></tr><tr><td>Loyer</td><td class="num">−${EG.eur(f.loyer || 0)}</td></tr><tr><td>Vie courante</td><td class="num">−${EG.eur(f.vie || 0)}</td></tr><tr><td>Loisirs</td><td class="num">−${EG.eur(f.train || 0)}</td></tr>${f.remb ? `<tr><td>Remboursements</td><td class="num">−${EG.eur(f.remb)}</td></tr>` : ''}</tbody></table></div></details>
      <button class="go" data-a="${S.phase === 'fin' ? 'vers-fin' : 'car-suite'}">${S.phase === 'fin' ? 'Voir le bilan de ta vie' : b.finTalent ? 'Préparer l\'après' : 'Continuer'}</button></section>`;
  }
  function vFin() {
    const sat = S.carr.sat.length ? Math.round(S.carr.sat.reduce((a, b) => a + b, 0) / S.carr.sat.length) : 0;
    const cp = EG.CSP_RANG[S.perso.csp], cf = EG.categorieFinale(S), tv = EG.titreVie(S);
    const mob = cf > cp ? 'Tu as dépassé la position sociale de tes parents.' : cf === cp ? 'Tu as retrouvé la position sociale de tes parents.' : 'Ta position sociale est en dessous de celle de tes parents.';
    return `<section class="carte-p fin"><small>La vie de ${esc(S.perso.prenom)}</small><h1 class="titre-vie">${esc(tv[0])}</h1><p class="desc">${esc(tv[1])} ${esc(mob)}</p>
      <div class="kpi4"><div><b>${esc(EG.NIV_LABEL[EG.nivMax(S)])}</b><span>diplôme</span></div><div><b>${big(S.carr.cumul)}</b><span>gagnés en tout</span></div><div><b>${big(S.epargne - S.dette)}</b><span>patrimoine</span></div><div><b>${sat}/100</b><span>satisfaction</span></div></div>
      ${courbe()}
      ${S.pol ? `<p>Carrière politique : ${esc(S.pol.best >= 7 ? 'président(e) de la République' + (S.pol.termes >= 2 ? ', deux mandats' : '') : S.pol.best >= 6 ? 'Premier(ère) ministre' : S.pol.best >= 5 ? 'ministre' : S.pol.best >= 4 ? 'député(e)' : S.pol.best >= 3 ? 'maire' : S.pol.best >= 2 ? 'conseiller(ère) municipal(e)' : 'militant(e)')}.</p>` : ''}
      ${S.tal ? `<p>${esc(EG.disc(S.tal.d).n)} : meilleur niveau atteint, <b>${esc(EG.disc(S.tal.d).paliers[S.tal.best])}</b>.</p>` : ''}
      <span class="lab">Diplômes</span><ul class="lignes">${S.dipl.map(d => `<li><b>${esc(d.n)}</b> · ${d.an}</li>`).join('') || '<li>Aucun diplôme du supérieur.</li>'}</ul>
      <div class="nav2"><button class="sec" data-a="nouvelle">Voir le tirage</button><button class="go" data-a="reset">Nouvelle vie au hasard</button></div></section>`;
  }

  // ---------- Rendu ----------
  const VUES = { lycee_choix: vLyceeChoix, lycee: vLycee, orientation: vOrientation, terminale: vTerminale, parcoursup: vParcoursup, ps_resultats: vPSResultats, etudes: vEtudes, sortie: vSortie, emploi: vEmploi, carriere: vCarriere, fin: vFin };
  function journal() { $('#journal').innerHTML = S && S.log.length ? S.log.slice(0, 120).map(l => `<li><small>${l.an}</small>${esc(l.t)}</li>`).join('') : '<li>Rien pour l\'instant.</li>'; }
  function render(keep) {
    const sc = $('#scene'), y = window.scrollY;
    const ae = document.activeElement, fid = ae && ae.id && ae.type === 'search' ? ae.id : null, pos = fid ? ae.selectionStart : 0;
    sc.innerHTML = !S ? vCreation() : (VUES[S.phase] || vFin)();
    document.body.dataset.phase = S ? S.phase : 'crea';
    if (S && S.phase === 'fin' && !S.archive) { archiver(); save(); }
    stats(); ligne(); journal();
    if (fid) { const i = document.getElementById(fid); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }
    window.scrollTo(0, keep ? y : 0);
  }
  const go = keep => { save(); render(keep); };

  // ---------- Actions ----------
  function act(a, d) {
    switch (a) {
      case 'tirer': U.cr = tirerVie(); return render(true);
      case 'creer': lancerVie(U.cr); return go();
      case 'sta': { const h = S.hist[+d.i], cap = $('.cap'); if (cap) cap.innerHTML = `<small>${esc(PH[h.type] || '')} · ${h.an}</small><b>${esc(h.titre)}</b><span>${esc(h.sous || '')}</span>`; return; }
      case 'lycee': { const o = EG.lyceeOptions(S)[+d.i]; EG.choisirLycee(S, o, d.pro ? U.bacpro : null); return go(); }
      case 'ev': S.ev.choisi = S.ev.o[+d.i]; return go(true);
      case 'preset': { const w = S.phase === 'etudes' ? EG.configAnnee(S).w : (S.ly.voie === 'pro' ? 3.5 : 4 + (S.ly.pres - 55) / 20); const p = presets(w).find(x => x.id === d.c); U.y.preset = p.id; U.y.pts = Object.assign({}, p.pts); return render(true); }
      case 'pt': U.y.pts[d.k] = cl(U.y.pts[d.k] + +d.d, 0, 10); U.y.preset = 'perso'; return render(true);
      case 'annee-ly': U.bilan = EG.jouerAnneeLycee(S, Object.assign({}, U.y.pts)); return go();
      case 'suite-ly': U.bilan = null; U.spes = []; U.spesT = []; U.opts = []; EG.passerAnneeLycee(S); return go();
      case 'combo': U.spes = d.c.split(','); return render(true);
      case 'spe': U.spes = U.spes.includes(d.c) ? U.spes.filter(x => x !== d.c) : U.spes.length < 3 ? [...U.spes, d.c] : U.spes; return render(true);
      case 'speT': U.spesT = U.spesT.includes(d.c) ? U.spesT.filter(x => x !== d.c) : U.spesT.length < 2 ? [...U.spesT, d.c] : U.spesT; return render(true);
      case 'optT': U.opts = U.opts.includes(d.c) ? [] : [d.c]; return render(true);
      case 'orient-gen': {
        if (EG.avisConseil(S) === 'defavorable' && S.ly.voies.includes('techno') && !R.ch(0.5)) { EG.log(S, 'Appel rejeté : le conseil t\'oriente vers la voie technologique.'); S.ly.forceTechno = 1; return go(); }
        EG.orienter(S, 'gen', U.spes); U.spes = []; return go();
      }
      case 'orient-techno': EG.orienter(S, 'techno', d.s); return go();
      case 'terminale': EG.choisirTerminale(S, U.spesT.slice(), U.opts.filter(o => { const x = EG.OPTIONS_TLE.find(y => y.id === o); return (!x.need || U.spesT.includes('maths')) && (!x.noneed || !U.spesT.includes('maths')); })); return go();
      case 'pstab': U.ps.tab = d.c; U.ps.n = 12; U.ps.ou = ''; return render(true);
      case 'psplus': U.ps.n += 12; return render(true);
      case 'voeu': if (S.ps.voeux.length < 10 && !S.ps.voeux.includes(d.id)) S.ps.voeux.push(d.id); return go(true);
      case 'unvoeu': S.ps.voeux = S.ps.voeux.filter(x => x !== d.id); return go(true);
      case 'valider-voeux': EG.validerVoeux(S); U.compl = null; return go();
      case 'ps-attendre': EG.tourSuivantPS(S); return go();
      case 'ps-compl': U.compl = EG.phaseComplementaire(S); return render(true);
      case 'accepter': U.compl = null; EG.accepterVoeu(S, EG.CATI[d.id]); return go();
      case 'redoubler-tle': EG.redoublerTerminale(S); return go();
      case 'vie-active': EG.vieActiveApresBac(S); return go();
      case 'pro': U.bilan = null; if (S.phase === 'ps_resultats' && !S.ps.reorient) { S.age++; S.annee++; } EG.passerPro(S); U.car.act = null; return go();
      case 'choixan': U.y.choix = +d.i; return render(true);
      case 'annee-sup': {
        const sel = { pts: Object.assign({}, U.y.pts), logement: U.y.logement, alt: U.y.alt, choix: U.y.choix, job: U.y.alt ? 0 : U.y.pts.job };
        sel.pret = pretAuto(EG.budget(S, Object.assign({}, sel, { altOK: U.y.alt })));
        U.bilan = EG.jouerAnneeSup(S, sel); return go();
      }
      case 'suite-sup': U.bilan = null; U.yKey = ''; return go();
      case 'tenter-sante': U.bilan = null; S.sortie = EG.resultatsSante(S, 'las'); S.phase = 'sortie'; return go();
      case 'vers-sortie': U.bilan = null; U.sel = new Set(); U.grp = null; U.ou = ''; U.q = ''; U.n = 10; if (!S.sortie) S.sortie = EG.genSorties(S); return go();
      case 'redoubler': U.bilan = null; U.yKey = ''; EG.redoubler(S); return go();
      case 'abandon': U.bilan = null; U.sel = new Set(); U.grp = null; EG.abandon(S); return go();
      case 'sortie-auto': { const it = S.sortie.groups.find(x => x.t === d.g).items[+d.i]; U.yKey = ''; U.sel = new Set(); U.grp = null; U.car.act = null; EG.choisirSortie(S, it); return go(); }
      case 'sortie-autre': { const it = S.sortie.groups.find(g => g.t === 'Autres choix').items[+d.i]; U.yKey = ''; U.sel = new Set(); U.grp = null; U.car.act = null; EG.choisirSortie(S, it); return go(); }
      case 'sortie-res': { const it = S.sortie.res[+d.i]; U.yKey = ''; U.sel = new Set(); EG.choisirSortie(S, it); return go(); }
      case 'grp': U.grp = d.c; U.q = ''; U.n = 10; return render(true);
      case 'splus': U.n += 15; return render(true);
      case 'envoyer': { const all = S.sortie.groups.flatMap(g => g.items); EG.candidater(S, all.filter(it => U.sel.has(it.id))); U.sel = new Set(); return go(); }
      case 'spemed': U.spe = +d.c; return render(true);
      case 'internat': EG.choisirInternat(S, EG.SPE_MED[U.spe], U.chu); U.spe = null; U.yKey = ''; return go();
      case 'jtab': U.jobTab = d.c; return render(true);
      case 'postuler': EG.postuler(S, S.offres.filter(o => U.selJob.has(o.id))); U.selJob = new Set(); return go();
      case 'job-ok': { const o = S.candEmploi.find(x => x.id === d.id); EG.prendreEmploi(S, o); U.bilan = null; U.car.act = null; return go(); }
      case 'job-attente': S.candEmploi = null; S.offres = null; S.phase = 'carriere'; S.job = null; U.bilan = Object.assign({ car: 1 }, EG.anneeCarriere(S, 'attente')); return go();
      case 'job-reprise': S.candEmploi = null; S.offres = null; S.phase = 'sortie'; S.sortie = EG.genSorties(S, true); U.sel = new Set(); U.grp = null; return go();
      case 'annee-car': case 'auto5': {
        const n = a === 'auto5' ? 5 : 1, lignes = []; let r = null;
        for (let i = 0; i < n; i++) {
          const actId = a === 'auto5' ? (S.job && S.job.talent ? 't_normal' : 'normal') : U.car.act;
          const opt = actId.startsWith('promo:') ? EG.actionsCarriere(S).find(x => x.id === actId) : U.car.opt || (actId === 'cpf' ? EG.CPF[0][0] : actId === 'demenager' ? villesDem()[0] : actId === 'pol_adherer' ? EG.FAMILLES[2][0] : '');
          r = EG.anneeCarriere(S, actId, opt);
          if (r.redirect) { U.bilan = null; U.sel = new Set(); U.grp = null; U.car.act = null; return go(); }
          lignes.push(...r.lignes.map(l => (n > 1 ? (S.annee - 1) + ' · ' : '') + l));
          if (S.phase !== 'carriere' || !S.job || r.finTalent) break;
        }
        U.bilan = { car: 1, lignes, fin: r.fin, n, finTalent: r.finTalent }; U.car.act = null; U.car.opt = ''; return go();
      }
      case 'car-suite': { const ft = U.bilan && U.bilan.finTalent; U.bilan = null; if (ft && S.job && S.job.talent) { EG.finTalent(S); U.sel = new Set(); U.grp = null; } return go(); }
      case 'retraite': S.phase = 'fin'; EG.hist(S, 'Retraite', 'À ' + S.age + ' ans', 'fin'); U.bilan = null; return go();
      case 'vers-fin': U.bilan = null; return go();
      case 'nouvelle': archiver(); S = null; U.cr = tirerVie(); try { localStorage.removeItem(KEY); } catch (e) { } $('#sheet').hidden = true; return render();
      case 'reset': $('#sheet').hidden = true; if (S && S.phase === 'fin') archiver(); lancerVie(tirerVie()); return go();
      case 'menu': $('#sheet').hidden = true; S = null; U.cr = tirerVie(); try { localStorage.removeItem(KEY); } catch (e) { } return render();
      case 'demander-reset': if (!S) { U.cr = tirerVie(); return render(true); } $('#sheet').hidden = false; $('#sheet').dataset.v = 'reset'; return;
      case 'journal': $('#sheet').hidden = false; $('#sheet').dataset.v = 'journal'; return;
      case 'fermer': $('#sheet').hidden = true; return;
    }
  }
  function change(el) {
    const c = el.dataset.c, v = el.value;
    switch (c) {
      case 'bacpro': U.bacpro = v; return;
      case 'act': U.y.pts.act = v; U.y.preset = 'perso'; return render(true);
      case 'psq': U.ps.q = v; U.ps.n = 12; return render(true);
      case 'psou': U.ps.ou = v; U.ps.n = 12; return render(true);
      case 'psdom': U.ps.dom = v; U.ps.n = 12; return render(true);
      case 'logement': U.y.logement = v; return render(true);
      case 'alt': U.y.alt = el.checked; if (el.checked) { U.y.pts.repos += U.y.pts.job; U.y.pts.job = 0; } return render(true);
      case 'autopret': U.y.autoPret = el.checked; return render(true);
      case 'cand': if (el.checked) { if (U.sel.size < 12) U.sel.add(el.value); } else U.sel.delete(el.value); return render(true);
      case 'sq': U.q = v; U.n = 10; return render(true);
      case 'sou': U.ou = v; U.n = 10; return render(true);
      case 'chu': U.chu = v; return render(true);
      case 'job': if (el.checked) { if (U.selJob.size < 6) U.selJob.add(el.value); } else U.selJob.delete(el.value); return render(true);
      case 'jf': U.jf = v; return render(true);
      case 'jville': U.jobVille = v; S.offres = EG.genOffres(S, v || null); U.selJob = new Set(); U.jobTab = 'tout'; return go(true);
      case 'caract': U.car.act = v; U.car.opt = ''; return render(true);
      case 'caropt': U.car.opt = v; return render(true);
    }
  }
  let tmr = null;
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; e.preventDefault(); act(b.dataset.a, b.dataset); });
  document.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (el && el.type !== 'search' && el.type !== 'range') change(el); });
  document.addEventListener('input', e => {
    const el = e.target.closest('[data-c]'); if (!el) return;
    if (el.type === 'range') return change(el);
    if (el.type === 'search') { clearTimeout(tmr); tmr = setTimeout(() => change(el), 220); }
  });

  function start(data) {
    EG.CAT = EG.buildCatalog(); EG.CATI = {}; EG.CAT.forEach(f => { EG.CATI[f.id] = f; });
    $('#nbf').textContent = EG.CAT.length.toLocaleString('fr-FR');
    S = (data && data.S) || load();
    if (S && S.v !== 2) S = null;
    if (!S) U.cr = tirerVie();
    render();
    window.claude?.hot?.snapshot?.(() => ({ S }));
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
})();
