// Famille, lycées, voies, spécialités, séries technologiques, bacs professionnels.
window.EG = window.EG || {};

EG.PCS = [
  { id: 'cadre', n: 'Cadre, ingénieur ou profession libérale', cult: 12, res: 15, info: 15 },
  { id: 'prof', n: 'Enseignant(e)', cult: 14, res: 5, info: 18 },
  { id: 'chef', n: "Chef(fe) d'entreprise (10 salariés et plus)", cult: 6, res: 18, info: 8 },
  { id: 'inter', n: 'Profession intermédiaire (technicien, infirmier, commercial…)', cult: 5, res: 4, info: 6 },
  { id: 'artisan', n: 'Artisan ou commerçant', cult: -1, res: 7, info: 0 },
  { id: 'agri', n: 'Agriculteur / agricultrice exploitant(e)', cult: -2, res: 3, info: -2 },
  { id: 'employe', n: 'Employé(e) (administration, commerce, services)', cult: 0, res: 0, info: 0 },
  { id: 'ouvrier', n: 'Ouvrier / ouvrière', cult: -4, res: -3, info: -5 },
  { id: 'chomage', n: 'Sans emploi / inactivité', cult: -5, res: -6, info: -6 }
];
EG.CSP_RANG = { chomage: 0, ouvrier: 1, employe: 2, agri: 2, artisan: 3, inter: 4, prof: 5, chef: 6, cadre: 6 };

// Revenu annuel du foyer. base = échelon de bourse avant points de charge (-2 = aucune).
EG.REVENUS = [
  { n: 'Moins de 15 000 € / an', v: 12000, base: 6, aide: 0, cap: 0 },
  { n: '15 000 à 22 000 €', v: 18500, base: 5, aide: 40, cap: 300 },
  { n: '22 000 à 30 000 €', v: 26000, base: 3, aide: 100, cap: 1200 },
  { n: '30 000 à 40 000 €', v: 35000, base: 1, aide: 180, cap: 3000 },
  { n: '40 000 à 55 000 €', v: 47000, base: -1, aide: 280, cap: 7000 },
  { n: '55 000 à 80 000 €', v: 67000, base: -2, aide: 400, cap: 15000 },
  { n: '80 000 à 120 000 €', v: 100000, base: -9, aide: 600, cap: 35000 },
  { n: '120 000 à 200 000 €', v: 155000, base: -9, aide: 900, cap: 70000 },
  { n: 'Plus de 200 000 €', v: 300000, base: -9, aide: 1400, cap: 200000 }
];
EG.DIPL_PARENTS = [
  { n: 'Sans diplôme', c: -8 }, { n: 'CAP / BEP', c: -4 }, { n: 'Baccalauréat', c: 0 },
  { n: 'Bac+2 / Bac+3 (BTS, licence…)', c: 5 }, { n: 'Bac+5 (master, école)', c: 10 }, { n: 'Doctorat ou grande école', c: 14 }
];
// Bourses sur critères sociaux CROUS, montants annuels (versés sur 10 mois), barème 2025-2026 approximatif.
EG.BOURSE = { 0: 1454, 1: 2163, 2: 3071, 3: 3828, 4: 4587, 5: 5212, 6: 5506, 7: 6335 };
EG.echLabel = e => e < 0 ? 'Non boursier' : (e === 0 ? 'Échelon 0 bis' : 'Échelon ' + e);

// Types génériques de lycées (disponibles dans tout département)
EG.LYCEE_TYPES = [
  { id: 'secteur', n: 'Lycée général et technologique public de secteur', voies: ['gen', 'techno'], pres: { centre: 56, resid: 52, qpv: 38, rural: 46 }, frais: 0 },
  { id: 'prive', n: 'Lycée privé sous contrat', voies: ['gen', 'techno'], pres: { centre: 62, resid: 60, qpv: 55, rural: 56 }, frais: 1800 },
  { id: 'excellence', n: "Internat d'excellence (réservé aux élèves boursiers motivés)", voies: ['gen', 'techno'], pres: { centre: 60, resid: 60, qpv: 60, rural: 60 }, frais: 0, bours: true, internat: true },
  { id: 'agricole', n: 'Lycée agricole public (EPLEFPA)', voies: ['gen', 'techno', 'pro'], pres: { centre: 46, resid: 46, qpv: 44, rural: 48 }, frais: 0, agri: true },
  { id: 'pro', n: 'Lycée professionnel public', voies: ['pro'], pres: { centre: 36, resid: 36, qpv: 32, rural: 36 }, frais: 0 }
];

