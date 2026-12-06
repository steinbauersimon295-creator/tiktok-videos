// Études et emploi à l'étranger. Frais annuels pour un(e) étudiant(e) français(e), ordres de grandeur 2025-2026.
EG.PAYS = {
  UK: { n: 'Royaume-Uni', a: 'au Royaume-Uni', lg: 'en', fb: 26000, fm: 32000, vie: 1350, sal: 1.3, imp: 1.0, ue: 0 },
  US: { n: 'États-Unis', a: 'aux États-Unis', lg: 'en', fb: 58000, fm: 62000, vie: 1650, sal: 1.75, imp: 0.95, ue: 0 },
  CA: { n: 'Canada', a: 'au Canada', lg: 'fr', fb: 9500, fm: 9500, vie: 1100, sal: 1.05, imp: 1.0, ue: 0 },
  CH: { n: 'Suisse', a: 'en Suisse', lg: 'fr', fb: 1600, fm: 1600, vie: 1850, sal: 1.9, imp: 0.65, ue: 0 },
  BE: { n: 'Belgique', a: 'en Belgique', lg: 'fr', fb: 900, fm: 900, vie: 850, sal: 1.05, imp: 1.15, ue: 1 },
  LU: { n: 'Luxembourg', a: 'au Luxembourg', lg: 'fr', fb: 800, fm: 800, vie: 1500, sal: 1.5, imp: 0.85, ue: 1 },
  DE: { n: 'Allemagne', a: 'en Allemagne', lg: 'de', fb: 350, fm: 350, vie: 1000, sal: 1.15, imp: 1.1, ue: 1 },
  NL: { n: 'Pays-Bas', a: 'aux Pays-Bas', lg: 'en', fb: 2600, fm: 2600, vie: 1150, sal: 1.15, imp: 1.05, ue: 1 },
  ES: { n: 'Espagne', a: 'en Espagne', lg: 'es', fb: 1500, fm: 2500, vie: 900, sal: 0.8, imp: 0.95, ue: 1 },
  IT: { n: 'Italie', a: 'en Italie', lg: 'it', fb: 3000, fm: 3500, vie: 950, sal: 0.8, imp: 1.0, ue: 1 },
  PT: { n: 'Portugal', a: 'au Portugal', lg: 'pt', fb: 1100, fm: 1500, vie: 850, sal: 0.65, imp: 0.9, ue: 1 },
  IE: { n: 'Irlande', a: 'en Irlande', lg: 'en', fb: 3000, fm: 9000, vie: 1350, sal: 1.3, imp: 1.0, ue: 1 },
  SE: { n: 'Suède', a: 'en Suède', lg: 'en', fb: 0, fm: 0, vie: 1100, sal: 1.1, imp: 1.1, ue: 1 },
  DK: { n: 'Danemark', a: 'au Danemark', lg: 'en', fb: 0, fm: 0, vie: 1250, sal: 1.3, imp: 1.15, ue: 1 },
  RO: { n: 'Roumanie', a: 'en Roumanie', lg: 'fr', fb: 6000, fm: 6000, vie: 650, sal: 0.5, imp: 0.8, ue: 1 },
  AU: { n: 'Australie', a: 'en Australie', lg: 'en', fb: 30000, fm: 32000, vie: 1450, sal: 1.3, imp: 1.0, ue: 0 },
  JP: { n: 'Japon', a: 'au Japon', lg: 'jp', fb: 5000, fm: 5000, vie: 1100, sal: 0.95, imp: 0.9, ue: 0 },
  CN: { n: 'Chine', a: 'en Chine', lg: 'cn', fb: 4000, fm: 4500, vie: 800, sal: 0.9, imp: 0.9, ue: 0 },
  SG: { n: 'Singapour', a: 'à Singapour', lg: 'en', fb: 26000, fm: 30000, vie: 1450, sal: 1.5, imp: 0.4, ue: 0 },
  KR: { n: 'Corée du Sud', a: 'en Corée du Sud', lg: 'kr', fb: 5000, fm: 6000, vie: 950, sal: 0.9, imp: 0.85, ue: 0 },
  HK: { n: 'Hong Kong', a: 'à Hong Kong', lg: 'en', fb: 21000, fm: 24000, vie: 1550, sal: 1.4, imp: 0.4, ue: 0 },
  AE: { n: 'Émirats arabes unis', a: 'aux Émirats', lg: 'en', fb: 20000, fm: 25000, vie: 1500, sal: 1.5, imp: 0, ue: 0 },
  MC: { n: 'Monaco', a: 'à Monaco', lg: 'fr', fb: 0, fm: 0, vie: 1900, sal: 1.25, imp: 0.95, ue: 0 }
};
// Villes étrangères : pays, loyer d'un studio (€/mois)
EG.VILLES_ETR = {
  Londres: ['UK', 1900], Oxford: ['UK', 1400], Cambridge: ['UK', 1400], Édimbourg: ['UK', 1100], Manchester: ['UK', 950], 'Saint Andrews': ['UK', 1000], Coventry: ['UK', 850], Liverpool: ['UK', 800], Bristol: ['UK', 1050], Glasgow: ['UK', 900],
  'New York': ['US', 3200], Boston: ['US', 2700], 'Cambridge (Massachusetts)': ['US', 2800], Stanford: ['US', 2900], 'San Francisco': ['US', 3000], 'Los Angeles': ['US', 2400], Chicago: ['US', 1900], Philadelphie: ['US', 1700], 'New Haven': ['US', 1700], Princeton: ['US', 2000], Berkeley: ['US', 2500], 'Ann Arbor': ['US', 1500], Durham: ['US', 1400], Austin: ['US', 1600], Gainesville: ['US', 1100], Lexington: ['US', 1050], Ithaca: ['US', 1500], Seattle: ['US', 2100], Miami: ['US', 2200],
  Montréal: ['CA', 1000], Québec: ['CA', 850], Toronto: ['CA', 1600], Vancouver: ['CA', 1700], Sherbrooke: ['CA', 750], Ottawa: ['CA', 1300],
  Lausanne: ['CH', 1500], Genève: ['CH', 1700], Zurich: ['CH', 1800], Bâle: ['CH', 1400], 'Saint-Gall': ['CH', 1200],
  Bruxelles: ['BE', 800], Liège: ['BE', 600], 'Louvain-la-Neuve': ['BE', 600], Louvain: ['BE', 650], Gand: ['BE', 650],
  Luxembourg: ['LU', 1500], Berlin: ['DE', 1100], Munich: ['DE', 1350], Heidelberg: ['DE', 900], Karlsruhe: ['DE', 800], Francfort: ['DE', 1200],
  Amsterdam: ['NL', 1500], Delft: ['NL', 1100], Rotterdam: ['NL', 1100], Leyde: ['NL', 1050], Maastricht: ['NL', 900],
  Madrid: ['ES', 1050], Barcelone: ['ES', 1100], 'Valence (Espagne)': ['ES', 800], Milan: ['IT', 1100], Rome: ['IT', 950], Bologne: ['IT', 850], Turin: ['IT', 750],
  Lisbonne: ['PT', 1000], Porto: ['PT', 850], Dublin: ['IE', 1800], Stockholm: ['SE', 1200], Lund: ['SE', 800], Copenhague: ['DK', 1300],
  'Cluj-Napoca': ['RO', 450], Iași: ['RO', 380], Melbourne: ['AU', 1400], Sydney: ['AU', 1600], Canberra: ['AU', 1200],
  Tokyo: ['JP', 1000], Kyoto: ['JP', 750], Pékin: ['CN', 900], Shanghai: ['CN', 1000], Singapour: ['SG', 1900], Séoul: ['KR', 800], Daejeon: ['KR', 500], 'Hong Kong': ['HK', 1800], Dubaï: ['AE', 1700], Monaco: ['MC', 2600]
};
// Universités étrangères : [nom, ville, prestige, taux d'accès estimé pour un(e) bachelier(e) français(e), domaines, frais/an (0 = barème du pays), aide financière selon revenus]
// Domaines : S sciences, T ingénierie et informatique, E économie et gestion, D droit, H science politique et sciences humaines, L lettres et langues, A arts
EG.UNIS_ETR = [
  ['University of Oxford', 'Oxford', 99, 11, 'STEDHL', 0, 0], ['University of Cambridge', 'Cambridge', 99, 11, 'STEDHL', 0, 0], ['Imperial College London', 'Londres', 96, 18, 'ST', 0, 0],
  ['London School of Economics (LSE)', 'Londres', 96, 12, 'EDH', 0, 0], ['University College London (UCL)', 'Londres', 94, 30, 'STEDHLA', 0, 0], ["King's College London", 'Londres', 89, 38, 'SEDHL', 0, 0],
  ['University of Edinburgh', 'Édimbourg', 88, 42, 'STEDHLA', 0, 0], ['University of Manchester', 'Manchester', 84, 55, 'STEDHL', 0, 0], ['University of St Andrews', 'Saint Andrews', 87, 35, 'SEHL', 0, 0],
  ['University of Warwick', 'Coventry', 86, 40, 'STEH', 0, 0], ['University of Bristol', 'Bristol', 84, 48, 'STEDHL', 0, 0], ['University of Glasgow', 'Glasgow', 80, 60, 'STEDHL', 0, 0],
  ['Harvard University', 'Cambridge (Massachusetts)', 100, 3, 'STEHL', 0, 1], ['Massachusetts Institute of Technology (MIT)', 'Cambridge (Massachusetts)', 100, 4, 'STE', 0, 1], ['Stanford University', 'Stanford', 100, 4, 'STEHLA', 0, 1],
  ['Yale University', 'New Haven', 98, 5, 'SEHLA', 0, 1], ['Princeton University', 'Princeton', 98, 5, 'STEHL', 0, 1], ['Columbia University', 'New York', 97, 5, 'STEHLA', 0, 1],
  ['University of Pennsylvania', 'Philadelphie', 96, 7, 'STEHL', 0, 0], ['University of Chicago', 'Chicago', 96, 6, 'SEHL', 0, 0], ['University of California, Berkeley', 'Berkeley', 96, 12, 'STEHL', 48000, 0],
  ['University of California, Los Angeles (UCLA)', 'Los Angeles', 93, 10, 'STEHLA', 48000, 0], ['New York University (NYU)', 'New York', 90, 15, 'STEHLA', 0, 0], ['University of Michigan', 'Ann Arbor', 90, 20, 'STEHL', 52000, 0],
  ['Duke University', 'Durham', 94, 7, 'SEHL', 0, 0], ['Cornell University', 'Ithaca', 94, 9, 'STEHL', 0, 0], ['University of Texas at Austin', 'Austin', 85, 30, 'STEH', 42000, 0],
  ['McGill University', 'Montréal', 90, 45, 'STEDHLA', 18000, 0], ['Université de Montréal', 'Montréal', 82, 60, 'SEDHL', 0, 0], ['HEC Montréal', 'Montréal', 82, 55, 'E', 0, 0],
  ['Université Laval', 'Québec', 78, 70, 'STEDHL', 0, 0], ['Polytechnique Montréal', 'Montréal', 84, 50, 'T', 0, 0], ['University of Toronto', 'Toronto', 92, 43, 'STEHL', 45000, 0],
  ['University of British Columbia (UBC)', 'Vancouver', 89, 50, 'STEHL', 32000, 0], ['Université de Sherbrooke', 'Sherbrooke', 72, 75, 'STEDH', 0, 0], ["Université d'Ottawa", 'Ottawa', 76, 70, 'SEDHL', 18000, 0],
  ['École polytechnique fédérale de Lausanne (EPFL)', 'Lausanne', 96, 30, 'ST', 0, 0], ['ETH Zurich', 'Zurich', 98, 22, 'ST', 0, 0], ['Université de Genève', 'Genève', 86, 75, 'SEDHL', 0, 0],
  ['Université de Lausanne (HEC Lausanne)', 'Lausanne', 85, 70, 'SEDH', 0, 0], ['Université de Saint-Gall (HSG)', 'Saint-Gall', 90, 20, 'E', 3000, 0],
  ['Université libre de Bruxelles (ULB)', 'Bruxelles', 80, 85, 'STEDHLA', 0, 0], ['UCLouvain', 'Louvain-la-Neuve', 82, 85, 'STEDHL', 0, 0], ['Université de Liège', 'Liège', 74, 88, 'STEDHL', 0, 0], ['KU Leuven', 'Louvain', 88, 60, 'STEH', 1200, 0],
  ['Technische Universität München (TUM)', 'Munich', 92, 35, 'ST', 0, 0], ['Ludwig-Maximilians-Universität (LMU)', 'Munich', 89, 50, 'SEHL', 0, 0], ['Université de Heidelberg', 'Heidelberg', 88, 50, 'SHL', 0, 0], ['Humboldt-Universität zu Berlin', 'Berlin', 86, 50, 'SEHL', 0, 0],
  ['TU Delft', 'Delft', 92, 45, 'T', 0, 0], ['Universiteit van Amsterdam', 'Amsterdam', 88, 55, 'SEDHL', 0, 0], ['Erasmus Universiteit Rotterdam', 'Rotterdam', 86, 50, 'ED', 0, 0], ['Universiteit Leiden', 'Leyde', 86, 55, 'SDHL', 0, 0], ['Maastricht University', 'Maastricht', 82, 60, 'EDH', 0, 0],
  ['Università Bocconi', 'Milan', 92, 25, 'ED', 14500, 0], ['Politecnico di Milano', 'Milan', 88, 40, 'TA', 3900, 0], ['Sapienza Università di Roma', 'Rome', 78, 70, 'SEDHL', 0, 0], ['Università di Bologna', 'Bologne', 82, 65, 'SEDHL', 0, 0],
  ['IE University', 'Madrid', 84, 45, 'EDH', 23000, 0], ['ESADE', 'Barcelone', 86, 35, 'ED', 22000, 0], ['Universidad Complutense de Madrid', 'Madrid', 76, 75, 'SEDHL', 0, 0], ['Universitat de Barcelona', 'Barcelone', 78, 70, 'SEDHL', 0, 0],
  ['Universidade de Lisboa', 'Lisbonne', 74, 75, 'STEDHL', 0, 0], ['Trinity College Dublin', 'Dublin', 87, 35, 'SEDHL', 0, 0], ['KTH Royal Institute of Technology', 'Stockholm', 88, 40, 'T', 0, 0], ['Lund University', 'Lund', 85, 50, 'SEDH', 0, 0], ['Københavns Universitet', 'Copenhague', 87, 45, 'SEDHL', 0, 0], ['Copenhagen Business School', 'Copenhague', 86, 35, 'E', 0, 0],
  ['University of Melbourne', 'Melbourne', 90, 55, 'STEDHLA', 0, 0], ['University of Sydney', 'Sydney', 88, 55, 'STEDHL', 0, 0], ['Australian National University', 'Canberra', 88, 55, 'SEHL', 0, 0],
  ["Université de Tokyo", 'Tokyo', 92, 20, 'STEH', 0, 0], ['Université de Kyoto', 'Kyoto', 89, 25, 'ST', 0, 0], ['Université Tsinghua', 'Pékin', 94, 20, 'STE', 0, 0], ['Université de Pékin', 'Pékin', 93, 20, 'SEHL', 0, 0],
  ['National University of Singapore (NUS)', 'Singapour', 95, 15, 'STEDH', 0, 0], ['Nanyang Technological University (NTU)', 'Singapour', 91, 25, 'STE', 0, 0], ['KAIST', 'Daejeon', 88, 30, 'ST', 0, 0], ['Université nationale de Séoul', 'Séoul', 88, 25, 'STEH', 0, 0], ['University of Hong Kong (HKU)', 'Hong Kong', 91, 25, 'STEDH', 0, 0]
];
EG.PROG_ETR = {
  S: [['Bachelor of Science — Physique et mathématiques', 'mpsi', ['maths', 'physique', 'international']], ['Bachelor of Science — Biologie', 'bio', ['bio', 'international']]],
  T: [['Computer Science (informatique)', 'info', ['info', 'data', 'international']], ['Engineering (ingénierie)', 'tech', ['meca', 'elec', 'industrie', 'international']]],
  E: [['Economics (économie)', 'eco', ['eco', 'finance', 'international']], ['Business & Management', 'gestion', ['gestion', 'commerce', 'marketing', 'international']]],
  D: [['Law (droit international, LLB)', 'droit', ['droit_etr', 'international']]],
  H: [['International Relations & Politics', 'politique', ['politique', 'international']], ['Psychologie', 'psycho', ['psycho', 'international']]],
  L: [['Langues, littératures et cultures', 'langues', ['langues', 'international']]],
  A: [['Arts, design et médias', 'arts', ['arts', 'design', 'international']]]
};
// Filières spécifiques très fréquentées par les Français (santé en Europe, art, sport universitaire)
// [intitulé, établissement, ville, prestige, accès, frais/an, durée, niveau, profil, tags, genre]
EG.SPECIAUX_ETR = [
  ['Médecine — programme en français (diplôme européen reconnu en France)', 'Université de médecine et de pharmacie Iuliu-Hațieganu', 'Cluj-Napoca', 72, 45, 7500, 6, 8, 'sante', ['docteur_med', 'spe_med_g', 'medecine', 'international'], 'med'],
  ['Médecine — programme en français (diplôme européen reconnu en France)', 'Université de médecine Grigore T. Popa', 'Iași', 68, 50, 6000, 6, 8, 'sante', ['docteur_med', 'spe_med_g', 'medecine', 'international'], 'med'],
  ['Médecine (diplôme européen reconnu en France)', 'Universidad Europea de Madrid', 'Madrid', 70, 40, 20000, 6, 8, 'sante', ['docteur_med', 'spe_med_g', 'medecine', 'international'], 'med'],
  ['Médecine (diplôme européen reconnu en France)', 'Universidade Fernando Pessoa', 'Porto', 64, 45, 13000, 6, 8, 'sante', ['docteur_med', 'spe_med_g', 'medecine', 'international'], 'med'],
  ['Médecine — contingent non-résidents (tirage au sort puis examen)', 'Université libre de Bruxelles (ULB)', 'Bruxelles', 80, 20, 900, 6, 8, 'sante', ['docteur_med', 'spe_med_g', 'medecine', 'international'], 'med'],
  ['Médecine vétérinaire — contingent non-résidents', 'Université de Liège', 'Liège', 78, 20, 900, 6, 5, 'sante', ['veterinaire_DE', 'international'], 'vet'],
  ['Médecine vétérinaire (en espagnol)', 'Universitat Autònoma de Barcelona', 'Barcelone', 72, 35, 3500, 5, 5, 'sante', ['veterinaire_DE', 'international'], 'vet'],
  ['Kinésithérapie — contingent non-résidents', 'Haute École Libre de Bruxelles Ilya Prigogine', 'Bruxelles', 66, 30, 900, 4, 5, 'paramed', ['kine_DE', 'international'], 'kine'],
  ['Kinésithérapie (diplôme reconnu en France)', 'Universidad Europea de Valencia', 'Valence (Espagne)', 62, 55, 12000, 4, 5, 'paramed', ['kine_DE', 'international'], 'kine'],
  ['Orthophonie (logopédie)', 'Haute École Léonard de Vinci', 'Bruxelles', 64, 35, 900, 4, 5, 'paramed', ['orthophonie', 'international'], 'para'],
  ['Bachelor of Music — interprétation, composition, production', 'Berklee College of Music', 'Boston', 88, 50, 52000, 4, 3, 'arts', ['musique', 'arts', 'international'], 'art'],
  ['Bachelor of Music / Dance / Drama', 'The Juilliard School', 'New York', 99, 7, 55000, 4, 3, 'arts', ['musique', 'theatre', 'danse', 'arts', 'international'], 'art'],
  ['Bachelor of Music', 'Royal Academy of Music', 'Londres', 95, 12, 30000, 4, 3, 'arts', ['musique', 'arts', 'international'], 'art'],
  ['Musique actuelle et performance', 'Liverpool Institute for Performing Arts (LIPA)', 'Liverpool', 82, 30, 24000, 3, 3, 'arts', ['musique', 'theatre', 'arts', 'international'], 'art'],
  ['Art dramatique (BA Acting)', 'Royal Academy of Dramatic Art (RADA)', 'Londres', 96, 4, 28000, 3, 3, 'arts', ['theatre', 'arts', 'international'], 'art'],
  ['Cinéma et télévision (BFA Film)', 'NYU Tisch School of the Arts', 'New York', 94, 12, 62000, 4, 3, 'arts', ['cinema', 'audiovisuel', 'arts', 'international'], 'art'],
  ['Art et design (BA Fine Art / Fashion / Graphic)', 'Central Saint Martins (University of the Arts London)', 'Londres', 95, 15, 30000, 3, 3, 'arts', ['arts', 'design', 'graphisme', 'mode', 'international'], 'art'],
  ['Design (BFA)', 'Parsons School of Design', 'New York', 92, 25, 58000, 4, 3, 'arts', ['arts', 'design', 'mode', 'international'], 'art'],
  ['Bachelor en hôtellerie internationale', 'EHL Hospitality Business School', 'Lausanne', 90, 45, 38000, 4, 3, 'hotel', ['hotellerie', 'gestion', 'international'], 'art'],
  ['Musique classique et jazz', 'Conservatoire royal de Bruxelles', 'Bruxelles', 84, 30, 900, 5, 5, 'arts', ['musique', 'arts', 'international'], 'art']
];
// Bourses sportives universitaires (NCAA) : études gratuites contre le sport à haut niveau
EG.NCAA = [['UCLA Bruins', 'Los Angeles'], ['Stanford Cardinal', 'Stanford'], ['Duke Blue Devils', 'Durham'], ['Kentucky Wildcats', 'Lexington'], ['Texas Longhorns', 'Austin'], ['Florida Gators', 'Gainesville'], ['Michigan Wolverines', 'Ann Arbor'], ['Miami Hurricanes', 'Miami']];
// Masters étrangers : [établissement, ville, prestige, accès, domaines, durée]
EG.MASTERS_ETR = [
  ['London School of Economics (LSE)', 'Londres', 97, 12, 'EDH', 1], ['University of Oxford', 'Oxford', 99, 12, 'STEDHL', 1], ['University of Cambridge', 'Cambridge', 99, 12, 'STEHL', 1], ['Imperial College London', 'Londres', 96, 18, 'STE', 1], ['University College London (UCL)', 'Londres', 93, 30, 'STEDHLA', 1],
  ['Columbia University', 'New York', 97, 15, 'STEDHL', 2], ['Harvard Kennedy School', 'Cambridge (Massachusetts)', 99, 10, 'EH', 2], ['Stanford University', 'Stanford', 100, 8, 'STE', 2], ['MIT', 'Cambridge (Massachusetts)', 100, 8, 'ST', 2], ['UC Berkeley', 'Berkeley', 96, 15, 'STE', 2], ['NYU Stern', 'New York', 92, 20, 'E', 2],
  ['ETH Zurich', 'Zurich', 98, 25, 'ST', 2], ['EPFL', 'Lausanne', 96, 30, 'ST', 2], ['HEC Lausanne', 'Lausanne', 88, 35, 'E', 2], ['Université de Genève — Institut de hautes études internationales', 'Genève', 92, 25, 'HD', 2],
  ['Università Bocconi', 'Milan', 92, 25, 'E', 2], ['IE Business School', 'Madrid', 86, 40, 'E', 1], ['ESADE', 'Barcelone', 88, 35, 'E', 1], ['Rotterdam School of Management', 'Rotterdam', 88, 30, 'E', 1], ['TU Delft', 'Delft', 92, 35, 'T', 2],
  ['Copenhagen Business School', 'Copenhague', 86, 35, 'E', 2], ['TUM', 'Munich', 92, 35, 'ST', 2], ['Karolinska Institutet', 'Stockholm', 94, 20, 'S', 2], ['University of Toronto', 'Toronto', 92, 35, 'STEH', 2], ['McGill University', 'Montréal', 90, 40, 'STEDH', 2],
  ['NUS', 'Singapour', 95, 18, 'STE', 1], ['HKUST', 'Hong Kong', 90, 25, 'TE', 1], ['Université Tsinghua (Schwarzman Scholars)', 'Pékin', 96, 4, 'EH', 1], ['Université de Tokyo', 'Tokyo', 92, 20, 'ST', 2], ['University of Melbourne', 'Melbourne', 90, 45, 'STEH', 2]
];
EG.LETTRE_DOM = { S: ['maths', 'physique', 'bio', 'chimie', 'recherche', 'sciences'], T: ['info', 'data', 'ingenieur', 'meca', 'elec', 'industrie', 'reseau', 'energie', 'genie_civil'], E: ['eco', 'gestion', 'finance', 'commerce', 'marketing', 'compta', 'grande_ecole', 'audit', 'banque'], D: ['droit', 'juridique', 'droit_etr'], H: ['politique', 'iep', 'socio', 'histoire', 'psycho', 'social'], L: ['langues', 'lettres', 'journalisme', 'communication'], A: ['arts', 'design', 'musique', 'theatre', 'cinema', 'audiovisuel'] };
// Villes étrangères proposées en emploi selon le secteur
EG.VILLES_JOB_ETR = ['Londres', 'Genève', 'Zurich', 'Luxembourg', 'Bruxelles', 'New York', 'San Francisco', 'Montréal', 'Berlin', 'Amsterdam', 'Dubaï', 'Singapour', 'Hong Kong'];
EG.SECTEURS_ETR = ['Finance', 'Banque', 'Conseil', 'Numérique', 'Marketing', 'Recherche', 'Jeu vidéo', 'Aéronautique', 'Énergie', 'Chimie', 'Santé-industrie', 'Hôtellerie-restauration', 'Tourisme', 'Droit', 'Communication', 'Assurance', 'Ressources humaines', 'Design', 'Architecture', 'Industrie'];
// Où l'on cherche du travail après des études dans une ville universitaire
EG.HUB_EMPLOI = { Stanford: 'San Francisco', Berkeley: 'San Francisco', 'Cambridge (Massachusetts)': 'Boston', 'New Haven': 'New York', Princeton: 'New York', Ithaca: 'New York', Philadelphie: 'New York', Durham: 'New York', 'Ann Arbor': 'Chicago', Evanston: 'Chicago', Gainesville: 'Miami', Lexington: 'Chicago', Austin: 'Austin', Providence: 'Boston', Hanover: 'Boston', Pasadena: 'Los Angeles', 'Urbana-Champaign': 'Chicago', Baltimore: 'Washington', Pittsburgh: 'New York', Oxford: 'Londres', Cambridge: 'Londres', Coventry: 'Londres', 'Saint Andrews': 'Édimbourg', Bath: 'Londres', Exeter: 'Londres', 'Durham (Royaume-Uni)': 'Londres', York: 'Londres', Lancaster: 'Manchester', 'Louvain-la-Neuve': 'Bruxelles', Louvain: 'Bruxelles', Liège: 'Bruxelles', Namur: 'Bruxelles', Mons: 'Bruxelles', Gand: 'Bruxelles', Delft: 'Amsterdam', Leyde: 'Amsterdam', Utrecht: 'Amsterdam', Heidelberg: 'Francfort', Karlsruhe: 'Munich', 'Saint-Gall': 'Zurich', Lausanne: 'Genève', Neuchâtel: 'Genève', Fribourg: 'Genève', Lund: 'Stockholm', Uppsala: 'Stockholm', Espoo: 'Helsinki', Kyoto: 'Tokyo', Daejeon: 'Séoul', Canberra: 'Sydney', Sherbrooke: 'Montréal', 'Trois-Rivières': 'Montréal', Chicoutimi: 'Québec', Rimouski: 'Québec', Waterloo: 'Toronto', 'Ben Guérir': 'Casablanca', Rabat: 'Casablanca', 'Cluj-Napoca': 'Bucarest', Iași: 'Bucarest' };
EG.VILLES_ETR.Bucarest = ['RO', 600];
