// Événements aléatoires (choix proposés pendant l'année). e = effets ; flags via « f_nom ».
window.EG = window.EG || {};
EG.EVENTS = [
  // ----- Lycée -----
  { id: 'stage2', ctx: 'ly', c: S => S.ly.an === 1 && S.ly.voie !== 'pro', t: "Stage d'observation de seconde (2 semaines, obligatoire) : où le fais-tu ?", o: [
    { l: "Dans un service hospitalier", e: { res: 2, f_stage: 'sante' } }, { l: "Dans un cabinet d'avocats", e: { res: 2, f_stage: 'droit' } },
    { l: 'Dans une entreprise du numérique', e: { res: 2, f_stage: 'info' } }, { l: 'Dans un laboratoire de recherche', e: { res: 1, niv: 1, f_stage: 'scidur' } },
    { l: 'À la mairie ou au conseil départemental', e: { res: 2, f_stage: 'politique' } }, { l: 'Dans une agence de communication', e: { res: 2, f_stage: 'commerce' } },
    { l: 'Sur un chantier ou en usine', e: { res: 2, f_stage: 'tech' } }, { l: 'Dans une école maternelle', e: { res: 1, f_stage: 'social' } }] },
  { id: 'cordees', ctx: 'ly', c: S => S.ly.an <= 2 && (S.perso.ech >= 0 || S.perso.quartier === 'qpv' || S.perso.quartier === 'rural') && !S.flags.cordees, t: 'Ton lycée participe aux Cordées de la réussite avec une grande école : tutorat, visites, ateliers le samedi.', o: [
    { l: "J'y participe", e: { res: 5, cult: 6, nrj: -5, f_cordees: 1 } }, { l: 'Non merci, je garde mes samedis', e: { nrj: 4 } }] },
  { id: 'olymp', ctx: 'ly', c: S => S.ly.an === 2 && S.st.niv >= 72 && S.ly.voie === 'gen', t: 'Ton professeur te propose de tenter les Olympiades et le Concours général.', o: [
    { l: 'Je tente ma chance', e: { niv: 2, nrj: -5, rnd_cgeneral: 0.3 } }, { l: 'Je préfère me concentrer sur les cours', e: {} }] },
  { id: 'delegue', ctx: 'ly', c: S => true, t: 'Élection des délégués de classe.', o: [{ l: 'Je me présente', e: { res: 4, nrj: -3, mot: 2, 'eng.asso': 1 } }, { l: 'Je vote pour quelqu\'un d\'autre', e: {} }] },
  { id: 'fins_mois', ctx: 'ly', c: S => S.perso.rev <= 2 && S.ly.an >= 2, t: 'Ta famille a du mal à boucler les fins de mois.', o: [
    { l: "Je prends plus d'heures à mon job", e: { argent: 700, nrj: -8, mot: -2 } }, { l: 'Je continue comme avant', e: { mot: -4 } }] },
  { id: 'cours_part', ctx: 'ly', c: S => S.perso.rev >= 5, t: 'Tes parents proposent de te payer des cours particuliers (≈ 40 €/h).', o: [
    { l: 'Oui, deux heures par semaine', e: { niv: 4, nrj: -3 } }, { l: 'Non, je travaille seul(e)', e: { mot: 2 } }] },
  { id: 'ete', ctx: 'ly', c: S => S.ly.an === 2, t: "L'été arrive : que fais-tu ?", o: [
    { l: "Un job d'été (≈ 1 300 €)", e: { argent: 1300, res: 2, nrj: -3 } }, { l: 'Un séjour linguistique (≈ 1 600 €)', e: { ang: 10, argent: -1600, needArgent: 1600 } },
    { l: 'Me reposer', e: { nrj: 15, mot: 4 } }] },
  { id: 'grippe', ctx: 'ly', c: S => true, t: 'Une mauvaise grippe en plein trimestre.', o: [{ l: 'Je me repose une semaine', e: { nrj: 6, niv: -2 } }, { l: 'Je force pour ne rien rater', e: { nrj: -10 } }] },
  { id: 'jpo', ctx: 'ly', c: S => S.ly.an === 3, t: 'Journées portes ouvertes du supérieur : tu visites ?', o: [
    { l: 'Oui, plusieurs écoles et facs (≈ 80 € de train)', e: { cult: 5, argent: -80, f_jpo: 1 } }, { l: 'Je regarde en ligne', e: { cult: 1 } }] },
  { id: 'psyen', ctx: 'ly', c: S => S.ly.an <= 2, t: "Rendez-vous possible avec la psychologue de l'Éducation nationale pour parler orientation.", o: [{ l: "J'y vais", e: { cult: 6 } }, { l: 'Pas besoin', e: {} }] },
  { id: 'tel', ctx: 'ly', c: S => true, t: 'Tu passes beaucoup trop de temps sur ton téléphone.', o: [{ l: "J'installe une appli de blocage", e: { nrj: 5, niv: 1 } }, { l: "Tant pis, c'est ma détente", e: { mot: 2, niv: -1 } }] },
  { id: 'revisions', ctx: 'ly', c: S => S.ly.an === 3, t: 'Stage de révisions pendant les vacances de printemps ?', o: [
    { l: 'Stage payant (≈ 350 €)', e: { niv: 3, argent: -350, needArgent: 350 } }, { l: 'Stage gratuit organisé par le lycée', e: { niv: 2, nrj: -3 } }, { l: 'Non, je me repose', e: { nrj: 6 } }] },
  { id: 'permis', ctx: 'any', c: S => !S.flags.permis && S.age >= 17, t: 'Passer le permis de conduire (≈ 1 800 €) ?', o: [
    { l: 'Oui, maintenant', e: { argent: -1800, needArgent: 1800, f_permis: 1, res: 1 } }, { l: 'Plus tard', e: {} }] },
  { id: 'benevolat', ctx: 'any', c: S => true, t: 'Une association (Croix-Rouge, Restos du cœur…) cherche des bénévoles.', o: [{ l: "Je m'engage", e: { res: 3, mot: 3, nrj: -3, 'eng.asso': 2 } }, { l: 'Pas le temps', e: {} }] },
  { id: 'hackathon', ctx: 'any', c: S => S.eng.sci > 0 || (S.cur && S.cur.f.tags.some(t => ['info', 'data', 'ingenieur', 'reseau'].includes(t))), t: 'Un hackathon régional cherche des équipes.', o: [{ l: 'Je participe', e: { niv: 2, res: 3, nrj: -4 } }, { l: 'Non', e: {} }] },
  { id: 'festival', ctx: 'any', c: S => S.eng.arts > 0, t: 'Ta troupe / ton groupe est sélectionné(e) pour un festival.', o: [{ l: 'On y va !', e: { 'eng.arts': 2, mot: 6, nrj: -3 } }, { l: 'Je décline', e: {} }] },
  { id: 'selection', ctx: 'any', c: S => S.eng.sport > 0, t: 'Tu es sélectionné(e) en équipe régionale de ton sport.', o: [{ l: "J'accepte (entraînements en plus)", e: { 'eng.sport': 2, nrj: -4, mot: 6 } }, { l: 'Je décline', e: {} }] },
  { id: 'pfmp', ctx: 'ly', c: S => S.ly.voie === 'pro' && S.ly.an >= 2, t: "Pendant ta période en entreprise, ton tuteur te propose de t'embaucher après le bac.", o: [{ l: 'Je note la proposition', e: { res: 5, f_offrePro: 1 } }, { l: 'Je vise plutôt un BTS', e: { mot: 2 } }] },
  // ----- Supérieur -----
  { id: 'logement', ctx: 'sup', c: S => S.cur.an === S.cur.start && S.cur.logement && S.cur.logement !== 'parents', t: 'Trouver un logement est la galère : tout part en quelques heures.', o: [{ l: 'Je prends un logement loin du campus', e: { nrj: -6 } }, { l: 'Je paie plus cher pour être proche', e: { argent: -600 } }] },
  { id: 'bde', ctx: 'sup', c: S => true, t: 'Une association étudiante te propose de rejoindre son bureau.', o: [{ l: 'Oui', e: { res: 6, nrj: -5, mot: 4, 'eng.asso': 2 } }, { l: 'Non', e: {} }] },
  { id: 'stage_ancien', ctx: 'sup', c: S => S.cur.an >= 2, t: "Un ancien de ta formation te propose un stage d'été rémunéré.", o: [{ l: "J'accepte", e: { res: 5, argent: 1600, nrj: -5, f_stage_sup: 1 } }, { l: 'Je préfère souffler', e: { nrj: 8 } }] },
  { id: 'job_soir', ctx: 'sup', c: S => true, t: 'Un restaurant te propose un job du soir bien payé.', o: [{ l: "J'accepte (+2 500 €/an)", e: { argent: 2500, nrj: -10, niv: -2 } }, { l: 'Je refuse', e: {} }] },
  { id: 'coup_mou', ctx: 'sup', c: S => S.st.mot < 55 || S.st.nrj < 45, t: 'Coup de mou : stress, sommeil difficile, envie de tout lâcher.', o: [
    { l: 'Je consulte le service de santé étudiant (gratuit)', e: { mot: 9, nrj: 6 } }, { l: 'Je tiens seul(e)', e: { mot: -6 } }] },
  { id: 'eloquence', ctx: 'sup', c: S => S.cur.f.tags.some(t => ['droit', 'politique'].includes(t)), t: "Concours d'éloquence / de plaidoirie de ta faculté.", o: [{ l: 'Je concours', e: { res: 4, mot: 4, nrj: -3 } }, { l: 'Non', e: {} }] },
  { id: 'businessgame', ctx: 'sup', c: S => S.cur.f.tags.some(t => ['commerce', 'gestion', 'grande_ecole'].includes(t)), t: 'Business game international organisé par une grande entreprise.', o: [{ l: 'Je monte une équipe', e: { res: 5, nrj: -3, ang: 2 } }, { l: 'Non', e: {} }] },
  { id: 'tutorat', ctx: 'sup', c: S => ['pass', 'las', 'med', 'pharma'].includes(S.cur.f.k), t: 'Le tutorat santé (gratuit, géré par les étudiants) propose des colles chaque semaine.', o: [{ l: "Je m'inscris", e: { niv: 3, nrj: -3 } }, { l: 'Prépa privée (≈ 4 000 €)', e: { niv: 4, argent: -4000, needArgent: 4000 } }, { l: 'Je travaille seul(e)', e: {} }] },
  { id: 'greve', ctx: 'sup', c: S => ['licence', 'las', 'master'].includes(S.cur.f.k), t: "L'université est bloquée trois semaines.", o: [{ l: 'Je révise seul(e)', e: { niv: 1, mot: -2 } }, { l: 'Je participe au mouvement', e: { res: 3, niv: -2, mot: 3 } }] },
  { id: 'mentor', ctx: 'sup', c: S => S.cur.notes.length && S.cur.notes[S.cur.notes.length - 1] >= 14, t: 'Un enseignant-chercheur remarque ton travail et te propose un stage en laboratoire.', o: [{ l: "J'accepte", e: { niv: 3, res: 4, f_recherche: 1 } }, { l: 'Pas intéressé(e)', e: {} }] },
  { id: 'apl', ctx: 'sup', c: S => S.cur.logement && S.cur.logement !== 'parents', t: 'Ton dossier d\'aide au logement (CAF) était incomplet.', o: [{ l: 'Je le refais', e: { argent: 600 } }, { l: "J'abandonne", e: {} }] },
  { id: 'ordi', ctx: 'any', c: S => S.age >= 17, t: 'Ton ordinateur rend l\'âme.', o: [{ l: 'Neuf (≈ 800 €)', e: { argent: -800 } }, { l: 'Reconditionné (≈ 350 €)', e: { argent: -350, nrj: -2 } }] },
  { id: 'startup', ctx: 'sup', c: S => S.cur.an >= 2, t: 'Un ami veut lancer une start-up avec toi (statut national d\'étudiant-entrepreneur).', o: [{ l: 'Je me lance', e: { res: 6, niv: -2, nrj: -5, f_startup: 1 } }, { l: 'Pas maintenant', e: {} }] },
  { id: 'aide_baisse', ctx: 'sup', c: S => S.perso.rev >= 2 && !S.flags.aideBaisse, t: "Un de tes parents perd son emploi : l'aide familiale baisse fortement.", o: [
    { l: 'Je demande une révision de ma bourse au CROUS', e: { f_aideBaisse: 1, aide: -0.5, ech: 2 } }, { l: "Je prends un job pour compenser", e: { f_aideBaisse: 1, aide: -0.5, argent: 2000, nrj: -8 } }] },
  { id: 'cours_donnes', ctx: 'sup', c: S => S.st.niv >= 60, t: 'Donner des cours particuliers à des lycéens (≈ 20 €/h) ?', o: [{ l: 'Oui', e: { argent: 1600, niv: 1, nrj: -4 } }, { l: 'Non', e: {} }] },
  { id: 'forum', ctx: 'sup', c: S => S.cur.an >= 2, t: 'Forum entreprises sur le campus.', o: [{ l: "J'y vais avec mon CV", e: { res: 4 } }, { l: 'Je sèche', e: {} }] },
  { id: 'velo', ctx: 'sup', c: S => true, t: 'On te vole ton vélo devant la bibliothèque.', o: [{ l: "J'en rachète un d'occasion (≈ 150 €)", e: { argent: -150 } }, { l: 'Je prends les transports', e: { nrj: -2 } }] },
  { id: 'garde', ctx: 'sup', c: S => ['med', 'internat', 'ifsi', 'sf'].includes(S.cur.f.k), t: 'Un service te propose des gardes / vacations supplémentaires.', o: [{ l: "J'accepte (+2 000 €)", e: { argent: 2000, nrj: -9, res: 2 } }, { l: 'Je préserve mon sommeil', e: { nrj: 4 } }] }
];
// Événements de carrière (automatiques)
EG.EVENTS_PRO = [
  { t: 'Prime exceptionnelle versée par ton employeur.', c: S => S.job.st === 'priv', e: { argent: 2500, mot: 4 } },
  { t: 'Plan social : ton poste est supprimé (licenciement économique).', c: S => S.job.st === 'priv' && S.job.anc >= 1, e: { licencie: 1, mot: -12 }, p: 0.35 },
  { t: 'Un chasseur de têtes te contacte avec une offre mieux payée.', c: S => S.job.st === 'priv' && S.job.perf >= 60, e: { f_chasseur: 1, mot: 4 } },
  { t: 'Nouveau manager difficile : ambiance tendue.', c: S => S.job.st !== 'ind' && S.job.st !== 'lib', e: { mot: -8, nrj: -5 } },
  { t: "Gel du point d'indice : ton traitement stagne cette année.", c: S => S.job.st === 'pub', e: { gel: 1 } },
  { t: 'Ton travail est reconnu publiquement (prix, article, félicitations).', c: S => true, e: { res: 5, mot: 8, perf: 6 } },
  { t: 'Épuisement professionnel : arrêt maladie de trois mois.', c: S => S.st.nrj < 30, e: { nrj: 25, mot: -10, perf: -10 }, p: 2 },
  { t: 'Ton secteur connaît une forte croissance : les augmentations pleuvent.', c: S => S.job.st === 'priv', e: { mult: 0.04 } },
  { t: 'Crise dans ton secteur : primes supprimées.', c: S => S.job.st === 'priv' || S.job.st === 'ind', e: { argent: -1500, mot: -4 } },
  { t: 'Ta clientèle se développe fortement grâce au bouche-à-oreille.', c: S => S.job.st === 'lib' || S.job.st === 'ind', e: { mult: 0.08, mot: 5 } },
  { t: 'Une formation interne t\'apprend à manager une équipe.', c: S => S.job.anc >= 3, e: { f_management: 1, perf: 4 } },
  { t: 'Mutation obtenue dans la région de ton choix.', c: S => S.job.st === 'pub' && S.job.dep !== S.perso.dep, e: { mutation: 1, mot: 8 } }
];