// Grands lycées réels (2nde-Tle). [nom, dép, ville, prestige, niveau mini à l'entrée, privé]
EG.LYCEES_REELS = [
  ['Lycée Louis-le-Grand', '75', 'Paris', 98, 88], ['Lycée Henri-IV', '75', 'Paris', 98, 88],
  ['Lycée Stanislas', '75', 'Paris', 90, 72, 1], ['Lycée Fénelon', '75', 'Paris', 86, 75],
  ['Lycée Condorcet', '75', 'Paris', 83, 72], ['Lycée Charlemagne', '75', 'Paris', 80, 68],
  ['Lycée Janson-de-Sailly', '75', 'Paris', 84, 70], ['Lycée Victor-Duruy', '75', 'Paris', 80, 68],
  ['Lycée Montaigne', '75', 'Paris', 80, 68], ['Lycée Lavoisier', '75', 'Paris', 78, 65],
  ['Lycée Hoche', '78', 'Versailles', 86, 74], ['Lycée La Bruyère', '78', 'Versailles', 78, 64],
  ['Lycée international de Saint-Germain-en-Laye', '78', 'Saint-Germain-en-Laye', 86, 74],
  ['Lycée Lakanal', '92', 'Sceaux', 84, 70], ['Lycée Pasteur', '92', 'Neuilly-sur-Seine', 85, 72],
  ['Lycée Michelet', '92', 'Nanterre', 74, 60], ['Lycée Marcelin-Berthelot', '94', 'Vincennes', 74, 60],
  ['Lycée Blaise-Pascal', '91', 'Orsay', 75, 62], ['Lycée du Parc', '69', 'Lyon', 88, 76],
  ['Lycée Ampère', '69', 'Lyon', 80, 66], ['Lycée Champollion', '38', 'Grenoble', 82, 68],
  ['Lycée Claude-Fauriel', '42', 'Saint-Étienne', 74, 60], ['Lycée Blaise-Pascal', '63', 'Clermont-Ferrand', 80, 65],
  ['Lycée Berthollet', '74', 'Annecy', 76, 62], ['Lycée Carnot', '21', 'Dijon', 78, 64],
  ['Lycée Victor-Hugo', '25', 'Besançon', 76, 62], ['Lycée Kléber', '67', 'Strasbourg', 84, 70],
  ['Lycée Fustel-de-Coulanges', '67', 'Strasbourg', 78, 64], ['Lycée Henri-Poincaré', '54', 'Nancy', 80, 66],
  ['Lycée Fabert', '57', 'Metz', 76, 62], ['Lycée Clemenceau', '51', 'Reims', 72, 58],
  ['Lycée Faidherbe', '59', 'Lille', 82, 68], ['Lycée Louis-Thuillier', '80', 'Amiens', 74, 60],
  ['Lycée Pierre-Corneille', '76', 'Rouen', 78, 64], ['Lycée François-Ier', '76', 'Le Havre', 72, 58],
  ['Lycée Malherbe', '14', 'Caen', 78, 64], ['Lycée Chateaubriand', '35', 'Rennes', 82, 68],
  ['Lycée de l\'Harteloire', '29', 'Brest', 70, 56], ['Lycée Clemenceau', '44', 'Nantes', 80, 66],
  ['Lycée David-d\'Angers', '49', 'Angers', 74, 60], ['Lycée Descartes', '37', 'Tours', 77, 62],
  ['Lycée Pothier', '45', 'Orléans', 76, 62], ['Lycée Camille-Guérin', '86', 'Poitiers', 76, 62],
  ['Lycée Gay-Lussac', '87', 'Limoges', 75, 60], ['Lycée Michel-Montaigne', '33', 'Bordeaux', 82, 68],
  ['Lycée Louis-Barthou', '64', 'Pau', 76, 62], ['Lycée Pierre-de-Fermat', '31', 'Toulouse', 86, 72],
  ['Lycée Saint-Sernin', '31', 'Toulouse', 76, 62], ['Lycée Joffre', '34', 'Montpellier', 80, 66],
  ['Lycée Alphonse-Daudet', '30', 'Nîmes', 72, 58], ['Lycée Thiers', '13', 'Marseille', 84, 70],
  ['Lycée Paul-Cézanne', '13', 'Aix-en-Provence', 74, 60], ['Lycée Masséna', '06', 'Nice', 82, 68],
  ['Lycée Dumont-d\'Urville', '83', 'Toulon', 72, 58], ['Lycée Frédéric-Mistral', '84', 'Avignon', 72, 58],
  ['Lycée Laetitia-Bonaparte', '2A', 'Ajaccio', 68, 54], ['Lycée Giocante-de-Casabianca', '2B', 'Bastia', 68, 54],
  ['Lycée Baimbridge', '971', 'Les Abymes', 68, 54], ['Lycée Schœlcher', '972', 'Fort-de-France', 72, 58],
  ['Lycée Félix-Éboué', '973', 'Cayenne', 66, 52], ['Lycée Leconte-de-Lisle', '974', 'Saint-Denis (La Réunion)', 74, 60],
  ['Lycée Younoussa-Bamana', '976', 'Mamoudzou', 60, 46]
].map(x => ({ id: 'L' + x[1] + '-' + x[0].replace(/\W+/g, ''), n: x[0], dep: x[1], ville: x[2], pres: x[3], sel: x[4], prive: !!x[5], voies: ['gen'], frais: x[5] ? 2600 : 0 }));

