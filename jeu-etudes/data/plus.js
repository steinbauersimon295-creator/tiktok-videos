// Extension de la base : écoles post-bac, universités privées, formations de santé, concours, métiers, universités étrangères.
// Ordres de grandeur 2025-2026 (taux d'accès estimés, frais annuels, salaires bruts en k€).
(function () {
  // ---------- Villes ajoutées (pour que chaque école soit bien localisée) ----------
  Object.assign(EG.VILLES_EXTRA, {
    'Saint-Ouen-sur-Seine': '93', 'Ivry-sur-Seine': '94', 'Villejuif': '94', 'Le Kremlin-Bicêtre': '94', 'Cachan': '94', 'Sceaux': '92', 'Issy-les-Moulineaux': '92', 'Levallois-Perret': '92', 'Courbevoie': '92', 'Puteaux': '92', 'Montrouge': '92', 'Malakoff': '92', 'Gif-sur-Yvette': '91', 'Saint-Quentin-en-Yvelines': '78', 'Noisy-le-Grand': '93', 'Montreuil': '93', 'Pantin': '93', 'Fontainebleau': '77', 'Marne-la-Vallée': '77', 'Écully': '69', 'Bron': '69', 'Vaulx-en-Velin': '69', 'Talence': '33', 'Mérignac': '33', 'Sophia-Antipolis': '06', 'Antibes': '06', 'Labège': '31', 'Blagnac': '31', 'Arles': '13', 'Aubagne': '13', 'Gardanne': '13', 'Valbonne': '06', 'Annecy-le-Vieux': '74', 'Le Bourget-du-Lac': '73', 'Villeneuve-d\'Ascq': '59', 'Roubaix': '59', 'Tourcoing': '59', 'Valenciennes': '59', 'Cergy': '95', 'Saint-Nazaire': '44', 'Cholet': '49', 'Laval': '53', 'Vannes': '56', 'Lannion': '22', 'Saint-Brieuc': '22', 'Quimper': '29', 'Bayonne': '64', 'Anglet': '64', 'Biarritz': '64', 'Rodez': '12', 'Albi': '81', 'Castres': '81', 'Tarbes': '65', 'Sète': '34', 'Béziers': '34', 'Alès': '30', 'Châlons-en-Champagne': '51', 'Troyes': '10', 'Charleville-Mézières': '08', 'Épinal': '88', 'Colmar': '68', 'Belfort': '90', 'Montbéliard': '25', 'Chalon-sur-Saône': '71', 'Mâcon': '71', 'Nevers': '58', 'Auxerre': '89', 'Bourges': '18', 'Blois': '41', 'Chartres': '28', 'Châteauroux': '36', 'Vichy': '03', 'Montluçon': '03', 'Le Puy-en-Velay': '43', 'Aurillac': '15', 'Valence': '26', 'Romans-sur-Isère': '26', 'Bourg-en-Bresse': '01', 'Annemasse': '74', 'Chamonix-Mont-Blanc': '74', 'Évian-les-Bains': '74', 'Gap': '05', 'Digne-les-Bains': '04', 'Ajaccio': '2A', 'Bastia': '2B', 'Corte': '2B', 'Perpignan': '66', 'Carcassonne': '11', 'Narbonne': '11', 'Foix': '09', 'Auch': '32', 'Agen': '47', 'Périgueux': '24', 'Angoulême': '16', 'Cognac': '16', 'Niort': '79', 'La Roche-sur-Yon': '85', 'Les Sables-d\'Olonne': '85', 'Saintes': '17', 'Rochefort': '17', 'Brive-la-Gaillarde': '19', 'Guéret': '23', 'Cherbourg-en-Cotentin': '50', 'Saint-Lô': '50', 'Alençon': '61', 'Évreux': '27', 'Dieppe': '76', 'Beauvais': '60', 'Compiègne': '60', 'Saint-Quentin': '02', 'Laon': '02', 'Arras': '62', 'Lens': '62', 'Boulogne-sur-Mer': '62', 'Calais': '62', 'Dunkerque': '59', 'Melun': '77', 'Meaux': '77', 'Versailles': '78', 'Le Mans': '72', 'Angers': '49', 'Lorient': '56', 'Saint-Malo': '35', 'Bruz': '35', 'Plouzané': '29', 'Kourou': '973', 'Saint-Pierre': '974', 'Le Tampon': '974', 'Fort-de-France': '972', 'Basse-Terre': '971', 'Mamoudzou': '976', 'Font-Romeu-Odeillo-Via': '66', 'Hyères': '83', 'Fréjus': '83', 'Saint-Raphaël': '83', 'Menton': '06', 'Cannes': '06', 'Grasse': '06', 'Vienne': '38', 'Voiron': '38', 'Roanne': '42', 'Thonon-les-Bains': '74', 'Montélimar': '26', 'Orange': '84', 'Cavaillon': '84', 'Salon-de-Provence': '13', 'Chinon': '37', 'Istres': '13', 'Martigues': '13', 'La Ciotat': '13'
  });

  // ---------- Universités privées (licences payantes) ----------
  EG.UNIVS.push(
    { id: 'icp', n: 'Institut catholique de Paris', dep: '75', v: 'Paris', dom: 'DELH', pres: 66, frais: 6800 },
    { id: 'ucl', n: 'Université catholique de Lille', dep: '59', v: 'Lille', dom: 'DELHSM', pres: 64, frais: 5600 },
    { id: 'ucly', n: 'Université catholique de Lyon (UCLy)', dep: '69', v: 'Lyon', dom: 'DELHS', pres: 62, frais: 5200 },
    { id: 'uco', n: 'Université catholique de l\'Ouest (UCO)', dep: '49', v: 'Angers', dom: 'DELHS', pres: 58, frais: 4600 },
    { id: 'ict', n: 'Institut catholique de Toulouse', dep: '31', v: 'Toulouse', dom: 'DELH', pres: 57, frais: 4400 }
  );

  // ---------- Nouvelles écoles post-bac ----------
  const E = (n, dep, v, k, t, acc, frais, pres, p, tags, dur) => EG.ECOLES_PB.push({ n, dep, v, k, t, acc, frais, pres, p, tags, dur });
  const ING = "École d'ingénieurs post-bac (5 ans)", INGP = "École d'ingénieurs publique post-bac (5 ans)";
  [
    ['ESIEE Paris', '93', 'Noisy-le-Grand', 9200, 66, 45, ['ingenieur', 'elec', 'info']], ['ESIGELEC', '76', 'Rouen', 8600, 62, 55, ['ingenieur', 'elec', 'info']],
    ['ESTP — cycle ingénieur post-bac', '94', 'Cachan', 10500, 76, 30, ['ingenieur', 'btp', 'genie_civil']], ['CESI École d\'ingénieurs', '92', 'Nanterre', 7900, 56, 60, ['ingenieur', 'industrie', 'info']],
    ['ECAM Rennes — Louis de Broglie', '35', 'Bruz', 8200, 62, 50, ['ingenieur', 'meca', 'industrie']], ['EPMI — ECAM-EPMI', '95', 'Cergy', 8300, 58, 55, ['ingenieur', 'elec', 'industrie']],
    ['ISTOM — agro-développement international', '49', 'Angers', 7900, 55, 60, ['ingenieur', 'agri', 'international']], ['ESA — École supérieure d\'agricultures', '49', 'Angers', 7600, 62, 50, ['ingenieur', 'agri', 'agroalimentaire']],
    ['UniLaSalle — campus de Beauvais', '60', 'Beauvais', 8100, 64, 48, ['ingenieur', 'agri', 'geosciences']], ['UniLaSalle — campus de Rouen', '76', 'Rouen', 8100, 60, 52, ['ingenieur', 'chimie', 'agri']],
    ['ISARA — agriculture, alimentation, environnement', '69', 'Lyon', 7800, 60, 52, ['ingenieur', 'agri', 'agroalimentaire', 'environnement']], ['École d\'ingénieurs de Purpan', '31', 'Toulouse', 7700, 62, 50, ['ingenieur', 'agri', 'agroalimentaire']],
    ['EBI — École de biologie industrielle', '95', 'Cergy', 8400, 58, 50, ['ingenieur', 'bio', 'chimie']], ['ESCOM Chimie', '60', 'Compiègne', 7900, 58, 50, ['ingenieur', 'chimie']],
    ['ISIPCA — parfum, cosmétique, aromatique', '78', 'Versailles', 7500, 66, 30, ['ingenieur', 'chimie', 'luxe']], ['ESILV — De Vinci Engineering (campus Nantes)', '44', 'Nantes', 9900, 60, 50, ['ingenieur', 'info', 'data']],
    ['EFREI Bordeaux', '33', 'Bordeaux', 9200, 58, 55, ['ingenieur', 'info', 'reseau']], ['EPITA — campus de Lyon', '69', 'Lyon', 10200, 62, 50, ['ingenieur', 'info', 'cyber']],
    ['EPITA — campus de Toulouse', '31', 'Toulouse', 10200, 60, 50, ['ingenieur', 'info', 'cyber']], ['EPF — campus de Troyes', '10', 'Troyes', 9200, 58, 55, ['ingenieur', 'energie', 'industrie']],
    ['ESTACA — campus de Laval', '53', 'Laval', 9800, 62, 45, ['ingenieur', 'auto', 'aero']], ['IPSA Toulouse', '31', 'Toulouse', 9600, 60, 50, ['ingenieur', 'aero']],
    ['ISEN Yncréa Méditerranée — Marseille', '13', 'Marseille', 7900, 58, 55, ['ingenieur', 'info', 'elec']], ['ECE Lyon', '69', 'Lyon', 9900, 57, 55, ['ingenieur', 'info', 'energie']],
    ['ISAE-SUPMECA — campus de Toulon', '83', 'Toulon', 650, 64, 40, ['ingenieur', 'meca']], ['ENI Val de Loire (INSA CVL)', '41', 'Blois', 618, 64, 40, ['ingenieur', 'industrie', 'energie']],
    ['ENSIM — via Polytech et prépa intégrée', '72', 'Le Mans', 618, 62, 40, ['ingenieur', 'audio', 'meca']], ['ENSISA — prépa intégrée', '68', 'Mulhouse', 618, 62, 40, ['ingenieur', 'meca', 'industrie']],
    ['ENSGSI — génie des systèmes et innovation', '54', 'Nancy', 618, 60, 45, ['ingenieur', 'industrie']], ['Sup Galilée — prépa intégrée', '93', 'Villetaneuse', 618, 58, 50, ['ingenieur', 'info', 'maths']],
    ['ENSEA — prépa intégrée', '95', 'Cergy', 618, 66, 35, ['ingenieur', 'elec', 'info']], ['ISEL — ingénierie logistique', '76', 'Le Havre', 618, 56, 50, ['ingenieur', 'logistique']],
    ['ESIX Normandie', '50', 'Cherbourg-en-Cotentin', 618, 56, 50, ['ingenieur', 'energie', 'meca']], ['ENSIBS — cybersécurité', '56', 'Vannes', 618, 64, 35, ['ingenieur', 'cyber', 'info']],
    ['ENSTA Bretagne — prépa intégrée', '29', 'Brest', 618, 70, 30, ['ingenieur', 'meca', 'robotique']], ['ENSIAME', '59', 'Valenciennes', 618, 58, 45, ['ingenieur', 'meca', 'industrie']],
    ['EEIGM — génie des matériaux', '54', 'Nancy', 618, 60, 40, ['ingenieur', 'chimie', 'industrie']], ['Polytech Dijon — PeiP', '21', 'Dijon', 618, 62, 40, ['ingenieur', 'info', 'industrie']],
    ['Polytech Lyon — PeiP (campus de Villeurbanne)', '69', 'Villeurbanne', 618, 64, 40, ['ingenieur', 'meca', 'info']], ['Polytech Montpellier — PeiP (Sète)', '34', 'Sète', 618, 58, 45, ['ingenieur', 'environnement']]
  ].forEach(x => E(x[0], x[1], x[2], 'inge5', x[3] > 2000 ? ING : INGP, x[5], x[3], x[4], 'scidur', x[6]));
  const BBA = 'Bachelor en management (3 ou 4 ans)';
  [
    ['ISG — programme Bachelor', '75', 'Paris', 9800, 56, 65], ['INSEEC Bachelor — campus de Bordeaux', '33', 'Bordeaux', 9500, 56, 65], ['INSEEC Bachelor — campus de Lyon', '69', 'Lyon', 9500, 56, 65],
    ['EDC Paris Business School — Bachelor', '92', 'Courbevoie', 10200, 58, 60], ['ISC Paris — Bachelor', '75', 'Paris', 9400, 55, 65], ['Burgundy School of Business — Bachelor', '21', 'Dijon', 9200, 60, 55],
    ['ESC Clermont — Bachelor', '63', 'Clermont-Ferrand', 8600, 58, 60], ['Brest Business School — Bachelor', '29', 'Brest', 8200, 55, 62], ['South Champagne Business School — Bachelor', '10', 'Troyes', 8300, 54, 62],
    ['ESC Pau — Bachelor', '64', 'Pau', 8400, 55, 62], ['NEOMA Bachelor — Reims', '51', 'Reims', 10400, 64, 45], ['NEOMA Bachelor — Rouen', '76', 'Rouen', 10400, 64, 45],
    ['KEDGE Bachelor — Marseille', '13', 'Marseille', 9900, 62, 50], ['KEDGE Bachelor — Toulon', '83', 'Toulon', 9600, 60, 52], ['EM Normandie — BBA (campus du Havre)', '76', 'Le Havre', 10600, 60, 50],
    ['IÉSEG — Bachelor in International Business (Paris)', '92', 'Courbevoie', 12500, 70, 40], ['ESSCA — Bachelor in Management (Aix)', '13', 'Aix-en-Provence', 10900, 64, 45], ['IDRAC Business School', '69', 'Lyon', 8400, 52, 70],
    ['ESDES — Bachelor', '69', 'Lyon', 9100, 58, 55], ['EM Lyon — Bachelor (campus de Saint-Étienne)', '42', 'Saint-Étienne', 13500, 72, 35], ['TBS Education — Bachelor (Barcelone)', 'ETR', 'Barcelone', 12200, 66, 40],
    ['ESCE — campus de Lyon', '69', 'Lyon', 10400, 58, 55], ['PSB — Paris School of Business (Bachelor)', '75', 'Paris', 10600, 56, 60], ['Sup de Vinci', '92', 'Puteaux', 9100, 52, 70]
  ].forEach(x => { if (x[1] !== 'ETR') E(x[0], x[1], x[2], 'bba', BBA, x[5], x[3], x[4], 'commerce', ['commerce', 'gestion', 'marketing']); });
  // Hôtellerie, luxe, tourisme
  [
    ['Institut Lyfe (ex-Institut Paul Bocuse)', '69', 'Écully', 'Bachelor management international de l\'hôtellerie et de la restauration', 35, 12800, 82, ['hotellerie', 'cuisine', 'gestion', 'luxe']],
    ['Vatel — Paris', '75', 'Paris', 'Bachelor en management hôtelier international', 55, 11200, 70, ['hotellerie', 'gestion', 'tourisme']],
    ['Vatel — Nîmes', '30', 'Nîmes', 'Bachelor en management hôtelier international', 60, 9800, 66, ['hotellerie', 'gestion', 'tourisme']],
    ['Ferrandi Paris — Bachelor arts culinaires', '75', 'Paris', 'Bachelor arts culinaires et entrepreneuriat', 30, 13000, 80, ['cuisine', 'hotellerie', 'entrepreneuriat']],
    ['École Ducasse — Paris Studio', '92', 'Meudon', 'Bachelor arts culinaires (Alain Ducasse)', 45, 17500, 74, ['cuisine', 'hotellerie']],
    ['Institut de tourisme de Nice — IAE Nice', '06', 'Nice', 'Licence sélective tourisme et hôtellerie', 40, 178, 60, ['tourisme', 'hotellerie']],
    ['Institut français de la mode (IFM) — Bachelor', '75', 'Paris', 'Bachelor mode : création, savoir-faire ou management', 15, 11000, 88, ['mode', 'design', 'luxe']],
    ['ESMOD Paris', '75', 'Paris', 'Diplôme de styliste-modéliste (3 ans)', 60, 10800, 66, ['mode', 'design']],
    ['ESMOD Lyon', '69', 'Lyon', 'Diplôme de styliste-modéliste (3 ans)', 62, 10200, 62, ['mode', 'design']],
    ['Mod\'Art International', '75', 'Paris', 'Bachelor mode et luxe', 65, 9700, 58, ['mode', 'luxe', 'marketing']]
  ].forEach(x => E(x[0], x[1], x[2], 'bba', x[3], x[4], x[5], x[6], x[7].includes('mode') ? 'arts' : 'hotel', x[7], 3));
  // Communication, journalisme, numérique créatif
  [
    ['CELSA Sorbonne Université — Licence information et communication', '92', 'Neuilly-sur-Seine', 'licsel', 'Licence sélective information-communication', 8, 254, 86, 'lettres', ['communication', 'journalisme']],
    ['IUT de Lannion — BUT journalisme', '22', 'Lannion', 'licsel', 'BUT Information-communication, parcours journalisme (reconnu par la profession)', 6, 178, 78, 'lettres', ['journalisme', 'communication']],
    ['IUT de Tours — BUT journalisme', '37', 'Tours', 'licsel', 'BUT Information-communication, parcours journalisme (reconnu par la profession)', 6, 178, 78, 'lettres', ['journalisme', 'communication']],
    ['IUT de Cannes — BUT journalisme', '06', 'Cannes', 'licsel', 'BUT Information-communication, parcours journalisme (reconnu par la profession)', 7, 178, 74, 'lettres', ['journalisme', 'communication']],
    ['ISCOM', '75', 'Paris', 'bba', 'Bachelor communication et publicité', 60, 9500, 58, 'lettres', ['communication', 'marketing']],
    ['EFAP', '75', 'Paris', 'bba', 'Bachelor communication et relations presse', 60, 9800, 58, 'lettres', ['communication', 'marketing']],
    ['Sup de Pub', '75', 'Paris', 'bba', 'Bachelor publicité et création', 62, 9900, 56, 'arts', ['communication', 'graphisme']],
    ['HETIC', '93', 'Montreuil', 'bba', 'Bachelor web et numérique', 45, 9200, 62, 'info', ['web', 'info', 'design']],
    ['Epitech — programme grande école (Paris)', '94', 'Le Kremlin-Bicêtre', 'inge5', 'Expert en technologies de l\'information (5 ans)', 70, 9900, 62, 'info', ['info', 'web', 'ingenieur']],
    ['Epitech — Marseille', '13', 'Marseille', 'inge5', 'Expert en technologies de l\'information (5 ans)', 72, 9300, 58, 'info', ['info', 'web', 'ingenieur']],
    ['Epitech — Rennes', '35', 'Rennes', 'inge5', 'Expert en technologies de l\'information (5 ans)', 72, 9300, 58, 'info', ['info', 'web', 'ingenieur']],
    ['École 42 — Paris', '75', 'Paris', 'bba', 'Formation gratuite en programmation (piscine de sélection)', 15, 0, 72, 'info', ['info', 'web']],
    ['42 Lyon Auvergne-Rhône-Alpes', '69', 'Villeurbanne', 'bba', 'Formation gratuite en programmation (piscine de sélection)', 18, 0, 66, 'info', ['info', 'web']],
    ['42 Le Havre', '76', 'Le Havre', 'bba', 'Formation gratuite en programmation (piscine de sélection)', 22, 0, 62, 'info', ['info', 'web']],
    ['42 Perpignan', '66', 'Perpignan', 'bba', 'Formation gratuite en programmation (piscine de sélection)', 24, 0, 60, 'info', ['info', 'web']],
    ['42 Mulhouse', '68', 'Mulhouse', 'bba', 'Formation gratuite en programmation (piscine de sélection)', 24, 0, 60, 'info', ['info', 'web']],
    ['Guardia Cybersecurity School', '69', 'Lyon', 'bba', 'Bachelor cybersécurité', 55, 9500, 58, 'info', ['cyber', 'reseau', 'info']]
  ].forEach(x => E(x[0], x[1], x[2], x[3], x[4], x[5], x[6], x[7], x[8], x[9], x[3] === 'licsel' ? 3 : undefined));
  // Art, design, animation, jeu vidéo
  [
    ['ISART Digital Paris', '75', 'Paris', 'Jeu vidéo et animation 3D (5 ans)', 45, 10900, 72, ['jeu_video', 'animation', 'info']], ['ISART Digital Montréal', null, null],
    ['École Bellecour', '69', 'Lyon', 'Animation, jeu vidéo et design (5 ans)', 50, 9600, 66, ['animation', 'jeu_video', 'design']], ['Creajeux', '30', 'Nîmes', 'Création de jeux vidéo (5 ans)', 60, 8600, 60, ['jeu_video', 'info']],
    ['e-artsup', '94', 'Le Kremlin-Bicêtre', 'Design et direction artistique (5 ans)', 60, 9900, 60, ['design', 'graphisme']], ['MoPA — animation 3D', '13', 'Arles', 'Réalisateur(trice) en animation 3D (5 ans)', 12, 8600, 84, ['animation', 'cinema']],
    ['LISAA Paris', '75', 'Paris', 'Arts appliqués : graphisme, animation, mode, architecture intérieure', 60, 9800, 60, ['design', 'graphisme', 'animation']], ['LISAA Bordeaux', '33', 'Bordeaux', 'Arts appliqués : graphisme, animation, architecture intérieure', 62, 9300, 56, ['design', 'graphisme']],
    ['ECV — École de communication visuelle (Nantes)', '44', 'Nantes', 'Design graphique et digital (5 ans)', 55, 9200, 62, ['graphisme', 'design', 'web']], ['Strate École de design', '92', 'Sèvres', 'Design industriel et interactif (5 ans)', 35, 11500, 78, ['design']],
    ['ESAD Reims', '51', 'Reims', 'DNSEP design et art', 20, 600, 74, ['design', 'arts']], ['ESAD Orléans', '45', 'Orléans', 'DNSEP design visuel et graphique', 22, 600, 70, ['design', 'graphisme']],
    ['ESAD Saint-Étienne', '42', 'Saint-Étienne', 'DNSEP art et design', 22, 600, 72, ['design', 'arts']], ['École supérieure d\'art et de design de Valenciennes', '59', 'Valenciennes', 'DNSEP art et design', 25, 450, 64, ['design', 'arts']],
    ['ESAD Amiens', '80', 'Amiens', 'DNSEP design graphique', 25, 500, 66, ['graphisme', 'design']], ['École nationale supérieure d\'art et de design de Nancy', '54', 'Nancy', 'DNSEP art et design', 20, 450, 74, ['arts', 'design']],
    ['Beaux-Arts de Bordeaux (EBABX)', '33', 'Bordeaux', 'DNSEP art et design', 20, 500, 70, ['arts', 'design']], ['École supérieure d\'art d\'Avignon', '84', 'Avignon', 'DNSEP art et conservation', 25, 450, 62, ['arts', 'patrimoine']],
    ['École européenne supérieure de l\'image (Angoulême-Poitiers)', '16', 'Angoulême', 'DNSEP bande dessinée et image', 15, 450, 80, ['arts', 'graphisme', 'edition']], ['École Brassart — Tours', '37', 'Tours', 'Arts appliqués et animation', 62, 8400, 54, ['design', 'animation']],
    ['Institut national du patrimoine (INP) — restaurateurs', '93', 'Aubervilliers', 'Restaurateur(trice) du patrimoine (5 ans, concours)', 8, 600, 88, ['patrimoine', 'arts', 'metiers_art']], ['École du Louvre', '75', 'Paris', 'Premier cycle histoire de l\'art et archéologie', 30, 650, 84, ['patrimoine', 'culture', 'histoire']]
  ].forEach(x => { if (x[1]) E(x[0], x[1], x[2], x[0].includes('Louvre') ? 'licsel' : 'art', x[3], x[4], x[5], x[6], 'arts', x[7], x[0].includes('Louvre') ? 3 : undefined); });
  // Cinéma, musique, scène
  [
    ['ESRA — École supérieure de réalisation audiovisuelle (Paris)', '75', 'Paris', 'cine', 'Réalisation et production audiovisuelle (3 ans)', 55, 9800, 66, ['cinema', 'audiovisuel']],
    ['ESRA Bretagne', '35', 'Rennes', 'cine', 'Réalisation et production audiovisuelle (3 ans)', 60, 8900, 60, ['cinema', 'audiovisuel']],
    ['EICAR — École internationale de cinéma', '93', 'Saint-Denis', 'cine', 'Cinéma et audiovisuel (3 ans)', 62, 9500, 58, ['cinema', 'audiovisuel']],
    ['3IS — Institut international de l\'image et du son', '78', 'Saint-Quentin-en-Yvelines', 'cine', 'Cinéma, son et spectacle vivant (3 ans)', 60, 9200, 60, ['cinema', 'audiovisuel', 'audio']],
    ['CLCF — Conservatoire libre du cinéma français', '75', 'Paris', 'cine', 'Réalisation cinéma (3 ans)', 65, 8000, 56, ['cinema']],
    ['École de la Cité (Luc Besson)', '93', 'Saint-Denis', 'cine', 'Formation gratuite au cinéma (2 ans, sans bac requis)', 3, 0, 80, ['cinema', 'audiovisuel']],
    ['Pôle supérieur Paris Boulogne-Billancourt (PSPBB)', '92', 'Boulogne-Billancourt', 'musique', 'Diplôme national supérieur professionnel de musicien', 15, 450, 78, ['musique']],
    ['ESMD — Pôle supérieur de Lille', '59', 'Lille', 'musique', 'Diplôme national supérieur professionnel de musicien', 18, 450, 72, ['musique']],
    ['Pôle Aliénor — Poitiers', '86', 'Poitiers', 'musique', 'Diplôme national supérieur professionnel de musicien', 22, 400, 66, ['musique']],
    ['MAI — Music Academy International', '54', 'Nancy', 'musique', 'Musiques actuelles : interprète, auteur-compositeur (3 ans)', 60, 6900, 60, ['musique']],
    ['ATLA — école de musiques actuelles', '75', 'Paris', 'musique', 'Musiques actuelles et jazz (3 ans)', 60, 6500, 58, ['musique']],
    ['SAE Institute Paris', '93', 'Saint-Ouen-sur-Seine', 'musique', 'Ingénierie du son et production musicale (3 ans)', 60, 9900, 60, ['musique', 'audio']],
    ['ERAC — École régionale d\'acteurs de Cannes', '06', 'Cannes', 'theatre', 'Diplôme national supérieur professionnel de comédien', 3, 450, 82, ['theatre']],
    ['École du Nord — Lille', '59', 'Lille', 'theatre', 'Diplôme national supérieur professionnel de comédien', 3, 450, 80, ['theatre']],
    ['École du TNB — Rennes', '35', 'Rennes', 'theatre', 'Diplôme national supérieur professionnel de comédien', 3, 450, 82, ['theatre']],
    ['École de la Comédie de Saint-Étienne', '42', 'Saint-Étienne', 'theatre', 'Diplôme national supérieur professionnel de comédien', 3, 450, 80, ['theatre']],
    ['Cours Florent', '75', 'Paris', 'theatre', 'Formation de l\'acteur (3 ans)', 70, 6900, 66, ['theatre', 'cinema']],
    ['Conservatoire de Paris — danse (CNSMDP)', '75', 'Paris', 'theatre', 'Diplôme national supérieur professionnel de danseur', 4, 450, 92, ['danse']],
    ['Centre national de danse contemporaine (CNDC) — Angers', '49', 'Angers', 'theatre', 'Danseur(se) contemporain(e) (3 ans)', 6, 450, 82, ['danse']],
    ['Pôle supérieur de danse Rosella Hightower — Cannes', '06', 'Cannes', 'theatre', 'Diplôme national supérieur professionnel de danseur', 10, 450, 80, ['danse']]
  ].forEach(x => E(x[0], x[1], x[2], x[3], x[4], x[5], x[6], x[7], 'arts', x[8]));
  // Sport
  [
    ['ENSM — École nationale des sports de montagne', '74', 'Chamonix-Mont-Blanc', 'Diplôme d\'État de moniteur de ski / guide de haute montagne', 25, 3500, 78, ['sport', 'coach']],
    ['CREPS de Montpellier — BPJEPS et DEJEPS', '34', 'Montpellier', 'Diplôme d\'éducateur sportif (BPJEPS puis DEJEPS)', 45, 4500, 58, ['sport', 'coach']],
    ['CREPS d\'Île-de-France (Châtenay-Malabry)', '92', 'Châtenay-Malabry', 'Diplôme d\'éducateur sportif (BPJEPS puis DEJEPS)', 40, 4800, 60, ['sport', 'coach']],
    ['CREPS de Bordeaux-Aquitaine (Talence)', '33', 'Talence', 'Diplôme d\'éducateur sportif (BPJEPS puis DEJEPS)', 45, 4500, 58, ['sport', 'coach']],
    ['Amos Sport Business School — Paris', '75', 'Paris', 'Bachelor management du sport', 60, 9400, 58, ['sport', 'commerce', 'marketing']],
    ['Amos Sport Business School — Lyon', '69', 'Lyon', 'Bachelor management du sport', 62, 8900, 56, ['sport', 'commerce', 'marketing']],
    ['ISC Sport — École de commerce du sport (Paris)', '75', 'Paris', 'Bachelor marketing et événementiel sportif', 62, 8800, 54, ['sport', 'marketing']]
  ].forEach(x => E(x[0], x[1], x[2], 'bba', x[3], x[4], x[5], x[6], 'sport', x[7], 3));
  // Ostéopathie, diététique, etc.
  EG.PARAMED.push(
    ['Ostéopathie — diplôme d\'ostéopathe (5 ans, école agréée)', 5, 55, ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Lille', 'Nantes', 'Rennes', 'Montpellier', 'Nice', 'Strasbourg', 'Grenoble'], ['osteo', 'paramedical', 'sante']],
    ['Préparateur(trice) en pharmacie (DEUST)', 2, 50, ['Paris', 'Lyon', 'Marseille', 'Lille', 'Bordeaux', 'Toulouse', 'Nantes', 'Rouen', 'Montpellier', 'Clermont-Ferrand'], ['pharma_prep', 'sante']]
  );
  EG.BTSS.push(
    { c: 'DIET', n: 'Diététique et nutrition', p: 'paramed', tags: ['dietetique', 'sante'], spread: 'B', acc: 22, agri: false },
    { c: 'MMV', n: 'Métiers de la mode — vêtements', p: 'arts', tags: ['mode', 'design'], spread: ['Paris', 'Lyon', 'Lille', 'Marseille', 'Nantes', 'Toulouse', 'Bordeaux', 'Roubaix', 'Cholet', 'Troyes', 'Strasbourg'], acc: 35, agri: false },
    { c: 'ECO', n: 'Métiers de l\'esthétique — cosmétique, parfumerie', p: 'beaute', tags: ['beaute', 'luxe'], spread: 'B', acc: 40, agri: false },
    { c: 'GTLA2', n: 'Transport et prestations logistiques', p: 'tech', tags: ['logistique'], spread: 'B', acc: 60, agri: false },
    { c: 'PIM', n: 'Pilotage de procédés', p: 'tech', tags: ['industrie', 'chimie'], spread: ['Rouen', 'Le Havre', 'Lyon', 'Marseille', 'Dunkerque', 'Lille', 'Grenoble', 'Toulouse', 'Pau', 'Mulhouse', 'Nantes'], acc: 65, agri: false },
    { c: 'CRCI', n: 'Conception et réalisation en chaudronnerie industrielle', p: 'tech', tags: ['industrie', 'meca'], spread: 'B', acc: 70, agri: false },
    { c: 'FROID', n: 'Fluides, énergies, domotique — froid et conditionnement d\'air', p: 'tech', tags: ['energie', 'btp'], spread: 'B', acc: 70, agri: false },
    { c: 'EUR', n: 'Environnement nucléaire', p: 'tech', tags: ['energie', 'industrie', 'securite_ind'], spread: ['Cherbourg-en-Cotentin', 'Valence', 'Bourges', 'Dunkerque', 'Bordeaux', 'Avignon', 'Metz', 'Chinon|37', 'Saint-Quentin'], acc: 65, agri: false },
    { c: 'GEMEAU', n: 'Métiers de l\'eau', p: 'tech', tags: ['environnement', 'chimie'], spread: ['Lyon', 'Toulouse', 'Montpellier', 'Nantes', 'Lille', 'Strasbourg', 'Limoges', 'Besançon', 'Rennes'], acc: 60, agri: false },
    { c: 'MSV', n: 'Maintenance des systèmes — éolien', p: 'tech', tags: ['energie', 'maintenance'], spread: ['Saint-Nazaire', 'Dunkerque', 'Brest', 'Amiens', 'Le Havre', 'Montpellier', 'Reims', 'Caen'], acc: 60, agri: false },
    { c: 'SAMEDIA', n: 'Métiers de l\'audiovisuel — montage et postproduction', p: 'arts', tags: ['audiovisuel', 'cinema'], spread: ['Paris', 'Boulogne-Billancourt', 'Lyon', 'Marseille', 'Toulouse', 'Bordeaux', 'Rennes', 'Lille', 'Nantes', 'Montpellier', 'Roubaix'], acc: 15, agri: false }
  );
  EG.BUTS.push({ c: 'STID', n: 'Statistique et informatique décisionnelle', p: 'mpsi', tags: ['data', 'maths'], par: [] });

  // ---------- Concours supplémentaires ----------
  const C = (id, n, niv, tags, taux, dur, paie, titre, nivFin, d) => EG.CONCOURS.push({ id, n, niv, tags, taux, dur, paie, titre, nivFin, d });
  C('douane', 'Concours d\'agent de constatation des douanes', 0, [], 0.12, 1, 1550, 'douane_a', 0, 'École nationale des douanes de La Rochelle, rémunérée.');
  C('douanec', 'Concours de contrôleur des douanes', 0, [], 0.08, 1, 1700, 'douane_c', 0, 'Niveau bac, très sélectif. Brigades, aéroports, ports.');
  C('penit', 'Concours de surveillant pénitentiaire', 0, [], 0.45, 1, 1550, 'penit', 0, 'Huit mois à l\'École nationale d\'administration pénitentiaire, rémunérés.');
  C('sousoff', 'Recrutement de sous-officier (armée de Terre, Marine, Air et Espace)', 0, [], 0.45, 1, 1500, 'sousoff', 0, 'École de sous-officiers, rémunérée. Engagement de plusieurs années.');
  C('sncf', 'Formation de conducteur de train (SNCF Voyageurs)', 0, [], 0.18, 1, 1700, 'conducteur_train', 0, 'Un an de formation rémunérée, tests psychotechniques.');
  C('pnc', 'Certificat de membre d\'équipage de cabine (CCA) puis recrutement compagnie', 0, ['anglais', 'langues', 'tourisme', 'international'], 0.35, 1, 0, 'pnc', 0, 'Quelques mois de formation, anglais courant exigé.');
  C('ensm', 'Concours de l\'École nationale supérieure maritime (officier de la marine marchande)', 0, ['maths', 'physique', 'scidur', 'ingenieur'], 0.3, 5, 0, 'officier_mm', 5, 'Le Havre, Marseille, Nantes ou Saint-Malo. Navigation et machines.');
  C('ambu', 'Formation d\'ambulancier (diplôme d\'État, 6 mois)', 0, [], 0.65, 1, 0, 'ambulancier', 0, 'Permis B depuis 3 ans, stage et examen.');
  C('auxpuer', 'Formation d\'auxiliaire de puériculture (1 an)', 0, [], 0.55, 1, 0, 'puericulture', 0, 'Sélection sur dossier et entretien.');
  C('policem', 'Concours d\'agent de police municipale', 0, [], 0.3, 1, 1600, 'police_mun', 0, 'Six mois de formation au CNFPT.');
  C('bpjeps', 'BPJEPS — brevet professionnel d\'éducateur sportif', 0, [], 0.6, 1, 0, 'bpjeps', 0, 'Tests d\'entrée sportifs, un an souvent en alternance.');
  C('mae', 'Concours de secrétaire des affaires étrangères (Quai d\'Orsay)', 3, ['politique', 'langues', 'international', 'droit'], 0.04, 1, 2400, 'diplomate', 5, 'Très sélectif, deux langues étrangères.');
  C('biblio', 'Concours de bibliothécaire d\'État (Enssib)', 3, [], 0.06, 1, 2000, 'biblio', 3, 'Formation à l\'Enssib de Villeurbanne, rémunérée.');
  C('itravail', 'Concours d\'inspecteur du travail', 3, ['droit', 'social', 'rh', 'politique'], 0.08, 1, 2200, 'insp_travail', 5, 'Institut national du travail, rémunéré.');
  C('ehesp', 'Concours de directeur d\'hôpital (EHESP)', 3, ['droit', 'politique', 'gestion', 'sante_publique', 'eco'], 0.05, 2, 2300, 'dir_hopital', 5, 'École des hautes études en santé publique, Rennes.');
  C('cpe', 'Concours de conseiller principal d\'éducation (CPE)', 5, [], 0.15, 1, 2000, 'cpe', 5, 'Avec un master MEEF ou équivalent.');
  C('cdj', 'Examen de commissaire de justice (ex-huissier)', 5, ['droit'], 0.35, 2, 1600, 'commissaire_justice', 5, 'Deux ans de formation et de stage.');
  C('enm2', 'Concours de commissaire des armées', 5, ['droit', 'gestion', 'grande_ecole', 'politique'], 0.1, 1, 2300, 'officier', 5, 'École des commissaires des armées, Salon-de-Provence.');
  C('aec', 'Concours d\'expert-comptable stagiaire (DEC après DSCG)', 5, ['compta'], 0.55, 3, 2300, 'DEC', 5, 'Trois ans de stage rémunéré en cabinet, puis mémoire.');

  // ---------- Nouveaux métiers ----------
  // [id, nom, secteur, statut, conditions, salaire brut annuel k€ [début, 10 ans, fin], intérêt, stress, évolutions, prestige mini]
  [
    // Sans diplôme du supérieur, titres et concours
    ['cariste', 'Cariste', 'Logistique', 'priv', '0:', [22, 25, 28], 3, 5, ['chef_equipe_log']],
    ['chauffeur_routier', 'Chauffeur(se) poids lourd', 'Transport', 'priv', '0:', [24, 28, 32], 4, 6, ['exploitant_transport']],
    ['exploitant_transport', 'Exploitant(e) transport', 'Transport', 'priv', '2:logistique|3:logistique|evo', [27, 34, 42], 5, 7, ['supply']],
    ['conducteur_train', 'Conducteur(trice) de train', 'Transport', 'pub', '0:conducteur_train', [28, 38, 48], 6, 5, []],
    ['pnc', 'Hôtesse / steward de l\'air (PNC)', 'Aérien', 'priv', '0:pnc', [24, 32, 42], 6, 6, ['chef_cabine']],
    ['chef_cabine', 'Chef(fe) de cabine principal(e)', 'Aérien', 'priv', 'evo', [38, 46, 55], 6, 6, []],
    ['agent_escale', 'Agent(e) d\'escale aéroportuaire', 'Aérien', 'priv', '0:|2:tourisme', [22, 26, 31], 4, 6, ['chef_cabine']],
    ['douanier', 'Douanier / douanière', 'Sécurité publique', 'pub', '0:douane_a|0:douane_c', [24, 32, 40], 6, 6, ['inspecteur_douane']],
    ['inspecteur_douane', 'Inspecteur(trice) des douanes', 'Sécurité publique', 'pub', 'evo', [33, 44, 58], 7, 6, []],
    ['surveillant_penit', 'Surveillant(e) pénitentiaire', 'Justice', 'pub', '0:penit', [24, 30, 37], 4, 8, ['dir_penit']],
    ['dir_penit', 'Directeur(trice) des services pénitentiaires', 'Justice', 'pub', 'evo', [36, 50, 66], 7, 8, []],
    ['sousoff', 'Sous-officier(ère) des armées', 'Défense', 'pub', '0:sousoff', [22, 30, 38], 6, 6, ['officier']],
    ['police_mun', 'Policier(ère) municipal(e)', 'Sécurité publique', 'pub', '0:police_mun', [23, 28, 34], 5, 6, []],
    ['ambulancier', 'Ambulancier(ère)', 'Santé', 'priv', '0:ambulancier', [22, 25, 29], 6, 7, []],
    ['aux_puer', 'Auxiliaire de puériculture', 'Santé', 'pub', '0:puericulture', [22, 25, 29], 6, 5, []],
    ['soudeur', 'Soudeur / soudeuse', 'Industrie', 'priv', '0:bp_industrie|0:bp_meca|2:industrie', [24, 30, 36], 5, 5, ['chef_atelier']],
    ['chaudronnier', 'Chaudronnier(ère)', 'Industrie', 'priv', '0:bp_industrie|2:industrie+meca', [24, 30, 36], 5, 5, ['chef_atelier']],
    ['frigoriste', 'Frigoriste', 'Énergie', 'priv', '0:bp_energie|2:energie', [24, 31, 38], 5, 5, ['artisan']],
    ['menuisier', 'Menuisier(ère)', 'Artisanat', 'priv', '0:bp_btp|0:bp_arts', [21, 26, 32], 6, 4, ['artisan']],
    ['couvreur', 'Couvreur / couvreuse', 'BTP', 'priv', '0:bp_btp', [22, 28, 34], 5, 6, ['artisan', 'chef_chantier']],
    ['peintre_bat', 'Peintre en bâtiment', 'BTP', 'priv', '0:bp_btp|0:', [21, 25, 29], 4, 4, ['artisan']],
    ['patissier', 'Pâtissier(ère)', 'Hôtellerie-restauration', 'priv', '0:bp_hotel|2:cuisine', [21, 26, 34], 7, 6, ['chef_cuisine', 'restaurateur']],
    ['barman', 'Barman / barmaid', 'Hôtellerie-restauration', 'priv', '0:', [21, 24, 30], 5, 6, ['restaurateur']],
    ['sommelier', 'Sommelier(ère)', 'Hôtellerie-restauration', 'priv', '0:bp_hotel|2:hotellerie|2:vin', [23, 32, 48], 8, 5, ['restaurateur']],
    ['agent_voyage', 'Conseiller(ère) en voyages', 'Tourisme', 'priv', '2:tourisme|0:', [21, 25, 30], 5, 5, []],
    ['educ_sportif', 'Éducateur(trice) sportif(ve)', 'Sport', 'priv', '0:bpjeps|2:sport|3:sport', [21, 26, 32], 7, 4, ['dir_club']],
    ['moniteur_ski', 'Moniteur(trice) de ski', 'Sport', 'ind', '0:bpjeps+sport|2:sport+coach|3:sport', [22, 32, 42], 8, 4, []],
    ['dir_club', 'Directeur(trice) de club sportif', 'Sport', 'priv', 'evo|5:sport', [32, 48, 75], 7, 7, []],
    ['agent_joueurs', 'Agent(e) de joueurs', 'Sport', 'ind', '5:sport|5:droit|5:commerce', [25, 70, 200], 7, 8, [], 55],
    ['fleuriste', 'Fleuriste', 'Artisanat', 'ind', '0:bp_agri|0:', [20, 24, 30], 6, 4, []],
    ['prothesiste_dent', 'Prothésiste dentaire', 'Santé-industrie', 'priv', '2:dentaire_tech', [22, 28, 36], 6, 4, ['artisan']],
    ['opticien', 'Opticien(ne)', 'Santé', 'priv', '2:optique', [24, 30, 40], 5, 4, ['dir_magasin']],
    ['dieteticien', 'Diététicien(ne)', 'Santé', 'lib', '2:dietetique', [23, 30, 40], 7, 4, []],
    ['osteopathe', 'Ostéopathe', 'Santé', 'lib', '5:osteo', [25, 45, 70], 8, 4, []],
    ['prep_pharma', 'Préparateur(trice) en pharmacie', 'Santé', 'priv', '2:pharma_prep|3:pharma_prep', [22, 26, 31], 5, 5, []],
    ['secretaire_med', 'Secrétaire médical(e)', 'Santé', 'priv', '2:sante_admin|2:assistanat|0:', [21, 24, 28], 4, 5, []],
    ['estheticien_spa', 'Responsable de spa', 'Beauté', 'priv', '2:beaute|evo', [26, 34, 42], 6, 5, []],
    ['styliste', 'Styliste de mode', 'Mode', 'priv', '2:mode|3:mode|5:design', [24, 40, 80], 9, 7, ['dir_artistique_mode']],
    ['modeliste', 'Modéliste', 'Mode', 'priv', '2:mode|3:mode', [24, 33, 45], 7, 5, ['dir_artistique_mode']],
    ['dir_artistique_mode', 'Directeur(trice) artistique d\'une maison de mode', 'Mode', 'priv', 'evo', [80, 180, 450], 10, 9, [], 70],
    ['chef_produit_luxe', 'Chef(fe) de produit luxe', 'Luxe', 'priv', '5:luxe|5:marketing|grande_ecole', [40, 62, 95], 8, 7, ['dir_marketing'], 66],
    ['parfumeur', 'Parfumeur(se) créateur(trice)', 'Luxe', 'priv', '5:luxe+chimie|ingenieur+chimie', [40, 75, 160], 10, 6, [], 64],
    // Numérique
    ['dev_mobile', 'Développeur(se) mobile', 'Numérique', 'priv', '2:info|3:info|3:web|5:info', [34, 50, 65], 7, 6, ['lead_dev']],
    ['devops', 'Ingénieur(e) DevOps / cloud', 'Numérique', 'priv', '3:info|3:reseau|5:info|ingenieur+info', [40, 58, 80], 7, 7, ['cto']],
    ['ux_designer', 'Designer UX / UI', 'Numérique', 'priv', '3:design|3:web|5:design|5:info', [34, 50, 70], 8, 5, ['product_manager']],
    ['product_manager', 'Product manager', 'Numérique', 'priv', '5:info|5:commerce|ingenieur|grande_ecole|evo', [45, 70, 110], 8, 7, ['cto'], 60],
    ['ing_ia', 'Ingénieur(e) en intelligence artificielle', 'Numérique', 'priv', '5:ia|ingenieur+data|ingenieur+info|8:info|8:maths', [50, 80, 140], 9, 7, ['resp_rd', 'cto'], 70],
    ['data_engineer', 'Data engineer', 'Numérique', 'priv', '3:data|5:data|5:info|ingenieur+info', [42, 60, 85], 7, 6, ['lead_data']],
    ['pentester', 'Pentesteur(se) — hacker éthique', 'Numérique', 'priv', '3:cyber|5:cyber|3:reseau|ingenieur+info', [38, 58, 85], 9, 6, ['rssi']],
    ['community_manager', 'Community manager', 'Communication', 'priv', '2:communication|3:communication|3:web|3:marketing', [26, 34, 45], 6, 6, ['resp_com']],
    ['seo', 'Consultant(e) SEO / acquisition', 'Marketing', 'priv', '3:web|3:marketing|5:marketing', [30, 45, 65], 6, 6, ['mkt_digital']],
    ['tech_support', 'Technicien(ne) support informatique', 'Numérique', 'priv', '2:info|2:reseau|0:bp_info', [24, 30, 36], 4, 6, ['admin_sys']],
    // Industrie, énergie, transports
    ['ing_nucleaire', 'Ingénieur(e) en sûreté nucléaire', 'Énergie', 'priv', 'ingenieur+energie|ingenieur+physique|5:energie|ingenieur', [42, 60, 85], 8, 6, ['dir_usine'], 60],
    ['tech_nucleaire', 'Technicien(ne) en centrale nucléaire', 'Énergie', 'priv', '2:energie|2:industrie|3:energie', [27, 36, 46], 6, 6, ['ing_nucleaire']],
    ['tech_eolien', 'Technicien(ne) de maintenance éolienne', 'Énergie', 'priv', '2:energie+maintenance|2:maintenance|2:elec', [26, 33, 42], 7, 6, ['resp_maint']],
    ['ing_ferro', 'Ingénieur(e) ferroviaire', 'Transport', 'priv', 'ingenieur+meca|ingenieur+elec|ingenieur', [40, 55, 75], 7, 5, ['dir_usine']],
    ['ing_naval', 'Ingénieur(e) naval(e)', 'Industrie', 'priv', 'ingenieur+meca|ingenieur', [40, 56, 78], 8, 5, ['dir_usine'], 60],
    ['ing_spatial', 'Ingénieur(e) spatial(e)', 'Aéronautique', 'priv', 'ingenieur+aero|ingenieur+physique|8:physique', [42, 60, 90], 10, 6, ['resp_rd'], 70],
    ['ing_materiaux', 'Ingénieur(e) matériaux', 'Industrie', 'priv', 'ingenieur+chimie|ingenieur|5:chimie', [38, 52, 72], 7, 5, ['resp_rd']],
    ['ing_hse', 'Ingénieur(e) sécurité et environnement (HSE)', 'Industrie', 'priv', 'ingenieur|5:securite_ind|5:environnement', [38, 52, 70], 6, 6, ['dir_usine']],
    ['automaticien', 'Automaticien(ne)', 'Industrie', 'priv', '2:automatisme|2:elec|3:elec|ingenieur+robotique', [30, 40, 52], 7, 5, ['ing_elec']],
    ['roboticien', 'Ingénieur(e) roboticien(ne)', 'Industrie', 'priv', 'ingenieur+robotique|ingenieur+elec|ingenieur+meca', [42, 58, 82], 9, 6, ['resp_rd'], 60],
    ['officier_mm', 'Officier(ère) de la marine marchande', 'Transport', 'priv', '0:officier_mm|5:officier_mm', [36, 60, 95], 8, 7, ['capitaine']],
    ['capitaine', 'Capitaine de navire', 'Transport', 'priv', 'evo', [80, 110, 150], 9, 8, []],
    // BTP et immobilier
    ['geometre', 'Géomètre-expert(e)', 'BTP', 'lib', '5:genie_civil|5:btp|ingenieur+btp', [32, 55, 95], 7, 5, []],
    ['economiste_constr', 'Économiste de la construction', 'BTP', 'priv', '2:btp|3:btp|5:btp', [30, 42, 58], 6, 5, ['dir_travaux']],
    ['dessinateur', 'Dessinateur(trice)-projeteur(se)', 'BTP', 'priv', '2:btp|2:genie_civil|2:meca|3:meca', [26, 34, 42], 5, 4, ['tech_bureau']],
    ['archi_interieur', 'Architecte d\'intérieur', 'Architecture', 'ind', '3:design|5:design|5:architecture', [26, 42, 70], 9, 6, []],
    ['promoteur', 'Promoteur(trice) immobilier(ère)', 'Immobilier', 'priv', '5:immobilier|5:finance|5:droit|ingenieur+btp|grande_ecole', [45, 85, 180], 8, 8, ['entrepreneur'], 60],
    ['syndic', 'Gestionnaire de copropriété (syndic)', 'Immobilier', 'priv', '2:immobilier|3:immobilier|3:droit', [26, 34, 45], 4, 8, ['dir_agence_immo']],
    // Finance, droit, conseil
    ['cgp', 'Conseiller(ère) en gestion de patrimoine', 'Banque', 'priv', '5:finance|5:patrimoine|5:droit|3:banque', [35, 60, 110], 7, 6, ['banquier_prive']],
    ['banquier_prive', 'Banquier(ère) privé(e)', 'Banque', 'priv', 'evo|5:finance+patrimoine', [55, 100, 200], 7, 7, [], 70],
    ['risk_manager', 'Risk manager', 'Finance', 'priv', '5:finance|ingenieur+finance|5:actuariat', [45, 70, 110], 7, 7, ['daf'], 66],
    ['gerant_portefeuille', 'Gérant(e) de portefeuille', 'Finance', 'priv', '5:finance|5:marches|ingenieur+finance', [50, 110, 300], 8, 8, [], 76],
    ['private_equity', 'Investisseur(se) en private equity', 'Finance', 'priv', '5:finance+grande_ecole|ingenieur+finance|grande_ecole', [70, 160, 450], 8, 9, ['investisseur'], 85],
    ['compliance', 'Responsable conformité (compliance)', 'Banque', 'priv', '5:droit|5:finance|5:droit_affaires', [42, 62, 95], 6, 6, ['dir_juridique']],
    ['fiscaliste', 'Fiscaliste', 'Droit', 'priv', '5:fiscalite|5:droit_affaires|5:droit', [40, 65, 110], 7, 6, ['avocat_associe']],
    ['cac', 'Commissaire aux comptes', 'Finance', 'lib', '0:DEC', [50, 90, 160], 6, 7, []],
    ['dpo', 'Délégué(e) à la protection des données (DPO)', 'Droit', 'priv', '5:droit|5:cyber|5:info', [42, 58, 80], 6, 5, []],
    ['commissaire_justice', 'Commissaire de justice (ex-huissier)', 'Justice', 'lib', '5:commissaire_justice', [40, 85, 160], 6, 7, []],
    ['mandataire', 'Mandataire judiciaire', 'Justice', 'lib', '5:droit_affaires|5:droit', [45, 90, 180], 6, 7, [], 60],
    ['consultant_rse', 'Consultant(e) RSE et climat', 'Conseil', 'priv', '5:environnement|5:conseil|ingenieur+environnement|5:politique', [38, 55, 85], 8, 6, ['manager_conseil']],
    // Public, éducation, culture
    ['diplomate', 'Diplomate (secrétaire puis conseiller des affaires étrangères)', 'Politiques publiques', 'pub', '5:diplomate', [38, 60, 110], 9, 7, ['ambassadeur']],
    ['ambassadeur', 'Ambassadeur(drice)', 'Politiques publiques', 'pub', 'evo', [100, 140, 200], 10, 8, [], 85],
    ['bibliothecaire', 'Bibliothécaire', 'Culture', 'pub', '3:biblio', [27, 34, 44], 7, 3, ['conservateur']],
    ['insp_travail', 'Inspecteur(trice) du travail', 'Politiques publiques', 'pub', '5:insp_travail', [34, 46, 62], 8, 7, []],
    ['dir_hopital', 'Directeur(trice) d\'hôpital', 'Santé', 'pub', '5:dir_hopital', [45, 70, 110], 8, 8, [], 70],
    ['cpe', 'Conseiller(ère) principal(e) d\'éducation', 'Éducation', 'pub', '5:cpe', [28, 38, 50], 7, 7, []],
    ['scenariste', 'Scénariste', 'Cinéma', 'ind', '3:cinema|5:cinema|3:lettres|5:lettres', [15, 35, 90], 9, 7, ['realisateur']],
    ['ing_son', 'Ingénieur(e) du son', 'Spectacle', 'ind', '2:audiovisuel|3:audio|5:audio|3:musique', [22, 34, 55], 8, 5, []],
    ['regisseur', 'Régisseur(se) de spectacle', 'Spectacle', 'ind', '2:audiovisuel|3:theatre|3:arts', [22, 30, 42], 7, 6, []],
    ['danseur', 'Danseur(se) professionnel(le)', 'Spectacle', 'ind', '3:danse|5:danse', [18, 28, 40], 9, 7, ['choregraphe']],
    ['choregraphe', 'Chorégraphe', 'Spectacle', 'ind', 'evo', [25, 45, 90], 10, 7, []],
    ['restaurateur_art', 'Restaurateur(trice) d\'œuvres d\'art', 'Culture', 'ind', '5:patrimoine+metiers_art|5:patrimoine', [24, 36, 55], 9, 4, []],
    ['commissaire_priseur', 'Commissaire-priseur', 'Culture', 'lib', '5:patrimoine+droit|5:droit|5:histoire', [35, 80, 200], 8, 6, [], 66],
    ['attache_presse', 'Attaché(e) de presse', 'Communication', 'priv', '3:communication|5:communication|3:journalisme', [28, 38, 55], 6, 7, ['dir_com']],
    ['journaliste_sport', 'Journaliste sportif(ve)', 'Médias', 'priv', '3:journalisme|5:journalisme', [26, 38, 70], 9, 7, ['redac_chef']],
    ['illustrateur', 'Illustrateur(trice) / auteur(e) de BD', 'Édition', 'ind', '3:arts|5:arts|3:graphisme|5:graphisme', [14, 26, 60], 9, 6, []],
    // Agriculture, environnement
    ['viticulteur', 'Viticulteur(trice)', 'Viticulture', 'ind', '2:vin|0:bp_agri|2:agri', [20, 35, 70], 8, 6, ['oenologue']],
    ['maraicher', 'Maraîcher(ère) bio', 'Agriculture', 'ind', '0:bp_agri|2:agri', [16, 24, 34], 8, 6, []],
    ['tech_forestier', 'Technicien(ne) forestier (ONF)', 'Environnement', 'pub', '2:environnement|2:agri', [24, 31, 40], 8, 3, ['ing_env']],
    ['ecologue', 'Écologue', 'Environnement', 'priv', '5:environnement|5:bio|8:bio', [30, 40, 54], 9, 4, []],
    ['ing_eau', 'Ingénieur(e) de l\'eau', 'Environnement', 'priv', 'ingenieur+environnement|ingenieur+chimie|5:environnement', [38, 52, 72], 8, 5, ['dir_usine']]
  ].forEach(m => { if (!EG.METIERS.some(x => x.id === m[0])) EG.METIERS.push({ id: m[0], n: m[1], sec: m[2], st: m[3], req: m[4], sal: m[5], int: m[6], str: m[7], evo: m[8] || [], pmin: m[9] || 0 }); });
  // Promotions vers les nouveaux métiers
  const evo = (id, ...ns) => { const m = EG.METIERS.find(x => x.id === id); if (m) ns.forEach(n => { if (!m.evo.includes(n)) m.evo.push(n); }); };
  evo('dev', 'dev_mobile', 'devops', 'product_manager'); evo('dev_web', 'dev_mobile', 'ux_designer'); evo('data_scientist', 'ing_ia'); evo('data_analyst', 'data_engineer');
  evo('admin_sys', 'devops'); evo('ing_cyber', 'pentester'); evo('auditeur', 'cac'); evo('expert_comptable', 'cac'); evo('juriste', 'compliance', 'dpo', 'fiscaliste');
  evo('conseiller_banque', 'cgp'); evo('analyste_fin', 'gerant_portefeuille', 'risk_manager', 'private_equity'); evo('banquier_affaires', 'private_equity');
  evo('chef_produit', 'chef_produit_luxe', 'product_manager'); evo('conducteur_travaux', 'promoteur'); evo('agent_immo', 'syndic', 'promoteur'); evo('cuisinier', 'patissier');
  evo('serveur', 'sommelier', 'barman'); evo('ing_energie', 'ing_nucleaire'); evo('ing_aero', 'ing_spatial'); evo('ing_meca', 'ing_naval', 'ing_ferro', 'roboticien');
  evo('consultant', 'consultant_rse'); evo('journaliste', 'journaliste_sport'); evo('graphiste', 'illustrateur', 'ux_designer'); evo('coach', 'dir_club');
  evo('attache', 'diplomate'); evo('technicien_maint', 'tech_eolien', 'tech_nucleaire'); evo('electricien', 'automaticien', 'tech_eolien');

  // ---------- Universités étrangères supplémentaires ----------
  Object.assign(EG.PAYS, {
    AT: { n: 'Autriche', a: 'en Autriche', lg: 'de', fb: 750, fm: 750, vie: 1050, sal: 1.15, imp: 1.1, ue: 1 },
    CZ: { n: 'Tchéquie', a: 'en Tchéquie', lg: 'en', fb: 4500, fm: 5000, vie: 750, sal: 0.65, imp: 0.85, ue: 1 },
    PL: { n: 'Pologne', a: 'en Pologne', lg: 'en', fb: 3500, fm: 4000, vie: 700, sal: 0.6, imp: 0.85, ue: 1 },
    HU: { n: 'Hongrie', a: 'en Hongrie', lg: 'en', fb: 7000, fm: 7000, vie: 700, sal: 0.55, imp: 0.8, ue: 1 },
    FI: { n: 'Finlande', a: 'en Finlande', lg: 'en', fb: 0, fm: 0, vie: 1050, sal: 1.1, imp: 1.1, ue: 1 },
    NO: { n: 'Norvège', a: 'en Norvège', lg: 'en', fb: 0, fm: 0, vie: 1400, sal: 1.35, imp: 1.0, ue: 0 },
    GR: { n: 'Grèce', a: 'en Grèce', lg: 'en', fb: 1500, fm: 2500, vie: 750, sal: 0.6, imp: 0.95, ue: 1 },
    NZ: { n: 'Nouvelle-Zélande', a: 'en Nouvelle-Zélande', lg: 'en', fb: 24000, fm: 26000, vie: 1300, sal: 1.15, imp: 0.95, ue: 0 },
    MA: { n: 'Maroc', a: 'au Maroc', lg: 'fr', fb: 5000, fm: 6000, vie: 600, sal: 0.45, imp: 0.8, ue: 0 },
    SN: { n: 'Sénégal', a: 'au Sénégal', lg: 'fr', fb: 3000, fm: 3500, vie: 650, sal: 0.4, imp: 0.8, ue: 0 },
    LB: { n: 'Liban', a: 'au Liban', lg: 'fr', fb: 6000, fm: 7000, vie: 800, sal: 0.5, imp: 0.7, ue: 0 },
    ZA: { n: 'Afrique du Sud', a: 'en Afrique du Sud', lg: 'en', fb: 4500, fm: 5000, vie: 700, sal: 0.6, imp: 0.9, ue: 0 },
    BR: { n: 'Brésil', a: 'au Brésil', lg: 'pt', fb: 1500, fm: 2000, vie: 650, sal: 0.55, imp: 0.85, ue: 0 },
    MX: { n: 'Mexique', a: 'au Mexique', lg: 'es', fb: 9000, fm: 10000, vie: 700, sal: 0.55, imp: 0.85, ue: 0 },
    AR: { n: 'Argentine', a: 'en Argentine', lg: 'es', fb: 0, fm: 3000, vie: 600, sal: 0.45, imp: 0.85, ue: 0 },
    IN: { n: 'Inde', a: 'en Inde', lg: 'en', fb: 3000, fm: 6000, vie: 450, sal: 0.4, imp: 0.8, ue: 0 }
  });
  Object.assign(EG.VILLES_ETR, {
    'Durham (Royaume-Uni)': ['UK', 900], Leeds: ['UK', 850], Sheffield: ['UK', 800], Birmingham: ['UK', 850], Nottingham: ['UK', 800], Exeter: ['UK', 950], Bath: ['UK', 1000], Southampton: ['UK', 850], York: ['UK', 900], Lancaster: ['UK', 750], Belfast: ['UK', 750], Cardiff: ['UK', 800],
    Providence: ['US', 1700], Evanston: ['US', 1900], Baltimore: ['US', 1500], Washington: ['US', 2300], Pittsburgh: ['US', 1400], Atlanta: ['US', 1700], Pasadena: ['US', 2300], 'Urbana-Champaign': ['US', 1100], Hanover: ['US', 1600], Houston: ['US', 1500], 'La Nouvelle-Orléans': ['US', 1400],
    Waterloo: ['CA', 1100], Edmonton: ['CA', 1000], Moncton: ['CA', 800], 'Trois-Rivières': ['CA', 700], Chicoutimi: ['CA', 650], Rimouski: ['CA', 650], Gatineau: ['CA', 950],
    Neuchâtel: ['CH', 1200], Fribourg: ['CH', 1100], Berne: ['CH', 1300], Lugano: ['CH', 1300], Namur: ['BE', 600], Mons: ['BE', 550],
    Aix: ['DE', 750], Hambourg: ['DE', 1100], Cologne: ['DE', 950], Utrecht: ['NL', 1200], Groningue: ['NL', 850], Eindhoven: ['NL', 1000],
    Padoue: ['IT', 700], Florence: ['IT', 900], Naples: ['IT', 700], Salamanque: ['ES', 550], Grenade: ['ES', 550], Séville: ['ES', 650], Coimbra: ['PT', 600],
    Vienne: ['AT', 900], Innsbruck: ['AT', 800], Prague: ['CZ', 800], Varsovie: ['PL', 750], Cracovie: ['PL', 650], Budapest: ['HU', 650], Pécs: ['HU', 450], Helsinki: ['FI', 1000], Espoo: ['FI', 950], Oslo: ['NO', 1300], Uppsala: ['SE', 850], Aarhus: ['DK', 900], Athènes: ['GR', 600],
    Auckland: ['NZ', 1300], Wellington: ['NZ', 1200], Brisbane: ['AU', 1300], Perth: ['AU', 1200], Rabat: ['MA', 500], Casablanca: ['MA', 600], 'Ben Guérir': ['MA', 400], Dakar: ['SN', 600], Beyrouth: ['LB', 700], 'Le Cap': ['ZA', 650], Johannesburg: ['ZA', 600],
    'São Paulo': ['BR', 650], 'Rio de Janeiro': ['BR', 650], Mexico: ['MX', 700], Monterrey: ['MX', 650], 'Buenos Aires': ['AR', 550], Bangalore: ['IN', 400], 'Abou Dabi': ['AE', 1500], Anvers: ['BE', 650], 'Crans-Montana': ['CH', 1300], Montreux: ['CH', 1400], Bombay: ['IN', 550], Osaka: ['JP', 800], Shenzhen: ['CN', 900], Taipei: ['CN', 750]
  });
  EG.UNIS_ETR.push(
    ['Durham University', 'Durham (Royaume-Uni)', 86, 40, 'STEDHL', 0, 0], ['University of Leeds', 'Leeds', 80, 55, 'STEDHLA', 0, 0], ['University of Sheffield', 'Sheffield', 78, 58, 'STEHL', 0, 0], ['University of Birmingham', 'Birmingham', 80, 55, 'STEDHL', 0, 0],
    ['University of Nottingham', 'Nottingham', 79, 55, 'STEDHL', 0, 0], ['University of Exeter', 'Exeter', 80, 55, 'SEDHL', 0, 0], ['University of Bath', 'Bath', 82, 45, 'STE', 0, 0], ['University of Southampton', 'Southampton', 80, 55, 'STEHL', 0, 0],
    ['University of York', 'York', 80, 55, 'SHL', 0, 0], ['Lancaster University', 'Lancaster', 78, 60, 'SEHL', 0, 0], ['Queen\'s University Belfast', 'Belfast', 74, 65, 'SDHL', 0, 0], ['Cardiff University', 'Cardiff', 76, 62, 'STEHL', 0, 0],
    ['Queen Mary University of London', 'Londres', 82, 50, 'STEDHL', 0, 0], ['City St George\'s, University of London', 'Londres', 74, 60, 'EDL', 0, 0], ['University of the Arts London (UAL)', 'Londres', 84, 45, 'A', 0, 0], ['Goldsmiths, University of London', 'Londres', 76, 60, 'AHL', 0, 0],
    ['University College Dublin', 'Dublin', 80, 55, 'STEDHL', 0, 0], ['Brown University', 'Providence', 97, 6, 'STEHLA', 0, 1], ['Northwestern University', 'Evanston', 96, 7, 'STEHLA', 0, 1], ['Johns Hopkins University', 'Baltimore', 97, 7, 'STH', 0, 1],
    ['Georgetown University', 'Washington', 94, 13, 'EDHL', 0, 1], ['Carnegie Mellon University', 'Pittsburgh', 95, 12, 'TA', 0, 1], ['Georgia Institute of Technology', 'Atlanta', 92, 18, 'ST', 0, 0], ['California Institute of Technology (Caltech)', 'Pasadena', 99, 3, 'ST', 0, 1],
    ['University of Illinois Urbana-Champaign', 'Urbana-Champaign', 90, 45, 'STE', 0, 0], ['Dartmouth College', 'Hanover', 96, 6, 'SEHL', 0, 1], ['Boston University', 'Boston', 86, 15, 'STEHLA', 0, 0], ['University of Southern California (USC)', 'Los Angeles', 90, 12, 'TEA', 0, 0],
    ['Rice University', 'Houston', 93, 8, 'STE', 0, 1], ['Tulane University', 'La Nouvelle-Orléans', 84, 15, 'EDH', 0, 0], ['University of Washington', 'Seattle', 90, 45, 'STEH', 0, 0],
    ['University of Waterloo', 'Waterloo', 88, 45, 'ST', 0, 0], ['University of Alberta', 'Edmonton', 84, 60, 'STE', 0, 0], ['Concordia University', 'Montréal', 78, 70, 'STEA', 0, 0], ['Université du Québec à Montréal (UQAM)', 'Montréal', 72, 75, 'EDHLA', 0, 0],
    ['Université de Moncton', 'Moncton', 62, 85, 'SEHL', 0, 0], ['Université du Québec à Trois-Rivières', 'Trois-Rivières', 62, 85, 'STEH', 0, 0], ['Université du Québec à Chicoutimi', 'Chicoutimi', 60, 88, 'STEH', 0, 0], ['Université du Québec à Rimouski', 'Rimouski', 60, 88, 'SEH', 0, 0],
    ['Université de Neuchâtel', 'Neuchâtel', 72, 80, 'SEDHL', 0, 0], ['Université de Fribourg', 'Fribourg', 74, 80, 'SEDHL', 0, 0], ['Université de Zurich', 'Zurich', 88, 60, 'SEDHL', 0, 0], ['Université de Berne', 'Berne', 82, 70, 'SEDH', 0, 0], ['Università della Svizzera italiana', 'Lugano', 76, 70, 'EA', 0, 0],
    ['Universiteit Gent', 'Gand', 84, 60, 'STEDHL', 0, 0], ['Université de Namur', 'Namur', 70, 85, 'SEDHL', 0, 0], ['Université de Mons', 'Mons', 66, 85, 'STEHL', 0, 0], ['Université Saint-Louis — Bruxelles', 'Bruxelles', 68, 85, 'EDH', 0, 0], ['Vrije Universiteit Brussel', 'Bruxelles', 76, 70, 'STEDH', 0, 0],
    ['RWTH Aachen', 'Aix', 88, 50, 'ST', 0, 0], ['Karlsruher Institut für Technologie (KIT)', 'Karlsruhe', 86, 50, 'ST', 0, 0], ['Freie Universität Berlin', 'Berlin', 84, 55, 'SEDHL', 0, 0], ['Universität Hamburg', 'Hambourg', 80, 60, 'SEDHL', 0, 0], ['Goethe-Universität Frankfurt', 'Francfort', 80, 60, 'SEDH', 0, 0],
    ['Universiteit Utrecht', 'Utrecht', 86, 55, 'SEDHL', 0, 0], ['Rijksuniversiteit Groningen', 'Groningue', 84, 60, 'STEDHL', 0, 0], ['Technische Universiteit Eindhoven', 'Eindhoven', 86, 55, 'T', 0, 0],
    ['Università di Padova', 'Padoue', 80, 65, 'STEDH', 0, 0], ['Politecnico di Torino', 'Turin', 82, 60, 'T', 0, 0], ['LUISS Guido Carli', 'Rome', 82, 45, 'EDH', 0, 0], ['Università di Firenze', 'Florence', 74, 70, 'SHLA', 0, 0],
    ['Universitat Pompeu Fabra', 'Barcelone', 84, 45, 'EDHL', 0, 0], ['Universidad Autónoma de Madrid', 'Madrid', 80, 55, 'SEDHL', 0, 0], ['Universitat de València', 'Valence (Espagne)', 74, 70, 'SEDHL', 0, 0], ['Universidad de Salamanca', 'Salamanque', 72, 75, 'DHL', 0, 0], ['Universidad de Granada', 'Grenade', 72, 75, 'SHL', 0, 0], ['Universidad de Sevilla', 'Séville', 72, 75, 'STEHL', 0, 0],
    ['Universidade do Porto', 'Porto', 78, 65, 'STEDH', 0, 0], ['Universidade Nova de Lisboa (Nova SBE)', 'Lisbonne', 82, 50, 'EDH', 0, 0], ['Universidade de Coimbra', 'Coimbra', 72, 75, 'SDHL', 0, 0],
    ['Universität Wien', 'Vienne', 82, 70, 'SEDHL', 0, 0], ['WU — Wirtschaftsuniversität Wien', 'Vienne', 84, 55, 'E', 0, 0], ['Universität Innsbruck', 'Innsbruck', 74, 75, 'STEH', 0, 0], ['Université Charles de Prague', 'Prague', 78, 65, 'SHL', 0, 0],
    ['Université de Varsovie', 'Varsovie', 74, 70, 'SEHL', 0, 0], ['Université Jagellonne de Cracovie', 'Cracovie', 74, 70, 'SHL', 0, 0], ['Université Aalto', 'Espoo', 86, 45, 'TEA', 0, 0], ['Université d\'Helsinki', 'Helsinki', 84, 50, 'SEHL', 0, 0], ['Université d\'Oslo', 'Oslo', 84, 50, 'SDHL', 0, 0],
    ['Université d\'Uppsala', 'Uppsala', 84, 55, 'SDHL', 0, 0], ['Université de Stockholm', 'Stockholm', 82, 55, 'SEDHL', 0, 0], ['Université d\'Aarhus', 'Aarhus', 82, 60, 'SEHL', 0, 0], ['Université nationale et capodistrienne d\'Athènes', 'Athènes', 68, 75, 'SDHL', 0, 0],
    ['University of Auckland', 'Auckland', 84, 55, 'STEDHL', 0, 0], ['Victoria University of Wellington', 'Wellington', 76, 65, 'EDHL', 0, 0], ['UNSW Sydney', 'Sydney', 88, 50, 'STEDA', 0, 0], ['Monash University', 'Melbourne', 86, 55, 'STEDHL', 0, 0], ['University of Queensland', 'Brisbane', 86, 55, 'STEHL', 0, 0],
    ['Université Waseda', 'Tokyo', 84, 45, 'EHL', 0, 0], ['Université Keiō', 'Tokyo', 86, 40, 'EDH', 0, 0], ['Université d\'Osaka', 'Osaka', 84, 40, 'ST', 0, 0], ['Université Fudan', 'Shanghai', 88, 35, 'SEHL', 0, 0], ['Université Jiao Tong de Shanghai', 'Shanghai', 88, 35, 'STE', 0, 0],
    ['Hong Kong University of Science and Technology (HKUST)', 'Hong Kong', 90, 30, 'STE', 0, 0], ['Université Yonsei', 'Séoul', 84, 45, 'SEHL', 0, 0], ['Université nationale de Taïwan', 'Taipei', 84, 45, 'ST', 0, 0], ['Indian Institute of Science (IISc)', 'Bangalore', 86, 15, 'S', 0, 0],
    ['Université internationale de Rabat', 'Rabat', 64, 75, 'TEDH', 0, 0], ['Université Mohammed VI Polytechnique (UM6P)', 'Ben Guérir', 74, 30, 'STE', 0, 1], ['Université Saint-Joseph de Beyrouth (USJ)', 'Beyrouth', 72, 65, 'SEDHL', 0, 0], ['Université Cheikh-Anta-Diop', 'Dakar', 60, 80, 'SEDHL', 0, 0],
    ['University of Cape Town', 'Le Cap', 84, 45, 'STEDH', 0, 0], ['Universidade de São Paulo (USP)', 'São Paulo', 82, 40, 'STEDH', 0, 0], ['Tecnológico de Monterrey', 'Monterrey', 78, 55, 'TE', 0, 0], ['Universidad de Buenos Aires', 'Buenos Aires', 76, 70, 'SEDHL', 0, 0],
    ['American University in Dubai', 'Dubaï', 68, 70, 'EA', 0, 0], ['Sorbonne Université Abu Dhabi', 'Abou Dabi', 70, 70, 'EDHL', 0, 0]
  );
  EG.SPECIAUX_ETR.push(
    ['Médecine — programme en anglais', 'Université Semmelweis', 'Budapest', 80, 40, 17000, 6, 8, 'sante', ['docteur_med', 'spe_med_g', 'medecine', 'international'], 'med'],
    ['Médecine — programme en anglais', 'Université de Pécs', 'Pécs', 70, 55, 15000, 6, 8, 'sante', ['docteur_med', 'spe_med_g', 'medecine', 'international'], 'med'],
    ['Médecine — programme en anglais', 'Université Charles — 1re faculté de médecine', 'Prague', 78, 40, 16000, 6, 8, 'sante', ['docteur_med', 'spe_med_g', 'medecine', 'international'], 'med'],
    ['Dentisterie — programme en anglais', 'Université Semmelweis', 'Budapest', 78, 40, 18000, 5, 5, 'sante', ['chirurgien_dentiste', 'dentaire', 'international'], 'sante'],
    ['Médecine vétérinaire — programme en anglais', 'Université de médecine vétérinaire de Budapest', 'Budapest', 74, 45, 15000, 6, 5, 'sante', ['veterinaire_DE', 'veterinaire', 'international'], 'sante'],
    ['Kinésithérapie (fisioterapia)', 'Universidad Europea de Madrid', 'Madrid', 66, 70, 12500, 4, 5, 'paramed', ['kine_DE', 'paramedical', 'international'], 'sante'],
    ['Orthophonie (terapia del lenguaje)', 'Universidade Fernando Pessoa', 'Porto', 60, 75, 7500, 4, 5, 'paramed', ['orthophonie', 'paramedical', 'international'], 'sante'],
    ['Animation et effets visuels', 'Sheridan College', 'Toronto', 82, 30, 21000, 4, 3, 'arts', ['animation', 'cinema', 'international'], 'art'],
    ['Cinéma (BA Film)', 'London Film School', 'Londres', 84, 20, 26000, 2, 5, 'arts', ['cinema', 'audiovisuel', 'international'], 'art'],
    ['Musique — interprétation', 'Conservatoire royal de Liège', 'Liège', 78, 25, 900, 5, 5, 'arts', ['musique', 'international'], 'art'],
    ['Danse — Bachelor', 'Codarts Rotterdam', 'Rotterdam', 82, 15, 2600, 4, 3, 'arts', ['danse', 'international'], 'art'],
    ['Mode — Bachelor', 'Académie royale des beaux-arts d\'Anvers', 'Anvers', 88, 10, 1000, 4, 3, 'arts', ['mode', 'design', 'international'], 'art'],
    ['Hôtellerie — Bachelor', 'Les Roches', 'Crans-Montana', 82, 55, 38000, 4, 3, 'hotel', ['hotellerie', 'gestion', 'luxe', 'international'], 'gen'],
    ['Hôtellerie — Bachelor', 'Glion Institute of Higher Education', 'Montreux', 84, 50, 40000, 4, 3, 'hotel', ['hotellerie', 'gestion', 'luxe', 'international'], 'gen']
  );
  EG.MASTERS_ETR.push(
    ['Johns Hopkins SAIS', 'Washington', 94, 25, 'EH', 2], ['Georgetown — School of Foreign Service', 'Washington', 94, 20, 'HD', 2], ['Carnegie Mellon University', 'Pittsburgh', 95, 15, 'T', 2], ['University of Chicago — Booth', 'Chicago', 97, 15, 'E', 2],
    ['King\'s College London', 'Londres', 89, 40, 'SEDHL', 1], ['University of Edinburgh', 'Édimbourg', 90, 45, 'STEHL', 1], ['University of Warwick', 'Coventry', 88, 45, 'E', 1], ['Trinity College Dublin', 'Dublin', 86, 50, 'SEDHL', 1],
    ['KU Leuven', 'Louvain', 90, 50, 'STEDH', 1], ['Universiteit van Amsterdam', 'Amsterdam', 88, 45, 'EHL', 1], ['Université de Saint-Gall (HSG)', 'Saint-Gall', 90, 30, 'E', 2], ['Politecnico di Milano', 'Milan', 88, 45, 'TA', 2],
    ['Aalto University', 'Espoo', 86, 40, 'TEA', 2], ['KTH Royal Institute of Technology', 'Stockholm', 90, 40, 'T', 2], ['University of British Columbia', 'Vancouver', 90, 40, 'STE', 2], ['HEC Montréal', 'Montréal', 84, 55, 'E', 2],
    ['Université Laval', 'Québec', 78, 70, 'STEDH', 2], ['University of Sydney', 'Sydney', 88, 50, 'STEDH', 2], ['Université de Pékin — Yenching Academy', 'Pékin', 94, 6, 'H', 1], ['Seoul National University (GSIS)', 'Séoul', 88, 35, 'EH', 2]
  );

  // ---------- Toute ville d'école est localisée ----------
  const fixe = (v, dep) => { if (!v || !dep || dep === 'ETR' || EG.VILLES_ETR[v]) return; const vi = EG.villeInfo(v); if (vi.dep !== dep && !EG.DEPS.some(d => d.v.some(x => x.n === v))) EG.VILLES_EXTRA[v] = dep; };
  EG.UNIVS.forEach(u => fixe(u.v, u.dep)); EG.IUTS.forEach(u => fixe(u.v, u.dep)); EG.CPGES.forEach(u => fixe(u.v, u.dep)); EG.ECOLES_PB.forEach(u => fixe(u.v, u.dep)); EG.ECOLES_PP.forEach(u => fixe(u.v, u.dep));
})();
