// Régions : PIB par habitant (k€), chômage (%), secteurs forts (noms de secteurs des métiers), description, couleur de carte.
EG.REG_INFO = {
  IDF: { pib: 63, chom: 7.0, sec: ['Finance', 'Banque', 'Conseil', 'Numérique', 'Médias', 'Communication', 'Marketing', 'Culture', 'Spectacle', 'Cinéma', 'Droit', 'Politique'], d: 'Sièges sociaux, finance, médias et grandes écoles. Salaires élevés, loyers aussi.', c: '#e8412c' },
  ARA: { pib: 36, chom: 6.8, sec: ['Industrie', 'Chimie', 'Numérique', 'Santé-industrie', 'Tourisme', 'Énergie', 'Recherche'], d: 'Industrie, chimie, microélectronique à Grenoble, stations de ski.', c: '#2b6fd6' },
  BFC: { pib: 30, chom: 6.7, sec: ['Industrie', 'Automobile', 'Viticulture', 'Agriculture'], d: 'Automobile, horlogerie et microtechniques, vins de Bourgogne.', c: '#b5527a' },
  BRE: { pib: 31, chom: 6.0, sec: ['Agriculture', 'Numérique', 'Défense', 'Industrie'], d: 'Agroalimentaire, mer et Marine nationale, cybersécurité à Rennes. Chômage bas.', c: '#1f9d8b' },
  CVL: { pib: 30, chom: 7.2, sec: ['Chimie', 'Santé-industrie', 'Énergie', 'Agriculture', 'Beauté'], d: 'Cosmétique et pharmacie, nucléaire, grandes cultures céréalières.', c: '#d48a1c' },
  COR: { pib: 30, chom: 6.0, sec: ['Tourisme', 'Hôtellerie-restauration', 'BTP', 'Administration'], d: 'Tourisme et fonction publique. Une seule université, à Corte.', c: '#7a8f2a' },
  GES: { pib: 30, chom: 7.3, sec: ['Industrie', 'Automobile', 'Viticulture', 'Chimie', 'Logistique'], d: 'Industrie, Champagne, frontaliers du Luxembourg, de la Suisse et de l\'Allemagne.', c: '#8e5bd0' },
  HDF: { pib: 29, chom: 9.0, sec: ['Logistique', 'Industrie', 'Automobile', 'Commerce'], d: 'Logistique, grande distribution, ferroviaire. Pauvreté et chômage élevés.', c: '#3a8f3f' },
  NOR: { pib: 31, chom: 7.2, sec: ['Énergie', 'Industrie', 'Logistique', 'Agriculture', 'Chimie'], d: 'Nucléaire, raffinage, ports du Havre et de Rouen.', c: '#c94f2c' },
  NAQ: { pib: 31, chom: 7.0, sec: ['Aéronautique', 'Viticulture', 'Agriculture', 'Tourisme', 'Numérique'], d: 'Aéronautique et spatial à Bordeaux, vin, littoral atlantique.', c: '#c2347a' },
  OCC: { pib: 30, chom: 9.0, sec: ['Aéronautique', 'Aérien', 'Santé', 'Viticulture', 'Tourisme', 'Recherche'], d: 'Airbus et le spatial à Toulouse, santé à Montpellier. Chômage élevé sur la côte.', c: '#e06a1f' },
  PDL: { pib: 32, chom: 5.9, sec: ['Industrie', 'Aéronautique', 'Agriculture', 'Numérique'], d: 'Chantiers navals de Saint-Nazaire, aéronautique, agroalimentaire. Quasi plein emploi.', c: '#2f8fc4' },
  PAC: { pib: 35, chom: 8.0, sec: ['Tourisme', 'Hôtellerie-restauration', 'Numérique', 'Aéronautique', 'Logistique'], d: 'Tourisme, port de Marseille, technopole de Sophia-Antipolis.', c: '#1f6fb0' },
  GUA: { pib: 23, chom: 17, sec: ['Tourisme', 'Administration', 'Santé'], d: 'Tourisme et fonction publique. Beaucoup de jeunes partent étudier en métropole.', c: '#d9a400' },
  MTQ: { pib: 25, chom: 12, sec: ['Tourisme', 'Administration', 'Santé'], d: 'Tourisme et fonction publique. Population vieillissante.', c: '#d9a400' },
  GUY: { pib: 15, chom: 14, sec: ['Aéronautique', 'Administration'], d: 'Centre spatial de Kourou. Population très jeune, pauvreté forte.', c: '#d9a400' },
  REU: { pib: 23, chom: 17, sec: ['Tourisme', 'BTP', 'Administration', 'Santé'], d: 'Île jeune et dynamique, mais chômage parmi les plus élevés de France.', c: '#d9a400' },
  MAY: { pib: 11, chom: 34, sec: ['Administration'], d: 'Département le plus pauvre et le plus jeune de France.', c: '#d9a400' }
};
EG.depInfo = c => { const x = EG.DEP_INFO[c]; return x ? { pop: x[0], pauv: x[1], chom: x[2], dens: x[3], col: x[4], row: x[5], trait: x[6] } : null; };
EG.DENS_LABEL = { U: 'Très urbain', I: 'Villes moyennes et campagne', R: 'Rural' };
// Frontaliers : possibilité de travailler à l'étranger tout près
EG.FRONTALIER = { '01': 'Genève', '74': 'Genève', '25': 'Lausanne', '90': 'Bâle', '68': 'Bâle', '57': 'Luxembourg', '54': 'Luxembourg', '06': 'Monaco', '67': 'Karlsruhe', '59': 'Bruxelles' };
// Milieu de vie tiré selon le département (le joueur ne choisit pas la ville)
EG.tirerMilieu = function (dep) {
  const i = EG.depInfo(dep), R = EG.R;
  const pq = Math.min(0.55, Math.max(0.04, (i.pauv - 9) / 30)), pr = i.dens === 'R' ? 0.6 : i.dens === 'I' ? 0.32 : 0.04;
  const x = R.r();
  if (x < pq) return 'qpv';
  if (x < pq + pr) return 'rural';
  return R.ch(i.dens === 'U' ? 0.45 : 0.3) ? 'centre' : 'resid';
};
EG.MILIEU_PHRASE = { qpv: 'dans un quartier prioritaire', rural: 'à la campagne', centre: 'en centre-ville', resid: 'dans un quartier pavillonnaire' };