EG.SPES = [
  { id: 'maths', n: 'Mathématiques' }, { id: 'pc', n: 'Physique-chimie' },
  { id: 'svt', n: 'Sciences de la vie et de la Terre' }, { id: 'ses', n: 'Sciences économiques et sociales' },
  { id: 'hggsp', n: 'Histoire-géo, géopolitique et sciences politiques' }, { id: 'hlp', n: 'Humanités, littérature et philosophie' },
  { id: 'llcer', n: 'Langues, littératures et cultures étrangères' }, { id: 'amc', n: 'Anglais, monde contemporain' },
  { id: 'nsi', n: 'Numérique et sciences informatiques' }, { id: 'si', n: "Sciences de l'ingénieur" },
  { id: 'arts', n: 'Arts (plastiques, cinéma, musique, théâtre)' }, { id: 'llca', n: "Langues et cultures de l'Antiquité" },
  { id: 'eppcs', n: 'Éducation physique, pratiques et culture sportives' }, { id: 'bioeco', n: 'Biologie-écologie', agri: true }
];
EG.OPTIONS_TLE = [
  { id: 'mexp', n: 'Maths expertes', need: 'maths' }, { id: 'mcomp', n: 'Maths complémentaires', noneed: 'maths' },
  { id: 'dgemc', n: 'Droit et grands enjeux du monde contemporain' }
];
EG.SERIES = [
  { id: 'STMG', n: 'STMG — Sciences et technologies du management et de la gestion', spes: ['Gestion et finance', 'Mercatique (marketing)', 'Ressources humaines et communication', "Systèmes d'information de gestion"] },
  { id: 'STI2D', n: "STI2D — Industrie et développement durable", spes: ['Innovation technologique et éco-conception', 'Énergies et environnement', 'Systèmes d\'information et numérique', 'Architecture et construction'] },
  { id: 'STL', n: 'STL — Sciences et technologies de laboratoire', spes: ['Biotechnologies', 'Sciences physiques et chimiques en laboratoire'] },
  { id: 'ST2S', n: 'ST2S — Santé et social', spes: ['Sciences et techniques sanitaires et sociales'] },
  { id: 'STD2A', n: 'STD2A — Design et métiers d\'art', spes: ['Conception et création en design et métiers d\'art'] },
  { id: 'STHR', n: 'STHR — Hôtellerie et restauration', spes: ['Sciences et technologies culinaires et des services'] },
  { id: 'S2TMD', n: 'S2TMD — Théâtre, musique et danse', spes: ['Pratique musicale', 'Pratique théâtrale', 'Pratique chorégraphique'] },
  { id: 'STAV', n: 'STAV — Agronomie et vivant (lycée agricole)', spes: ['Aménagement et valorisation des espaces', 'Productions', 'Transformation alimentaire'], agri: true }
];
// Bacs professionnels : [id, nom, domaine]
EG.BACPRO = [
  ['MCV', 'Métiers du commerce et de la vente', 'commerce'], ['MA', "Métiers de l'accueil", 'commerce'],
  ['AGORA', 'Assistance à la gestion des organisations (AGORA)', 'gestion'], ['LOG', 'Logistique', 'logistique'],
  ['MELEC', "Métiers de l'électricité et de ses environnements connectés", 'elec'], ['CIEL', 'Cybersécurité, informatique et réseaux, électronique', 'info'],
  ['MV', 'Maintenance des véhicules', 'meca'], ['MSPC', 'Maintenance des systèmes de production connectés', 'industrie'],
  ['TU', "Technicien d'usinage", 'industrie'], ['TCI', 'Technicien en chaudronnerie industrielle', 'industrie'],
  ['ICCER', 'Installateur en chauffage, climatisation et énergies renouvelables', 'energie'], ['TBORGO', 'Technicien du bâtiment : gros œuvre', 'btp'],
  ['TMA', 'Technicien menuisier agenceur', 'btp'], ['TP', 'Travaux publics', 'btp'],
  ['AERO', 'Aéronautique', 'aero'], ['CUI', 'Cuisine', 'hotel'], ['CSR', 'Commercialisation et services en restauration', 'hotel'],
  ['BOUL', 'Boulanger-pâtissier', 'hotel'], ['ASSP', 'Accompagnement, soins et services à la personne', 'social'],
  ['AEPA', 'Animation enfance et personnes âgées', 'social'], ['COIF', 'Métiers de la coiffure', 'beaute'],
  ['ECP', 'Esthétique cosmétique parfumerie', 'beaute'], ['SECU', 'Métiers de la sécurité', 'securite'],
  ['CTRM', 'Conducteur transport routier marchandises', 'logistique'], ['OPTI', 'Optique lunetterie', 'sante'],
  ['AMA', 'Artisanat et métiers d\'art — communication visuelle', 'arts'], ['MODE', 'Métiers de la mode — vêtements', 'arts'],
  ['PHOTO', 'Photographie', 'arts'], ['CGEA', "Conduite et gestion de l'entreprise agricole", 'agri', 1],
  ['PAYS', 'Aménagements paysagers', 'agri', 1], ['LCQ', 'Laboratoire contrôle qualité', 'bio', 1]
].map(x => ({ id: x[0], n: x[1], dom: x[2], agri: !!x[3] }));

