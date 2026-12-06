// Interface du jeu
(function () {
  const EG = window.EG, R = EG.R, cl = EG.cl;
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = n => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
  const KEY = 'trajectoires-v1';
  let S = null;
  const U = { cr: null, bilan: null, ps: { q: '', type: '', reg: 'moi', tri: 'fit', page: 0 }, sel: new Set(), more: {}, filt: {}, y: null, yKey: '', car: { act: 'normal', opt: '' } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } };
  const load = () => { try { const x = localStorage.getItem(KEY); return x ? JSON.parse(x) : null; } catch (e) { return null; } };

  // ---------- Éléments communs ----------
  const chip = (t, c = '') => `<span class="chip ${c}">${esc(t)}</span>`;
  const meter = (lbl, v, c = '') => `<div class="stat"><span>${lbl}</span><b>${Math.round(v)}</b><i class="bar ${c}"><i style="width:${cl(v, 0, 100)}%"></i></i></div>`;
  function stats() {
    const el = $('#stats');
    if (!S || !S.st) { el.innerHTML = '<p class="vide">Crée ton personnage pour commencer.</p>'; $('#perso').textContent = ''; return; }
    const t = S.st, h = EG.home(S);
    $('#perso').textContent = S.perso.prenom + ' · ' + S.age + ' ans · ' + S.annee + '-' + (S.annee + 1) + ' · originaire de ' + h.v;
    const money = S.phase === 'carriere' || S.phase === 'fin' || S.job ? ['Épargne', EG.eur(S.epargne + S.argent)] : ['Argent', EG.eur(S.argent)];
    el.innerHTML = meter('Niveau', t.niv) + meter('Motivation', t.mot) + meter('Énergie', t.nrj, t.nrj < 25 ? 'warn' : '') + meter('Réseau', t.res) + meter('Anglais', t.ang) +
      `<div class="stat money"><span>${money[0]}</span><b>${money[1]}</b></div><div class="stat money ${S.dette > 0 ? 'dette' : ''}"><span>Dette</span><b>${EG.eur(S.dette)}</b></div>`;
  }
  function route() {
    const el = $('#route');
    if (!S || !S.hist) { el.innerHTML = '<div class="route-vide"><b>Ta trajectoire</b><p>Chaque étape de ta vie, du lycée à la retraite, viendra s\'inscrire ici.</p></div>'; return; }
    const items = S.hist.map((h, i) => `<li class="st ${h.type} ${i === S.hist.length - 1 ? 'now' : ''}"><span class="dot"></span><div><small>${h.an} · ${h.age} ans</small><b>${esc(h.titre)}</b><em>${esc(h.sous || '')}</em></div></li>`).join('');
    const niv = EG.nivMax(S);
    el.innerHTML = `<div class="route-tete"><b>Ta trajectoire</b><span>${esc(EG.NIV_LABEL[niv] || 'Lycéen(ne)')}${S.dipl.length ? ' · ' + S.dipl.length + ' diplôme' + (S.dipl.length > 1 ? 's' : '') : ''}</span></div><ol class="ligne">${items}</ol>`;
    const now = el.querySelector('.now'); if (now && window.innerWidth < 900) now.scrollIntoView({ block: 'nearest', inline: 'center' });
  }
  function journal() {
    $('#journal').innerHTML = S && S.log && S.log.length ? S.log.slice(0, 80).map(l => `<li><small>${l.an}</small> ${esc(l.t)}</li>`).join('') : '<li>Rien pour l\'instant.</li>';
  }
  function eventCard() {
    if (!S.ev) return '';
    return `<div class="evt"><b>Événement</b><p>${esc(S.ev.t)}</p><div class="opts">${S.ev.o.map((o, i) => `<button class="opt ${S.ev.choisi === o ? 'on' : ''}" data-a="ev" data-i="${i}" ${EG.optionPossible(S, o) ? '' : 'disabled title="Pas assez d\'argent"'}>${esc(o.l)}</button>`).join('')}</div></div>`;
  }
  function stepper(k, lbl, d, dis) {
    const v = U.y.pts[k];
    return `<div class="pt ${dis ? 'dis' : ''}"><div><b>${lbl}</b><small>${d}</small></div><div class="stp"><button data-a="pt" data-k="${k}" data-d="-1" ${dis || v <= 0 ? 'disabled' : ''} aria-label="moins">−</button><output>${v}</output><button data-a="pt" data-k="${k}" data-d="1" ${dis || v >= 10 || reste() <= 0 ? 'disabled' : ''} aria-label="plus">+</button></div></div>`;
  }
  const reste = () => 10 - U.y.pts.trav - U.y.pts.job - U.y.pts.eng - U.y.pts.repos;
  function allocation(jobOk, w) {
    const p = U.y.pts;
    return `<div class="alloc"><div class="alloc-t"><b>Ton temps cette année</b><span class="${reste() ? 'rest' : 'ok'}">${reste() ? reste() + ' point' + (reste() > 1 ? 's' : '') + ' à placer' : 'Tout est réparti'}</span></div>
      ${stepper('trav', 'Travail personnel', 'Charge attendue ≈ ' + Math.round(w) + ' points')}
      ${stepper('job', 'Job étudiant', jobOk ? '≈ 4 h 30 / semaine par point, payé au SMIC' : (jobOk === false ? 'Pas avant 16 ans' : 'Impossible en alternance'), !jobOk)}
      ${stepper('eng', 'Activités et engagement', 'Réseau, dossier, bien-être')}
      <label class="act">Activité : <select data-c="act">${EG.ACTIVITES.map(a => `<option value="${a.id}" ${p.act === a.id ? 'selected' : ''}>${a.n}</option>`).join('')}</select></label>
      ${stepper('repos', 'Repos et loisirs', "Recharge l'énergie")}</div>`;
  }

  // ---------- Création ----------
  function defautCr() {
    return { prenom: 'Camille', region: 'IDF', dep: '93', ville: 'Saint-Denis', quartier: 'resid', pcs: 'employe', rev: 2, dipl: 2, fratrie: 2, mono: false, talent: Math.round(R.n(0, 8)) };
  }
  function nivBase(c) { const p = EG.PCS.find(x => x.id === c.pcs), d = EG.DIPL_PARENTS[c.dipl]; return Math.round(cl(52 + p.cult * 0.6 + d.c * 0.6 + { centre: 3, resid: 1, qpv: -4, rural: -1 }[c.quartier] + c.talent, 20, 92)); }
  function vCreation() {
    const c = U.cr || (U.cr = defautCr());
    const deps = EG.DEPS.filter(d => d.r === c.region), dep = EG.depByCode(c.dep) || deps[0];
    const tmp = EG.newState(Object.assign({}, c, { niv: nivBase(c) }));
    const opt = (arr, val, f = x => [x.id, x.n]) => arr.map(x => { const [v, l] = f(x); return `<option value="${esc(v)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(l)}</option>`; }).join('');
    return `<div class="crea"><form class="carte form" id="fcrea" onsubmit="return false">
      <h2>Ton personnage</h2><p class="lead">Tout se joue en France. D'où pars-tu, et avec quels moyens ?</p>
      <label>Prénom<input id="c-prenom" data-c="prenom" value="${esc(c.prenom)}" maxlength="24" autocomplete="off"></label>
      <div class="g2"><label>Région<select data-c="region">${opt(EG.REGIONS, c.region)}</select></label>
      <label>Département<select data-c="dep">${opt(deps, dep.c, d => [d.c, d.c + ' — ' + d.n])}</select></label></div>
      <div class="g2"><label>Ville<select data-c="ville">${opt(dep.v, c.ville, v => [v.n, v.n])}</select></label>
      <label>Quartier<select data-c="quartier">${opt(EG.QUARTIERS, c.quartier)}</select></label></div>
      <h3>Ta famille</h3>
      <label>Profession du parent référent<select data-c="pcs">${opt(EG.PCS, c.pcs)}</select></label>
      <div class="g2"><label>Revenus du foyer<select data-c="rev">${opt(EG.REVENUS.map((r, i) => ({ id: i, n: r.n })), c.rev)}</select></label>
      <label>Diplôme le plus élevé des parents<select data-c="dipl">${opt(EG.DIPL_PARENTS.map((r, i) => ({ id: i, n: r.n })), c.dipl)}</select></label></div>
      <div class="g2"><label>Enfants dans la famille<select data-c="fratrie">${opt([1, 2, 3, 4].map(x => ({ id: x, n: x === 4 ? '4 ou plus' : x === 1 ? 'Enfant unique' : x + ' enfants' })), c.fratrie)}</select></label>
      <label class="chk"><input type="checkbox" data-c="mono" ${c.mono ? 'checked' : ''}> Famille monoparentale</label></div>
    </form>
    <div class="carte apercu"><h2>Dossier de départ</h2>
      <div class="big"><span>Niveau scolaire en fin de 3e</span><b class="note">${nivBase(c)}<small>/100</small></b><button class="lien" data-a="talent">Relancer le niveau</button></div>
      <dl>
        <dt>Bourse sur critères sociaux</dt><dd>${EG.echLabel(tmp.perso.ech)}${tmp.perso.ech >= 0 ? ' · ' + EG.eur(EG.BOURSE[tmp.perso.ech]) + '/an' : ''}</dd>
        <dt>Aide familiale possible</dt><dd>${EG.eur(tmp.perso.aide)} / mois</dd>
        <dt>Épargne familiale pour tes études</dt><dd>${EG.eur(tmp.perso.cap)}</dd>
        <dt>Réseau familial</dt><dd>${tmp.st.res}/100</dd><dt>Connaissance du supérieur</dt><dd>${tmp.st.cult}/100</dd>
      </dl>
      <p class="note-bas">Montants indicatifs (barème des bourses 2025-2026 arrondi). Ton origine joue sur ton lycée, tes chances, ton budget et ton réseau.</p>
      <button class="go" data-a="creer">Commencer en seconde, rentrée 2026</button></div></div>`;
  }

  // ---------- Lycée ----------
  function vLyceeChoix() {
    const ops = EG.lyceeOptions(S);
    U.bacpro = U.bacpro || EG.BACPRO.find(b => !b.agri).id;
    return `<div class="carte"><h2>Choisis ton lycée</h2><p class="lead">Ton dossier de troisième (niveau ${S.st.niv}/100) et ton adresse décident des lycées possibles. Le prestige du lycée pèse sur tes notes (plus sévères) mais aussi sur tes dossiers du supérieur.</p>
      <label class="inline">Spécialité si tu choisis la voie professionnelle : <select data-c="bacpro">${EG.BACPRO.map(b => `<option value="${b.id}" ${U.bacpro === b.id ? 'selected' : ''}>${esc(b.n)}${b.agri ? ' (lycée agricole)' : ''}</option>`).join('')}</select></label>
      <div class="liste">${ops.map((o, i) => `<div class="item ${o.dispo ? '' : 'off'}"><div class="item-t"><b>${esc(o.n)}</b><span>${o.reel ? chip('Lycée réputé', 'b') : ''}${o.voies.map(v => chip({ gen: 'Général', techno: 'Technologique', pro: 'Professionnel' }[v])).join('')}${o.frais ? chip(EG.eur(o.frais) + '/an') : ''}</span></div>
        <div class="presl"><span>Prestige</span><i class="bar"><i style="width:${o.pres}%"></i></i><b>${o.pres}</b></div>
        ${o.dispo ? `<div class="btns">${o.voies.includes('gen') || o.voies.includes('techno') ? `<button data-a="lycee" data-i="${i}">Entrer en seconde</button>` : ''}${o.voies.includes('pro') ? `<button class="sec" data-a="lycee" data-i="${i}" data-pro="1">Bac pro : ${esc(EG.BACPRO.find(b => b.id === U.bacpro).n)}</button>` : ''}</div>` : `<p class="why">${esc(o.why)}</p>`}</div>`).join('')}</div></div>`;
  }
  function initY(key, base) { if (U.yKey !== key) { U.yKey = key; U.y = base; U.bilan = null; } }
  function vLycee() {
    const ly = S.ly, an = ly.an;
    initY('ly' + S.annee, { pts: { trav: 4, job: 0, eng: 2, repos: 4, act: 'sport' } });
    if (U.bilan) return vBilanLycee();
    const titre = EG.LY_ANNEES[an - 1] + (ly.voie === 'pro' ? ' professionnelle' : ly.voie === 'techno' ? ' technologique ' + ly.serie : ly.voie === 'gen' && an > 1 ? ' générale' : '');
    const spes = ly.voie === 'gen' && an >= 2 ? (an === 3 ? ly.spesT : ly.spes).map(s => chip(EG.SPES.find(x => x.id === s).n)).join('') + ly.opts.map(o => chip(EG.OPTIONS_TLE.find(x => x.id === o).n, 'b')).join('') : '';
    const w = ly.voie === 'pro' ? 3.5 : 4 + (ly.pres - 55) / 20;
    return `<div class="carte annee"><div class="an-t"><div><small>${S.annee}-${S.annee + 1} · ${esc(ly.n)}</small><h2>${esc(titre)}</h2><div class="chips">${spes}${ly.voie === 'pro' ? chip(EG.BACPRO.find(b => b.id === ly.bacpro).n) : ''}</div></div>${ly.notes.seconde != null ? `<div class="notes-prec">${['seconde', 'premiere', 'terminale'].filter(k => ly.notes[k] != null).map(k => `<span>${k === 'premiere' ? '1re' : k === 'seconde' ? '2de' : 'Tle'} <b class="note">${nf(ly.notes[k])}</b></span>`).join('')}</div>` : ''}</div>
      ${an === 3 ? '<p class="info">En terminale, tu formuleras tes vœux sur la plateforme d\'admission post-bac (janvier à mars) avant de passer le bac en juin.</p>' : an === 2 && ly.voie !== 'pro' ? '<p class="info">Fin de première : épreuves anticipées de français (écrit et oral) et, nouveauté 2026, épreuve anticipée de mathématiques.</p>' : ''}
      <div class="cols">${allocation(S.age >= 16, w)}<div>${eventCard()}</div></div>
      <button class="go" data-a="annee-ly" ${reste() !== 0 || (S.ev && !S.ev.choisi) ? 'disabled' : ''}>${reste() !== 0 ? 'Répartis tous tes points' : S.ev && !S.ev.choisi ? 'Réponds à l\'événement' : 'Vivre cette année'}</button></div>`;
  }
  function vBilanLycee() {
    const b = U.bilan, ly = S.ly;
    return `<div class="carte bilan"><small>Bilan de ${EG.LY_ANNEES[b.an - 1].toLowerCase()}</small><div class="bilan-note"><span>Moyenne générale</span><b class="note grand">${nf(b.note)}</b><small>/20</small></div>
      ${b.details.length ? `<table class="tab"><tbody>${b.details.map(d => `<tr><td>${esc(d[0])}</td><td class="num">${typeof d[1] === 'number' ? nf(d[1]) + '/20' : esc(d[1])}</td></tr>`).join('')}</tbody></table>` : ''}
      ${b.gain ? `<p>Ton job t'a rapporté ${EG.eur(b.gain)} cette année.</p>` : ''}
      <p class="avis">${b.note >= 16 ? 'Félicitations du conseil de classe.' : b.note >= 14 ? 'Compliments du conseil de classe.' : b.note >= 12 ? 'Encouragements.' : b.note >= 10 ? 'Peut mieux faire.' : 'Avertissement travail : attention.'}</p>
      <button class="go" data-a="suite-ly">${b.an === 3 ? 'Ouvrir la plateforme de vœux' : b.an === 1 && ly.voie !== 'pro' ? 'Choisir mon orientation' : 'Passer à l\'année suivante'}</button></div>`;
  }
  function vOrientation() {
    const ly = S.ly, avis = EG.avisConseil(S);
    U.spes = U.spes || [];
    const spesDispo = EG.SPES.filter(s => !s.agri || ly.agri);
    const technoOk = ly.voies.includes('techno');
    return `<div class="carte"><h2>Orientation de fin de seconde</h2><p class="lead">Moyenne de seconde : <b class="note">${nf(ly.notes.seconde)}</b>. Avis du conseil de classe pour la voie générale : <b>${{ favorable: 'favorable', reserve: 'réservé', defavorable: 'défavorable (tu peux faire appel)' }[avis]}</b>.</p>
      <div class="cols"><div><h3>Voie générale : 3 spécialités</h3><div class="grille-chk">${spesDispo.map(s => `<label class="chk"><input type="checkbox" data-c="spe" value="${s.id}" ${U.spes.includes(s.id) ? 'checked' : ''} ${!U.spes.includes(s.id) && U.spes.length >= 3 ? 'disabled' : ''}> ${esc(s.n)}</label>`).join('')}</div>
      <button class="go" data-a="orient-gen" ${U.spes.length === 3 ? '' : 'disabled'}>Entrer en première générale</button></div>
      <div><h3>Voie technologique</h3>${technoOk ? EG.SERIES.filter(s => !s.agri || ly.agri).map(s => `<button class="opt bloc" data-a="orient-techno" data-s="${s.id}"><b>${esc(s.n.split(' — ')[0])}</b> ${esc(s.n.split(' — ')[1])}</button>`).join('') : '<p class="why">Ce lycée ne propose que la voie générale.</p>'}</div></div></div>`;
  }
  function vTerminale() {
    const ly = S.ly; U.spesT = U.spesT || []; U.opts = U.opts || [];
    const gardeMaths = U.spesT.includes('maths');
    return `<div class="carte"><h2>Passage en terminale</h2><p class="lead">Moyenne de première : <b class="note">${nf(ly.notes.premiere)}</b>. Garde 2 spécialités sur 3 et choisis jusqu'à 2 options. Ces choix comptent pour tes vœux : maths pour les prépas scientifiques et économiques, SVT et physique-chimie pour la santé…</p>
      <h3>Spécialités conservées</h3><div class="grille-chk">${ly.spes.map(s => `<label class="chk"><input type="checkbox" data-c="speT" value="${s}" ${U.spesT.includes(s) ? 'checked' : ''} ${!U.spesT.includes(s) && U.spesT.length >= 2 ? 'disabled' : ''}> ${esc(EG.SPES.find(x => x.id === s).n)}</label>`).join('')}</div>
      <h3>Options</h3><div class="grille-chk">${EG.OPTIONS_TLE.map(o => { const ok = (!o.need || gardeMaths) && (!o.noneed || !gardeMaths); return `<label class="chk ${ok ? '' : 'off'}"><input type="checkbox" data-c="optT" value="${o.id}" ${U.opts.includes(o.id) && ok ? 'checked' : ''} ${ok ? '' : 'disabled'}> ${esc(o.n)}</label>`; }).join('')}</div>
      <button class="go" data-a="terminale" ${U.spesT.length === 2 ? '' : 'disabled'}>Entrer en terminale</button></div>`;
  }

  // ---------- Parcoursup ----------
  const TYPES = [['', 'Tous les types'], ['licence', 'Licences universitaires'], ['sante', 'PASS et L.AS (santé)'], ['but', 'BUT (IUT)'], ['bts', 'BTS / BTSA'], ['cpge', 'Classes préparatoires'], ['inge', "Écoles d'ingénieurs"], ['com', 'Écoles de commerce et bachelors'], ['iep', 'Sciences Po / IEP'], ['licsel', 'Licences sélectives, doubles licences'], ['para', 'Infirmier et paramédical'], ['social', 'Travail social'], ['arts', 'Art, design, architecture, cinéma'], ['vet', 'Vétérinaire'], ['dcg', 'Comptabilité (DCG)']];
  const typeMatch = (f, t) => !t || ({ sante: ['pass', 'las'], inge: ['inge5', 'prepaINP'], com: ['com5', 'bba'], para: ['ifsi', 'para'], arts: ['art', 'dnmade', 'archi', 'cine', 'musique', 'theatre'] }[t] || [t]).includes(f.k);
  function formCard(f, inV) {
    const ch = EG.chanceLabel(S, f), fit = EG.fit(S, f.p);
    const fr = EG.fraisFormation(S, f);
    return `<div class="fcard"><div class="fc-t">${chip(EG.KIND_LABEL[f.k] || f.k, 'b')}<b>${esc(f.n)}</b></div><div class="fc-e">${esc(f.e)} · ${esc(f.v)} (${f.dep})</div>
      <div class="fc-m"><span>Taux d'accès <b>${f.acc} %</b></span><span>${f.dur} an${f.dur > 1 ? 's' : ''}</span><span>${fr ? EG.eur(fr) + '/an' : 'Gratuit'}</span><span>Profil <b class="${fit >= 2 ? 'ok' : fit >= -1 ? 'mid' : 'bad'}">${fit >= 2 ? 'adapté' : fit >= -1 ? 'correct' : 'peu adapté'}</b></span><span>Chances <b class="${ch[1]}">${ch[0]}</b></span></div>
      <button class="${inV ? 'sec' : ''}" data-a="${inV ? 'unvoeu' : 'voeu'}" data-id="${esc(f.id)}" ${!inV && S.ps.voeux.length >= 10 ? 'disabled' : ''}>${inV ? 'Retirer' : 'Ajouter à mes vœux'}</button></div>`;
  }
  function vParcoursup() {
    const ps = S.ps, h = EG.home(S), F = U.ps;
    const q = F.q.trim().toLowerCase();
    let list = EG.CAT.filter(f => typeMatch(f, F.type) && (F.reg === 'tout' || (F.reg === 'moi' ? f.r === h.r : f.r === F.reg)) && (!q || (f.n + ' ' + f.e + ' ' + f.v).toLowerCase().includes(q)));
    if (F.tri === 'fit') { const CH = { ok: 6, ok2: 5, mid: 4, low: 2, bad: 0 }; list = list.map(f => [f, EG.fit(S, f.p) * 3 + (CH[EG.chanceLabel(S, f)[1]] || 0) * 1.5 + f.pres / 15]).sort((a, b) => b[1] - a[1]).map(x => x[0]); }
    else if (F.tri === 'acc') list.sort((a, b) => a.acc - b.acc); else if (F.tri === 'acc2') list.sort((a, b) => b.acc - a.acc); else list.sort((a, b) => b.pres - a.pres);
    const per = 16, pages = Math.max(1, Math.ceil(list.length / per)); F.page = Math.min(F.page, pages - 1);
    const vx = ps.voeux.map(id => EG.CATI[id]).filter(Boolean);
    const ly = S.ly;
    return `<div class="ps"><div class="carte"><h2>${ps.reorient ? 'Réorientation : nouveaux vœux' : 'Plateforme de vœux post-bac'}</h2><p class="lead">${EG.CAT.length.toLocaleString('fr-FR')} formations réelles en France. Tu peux formuler jusqu'à 10 vœux, sans les classer. Ton dossier : moyenne de première ${nf(ly.notes.premiere)}, de terminale ${nf(ly.notes.terminale)}, lycée de prestige ${ly.pres}${S.perso.ech >= 0 ? ', boursier(e)' : ''}.</p>
      <div class="filtres"><input type="search" placeholder="Chercher : informatique, Lyon, Sorbonne, infirmier…" value="${esc(F.q)}" data-c="psq" id="psq">
      <select data-c="pstype">${TYPES.map(t => `<option value="${t[0]}" ${F.type === t[0] ? 'selected' : ''}>${t[1]}</option>`).join('')}</select>
      <select data-c="psreg"><option value="moi" ${F.reg === 'moi' ? 'selected' : ''}>Ma région</option><option value="tout" ${F.reg === 'tout' ? 'selected' : ''}>Toute la France</option>${EG.REGIONS.map(r => `<option value="${r.id}" ${F.reg === r.id ? 'selected' : ''}>${esc(r.n)}</option>`).join('')}</select>
      <select data-c="pstri"><option value="fit" ${F.tri === 'fit' ? 'selected' : ''}>Adaptées à mon profil</option><option value="pres" ${F.tri === 'pres' ? 'selected' : ''}>Les plus prestigieuses</option><option value="acc" ${F.tri === 'acc' ? 'selected' : ''}>Les plus sélectives</option><option value="acc2" ${F.tri === 'acc2' ? 'selected' : ''}>Les moins sélectives</option></select></div>
      <p class="compte">${list.length.toLocaleString('fr-FR')} formation${list.length > 1 ? 's' : ''}</p>
      <div class="fgrid">${list.slice(F.page * per, F.page * per + per).map(f => formCard(f, ps.voeux.includes(f.id))).join('') || '<p class="vide">Aucune formation ne correspond.</p>'}</div>
      <div class="pager"><button class="sec" data-a="pspage" data-d="-1" ${F.page <= 0 ? 'disabled' : ''}>Précédent</button><span>Page ${F.page + 1} / ${pages}</span><button class="sec" data-a="pspage" data-d="1" ${F.page >= pages - 1 ? 'disabled' : ''}>Suivant</button></div></div>
      <aside class="carte voeux"><h3>Mes vœux <span>${vx.length}/10</span></h3>${vx.length ? `<ol>${vx.map(f => `<li><b>${esc(f.n)}</b><small>${esc(f.e)} · ${esc(f.v)}</small><button class="x" data-a="unvoeu" data-id="${esc(f.id)}" aria-label="Retirer">×</button></li>`).join('')}</ol>` : '<p class="vide">Ajoute des formations depuis la liste.</p>'}
      <h3>Projets de formation motivés</h3>${[[0, 'Bâclés', 'aucun effort'], [2, 'Soignés', '−4 énergie'], [4, 'Très travaillés', '−8 énergie']].map(o => `<label class="chk"><input type="radio" name="lettre" data-c="lettre" value="${o[0]}" ${ps.lettre === o[0] ? 'checked' : ''}> ${o[1]} <small>${o[2]}</small></label>`).join('')}
      <button class="go" data-a="valider-voeux" ${vx.length ? '' : 'disabled'}>${ps.reorient ? 'Confirmer mes vœux' : 'Confirmer mes vœux et passer le bac'}</button></aside></div>`;
  }
  function vPSResultats() {
    const ps = S.ps, ly = S.ly, bac = ly.bac;
    const bacCard = !ps.reorient ? `<div class="carte bilan"><small>Baccalauréat ${S.annee + 1}</small><div class="bilan-note"><span>${esc(bac.mention)}</span><b class="note grand">${nf(bac.note)}</b><small>/20</small></div>
      <details><summary>Détail des notes</summary><table class="tab"><tbody><tr><td>Contrôle continu (40 %)</td><td class="num">${nf(bac.cc)}</td></tr>${bac.ep.map(e => `<tr><td>${esc(e[0])}</td><td class="num">${nf(e[1])}</td></tr>`).join('')}</tbody></table></details></div>` : '';
    if (!ps.reorient && !bac.ok) return bacCard + `<div class="carte"><h2>Bac non obtenu</h2><p>Tes admissions sont annulées : elles étaient conditionnées à l'obtention du bac.</p><div class="btns"><button data-a="redoubler-tle">Redoubler la terminale</button><button class="sec" data-a="vie-active">Entrer dans la vie active sans le bac</button></div></div>`;
    const lbl = { oui: ['Proposition d\'admission', 'ok'], ouisi: ['Oui-si (avec remise à niveau)', 'ok2'], attente: ['En liste d\'attente', 'mid'], non: ['Refusé', 'bad'] };
    const anyOui = ps.res.some(r => r.st === 'oui' || r.st === 'ouisi'), anyAtt = ps.res.some(r => r.st === 'attente');
    return bacCard + `<div class="carte"><h2>Réponses des formations — ${ps.tour === 1 ? 'début juin' : ps.tour === 2 ? 'mi-juin' : ps.tour === 3 ? 'début juillet' : 'mi-juillet'}</h2>
      <p class="lead">Accepter une proposition est définitif. Tu peux aussi attendre que des places se libèrent dans les listes d'attente.</p>
      <div class="liste">${ps.res.map(r => { const f = EG.CATI[r.id]; const l = lbl[r.st]; return `<div class="item res-${l[1]}"><div class="item-t"><b>${esc(f.n)}</b><span class="statut ${l[1]}">${l[0]}${r.st === 'attente' ? ' · rang ' + r.rang : ''}</span></div><div class="fc-e">${esc(f.e)} · ${esc(f.v)}</div>${r.st === 'oui' || r.st === 'ouisi' ? `<div class="btns"><button data-a="accepter" data-id="${esc(f.id)}">Accepter définitivement</button></div>` : ''}</div>`; }).join('')}</div>
      <div class="btns">${anyAtt && ps.tour < 4 ? '<button class="sec" data-a="ps-attendre">Attendre la suite de la phase principale</button>' : ''}${!anyOui && (!anyAtt || ps.tour >= 2) ? '<button class="sec" data-a="ps-compl">Phase complémentaire</button>' : ''}<button class="sec" data-a="vie-active">Entrer dans la vie active</button></div></div>
      ${U.compl ? `<div class="carte"><h3>Phase complémentaire : formations avec des places vacantes</h3><div class="fgrid">${U.compl.map(f => `<div class="fcard"><div class="fc-t">${chip(EG.KIND_LABEL[f.k], 'b')}<b>${esc(f.n)}</b></div><div class="fc-e">${esc(f.e)} · ${esc(f.v)}</div><button data-a="accepter" data-id="${esc(f.id)}">Accepter cette place</button></div>`).join('')}</div></div>` : ''}`;
  }

  // ---------- Supérieur ----------
  function vEtudes() {
    const c = S.cur, f = c.f, cfg = EG.configAnnee(S);
    const logs = EG.logementOptions(S);
    initY('sup' + S.annee + f.id + c.an, { pts: { trav: Math.min(9, Math.round(cfg.w)), job: 0, eng: 1, repos: 0, act: 'asso' }, logement: c.logement && logs.some(l => l.id === c.logement) ? c.logement : logs[0].id, alt: false, choix: null, pret: 0 });
    if (U.y.pts.repos === 0) U.y.pts.repos = Math.max(0, 10 - U.y.pts.trav - U.y.pts.eng);
    if (U.bilan) return vBilanSup();
    const ch = EG.choixAnnee(S), altP = EG.peutAlternance(S) || (ch && ch.id === 'm2');
    const sel = Object.assign({}, U.y, { pts: U.y.pts, job: U.y.alt ? 0 : U.y.pts.job, altOK: U.y.alt && altP, erasmus: ch && ch.id === 'erasmus' && U.y.choix === 0 });
    const b = EG.budget(S, sel);
    const capEtat = Math.max(0, 20000 - (S.perso.pretTotal || 0)), capBanque = S.perso.rev >= 3 ? 40000 : 0;
    const prets = [0, 3000, 6000, 10000, 15000, 25000].filter(x => x <= capEtat + capBanque - (S.perso.pretTotal > 20000 ? S.perso.pretTotal - 20000 : 0));
    const annee = c.an + (f.k === 'med' ? 1 : 0);
    return `<div class="carte annee"><div class="an-t"><div><small>${S.annee}-${S.annee + 1} · ${esc(f.e)} · ${esc(f.v)}</small><h2>${esc(f.n)}</h2><div class="chips">${chip(f.k === 'med' ? annee + 'e année de médecine' : 'Année ' + c.an + ' sur ' + f.dur, 'b')}${c.choix.majeure ? chip(c.choix.majeure) : ''}${c.choix.parcours ? chip('Parcours ' + c.choix.parcours) : ''}${c.choix.classe ? chip('Classe ' + c.choix.classe) : ''}${f.paie ? chip('Rémunéré ' + EG.eur(f.paie) + '/mois') : ''}</div></div>
      ${c.notes.length ? `<div class="notes-prec">${c.notes.map((n, i) => `<span>A${c.start + i} <b class="note">${nf(n)}</b></span>`).join('')}</div>` : ''}</div>
      ${ch ? `<div class="choix"><b>${esc(ch.q)}</b><div class="opts">${ch.o.map((o, i) => `<button class="opt ${U.y.choix === i ? 'on' : ''}" data-a="choixan" data-i="${i}">${esc(o.l)}</button>`).join('')}</div></div>` : ''}
      <div class="cols">${allocation(!U.y.alt ? true : null, cfg.w)}<div>${eventCard()}
        <div class="logt"><b>Logement</b>${logs.map(l => `<label class="chk"><input type="radio" name="lg" data-c="logement" value="${l.id}" ${U.y.logement === l.id ? 'checked' : ''}> ${esc(l.n)} <small>${l.loyer ? EG.eur(l.loyer) + '/mois · ' : ''}${esc(l.d)}</small></label>`).join('')}</div>
        ${EG.peutAlternance(S) ? `<label class="chk alt"><input type="checkbox" data-c="alt" ${U.y.alt ? 'checked' : ''}> Faire cette année en alternance (salaire, frais payés, réseau) — il faut trouver une entreprise</label>` : ''}
      </div></div>
      <div class="budget"><div><h3>Budget de l'année</h3><table class="tab"><tbody>${b.rev.map(r => `<tr><td>${esc(r[0])}</td><td class="num plus">+${EG.eur(r[1])}</td></tr>`).join('')}${b.dep.map(r => `<tr><td>${esc(r[0])}</td><td class="num">−${EG.eur(r[1])}</td></tr>`).join('')}<tr class="tot"><td>Solde sur l'année</td><td class="num ${b.solde < 0 ? 'neg' : 'plus'}">${EG.eur(b.solde)}</td></tr></tbody></table></div>
        <div class="pret"><p>Argent disponible : <b>${EG.eur(S.argent)}</b>. ${b.solde + S.argent < 0 ? '<span class="neg">Sans prêt, tu finiras à découvert.</span>' : ''}</p>
        <label>Emprunter cette année<select data-c="pret">${prets.map(p => `<option value="${p}" ${U.y.pret === p ? 'selected' : ''}>${p ? EG.eur(p) : 'Pas de prêt'}</option>`).join('')}</select></label>
        <small>Prêt étudiant garanti par l'État jusqu'à 20 000 €${capBanque ? ', puis prêt bancaire avec caution parentale' : ''}. Remboursement après tes études.</small></div></div>
      <button class="go" data-a="annee-sup" ${reste() !== 0 || (S.ev && !S.ev.choisi) || (ch && U.y.choix == null) ? 'disabled' : ''}>${reste() !== 0 ? 'Répartis tous tes points' : (S.ev && !S.ev.choisi) ? 'Réponds à l\'événement' : (ch && U.y.choix == null) ? 'Fais ton choix pour cette année' : 'Vivre cette année'}</button></div>`;
  }
  function vBilanSup() {
    const b = U.bilan, c = S.cur;
    const ok = b.ok;
    let btns = '';
    if (b.fin) btns = '<button class="go" data-a="vers-sortie">Voir la suite</button>';
    else if (!ok) btns = `<div class="btns">${EG.peutRedoubler(S) ? '<button data-a="redoubler">Redoubler l\'année</button>' : ''}<button class="sec" data-a="abandon">Me réorienter ou arrêter</button></div>`;
    else if (b.santeTentative && c.f.k === 'las') btns = '<div class="btns"><button data-a="tenter-sante">Candidater en santé (médecine, pharmacie…)</button><button class="sec" data-a="suite-sup">Continuer ma licence</button></div>';
    else btns = '<button class="go" data-a="suite-sup">Année suivante</button>';
    return `<div class="carte bilan"><small>Bilan de l'année — ${esc(c.f.n)}</small><div class="bilan-note"><span>${ok ? 'Année validée' : 'Année non validée'}</span><b class="note grand ${ok ? '' : 'rate'}">${nf(b.note)}</b><small>/20</small></div>
      ${b.lignes.length ? `<ul class="lignes">${b.lignes.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
      <p>Solde financier de l'année : <b class="${b.budget.solde < 0 ? 'neg' : 'plus'}">${EG.eur(b.budget.solde)}</b>.</p>${c.f.k === 'cpge' ? '<p class="info">En prépa, les notes sont volontairement sévères : 8 à 10 de moyenne est un résultat honorable.</p>' : ''}
      ${!ok && c.f.k === 'pass' ? '<p class="info">Le redoublement est impossible en PASS : il faut se réorienter.</p>' : ''}
      ${btns}</div>`;
  }

  // ---------- Débouchés ----------
  function vSortie() {
    const so = S.sortie;
    if (!so) { S.sortie = EG.genSorties(S); return vSortie(); }
    if (so.mode === 'edn') return vEDN();
    if (so.mode === 'auto') return `<div class="carte"><h2>${esc(so.titre)}</h2><p class="lead">${esc(so.intro)}</p>${so.groups.filter(g => g.items.length).map(g => `<h3>${esc(g.t)}</h3><div class="liste">${g.items.map((it, i) => `<div class="item"><div class="item-t"><b>${esc(it.label)}</b></div><div class="fc-e">${esc(it.sous || '')}</div><div class="btns"><button data-a="sortie-auto" data-g="${esc(g.t)}" data-i="${i}">Choisir</button></div></div>`).join('')}</div>`).join('')}</div>`;
    if (so.res) {
      const adm = so.res.filter(r => r.ok), ref = so.res.filter(r => !r.ok);
      return `<div class="carte"><h2>Résultats de tes candidatures</h2>${adm.length ? `<p class="lead">${adm.length} réponse${adm.length > 1 ? 's' : ''} positive${adm.length > 1 ? 's' : ''}. Choisis ta voie.</p><div class="liste">${adm.map((r, i) => `<div class="item res-ok"><div class="item-t"><b>${esc(r.label)}</b><span class="statut ok">Admis(e)</span></div><div class="fc-e">${esc(r.sous)}</div><div class="btns"><button data-a="sortie-res" data-i="${so.res.indexOf(r)}">Choisir</button></div></div>`).join('')}</div>` : '<p class="lead">Aucune réponse positive cette fois.</p>'}
        ${ref.length ? `<details><summary>${ref.length} refus</summary><ul class="lignes">${ref.map(r => `<li>${esc(r.label)}</li>`).join('')}</ul></details>` : ''}
        <h3>Autres choix</h3><div class="liste">${so.groups.find(g => g.t === 'Autres choix').items.map((it, i) => `<div class="item"><div class="item-t"><b>${esc(it.label)}</b></div><div class="fc-e">${esc(it.sous)}</div><div class="btns"><button class="sec" data-a="sortie-autre" data-i="${i}">Choisir</button></div></div>`).join('')}</div></div>`;
    }
    const h = EG.home(S);
    return `<div class="carte"><h2>${esc(so.titre)}</h2><p class="lead">${esc(so.intro)} Diplôme le plus élevé : <b>${esc(EG.NIV_LABEL[EG.nivMax(S)])}</b>${S.dipl.length ? ' — ' + esc(S.dipl[S.dipl.length - 1].n) : ''}.</p>
      ${so.groups.map(g => {
      if (g.t === 'Autres choix') return `<h3>${esc(g.t)}</h3><div class="liste">${g.items.map((it, i) => `<div class="item"><div class="item-t"><b>${esc(it.label)}</b></div><div class="fc-e">${esc(it.sous)}</div><div class="btns"><button class="sec" data-a="sortie-autre" data-i="${i}">Choisir</button></div></div>`).join('')}</div>`;
      const q = (U.filt[g.t] || '').toLowerCase(), reg = U.filt[g.t + '#r'];
      let its = g.items.filter(it => (!q || (it.label + ' ' + it.sous).toLowerCase().includes(q)) && (!reg || !it.f || it.f.r === h.r || it.f.dep === '75'));
      its.sort((a, b) => U.sel.has(b.id) - U.sel.has(a.id));
      const n = U.more[g.t] || 8;
      return `<details class="grp" ${g.items.length < 40 || q ? 'open' : ''}><summary><b>${esc(g.t)}</b> <span>${g.items.length}</span></summary>${g.items.length > 10 ? `<div class="filtres"><input type="search" placeholder="Filtrer…" value="${esc(U.filt[g.t] || '')}" data-c="filt" data-g="${esc(g.t)}"><label class="chk"><input type="checkbox" data-c="filtr" data-g="${esc(g.t)}" ${reg ? 'checked' : ''}> Ma région et Paris</label></div>` : ''}
        <div class="liste">${its.slice(0, n).map(it => `<label class="item cand ${U.sel.has(it.id) ? 'on' : ''}"><input type="checkbox" data-c="cand" value="${esc(it.id)}" ${U.sel.has(it.id) ? 'checked' : ''} ${!U.sel.has(it.id) && U.sel.size >= 12 ? 'disabled' : ''}><div><div class="item-t"><b>${esc(it.label)}</b><span class="ch ${it.chance > 0.6 ? 'ok' : it.chance > 0.35 ? 'mid' : 'bad'}">${Math.round(it.chance * 100)} %</span></div><div class="fc-e">${esc(it.sous)}${it.f ? ' · accès ' + it.f.acc + ' %' : ''}</div></div></label>`).join('')}</div>
        ${its.length > n ? `<button class="sec" data-a="plus" data-g="${esc(g.t)}">Afficher plus (${its.length - n})</button>` : ''}</details>`;
    }).join('')}
      <div class="envoi"><span>${U.sel.size}/12 candidature${U.sel.size > 1 ? 's' : ''}</span><button class="go" data-a="envoyer" ${U.sel.size ? '' : 'disabled'}>Envoyer mes candidatures</button></div></div>`;
  }
  function vEDN() {
    const so = S.sortie; U.spe = U.spe != null ? U.spe : null; U.chu = U.chu || 'Paris';
    const villes = EG.villesInternat(so.frac);
    const sp = U.spe != null ? EG.SPE_MED[U.spe] : null;
    const villeOk = v => !sp || !v.att || so.frac <= sp.r * 0.75 || sp.r === 1 && so.frac <= 0.7;
    return `<div class="carte"><h2>${esc(so.titre)}</h2><p class="lead">${esc(so.intro)}</p><div class="cols"><div><h3>Spécialité</h3><div class="liste mini">${EG.SPE_MED.map((s, i) => { const ok = so.frac <= s.r; return `<label class="item cand ${U.spe === i ? 'on' : ''} ${ok ? '' : 'off'}"><input type="radio" name="spe" data-c="spe-med" value="${i}" ${U.spe === i ? 'checked' : ''} ${ok ? '' : 'disabled'}><div><div class="item-t"><b>${esc(s.n)}</b><span>${s.dur} ans</span></div><div class="fc-e">${s.r >= 1 ? 'Accessible à tous' : 'Jusqu\'au rang ≈ ' + Math.round(s.r * 9800).toLocaleString('fr-FR')}</div></div></label>`; }).join('')}</div></div>
      <div><h3>Ville d'internat (CHU)</h3><select data-c="chu">${villes.map(v => `<option value="${esc(v.v)}" ${U.chu === v.v ? 'selected' : ''} ${villeOk(v) ? '' : 'disabled'}>${esc(v.v)}${v.att ? ' (très demandée)' : ''}</option>`).join('')}</select>
      <p class="info">L'internat est rémunéré (≈ 2 150 € net/mois avec les gardes). À la fin : thèse d'exercice et diplôme de docteur en médecine.</p>
      <button class="go" data-a="internat" ${sp && villeOk(villes.find(v => v.v === U.chu)) ? '' : 'disabled'}>Valider mon choix</button></div></div></div>`;
  }

  // ---------- Emploi ----------
  function vEmploi() {
    if (!S.offres) { S.offres = EG.genOffres(S); U.selJob = new Set(); U.jf = ''; U.jsec = ''; save(); }
    U.selJob = U.selJob || new Set();
    if (S.candEmploi) {
      const ok = S.candEmploi.filter(o => o.ok);
      return `<div class="carte"><h2>Réponses des employeurs</h2>${ok.length ? `<div class="liste">${ok.map(o => `<div class="item res-ok"><div class="item-t"><b>${esc(o.m.n)}</b><span class="statut ok">Offre d'emploi</span></div><div class="fc-e">${esc(o.emp)} · ${esc(o.v)} · ${EG.eur(o.sal)} brut/an (≈ ${EG.eur(o.sal * EG.NET[o.m.st] / 12)} net/mois)</div><div class="btns"><button data-a="job-ok" data-id="${o.id}">Accepter ce poste</button></div></div>`).join('')}</div>` : '<p class="lead">Aucune réponse positive. Le marché est difficile : élargis tes recherches, développe ton réseau ou reprends une formation.</p>'}
        <div class="btns"><button class="sec" data-a="job-attente">Passer l'année à chercher</button><button class="sec" data-a="job-reprise">Reprendre des études / concours</button></div></div>`;
    }
    const q = (U.jf || '').toLowerCase();
    const secs = [...new Set(S.offres.map(o => o.m.sec))].sort();
    const list = S.offres.filter(o => (!q || (o.m.n + ' ' + o.v + ' ' + o.m.sec).toLowerCase().includes(q)) && (!U.jsec || o.m.sec === U.jsec));
    return `<div class="carte"><h2>Chercher un emploi</h2><p class="lead">${S.offres.length} métiers accessibles avec ton profil (${esc(EG.NIV_LABEL[EG.nivMax(S)])}${S.dipl.length ? ', ' + esc(S.dipl[S.dipl.length - 1].n) : ''}). Envoie jusqu'à 6 candidatures.</p>
      <div class="filtres"><input type="search" placeholder="Filtrer les métiers…" value="${esc(U.jf || '')}" data-c="jf"><select data-c="jsec"><option value="">Tous les secteurs</option>${secs.map(s => `<option ${U.jsec === s ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div>
      <div class="liste">${list.map(o => `<label class="item cand ${U.selJob.has(o.id) ? 'on' : ''}"><input type="checkbox" data-c="job" value="${o.id}" ${U.selJob.has(o.id) ? 'checked' : ''} ${!U.selJob.has(o.id) && U.selJob.size >= 6 ? 'disabled' : ''}><div><div class="item-t"><b>${esc(o.m.n)}</b><span class="ch ${o.chance > 0.6 ? 'ok' : o.chance > 0.35 ? 'mid' : 'bad'}">${Math.round(o.chance * 100)} %</span></div><div class="fc-e">${esc(o.m.sec)} · ${esc(o.emp)} · ${esc(o.v)} · <b>${EG.eur(o.sal)}</b> brut/an · intérêt ${o.m.int}/10 · stress ${o.m.str}/10</div></div></label>`).join('') || '<p class="vide">Aucun métier.</p>'}</div>
      <div class="envoi"><span>${U.selJob.size}/6</span><button class="go" data-a="postuler" ${U.selJob.size ? '' : 'disabled'}>Postuler</button></div></div>`;
  }

  // ---------- Carrière ----------
  function courbe() {
    const p = S.carr.pics; if (p.length < 2) return '';
    const W = 560, H = 120, mx = Math.max(...p.map(x => x.net), 1);
    const pts = p.map((x, i) => [12 + i * (W - 24) / (p.length - 1), H - 14 - (x.net / mx) * (H - 34)]);
    return `<div class="courbe"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Revenu net annuel"><path d="M${pts.map(q => q.join(',')).join(' L')}" fill="none" stroke="currentColor" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M12,${H - 14} L${pts.map(q => q.join(',')).join(' L')} L${pts[pts.length - 1][0]},${H - 14} Z" class="aire"/></svg><div class="courbe-l"><span>${p[0].age} ans</span><span>Revenu net annuel · max ${EG.eur(mx)}</span><span>${p[p.length - 1].age} ans</span></div></div>`;
  }
  function vCarriere() {
    if (U.bilan && U.bilan.car) return vBilanCar();
    const j = S.job, acts = EG.actionsCarriere(S);
    if (!acts.find(a => a.id === U.car.act && !a.off)) U.car.act = acts[0].id;
    const m = j ? EG.metier(j.id) : null;
    const sous = U.car.act === 'cpf' ? `<select data-c="caropt">${EG.CPF.map(c => `<option value="${c[0]}" ${U.car.opt === c[0] ? 'selected' : ''}>${esc(c[1])}</option>`).join('')}</select>` :
      U.car.act === 'demenager' ? `<select data-c="caropt">${['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Nantes', 'Lille', 'Rennes', 'Strasbourg', 'Montpellier', 'Nice', 'Grenoble', EG.home(S).v].filter((v, i, a) => a.indexOf(v) === i).map(v => `<option ${U.car.opt === v ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>` : '';
    return `<div class="carte"><div class="an-t"><div><small>${S.annee} · ${S.age} ans</small><h2>${j ? esc(j.n) : 'Sans emploi'}</h2><div class="chips">${j ? chip(j.emp) + chip(j.v) + chip(m.sec) + chip(j.anc + ' an' + (j.anc > 1 ? 's' : '') + ' dans le poste') : chip('Recherche d\'emploi', 'r')}</div></div>
      ${j ? `<div class="salaire"><span>Salaire</span><b>${EG.eur(j.sal)}</b><small>brut / an · ≈ ${EG.eur(j.sal * EG.NET[j.st] / 12)} net / mois</small></div>` : ''}</div>
      ${j ? `<div class="presl"><span>Évaluation</span><i class="bar"><i style="width:${j.perf}%"></i></i><b>${j.perf}</b></div>` : ''}
      ${courbe()}
      <h3>Ta décision pour l'année</h3><div class="liste actions">${acts.map(a => `<label class="item cand ${U.car.act === a.id ? 'on' : ''} ${a.off ? 'off' : ''}"><input type="radio" name="act" data-c="caract" value="${esc(a.id)}" ${U.car.act === a.id ? 'checked' : ''} ${a.off ? 'disabled' : ''}><div><b>${esc(a.l)}</b><div class="fc-e">${esc(a.d)}</div></div></label>`).join('')}</div>
      ${sous ? `<div class="sous">${sous}</div>` : ''}
      <div class="btns"><button class="go" data-a="annee-car">Vivre cette année</button>${j ? '<button class="sec" data-a="auto5">Avancer de 5 ans (travail serein)</button>' : ''}${S.age >= 60 ? '<button class="sec" data-a="retraite">Prendre ma retraite</button>' : ''}<button class="lien" data-a="fin">Terminer la partie</button></div></div>`;
  }
  function vBilanCar() {
    const b = U.bilan, f = b.fin;
    return `<div class="carte bilan"><small>Bilan ${S.annee - (b.n || 1)}${b.n > 1 ? ' à ' + (S.annee - 1) : ''}</small>
      ${b.lignes.length ? `<ul class="lignes">${b.lignes.map(l => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
      <table class="tab"><tbody><tr><td>Revenu net annuel</td><td class="num plus">${EG.eur(f.net)}</td></tr><tr><td>Impôt sur le revenu</td><td class="num">−${EG.eur(f.imp)}</td></tr><tr><td>Loyer</td><td class="num">−${EG.eur(f.loyer)}</td></tr><tr><td>Dépenses courantes</td><td class="num">−${EG.eur(f.vie)}</td></tr><tr><td>Loisirs et train de vie</td><td class="num">−${EG.eur(f.train)}</td></tr>${f.remb ? `<tr><td>Remboursement d'emprunts</td><td class="num">−${EG.eur(f.remb)}</td></tr>` : ''}<tr class="tot"><td>Épargne de l'année</td><td class="num ${f.epargne < 0 ? 'neg' : 'plus'}">${EG.eur(f.epargne)}</td></tr></tbody></table>
      <p>Satisfaction professionnelle : <b>${f.sat}/100</b> · Patrimoine net : <b>${EG.eur(S.epargne - S.dette)}</b></p>
      <button class="go" data-a="${S.phase === 'fin' ? 'vers-fin' : 'car-suite'}">${S.phase === 'fin' ? 'Voir le bilan de ta vie' : 'Continuer'}</button></div>`;
  }
  function vFin() {
    const sat = S.carr.sat.length ? Math.round(S.carr.sat.reduce((a, b) => a + b, 0) / S.carr.sat.length) : 0;
    const cp = EG.CSP_RANG[S.perso.csp], cf = EG.categorieFinale(S);
    const mob = cf > cp ? ['Ascension sociale', 'Tu as dépassé la position sociale de tes parents.'] : cf === cp ? ['Reproduction sociale', 'Tu as atteint une position proche de celle de tes parents.'] : ['Déclassement', 'Ta position est en dessous de celle de tes parents.'];
    return `<div class="carte fin"><h2>La vie de ${esc(S.perso.prenom)}</h2><p class="lead">Partie de ${esc(EG.home(S).v)} (${esc(EG.depByCode(S.perso.dep).n)}), avec des parents « ${esc(EG.PCS.find(p => p.id === S.perso.csp).n.toLowerCase())} ».</p>
      <div class="kpis"><div><span>Diplôme le plus élevé</span><b>${esc(EG.NIV_LABEL[EG.nivMax(S)])}</b></div><div><span>Revenus nets cumulés</span><b>${EG.eur(S.carr.cumul)}</b></div><div><span>Patrimoine net</span><b>${EG.eur(S.epargne - S.dette)}</b></div><div><span>Satisfaction moyenne</span><b>${sat}/100</b></div></div>
      <h3>${mob[0]}</h3><p>${mob[1]}</p>${courbe()}
      <h3>Diplômes</h3><ul class="lignes">${S.dipl.map(d => `<li><b>${esc(d.n)}</b> — ${esc(d.etab || '')} (${d.an})</li>`).join('') || '<li>Aucun diplôme du supérieur.</li>'}</ul>
      <button class="go" data-a="nouvelle">Rejouer avec un autre destin</button></div>`;
  }

  // ---------- Rendu ----------
  const VUES = { lycee_choix: vLyceeChoix, lycee: vLycee, orientation: vOrientation, terminale: vTerminale, parcoursup: vParcoursup, ps_resultats: vPSResultats, etudes: vEtudes, sortie: vSortie, emploi: vEmploi, carriere: vCarriere, fin: vFin };
  function render(keepScroll) {
    const sc = $('#scene');
    const y = window.scrollY;
    const fo = document.activeElement && document.activeElement.id === 'psq' ? document.activeElement.selectionStart : null;
    sc.innerHTML = !S ? vCreation() : (VUES[S.phase] || vFin)();
    stats(); route(); journal();
    if (fo != null) { const i = $('#psq'); if (i) { i.focus(); i.setSelectionRange(fo, fo); } }
    const hd = getComputedStyle($('.tete')).position === 'sticky' ? $('.tete').offsetHeight : 0;
    if (!keepScroll) { const top = sc.getBoundingClientRect().top + window.scrollY - hd - 10; window.scrollTo(0, Math.min(y, Math.max(0, top))); } else window.scrollTo(0, y);
  }
  function go(keep) { save(); render(keep); }

  // ---------- Actions ----------
  function act(a, d) {
    switch (a) {
      case 'talent': U.cr.talent = Math.round(R.n(0, 8)); return render(true);
      case 'creer': { const c = U.cr; if (!c.prenom.trim()) c.prenom = 'Camille'; S = EG.newState(Object.assign({}, c, { niv: nivBase(c) })); EG.log(S, S.perso.prenom + ' a 15 ans et vit à ' + c.ville + '.'); EG.hist(S, 'Fin de troisième', c.ville + ' · ' + EG.depByCode(c.dep).n, 'ly'); return go(); }
      case 'lycee': { const o = EG.lyceeOptions(S)[+d.i]; let bp = null; if (d.pro) { bp = U.bacpro; if (EG.BACPRO.find(b => b.id === bp).agri !== !!o.agri && o.agri) { /* bac pro agricole possible seulement en lycée agricole */ } } EG.choisirLycee(S, o, bp); return go(); }
      case 'ev': S.ev.choisi = S.ev.o[+d.i]; return go(true);
      case 'pt': { const k = d.k, dv = +d.d; U.y.pts[k] = cl(U.y.pts[k] + dv, 0, 10); return render(true); }
      case 'annee-ly': { U.bilan = EG.jouerAnneeLycee(S, Object.assign({}, U.y.pts)); return go(); }
      case 'suite-ly': { U.bilan = null; U.spes = []; U.spesT = []; U.opts = []; EG.passerAnneeLycee(S); if (S.phase === 'lycee' && S.ly.an === 3 && S.ly.voie !== 'gen') { } return go(); }
      case 'orient-gen': {
        const avis = EG.avisConseil(S);
        if (avis === 'defavorable' && !R.ch(0.5)) { EG.log(S, 'Appel rejeté : le conseil de classe t\'oriente en voie technologique.'); U.msg = 'Appel rejeté : choisis une série technologique.'; if (S.ly.voies.includes('techno')) { S.ly.forceTechno = 1; return go(); } }
        EG.orienter(S, 'gen', U.spes); U.spes = []; return go();
      }
      case 'orient-techno': EG.orienter(S, 'techno', d.s); return go();
      case 'terminale': EG.choisirTerminale(S, U.spesT.slice(), U.opts.filter(o => { const x = EG.OPTIONS_TLE.find(y => y.id === o); return (!x.need || U.spesT.includes('maths')) && (!x.noneed || !U.spesT.includes('maths')); })); return go();
      case 'voeu': if (S.ps.voeux.length < 10 && !S.ps.voeux.includes(d.id)) S.ps.voeux.push(d.id); return go(true);
      case 'unvoeu': S.ps.voeux = S.ps.voeux.filter(x => x !== d.id); return go(true);
      case 'pspage': U.ps.page += +d.d; return render();
      case 'valider-voeux': S.st.nrj = cl(S.st.nrj - S.ps.lettre * 2, 0, 100); EG.validerVoeux(S); U.compl = null; return go();
      case 'ps-attendre': EG.tourSuivantPS(S); return go();
      case 'ps-compl': U.compl = EG.phaseComplementaire(S); return render(true);
      case 'accepter': { const f = EG.CATI[d.id]; U.compl = null; EG.accepterVoeu(S, f); return go(); }
      case 'redoubler-tle': EG.redoublerTerminale(S); return go();
      case 'vie-active': EG.vieActiveApresBac(S); return go();
      case 'choixan': U.y.choix = +d.i; return render(true);
      case 'annee-sup': {
        const sel = { pts: Object.assign({}, U.y.pts), logement: U.y.logement, alt: U.y.alt, choix: U.y.choix, pret: U.y.pret, job: U.y.pts.job };
        U.bilan = EG.jouerAnneeSup(S, sel); return go();
      }
      case 'suite-sup': U.bilan = null; U.yKey = ''; return go();
      case 'tenter-sante': U.bilan = null; S.sortie = EG.resultatsSante(S, 'las'); S.phase = 'sortie'; return go();
      case 'vers-sortie': U.bilan = null; U.sel = new Set(); U.more = {}; U.filt = {}; if (!S.sortie) S.sortie = EG.genSorties(S); return go();
      case 'redoubler': U.bilan = null; U.yKey = ''; EG.redoubler(S); return go();
      case 'abandon': U.bilan = null; U.sel = new Set(); EG.abandon(S); return go();
      case 'sortie-auto': { const g = S.sortie.groups.find(x => x.t === d.g); const it = g.items[+d.i]; U.yKey = ''; EG.choisirSortie(S, it); return go(); }
      case 'sortie-autre': { const it = S.sortie.groups.find(g => g.t === 'Autres choix').items[+d.i]; U.yKey = ''; U.sel = new Set(); EG.choisirSortie(S, it); return go(); }
      case 'sortie-res': { const it = S.sortie.res[+d.i]; U.yKey = ''; U.sel = new Set(); EG.choisirSortie(S, it); return go(); }
      case 'plus': U.more[d.g] = (U.more[d.g] || 8) + 16; return render(true);
      case 'envoyer': { const all = S.sortie.groups.flatMap(g => g.items); EG.candidater(S, all.filter(it => U.sel.has(it.id))); U.sel = new Set(); return go(); }
      case 'internat': EG.choisirInternat(S, EG.SPE_MED[U.spe], U.chu); U.spe = null; U.yKey = ''; return go();
      case 'postuler': EG.postuler(S, S.offres.filter(o => U.selJob.has(o.id))); U.selJob = new Set(); return go();
      case 'job-ok': { const o = S.candEmploi.find(x => x.id === d.id); EG.prendreEmploi(S, o); U.bilan = null; return go(); }
      case 'job-attente': S.candEmploi = null; S.offres = null; S.phase = 'carriere'; S.job = null; U.car.act = 'chercher'; U.bilan = { car: 1, ...EG.anneeCarriere(S, 'attente') }; return go();
      case 'job-reprise': S.candEmploi = null; S.offres = null; S.phase = 'sortie'; S.sortie = EG.genSorties(S, true); U.sel = new Set(); return go();
      case 'annee-car': case 'auto5': {
        const n = a === 'auto5' ? 5 : 1; let lignes = [], r = null;
        for (let i = 0; i < n; i++) {
          const actId = a === 'auto5' ? 'normal' : U.car.act;
          const opt = actId.startsWith('promo:') ? EG.actionsCarriere(S).find(x => x.id === actId) : U.car.opt || (actId === 'cpf' ? EG.CPF[0][0] : actId === 'demenager' ? 'Paris' : '');
          r = EG.anneeCarriere(S, actId, opt);
          if (r.redirect) { U.bilan = null; U.sel = new Set(); return go(); }
          lignes.push(...r.lignes.map(l => (n > 1 ? (S.annee - 1) + ' : ' : '') + l));
          if (S.phase !== 'carriere' || !S.job) break;
        }
        U.bilan = { car: 1, lignes, fin: r.fin, n }; U.car.act = 'normal'; U.car.opt = ''; return go();
      }
      case 'car-suite': U.bilan = null; if (!S.job && S.phase === 'carriere') U.car.act = 'chercher'; return go();
      case 'retraite': case 'fin': S.phase = 'fin'; EG.hist(S, 'Fin de partie', 'À ' + S.age + ' ans', 'fin'); U.bilan = null; return go();
      case 'vers-fin': U.bilan = null; return go();
      case 'nouvelle': case 'reset': S = null; U.cr = defautCr(); U.bilan = null; U.yKey = ''; try { localStorage.removeItem(KEY); } catch (e) { } $('#confirm').hidden = true; return render();
      case 'demander-reset': $('#confirm').hidden = false; return;
      case 'annuler-reset': $('#confirm').hidden = true; return;
    }
  }
  function change(el) {
    const c = el.dataset.c, v = el.type === 'checkbox' ? el.checked : el.value;
    if (!S && U.cr) {
      if (c === 'region') { U.cr.region = v; const d = EG.DEPS.find(x => x.r === v); U.cr.dep = d.c; U.cr.ville = d.v[0].n; }
      else if (c === 'dep') { U.cr.dep = v; U.cr.ville = EG.depByCode(v).v[0].n; }
      else if (['rev', 'dipl', 'fratrie'].includes(c)) U.cr[c] = +v; else U.cr[c] = v;
      if (c === 'prenom') return; return render(true);
    }
    switch (c) {
      case 'bacpro': U.bacpro = v; return render(true);
      case 'act': U.y.pts.act = v; return render(true);
      case 'spe': { U.spes = U.spes || []; if (el.checked) U.spes.push(el.value); else U.spes = U.spes.filter(x => x !== el.value); return render(true); }
      case 'speT': { if (el.checked) U.spesT.push(el.value); else U.spesT = U.spesT.filter(x => x !== el.value); return render(true); }
      case 'optT': { if (el.checked) { if (U.opts.length < 2) U.opts.push(el.value); } else U.opts = U.opts.filter(x => x !== el.value); return render(true); }
      case 'psq': U.ps.q = v; U.ps.page = 0; return render(true);
      case 'pstype': U.ps.type = v; U.ps.page = 0; return render(true);
      case 'psreg': U.ps.reg = v; U.ps.page = 0; return render(true);
      case 'pstri': U.ps.tri = v; U.ps.page = 0; return render(true);
      case 'lettre': S.ps.lettre = +v; return go(true);
      case 'logement': U.y.logement = v; return render(true);
      case 'alt': U.y.alt = el.checked; if (el.checked) { U.y.pts.repos += U.y.pts.job; U.y.pts.job = 0; } return render(true);
      case 'pret': U.y.pret = +v; return render(true);
      case 'cand': if (el.checked) { if (U.sel.size < 12) U.sel.add(el.value); } else U.sel.delete(el.value); return render(true);
      case 'filt': U.filt[el.dataset.g] = v; return render(true);
      case 'filtr': U.filt[el.dataset.g + '#r'] = el.checked; return render(true);
      case 'spe-med': U.spe = +v; return render(true);
      case 'chu': U.chu = v; return render(true);
      case 'job': if (el.checked) { if (U.selJob.size < 6) U.selJob.add(el.value); } else U.selJob.delete(el.value); return render(true);
      case 'jf': U.jf = v; return render(true);
      case 'jsec': U.jsec = v; return render(true);
      case 'caract': U.car.act = v; U.car.opt = ''; return render(true);
      case 'caropt': U.car.opt = v; return render(true);
    }
  }
  let tmr = null;
  document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; e.preventDefault(); act(b.dataset.a, b.dataset); });
  document.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (el && el.type !== 'search' && el.id !== 'c-prenom') change(el); });
  document.addEventListener('input', e => {
    const el = e.target.closest('[data-c]'); if (!el) return;
    if (el.id === 'c-prenom') { U.cr.prenom = el.value; return; }
    if (el.type === 'search') { clearTimeout(tmr); tmr = setTimeout(() => change(el), 250); }
  });

  function start(data) {
    EG.CAT = EG.buildCatalog(); EG.CATI = {}; EG.CAT.forEach(f => { EG.CATI[f.id] = f; });
    $('#nbf').textContent = EG.CAT.length.toLocaleString('fr-FR');
    S = (data && data.S) || load();
    if (S && S.v !== 1) S = null;
    if (!S) U.cr = defautCr();
    render();
    window.claude?.hot?.snapshot?.(() => ({ S }));
  }
  window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
})();