// Profils d'attendus : poids des spécialités / séries / domaines de bac pro
EG.PROFILS = {
  mpsi: { s: { maths: 5, pc: 3, si: 3, nsi: 3, mexp: 3 }, req: 'maths' },
  info: { s: { maths: 4, nsi: 4, si: 2, pc: 1, mexp: 1 }, t: { STI2D: 4, STMG: 1 }, pro: ['info'], req: 'maths' },
  scidur: { s: { maths: 4, pc: 4, si: 2, svt: 1, mexp: 1 }, t: { STI2D: 3, STL: 3 }, req: 'maths' },
  bio: { s: { svt: 4, pc: 3, maths: 2, bioeco: 4 }, t: { STL: 5, STAV: 4, ST2S: 2 }, pro: ['bio', 'agri'] },
  sante: { s: { svt: 4, pc: 4, maths: 2, mcomp: 1 }, t: { STL: 2, ST2S: 2 } },
  paramed: { s: { svt: 3, pc: 2, ses: 1, maths: 1 }, t: { ST2S: 5, STL: 3 }, pro: ['social', 'sante'] },
  tech: { s: { si: 4, pc: 3, maths: 3, nsi: 2 }, t: { STI2D: 5, STL: 2 }, pro: ['elec', 'industrie', 'meca', 'energie', 'btp', 'aero', 'info'] },
  eco: { s: { ses: 4, maths: 4, hggsp: 1, mcomp: 1, mexp: 1 }, t: { STMG: 2 } },
  gestion: { s: { ses: 3, maths: 3, mcomp: 1 }, t: { STMG: 5 }, pro: ['gestion', 'commerce', 'logistique'] },
  commerce: { s: { ses: 3, maths: 2, llcer: 1, amc: 2 }, t: { STMG: 5, STHR: 2 }, pro: ['commerce', 'gestion'] },
  droit: { s: { ses: 3, hggsp: 3, hlp: 2, llcer: 1, dgemc: 2 }, t: { STMG: 2 }, pro: ['gestion', 'securite'] },
  politique: { s: { hggsp: 4, ses: 3, hlp: 2, llcer: 1, amc: 1, maths: 1, dgemc: 1 }, t: { STMG: 1 } },
  lettres: { s: { hlp: 4, llca: 4, llcer: 2, hggsp: 2, arts: 1 } },
  langues: { s: { llcer: 4, amc: 4, hlp: 2, hggsp: 1 }, t: { STHR: 1, STMG: 1 } },
  shs: { s: { hggsp: 3, ses: 3, hlp: 3, svt: 1 }, t: { ST2S: 2, STMG: 1 } },
  psycho: { s: { svt: 3, ses: 3, maths: 2, hlp: 2 }, t: { ST2S: 3 } },
  arts: { s: { arts: 5, hlp: 1, llcer: 1 }, t: { STD2A: 5, S2TMD: 4 }, pro: ['arts'] },
  sport: { s: { svt: 3, eppcs: 5, pc: 1, ses: 1 }, t: { ST2S: 2, STMG: 1 } },
  social: { s: { ses: 2, hggsp: 1, svt: 1, hlp: 1 }, t: { ST2S: 5, STMG: 2 }, pro: ['social'] },
  hotel: { s: { ses: 1, llcer: 2, amc: 1 }, t: { STHR: 6, STMG: 2 }, pro: ['hotel'] },
  agri: { s: { bioeco: 5, svt: 3, pc: 1 }, t: { STAV: 6, STL: 2 }, pro: ['agri'] },
  archi: { s: { maths: 2, arts: 3, pc: 2, si: 3, hggsp: 1 }, t: { STD2A: 4, STI2D: 3 } },
  ecg: { s: { maths: 5, ses: 3, hggsp: 2, mexp: 2, llcer: 1 }, req: 'maths' },
  beaute: { s: { svt: 1, ses: 1 }, t: { ST2S: 3, STMG: 2 }, pro: ['beaute'] },
  gen: { s: {} }
};
