// JACK SPORT : les exercices, les programmes et les conseils alimentaires.
// Poses en degrés : sh = épaule vers l'avant (négatif) ou l'arrière, shA = bras écarté sur le côté,
// el = coude (négatif = plié), hip = hanche (négatif = jambe vers l'avant), knee = genou (positif = plié),
// ank = cheville, spine = buste penché en avant, rx = corps entier basculé (90 = à plat ventre, -90 = sur le dos).

export const ZONES = {
  cuisses: { nom: 'Cuisses', c: '#22d3ee' },
  fessiers: { nom: 'Fessiers', c: '#f472b6' },
  abdos: { nom: 'Abdos', c: '#fbbf24' },
  pectoraux: { nom: 'Pectoraux', c: '#ff4d4d' },
  dos: { nom: 'Dos', c: '#a78bfa' },
  epaules: { nom: 'Épaules', c: '#fb923c' },
  biceps: { nom: 'Biceps', c: '#a3e635' },
  triceps: { nom: 'Triceps', c: '#34d399' },
  mollets: { nom: 'Mollets', c: '#60a5fa' },
  cardio: { nom: 'Cardio', c: '#ff2d55' },
};

const SQ_UP = { sh: -20, el: -20 };
const SQ_DOWN = { hip: -95, knee: 125, spine: 42, head: -28, sh: -132, el: -5 };
const PLANK_HIGH = { rx: 66, sh: -88, shA: 12, el: 0, head: -10 };
const MC = { rx: 78, sh: -84, shA: 6, el: 0, head: -14 };
const SUPINE_KNEES = { rx: -90, hip: -50, knee: 100, ank: 40 };
const QUAD = { rx: 76, sh: -76, shA: 6, el: 0, hip: -76, knee: 90, ank: 60, head: -14 };
const BENT = { spine: 52, hip: -45, knee: 30, head: -35 };

export const EXERCICES = [
  // ---------- poids du corps ----------
  { id: 'squat', nom: 'Squat', lieu: ['maison', 'salle'], zones: ['cuisses', 'fessiers'], niveau: 1, materiel: 'Aucun', type: 'reps', met: 5,
    etapes: ['Pieds largeur d\'épaules, pointes légèrement ouvertes.', 'Pousse les fesses en arrière comme pour t\'asseoir sur une chaise.', 'Descends jusqu\'à avoir les cuisses parallèles au sol, dos droit.', 'Remonte en poussant dans les talons.'],
    conseils: ['Garde le poids sur les talons.', 'Inspire en descendant, souffle en remontant.'],
    erreurs: ['Les genoux qui rentrent vers l\'intérieur.', 'Le dos qui s\'arrondit.'],
    facile: 'Squat sur une chaise : descends jusqu\'à toucher l\'assise.', dur: 'Squat sauté ou avec un sac à dos lesté.',
    anim: { dur: 2.6, frames: [SQ_UP, SQ_DOWN] } },
  { id: 'pompes', nom: 'Pompes', lieu: ['maison', 'salle'], zones: ['pectoraux', 'triceps', 'epaules'], niveau: 2, materiel: 'Aucun', type: 'reps', met: 8,
    etapes: ['Mains un peu plus larges que les épaules, corps bien droit.', 'Descends la poitrine vers le sol en pliant les coudes.', 'Les coudes partent en diagonale, pas complètement sur les côtés.', 'Pousse pour remonter, bras tendus.'],
    conseils: ['Serre les fesses et le ventre : le corps reste une planche.', 'Regarde un peu devant tes mains.'],
    erreurs: ['Les fesses trop hautes ou le ventre qui tombe.', 'Descendre à moitié.'],
    facile: 'Pompes sur les genoux ou les mains sur une table.', dur: 'Pieds surélevés sur une chaise.',
    anim: { dur: 2.2, props: ['tapis'], frames: [PLANK_HIGH, { rx: 84, sh: -35, shA: 30, el: -62, head: -15 }] } },
  { id: 'pompes-genoux', nom: 'Pompes sur les genoux', lieu: ['maison'], zones: ['pectoraux', 'triceps'], niveau: 1, materiel: 'Un tapis', type: 'reps', met: 5,
    etapes: ['Genoux au sol, mains sous les épaules un peu plus larges.', 'Le corps forme une ligne des genoux à la tête.', 'Descends la poitrine vers le sol.', 'Remonte bras tendus.'],
    conseils: ['Parfait pour débuter les pompes.', 'Va lentement en descendant.'],
    erreurs: ['Les fesses en l\'air.', 'La tête qui tombe.'],
    facile: 'Mains sur le bord d\'une table.', dur: 'Passe aux pompes classiques.',
    anim: { dur: 2.2, props: ['tapis'], frames: [{ rx: 55, sh: -88, shA: 14, el: 0, knee: 95, ank: 20, head: -10 }, { rx: 75, sh: -35, shA: 30, el: -62, knee: 95, ank: 20, head: -15 }] } },
  { id: 'fentes', nom: 'Fentes alternées', lieu: ['maison', 'salle'], zones: ['cuisses', 'fessiers'], niveau: 1, materiel: 'Aucun', type: 'reps', met: 5, reps2: true,
    etapes: ['Debout, fais un grand pas en avant.', 'Descends jusqu\'à ce que le genou arrière frôle le sol.', 'Le genou avant reste au-dessus de la cheville.', 'Reviens et change de jambe.'],
    conseils: ['Le buste reste bien droit.', 'Compte une répétition par jambe.'],
    erreurs: ['Le genou avant qui dépasse les orteils.', 'Faire un pas trop petit.'],
    facile: 'Fentes sur place, sans revenir debout.', dur: 'Avec des haltères dans les mains.',
    anim: { dur: 4.2, frames: [{ spine: 3 }, { lHip: -85, lKnee: 88, rHip: 15, rKnee: 55, rAnk: 20, spine: 4 }, { spine: 3 }, { rHip: -85, rKnee: 88, lHip: 15, lKnee: 55, lAnk: 20, spine: 4 }] } },
  { id: 'gainage', nom: 'Gainage (planche)', lieu: ['maison', 'salle'], zones: ['abdos', 'dos', 'epaules'], niveau: 1, materiel: 'Un tapis', type: 'temps', met: 3.8,
    etapes: ['Avant-bras au sol, coudes sous les épaules.', 'Pieds joints, corps bien aligné de la tête aux talons.', 'Serre le ventre et les fesses.', 'Tiens la position en respirant calmement.'],
    conseils: ['Pousse le sol avec les avant-bras.', 'Ne bloque pas ta respiration.'],
    erreurs: ['Les fesses qui montent.', 'Le bas du dos qui se creuse.'],
    facile: 'Gainage sur les genoux.', dur: 'Lève un pied ou un bras en alternance.',
    anim: { dur: 3.5, props: ['tapis'], frames: [{ rx: 78, sh: -92, el: -88, shA: 8, head: -10, ank: 10 }] } },
  { id: 'jumping-jacks', nom: 'Jumping jacks', lieu: ['maison', 'salle'], zones: ['cardio', 'epaules'], niveau: 1, materiel: 'Aucun', type: 'temps', met: 8,
    etapes: ['Debout, pieds joints, bras le long du corps.', 'Saute en écartant les jambes et en levant les bras au-dessus de la tête.', 'Saute pour revenir à la position de départ.', 'Garde un rythme régulier.'],
    conseils: ['Atterris sur l\'avant du pied, genoux souples.', 'Idéal pour s\'échauffer.'],
    erreurs: ['Atterrir jambes tendues.', 'Bloquer la respiration.'],
    facile: 'Sans sauter : écarte une jambe après l\'autre.', dur: 'Va plus vite ou descends en squat à chaque écart.',
    anim: { dur: 1.0, hold: 0.05, frames: [{ shA: 12, el: -10 }, { shA: 165, el: -10, hipA: 22, lift: 0.06 }] } },
  { id: 'mountain-climbers', nom: 'Mountain climbers', lieu: ['maison', 'salle'], zones: ['cardio', 'abdos'], niveau: 2, materiel: 'Aucun', type: 'temps', met: 8,
    etapes: ['En position de pompe, bras tendus.', 'Ramène un genou vers la poitrine.', 'Change de jambe rapidement, comme si tu courais.', 'Les hanches restent basses.'],
    conseils: ['Les épaules restent au-dessus des mains.', 'Commence lentement puis accélère.'],
    erreurs: ['Les fesses qui montent.', 'Les pieds qui ne reviennent pas en arrière.'],
    facile: 'Mains sur une chaise, plus lentement.', dur: 'Accélère ou ramène le genou vers le coude opposé.',
    anim: { dur: 0.9, hold: 0.05, props: ['tapis'], frames: [{ ...MC, lHip: -128, lKnee: 145, lAnk: -10, rHip: -23, rKnee: 2, rAnk: 0 }, { ...MC, hip: -76, knee: 116, ank: 10 }, { ...MC, rHip: -128, rKnee: 145, rAnk: -10, lHip: -23, lKnee: 2, lAnk: 0 }, { ...MC, hip: -76, knee: 116, ank: 10 }] } },
  { id: 'burpees', nom: 'Burpees', lieu: ['maison', 'salle'], zones: ['cardio', 'cuisses', 'pectoraux'], niveau: 3, materiel: 'Aucun', type: 'reps', met: 8,
    etapes: ['Debout, descends en squat et pose les mains au sol.', 'Saute les pieds en arrière en position de pompe.', 'Ramène les pieds vers les mains.', 'Remonte en sautant, bras en l\'air.'],
    conseils: ['Garde le ventre serré en planche.', 'Mieux vaut lent et propre que rapide et mal fait.'],
    erreurs: ['Le dos qui s\'affaisse en planche.', 'Atterrir lourdement.'],
    facile: 'Sans saut : recule un pied après l\'autre.', dur: 'Ajoute une pompe en bas.',
    anim: { dur: 4.4, hold: 0.06, props: ['tapis'], frames: [{}, { hip: -122, knee: 136, spine: 70, sh: -92, el: 0, head: -40 }, { rx: 66, sh: -90, el: 0, head: -10 }, { hip: -122, knee: 136, spine: 70, sh: -92, el: 0, head: -40 }, { sh: -165, shA: 20, lift: 0.28, ank: 30 }] } },
  { id: 'crunch', nom: 'Crunch', lieu: ['maison', 'salle'], zones: ['abdos'], niveau: 1, materiel: 'Un tapis', type: 'reps', met: 3.8,
    etapes: ['Allongé sur le dos, genoux pliés, pieds au sol.', 'Croise les bras sur la poitrine.', 'Enroule le haut du dos en décollant les épaules.', 'Redescends doucement.'],
    conseils: ['Souffle en montant.', 'Le bas du dos reste collé au sol.'],
    erreurs: ['Tirer sur la nuque.', 'Monter avec l\'élan.'],
    facile: 'Monte moins haut.', dur: 'Pieds décollés, genoux à 90°.',
    anim: { dur: 2.2, props: ['tapis'], frames: [{ ...SUPINE_KNEES, sh: -35, shA: 10, el: -115 }, { ...SUPINE_KNEES, sh: -35, shA: 10, el: -115, spine: 38, head: 15 }] } },
  { id: 'pont-fessier', nom: 'Pont fessier', lieu: ['maison', 'salle'], zones: ['fessiers', 'cuisses'], niveau: 1, materiel: 'Un tapis', type: 'reps', met: 3.5,
    etapes: ['Allongé sur le dos, genoux pliés, pieds à plat.', 'Pousse dans les talons pour monter le bassin.', 'En haut, les épaules, les hanches et les genoux sont alignés.', 'Serre les fesses une seconde puis redescends.'],
    conseils: ['Pousse avec les talons, pas les orteils.', 'Ne creuse pas le bas du dos en haut.'],
    erreurs: ['Monter trop haut en cambrant.', 'Les genoux qui s\'écartent.'],
    facile: 'Monte moins haut.', dur: 'Sur une seule jambe ou avec un poids sur les hanches.',
    anim: { dur: 2.4, props: ['tapis'], frames: [{ ...SUPINE_KNEES, sh: 0, shA: 12, el: 0 }, { rx: -116, hip: 0, knee: 115, ank: 0, sh: 25, shA: 12, el: 0, head: 24 }] } },
  { id: 'superman', nom: 'Superman', lieu: ['maison', 'salle'], zones: ['dos', 'fessiers'], niveau: 1, materiel: 'Un tapis', type: 'reps', met: 3.5,
    etapes: ['Allongé sur le ventre, bras tendus devant.', 'Lève en même temps les bras, la poitrine et les jambes.', 'Tiens deux secondes.', 'Redescends doucement.'],
    conseils: ['Regarde le sol pour protéger la nuque.', 'Le mouvement est petit : c\'est normal.'],
    erreurs: ['Lancer le corps avec l\'élan.', 'Lever la tête trop haut.'],
    facile: 'Lève seulement les bras, puis seulement les jambes.', dur: 'Tiens 5 secondes en haut.',
    anim: { dur: 2.6, props: ['tapis'], frames: [{ rx: 90, sh: -175, shA: 15, el: 0, ank: 50 }, { rx: 90, spine: -18, head: -10, sh: -172, shA: 15, el: 0, hip: 18, ank: 50 }] } },
  { id: 'montees-genoux', nom: 'Montées de genoux', lieu: ['maison', 'salle'], zones: ['cardio', 'abdos'], niveau: 1, materiel: 'Aucun', type: 'temps', met: 8,
    etapes: ['Cours sur place.', 'Monte les genoux à hauteur des hanches.', 'Les bras accompagnent le mouvement.', 'Reste sur l\'avant des pieds.'],
    conseils: ['Garde le buste droit.', 'Super pour s\'échauffer.'],
    erreurs: ['Se pencher en arrière.', 'Taper fort des talons.'],
    facile: 'Marche sur place en montant les genoux.', dur: 'Va plus vite.',
    anim: { dur: 0.75, hold: 0.04, frames: [{ lHip: -85, lKnee: 95, rKnee: 5, lSh: 30, rSh: -45, lEl: -80, rEl: -80, lift: 0.04 }, { rHip: -85, rKnee: 95, lKnee: 5, rSh: 30, lSh: -45, lEl: -80, rEl: -80, lift: 0.04 }] } },
  { id: 'squat-saute', nom: 'Squat sauté', lieu: ['maison', 'salle'], zones: ['cuisses', 'fessiers', 'cardio'], niveau: 2, materiel: 'Aucun', type: 'reps', met: 8,
    etapes: ['Descends en squat.', 'Saute le plus haut possible en lançant les bras.', 'Atterris en douceur, genoux pliés.', 'Enchaîne directement le squat suivant.'],
    conseils: ['Atterris sur l\'avant du pied puis le talon.', 'Les genoux restent dans l\'axe des pieds.'],
    erreurs: ['Atterrir jambes tendues.', 'Les genoux qui rentrent.'],
    facile: 'Squat classique, en montant sur la pointe des pieds.', dur: 'Saute plus haut, ramène les genoux.',
    anim: { dur: 1.6, hold: 0.06, frames: [{ hip: -95, knee: 120, spine: 40, head: -26, sh: 25, el: -10 }, { sh: -160, shA: 15, lift: 0.3, ank: 35 }] } },
  { id: 'donkey-kick', nom: 'Ruade arrière (donkey kick)', lieu: ['maison', 'salle'], zones: ['fessiers'], niveau: 1, materiel: 'Un tapis', type: 'reps', met: 3.5,
    etapes: ['À quatre pattes, mains sous les épaules, genoux sous les hanches.', 'Lève une jambe pliée vers le plafond.', 'La plante du pied pousse vers le haut.', 'Redescends sans poser le genou, puis change de côté.'],
    conseils: ['Le dos reste plat comme une table.', 'Serre bien la fesse en haut.'],
    erreurs: ['Cambrer le dos pour monter plus haut.', 'Aller trop vite.'],
    facile: 'Monte moins haut.', dur: 'Ajoute un élastique ou un poids à la cheville.',
    anim: { dur: 1.8, props: ['tapis'], frames: [QUAD, { ...QUAD, rHip: 24, rKnee: 90, rAnk: 0 }] } },
  { id: 'releves-jambes', nom: 'Relevés de jambes', lieu: ['maison', 'salle'], zones: ['abdos'], niveau: 2, materiel: 'Un tapis', type: 'reps', met: 3.8,
    etapes: ['Allongé sur le dos, jambes tendues, bras le long du corps.', 'Monte les jambes jusqu\'à la verticale.', 'Redescends lentement sans toucher le sol.', 'Le bas du dos reste plaqué.'],
    conseils: ['Mains sous les fesses si le dos tire.', 'Plus c\'est lent, plus c\'est efficace.'],
    erreurs: ['Le bas du dos qui décolle.', 'Laisser tomber les jambes.'],
    facile: 'Genoux pliés.', dur: 'Tiens 2 secondes juste au-dessus du sol.',
    anim: { dur: 2.8, props: ['tapis'], frames: [{ rx: -90, sh: 0, shA: 15, el: 0, hip: -8, knee: 4, ank: 30 }, { rx: -90, sh: 0, shA: 15, el: 0, hip: -88, knee: 4, ank: 10 }] } },
  { id: 'russian-twist', nom: 'Russian twist', lieu: ['maison', 'salle'], zones: ['abdos'], niveau: 2, materiel: 'Un tapis', type: 'reps', met: 3.8, reps2: true,
    etapes: ['Assis, penche le buste en arrière, pieds décollés.', 'Mains jointes devant la poitrine.', 'Tourne les épaules d\'un côté puis de l\'autre.', 'Compte une répétition par côté.'],
    conseils: ['C\'est le buste qui tourne, pas juste les bras.', 'Dos bien droit.'],
    erreurs: ['Arrondir le dos.', 'Aller trop vite.'],
    facile: 'Pieds au sol.', dur: 'Tiens une bouteille d\'eau ou un haltère.',
    anim: { dur: 1.9, props: ['tapis'], frames: [{ rx: -48, hip: -75, knee: 95, ank: 20, sh: -40, el: -60, shA: 5, spineY: 35 }, { rx: -48, hip: -75, knee: 95, ank: 20, sh: -40, el: -60, shA: 5, spineY: -35 }] } },
  { id: 'squat-sumo', nom: 'Squat sumo', lieu: ['maison', 'salle'], zones: ['cuisses', 'fessiers'], niveau: 1, materiel: 'Aucun', type: 'reps', met: 5,
    etapes: ['Pieds très écartés, pointes vers l\'extérieur.', 'Descends en gardant le buste droit.', 'Les genoux s\'ouvrent dans la direction des pieds.', 'Remonte en serrant les fesses.'],
    conseils: ['Super pour l\'intérieur des cuisses et les fessiers.', 'Mains jointes devant la poitrine.'],
    erreurs: ['Les genoux qui rentrent.', 'Se pencher en avant.'],
    facile: 'Descends moins bas.', dur: 'Tiens un haltère entre les jambes.',
    anim: { dur: 2.6, frames: [{ hipA: 26, sh: -45, el: -80 }, { hipA: 36, hip: -82, knee: 100, spine: 15, head: -8, sh: -45, el: -80 }] } },
  { id: 'corde', nom: 'Corde à sauter', lieu: ['maison', 'salle'], zones: ['cardio', 'mollets'], niveau: 1, materiel: 'Une corde à sauter (ou sans corde)', type: 'temps', met: 11,
    etapes: ['Coudes près du corps, ce sont les poignets qui tournent.', 'Petits sauts sur l\'avant des pieds.', 'Les genoux restent souples.', 'Garde un rythme régulier.'],
    conseils: ['Pas de corde ? Fais le même geste dans le vide.', 'Respire régulièrement.'],
    erreurs: ['Sauter trop haut.', 'Atterrir sur les talons.'],
    facile: 'Fais des pauses toutes les 20 secondes.', dur: 'Double tour de corde.',
    anim: { dur: 0.45, hold: 0.03, frames: [{ sh: 5, shA: 24, el: -75, knee: 8 }, { sh: 5, shA: 24, el: -75, knee: 4, lift: 0.07, ank: 28 }] } },

  // ---------- haltères ----------
  { id: 'curl', nom: 'Curl biceps', lieu: ['maison', 'salle'], zones: ['biceps'], niveau: 1, materiel: 'Haltères (ou bouteilles d\'eau)', type: 'reps', met: 3.5,
    etapes: ['Debout, un haltère dans chaque main, bras tendus.', 'Plie les coudes pour monter les haltères vers les épaules.', 'Les coudes restent collés au corps.', 'Redescends lentement.'],
    conseils: ['Pas d\'élan avec le dos.', 'Descends en 2 secondes.'],
    erreurs: ['Balancer le buste.', 'Les coudes qui avancent.'],
    facile: 'Bouteilles d\'eau ou haltères légers.', dur: 'Tiens 2 secondes en haut.',
    anim: { dur: 2.4, props: ['halteres'], frames: [{ sh: 0, shA: 9, el: -5 }, { sh: -6, shA: 9, el: -140 }] } },
  { id: 'rowing-haltere', nom: 'Rowing haltères', lieu: ['maison', 'salle'], zones: ['dos', 'biceps'], niveau: 2, materiel: 'Haltères', type: 'reps', met: 5,
    etapes: ['Penché en avant, dos plat, genoux un peu pliés.', 'Haltères bras tendus sous les épaules.', 'Tire les coudes vers le plafond en serrant les omoplates.', 'Redescends lentement.'],
    conseils: ['Le dos ne bouge pas pendant le mouvement.', 'Pense à tirer avec les coudes.'],
    erreurs: ['Arrondir le dos.', 'Se relever à chaque répétition.'],
    facile: 'Un bras à la fois, l\'autre main sur une chaise.', dur: 'Tiens 1 seconde en haut.',
    anim: { dur: 2.4, props: ['halteres'], frames: [{ ...BENT, sh: -52, shA: 8, el: -5 }, { ...BENT, sh: 18, shA: 12, el: -95 }] } },
  { id: 'developpe-militaire', nom: 'Développé épaules', lieu: ['maison', 'salle'], zones: ['epaules', 'triceps'], niveau: 2, materiel: 'Haltères', type: 'reps', met: 5,
    etapes: ['Debout ou assis, haltères à hauteur des épaules.', 'Pousse les haltères au-dessus de la tête.', 'Les bras se tendent sans bloquer les coudes.', 'Redescends à hauteur des épaules.'],
    conseils: ['Serre le ventre pour ne pas cambrer.', 'Souffle en poussant.'],
    erreurs: ['Cambrer le bas du dos.', 'Descendre trop bas.'],
    facile: 'Assis sur une chaise, haltères légers.', dur: 'Un bras après l\'autre.',
    anim: { dur: 2.4, props: ['halteres'], frames: [{ sh: -95, shA: 35, el: -95 }, { sh: -175, shA: 18, el: -5 }] } },
  { id: 'elevations-laterales', nom: 'Élévations latérales', lieu: ['maison', 'salle'], zones: ['epaules'], niveau: 1, materiel: 'Haltères légers', type: 'reps', met: 3.5,
    etapes: ['Debout, haltères le long du corps.', 'Monte les bras sur les côtés jusqu\'à l\'horizontale.', 'Coudes très légèrement pliés.', 'Redescends lentement.'],
    conseils: ['Prends léger : c\'est un petit muscle.', 'Monte en 1 seconde, descends en 2.'],
    erreurs: ['Monter au-dessus des épaules.', 'Hausser les épaules.'],
    facile: 'Bouteilles d\'eau.', dur: 'Tiens 2 secondes en haut.',
    anim: { dur: 2.4, props: ['halteres'], frames: [{ shA: 12, el: -15 }, { shA: 86, el: -15 }] } },
  { id: 'extension-triceps', nom: 'Extension triceps', lieu: ['maison', 'salle'], zones: ['triceps'], niveau: 1, materiel: 'Haltères', type: 'reps', met: 3.5,
    etapes: ['Debout, bras tendus au-dessus de la tête.', 'Plie les coudes pour descendre les haltères derrière la tête.', 'Les coudes restent pointés vers le plafond.', 'Remonte en tendant les bras.'],
    conseils: ['Garde les coudes serrés.', 'Mouvement lent et contrôlé.'],
    erreurs: ['Les coudes qui s\'écartent.', 'Cambrer le dos.'],
    facile: 'Un seul haltère tenu à deux mains.', dur: 'Descends en 3 secondes.',
    anim: { dur: 2.4, props: ['halteres'], frames: [{ sh: -172, shA: 10, el: -5 }, { sh: -170, shA: 10, el: -135 }] } },
  { id: 'goblet-squat', nom: 'Goblet squat', lieu: ['maison', 'salle'], zones: ['cuisses', 'fessiers'], niveau: 2, materiel: 'Kettlebell ou haltère', type: 'reps', met: 5,
    etapes: ['Tiens le poids contre la poitrine, à deux mains.', 'Pieds largeur d\'épaules.', 'Descends en squat, coudes entre les genoux.', 'Remonte en poussant dans les talons.'],
    conseils: ['Le poids devant t\'aide à rester droit.', 'Descends aussi bas que possible en gardant le dos droit.'],
    erreurs: ['Le poids qui s\'éloigne du corps.', 'Les talons qui décollent.'],
    facile: 'Poids léger ou squat sans poids.', dur: 'Pause de 2 secondes en bas.',
    anim: { dur: 2.8, props: ['kettlebell'], frames: [{ sh: -35, shA: 12, el: -125 }, { hip: -95, knee: 125, spine: 35, head: -25, sh: -35, shA: 12, el: -125 }] } },

  // ---------- salle ----------
  { id: 'velo', nom: 'Vélo', lieu: ['salle'], zones: ['cardio', 'cuisses'], niveau: 1, materiel: 'Vélo de salle', type: 'temps', met: 6.8, cardio: true,
    etapes: ['Règle la selle à hauteur de hanche.', 'Pose l\'avant du pied sur la pédale.', 'Pédale rond et régulier, jambe presque tendue en bas.', 'Garde les épaules basses et les mains souples.'],
    conseils: ['Tu dois pouvoir parler en pédalant pendant l\'échauffement.', 'Monte la résistance petit à petit.'],
    erreurs: ['La selle trop basse, ça tire sur les genoux.', 'S\'appuyer de tout son poids sur le guidon.'],
    facile: 'Résistance légère, rythme tranquille.', dur: 'Une minute vite, une minute lente.',
    anim: { dur: 0.95, props: ['velo'], cardio: 'velo', frames: [{}] } },
  { id: 'course', nom: 'Course sur tapis', lieu: ['salle'], zones: ['cardio', 'mollets', 'cuisses'], niveau: 1, materiel: 'Tapis de course', type: 'temps', met: 9, cardio: true,
    etapes: ['Démarre en marchant 1 minute.', 'Monte la vitesse jusqu\'à un petit footing.', 'Pose le pied sous toi, pas loin devant.', 'Bras pliés, épaules relâchées.'],
    conseils: ['Regarde devant toi, pas tes pieds.', 'Mets 1 % de pente pour que ce soit comme dehors.'],
    erreurs: ['Se tenir aux barres en courant.', 'Arrêter d\'un coup : finis par une minute de marche.'],
    facile: 'Marche rapide avec un peu de pente.', dur: '30 secondes vite, 30 secondes lent.',
    anim: { dur: 0.68, props: ['tapis-course'], cardio: 'course', frames: [{}] } },

  { id: 'squat-barre', nom: 'Squat barre', lieu: ['salle'], zones: ['cuisses', 'fessiers', 'dos'], niveau: 3, materiel: 'Barre et cage à squat', type: 'reps', met: 6,
    etapes: ['Barre posée sur le haut du dos, pas sur la nuque.', 'Pieds largeur d\'épaules, regard devant.', 'Descends cuisses parallèles au sol.', 'Remonte en gardant le dos droit.'],
    conseils: ['Commence avec la barre seule pour apprendre.', 'Règle les sécurités de la cage.'],
    erreurs: ['Le dos qui s\'arrondit en bas.', 'Les talons qui décollent.'],
    facile: 'Goblet squat.', dur: 'Ajoute du poids petit à petit.',
    anim: { dur: 3, props: ['barre-dos'], frames: [{ shA: 75, sh: 0, el: 115 }, { hip: -95, knee: 125, spine: 42, head: -28, shA: 75, sh: 0, el: 115 }] } },
  { id: 'souleve-terre', nom: 'Soulevé de terre', lieu: ['salle'], zones: ['dos', 'fessiers', 'cuisses'], niveau: 3, materiel: 'Barre', type: 'reps', met: 6,
    etapes: ['Pieds largeur de hanches, barre au-dessus du milieu du pied.', 'Plie hanches et genoux, dos plat, attrape la barre.', 'Pousse le sol et redresse-toi, la barre frôle les jambes.', 'Redescends en poussant les fesses en arrière.'],
    conseils: ['Le dos reste plat du début à la fin.', 'Fais-toi montrer le geste par un coach la première fois.'],
    erreurs: ['Arrondir le dos : risque de blessure.', 'Barre trop loin des jambes.'],
    facile: 'Avec un kettlebell au sol.', dur: 'Ajoute du poids progressivement.',
    anim: { dur: 3.2, props: ['barre'], frames: [{ sh: 0, shA: 10, el: 0 }, { spine: 55, hip: -55, knee: 50, head: -40, sh: -55, shA: 10, el: 0 }] } },
  { id: 'developpe-couche', nom: 'Développé couché', lieu: ['salle'], zones: ['pectoraux', 'triceps', 'epaules'], niveau: 2, materiel: 'Banc et barre', type: 'reps', met: 5,
    etapes: ['Allongé sur le banc, yeux sous la barre, pieds au sol.', 'Mains un peu plus larges que les épaules.', 'Descends la barre jusqu\'au bas de la poitrine.', 'Pousse pour tendre les bras.'],
    conseils: ['Demande à quelqu\'un de t\'assurer.', 'Les omoplates restent serrées.'],
    erreurs: ['Faire rebondir la barre sur la poitrine.', 'Décoller les fesses du banc.'],
    facile: 'Avec des haltères légers.', dur: 'Pause d\'une seconde en bas.',
    anim: { dur: 2.6, props: ['banc', 'barre'], frames: [{ rx: -90, hip: 10, knee: 80, ank: 0, sh: -15, shA: 65, el: -75 }, { rx: -90, hip: 10, knee: 80, ank: 0, sh: -90, shA: 14, el: 0 }] } },
  { id: 'tractions', nom: 'Tractions', lieu: ['maison', 'salle'], zones: ['dos', 'biceps'], niveau: 3, materiel: 'Barre de traction', type: 'reps', met: 8,
    etapes: ['Accroche-toi à la barre, mains un peu plus larges que les épaules.', 'Tire pour monter le menton au-dessus de la barre.', 'Serre les omoplates.', 'Redescends bras presque tendus.'],
    conseils: ['Pas réussi ? Fais juste la descente lentement.', 'Évite de te balancer.'],
    erreurs: ['Monter avec l\'élan des jambes.', 'Remonter à moitié.'],
    facile: 'Avec un élastique sous les pieds, ou seulement la descente.', dur: 'Avec un sac lesté.',
    anim: { dur: 2.8, mode: 'hang', H: 2.32, props: ['barre-traction'], frames: [{ sh: -178, shA: 22, el: 0, hip: -10, knee: 35, ank: 20 }, { sh: -118, shA: 28, el: -62, hip: -15, knee: 40, ank: 20, head: -10 }] } },
  { id: 'hip-thrust', nom: 'Hip thrust', lieu: ['salle'], zones: ['fessiers', 'cuisses'], niveau: 2, materiel: 'Barre (avec mousse)', type: 'reps', met: 4,
    etapes: ['Barre posée sur les hanches, protégée par une mousse.', 'Pieds à plat, genoux pliés.', 'Pousse les hanches vers le plafond.', 'Serre les fesses en haut puis redescends.'],
    conseils: ['Le menton reste rentré.', 'En haut, les tibias sont verticaux.'],
    erreurs: ['Cambrer le bas du dos.', 'Pousser sur les orteils.'],
    facile: 'Pont fessier sans barre.', dur: 'Ajoute du poids ou une pause en haut.',
    anim: { dur: 2.6, props: ['barre-hanches', 'tapis'], frames: [{ ...SUPINE_KNEES, sh: 0, shA: 18, el: 0 }, { rx: -116, hip: 0, knee: 115, ank: 0, sh: 25, shA: 18, el: 0, head: 24 }] } },
  { id: 'kettlebell-swing', nom: 'Kettlebell swing', lieu: ['salle', 'maison'], zones: ['fessiers', 'dos', 'cardio'], niveau: 2, materiel: 'Kettlebell', type: 'reps', met: 9,
    etapes: ['Pieds un peu plus larges que les hanches, kettlebell à deux mains.', 'Fais passer le poids entre les jambes en poussant les fesses en arrière.', 'Pousse les hanches vers l\'avant d\'un coup pour lancer le poids.', 'Le poids monte à hauteur de poitrine, bras tendus.'],
    conseils: ['Ce sont les hanches qui lancent, pas les bras.', 'Dos plat tout le temps.'],
    erreurs: ['Faire un squat au lieu de pousser les hanches.', 'Lever avec les bras.'],
    facile: 'Kettlebell léger.', dur: 'Kettlebell plus lourd ou à une main.',
    anim: { dur: 1.5, hold: 0.06, props: ['kettlebell'], frames: [{ spine: 55, hip: -60, knee: 30, head: -35, sh: -35, shA: 4, el: 0 }, { sh: -95, shA: 4, el: 0, knee: 3 }] } },
  { id: 'rowing-barre', nom: 'Rowing barre', lieu: ['salle'], zones: ['dos', 'biceps'], niveau: 3, materiel: 'Barre', type: 'reps', met: 5,
    etapes: ['Penché en avant, dos plat, barre bras tendus.', 'Tire la barre vers le nombril.', 'Serre les omoplates en haut.', 'Redescends lentement.'],
    conseils: ['Garde le buste immobile.', 'Commence léger pour garder le dos plat.'],
    erreurs: ['Se relever pour tirer.', 'Arrondir le dos.'],
    facile: 'Rowing haltères.', dur: 'Pause d\'une seconde en haut.',
    anim: { dur: 2.4, props: ['barre'], frames: [{ ...BENT, spine: 55, sh: -55, shA: 12, el: 0 }, { ...BENT, spine: 55, sh: 15, shA: 14, el: -90 }] } },
];

// Tempo réaliste : durée relative de chaque phase (aller vers la 2e pose, puis retour).
// On descend / on freine lentement, on pousse / on tire plus vite.
const TEMPO = {
  squat: [1.3, 0.8], pompes: [1.3, 0.8], 'pompes-genoux': [1.3, 0.8], 'goblet-squat': [1.3, 0.8], 'squat-barre': [1.35, 0.8], 'squat-sumo': [1.3, 0.8],
  'souleve-terre': [1.2, 0.85], 'extension-triceps': [1.3, 0.8],
  curl: [0.8, 1.3], 'developpe-militaire': [0.8, 1.3], 'elevations-laterales': [0.8, 1.3], 'rowing-haltere': [0.8, 1.3], 'rowing-barre': [0.8, 1.3],
  'developpe-couche': [0.8, 1.3], tractions: [0.85, 1.25], 'pont-fessier': [0.8, 1.2], 'hip-thrust': [0.8, 1.2],
  crunch: [0.85, 1.2], 'releves-jambes': [0.9, 1.2], superman: [0.9, 1.2], 'donkey-kick': [0.8, 1.2], 'kettlebell-swing': [0.75, 1],
};
for (const e of EXERCICES) if (TEMPO[e.id] && e.anim.frames.length === 2) e.anim.tempo = TEMPO[e.id];

export const EX = Object.fromEntries(EXERCICES.map(e => [e.id, e]));

export const ECHAUFFEMENT = [
  { ex: 'jumping-jacks', sec: 40 },
  { ex: 'montees-genoux', sec: 30 },
  { ex: 'squat', reps: 10 },
];

export const OBJECTIFS = {
  minceur: { nom: 'Minceur', c: '#22d3ee', icone: 'flamme', texte: 'Brûler des calories, affiner la silhouette, gagner en souffle.' },
  masse: { nom: 'Prise de masse', c: '#ff2d3d', icone: 'haltere', texte: 'Prendre du muscle et de la force.' },
  tonus: { nom: 'Tonifier', c: '#f472b6', icone: 'cible', texte: 'Raffermir le corps : fessiers, ventre, bras.' },
  forme: { nom: 'Remise en forme', c: '#a3e635', icone: 'feuille', texte: 'Reprendre le sport en douceur.' },
};

// format : « circuit » = on enchaîne tous les exercices, puis on refait le tour ; « series » = toutes les séries d'un exercice avant le suivant.
const VELO_10 = [{ ex: 'velo', sec: 600 }], COURSE_10 = [{ ex: 'course', sec: 600 }];
export const PROGRAMMES = [
  { id: 'salle-5j', nom: 'Salle 5 jours', objectif: 'masse', lieu: 'salle', niveau: 2, semaines: 4, parSemaine: 5,
    texte: 'Un jour, un groupe de muscles. 10 minutes de vélo pour chauffer, 10 minutes de course pour finir.',
    seances: [
      { nom: 'Pecs et triceps', format: 'series', repos: 75, avant: VELO_10, apres: COURSE_10, blocs: [{ ex: 'developpe-couche', series: 4, reps: 8, repos: 120 }, { ex: 'pompes', series: 3, reps: 12 }, { ex: 'extension-triceps', series: 4, reps: 12 }, { ex: 'gainage', series: 3, sec: 40, repos: 45 }] },
      { nom: 'Dos et biceps', format: 'series', repos: 75, avant: VELO_10, apres: COURSE_10, blocs: [{ ex: 'tractions', series: 4, reps: 6, repos: 120 }, { ex: 'rowing-barre', series: 3, reps: 10 }, { ex: 'rowing-haltere', series: 3, reps: 12 }, { ex: 'curl', series: 4, reps: 12 }] },
      { nom: 'Jambes et fessiers', format: 'series', repos: 90, avant: VELO_10, apres: COURSE_10, blocs: [{ ex: 'squat-barre', series: 4, reps: 8, repos: 150 }, { ex: 'hip-thrust', series: 3, reps: 10 }, { ex: 'fentes', series: 3, reps: 12 }, { ex: 'goblet-squat', series: 3, reps: 12 }] },
      { nom: 'Épaules et abdos', format: 'series', repos: 60, avant: VELO_10, apres: COURSE_10, blocs: [{ ex: 'developpe-militaire', series: 4, reps: 10, repos: 90 }, { ex: 'elevations-laterales', series: 4, reps: 12 }, { ex: 'releves-jambes', series: 3, reps: 12, repos: 45 }, { ex: 'russian-twist', series: 3, reps: 20, repos: 45 }] },
      { nom: 'Tout le corps', format: 'series', repos: 90, avant: VELO_10, apres: COURSE_10, blocs: [{ ex: 'souleve-terre', series: 4, reps: 6, repos: 150 }, { ex: 'developpe-couche', series: 3, reps: 10 }, { ex: 'kettlebell-swing', series: 3, reps: 15 }, { ex: 'crunch', series: 3, reps: 15, repos: 45 }] },
    ] },
  { id: 'minceur-maison', nom: 'Minceur à la maison', objectif: 'minceur', lieu: 'maison', niveau: 1, semaines: 4, parSemaine: 3,
    texte: 'Des circuits courts et intenses, sans matériel. Environ 25 minutes par séance.',
    seances: [
      { nom: 'Circuit brûle-graisse', format: 'circuit', tours: 3, repos: 20, reposTour: 60, blocs: [{ ex: 'jumping-jacks', sec: 40 }, { ex: 'squat', reps: 15 }, { ex: 'mountain-climbers', sec: 30 }, { ex: 'fentes', reps: 12 }, { ex: 'gainage', sec: 30 }, { ex: 'burpees', reps: 6 }] },
      { nom: 'Bas du corps et cardio', format: 'circuit', tours: 3, repos: 20, reposTour: 60, blocs: [{ ex: 'squat-saute', reps: 10 }, { ex: 'pont-fessier', reps: 15 }, { ex: 'squat-sumo', reps: 15 }, { ex: 'montees-genoux', sec: 30 }, { ex: 'donkey-kick', reps: 12 }] },
      { nom: 'Haut du corps et abdos', format: 'circuit', tours: 3, repos: 20, reposTour: 60, blocs: [{ ex: 'pompes-genoux', reps: 10 }, { ex: 'superman', reps: 12 }, { ex: 'crunch', reps: 15 }, { ex: 'russian-twist', reps: 20 }, { ex: 'corde', sec: 60 }] },
    ] },
  { id: 'minceur-salle', nom: 'Minceur en salle', objectif: 'minceur', lieu: 'salle', niveau: 2, semaines: 4, parSemaine: 3,
    texte: 'Circuits avec kettlebell et haltères, à finir par 15 à 20 minutes de vélo, tapis ou rameur.',
    seances: [
      { nom: 'Circuit kettlebell', format: 'circuit', tours: 4, repos: 20, reposTour: 75, blocs: [{ ex: 'kettlebell-swing', reps: 15 }, { ex: 'goblet-squat', reps: 12 }, { ex: 'rowing-haltere', reps: 12 }, { ex: 'burpees', reps: 8 }, { ex: 'corde', sec: 60 }] },
      { nom: 'Full body métabolique', format: 'circuit', tours: 3, repos: 25, reposTour: 75, blocs: [{ ex: 'souleve-terre', reps: 10 }, { ex: 'developpe-militaire', reps: 12 }, { ex: 'fentes', reps: 12 }, { ex: 'mountain-climbers', sec: 30 }, { ex: 'gainage', sec: 40 }] },
      { nom: 'Force et cardio', format: 'circuit', tours: 3, repos: 25, reposTour: 75, blocs: [{ ex: 'squat-barre', reps: 12 }, { ex: 'developpe-couche', reps: 12 }, { ex: 'tractions', reps: 5 }, { ex: 'hip-thrust', reps: 12 }, { ex: 'russian-twist', reps: 20 }] },
    ] },
  { id: 'masse-salle', nom: 'Prise de masse en salle', objectif: 'masse', lieu: 'salle', niveau: 2, semaines: 4, parSemaine: 3,
    texte: 'Pousser, tirer, jambes : les gros mouvements avec des charges lourdes et de vrais temps de repos.',
    seances: [
      { nom: 'Poussée (pecs, épaules, triceps)', format: 'series', repos: 90, blocs: [{ ex: 'developpe-couche', series: 4, reps: 8, repos: 120 }, { ex: 'developpe-militaire', series: 3, reps: 10 }, { ex: 'elevations-laterales', series: 3, reps: 12 }, { ex: 'extension-triceps', series: 3, reps: 12 }, { ex: 'pompes', series: 2, reps: 12 }] },
      { nom: 'Tirage (dos, biceps)', format: 'series', repos: 90, blocs: [{ ex: 'souleve-terre', series: 4, reps: 6, repos: 150 }, { ex: 'tractions', series: 4, reps: 6, repos: 120 }, { ex: 'rowing-barre', series: 3, reps: 10 }, { ex: 'curl', series: 3, reps: 12 }, { ex: 'gainage', series: 3, sec: 45, repos: 45 }] },
      { nom: 'Jambes et fessiers', format: 'series', repos: 90, blocs: [{ ex: 'squat-barre', series: 4, reps: 8, repos: 150 }, { ex: 'hip-thrust', series: 3, reps: 10 }, { ex: 'fentes', series: 3, reps: 12 }, { ex: 'goblet-squat', series: 3, reps: 12 }, { ex: 'releves-jambes', series: 3, reps: 12, repos: 45 }] },
    ] },
  { id: 'masse-maison', nom: 'Prise de masse à la maison', objectif: 'masse', lieu: 'maison', niveau: 2, semaines: 4, parSemaine: 3,
    texte: 'Avec une paire d\'haltères (et une barre de traction si tu en as une). Lent et contrôlé.',
    seances: [
      { nom: 'Haut du corps', format: 'series', repos: 75, blocs: [{ ex: 'pompes', series: 4, reps: 12 }, { ex: 'developpe-militaire', series: 4, reps: 10 }, { ex: 'rowing-haltere', series: 4, reps: 10 }, { ex: 'curl', series: 3, reps: 12 }, { ex: 'extension-triceps', series: 3, reps: 12 }] },
      { nom: 'Bas du corps', format: 'series', repos: 75, blocs: [{ ex: 'goblet-squat', series: 4, reps: 12 }, { ex: 'fentes', series: 4, reps: 12 }, { ex: 'pont-fessier', series: 4, reps: 15 }, { ex: 'squat-saute', series: 3, reps: 10 }, { ex: 'gainage', series: 3, sec: 45, repos: 45 }] },
      { nom: 'Full body', format: 'series', repos: 75, blocs: [{ ex: 'tractions', series: 4, reps: 6, repos: 90 }, { ex: 'pompes', series: 3, reps: 15 }, { ex: 'squat', series: 3, reps: 20 }, { ex: 'rowing-haltere', series: 3, reps: 12 }, { ex: 'elevations-laterales', series: 3, reps: 15 }] },
    ] },
  { id: 'fessiers', nom: 'Fessiers et jambes', objectif: 'tonus', lieu: 'maison', niveau: 1, semaines: 4, parSemaine: 3,
    texte: 'Pour des fessiers et des jambes plus fermes. Sans matériel, 20 à 25 minutes.',
    seances: [
      { nom: 'Fessiers', format: 'series', repos: 40, blocs: [{ ex: 'pont-fessier', series: 4, reps: 15 }, { ex: 'donkey-kick', series: 3, reps: 15 }, { ex: 'squat-sumo', series: 3, reps: 15 }, { ex: 'superman', series: 2, reps: 12 }] },
      { nom: 'Jambes', format: 'series', repos: 40, blocs: [{ ex: 'squat', series: 4, reps: 15 }, { ex: 'fentes', series: 3, reps: 12 }, { ex: 'squat-saute', series: 3, reps: 10 }, { ex: 'corde', series: 2, sec: 45 }] },
      { nom: 'Circuit galbe', format: 'circuit', tours: 3, repos: 15, reposTour: 60, blocs: [{ ex: 'squat-sumo', reps: 15 }, { ex: 'pont-fessier', reps: 15 }, { ex: 'fentes', reps: 12 }, { ex: 'donkey-kick', reps: 12 }, { ex: 'gainage', sec: 30 }] },
    ] },
  { id: 'abdos', nom: 'Abdos et gainage', objectif: 'tonus', lieu: 'maison', niveau: 1, semaines: 4, parSemaine: 3,
    texte: 'Un ventre plus ferme et un dos plus solide en 15 minutes.',
    seances: [
      { nom: 'Ventre plat', format: 'circuit', tours: 3, repos: 15, reposTour: 45, blocs: [{ ex: 'crunch', reps: 15 }, { ex: 'releves-jambes', reps: 10 }, { ex: 'russian-twist', reps: 20 }, { ex: 'gainage', sec: 30 }] },
      { nom: 'Gainage complet', format: 'circuit', tours: 3, repos: 15, reposTour: 45, blocs: [{ ex: 'gainage', sec: 40 }, { ex: 'mountain-climbers', sec: 30 }, { ex: 'superman', reps: 12 }, { ex: 'pont-fessier', reps: 15 }] },
      { nom: 'Abdos express', format: 'circuit', tours: 2, repos: 10, reposTour: 45, blocs: [{ ex: 'crunch', reps: 20 }, { ex: 'russian-twist', reps: 24 }, { ex: 'releves-jambes', reps: 12 }, { ex: 'mountain-climbers', sec: 30 }, { ex: 'gainage', sec: 45 }] },
    ] },
  { id: 'tonus-salle', nom: 'Tonifier en salle', objectif: 'tonus', lieu: 'salle', niveau: 2, semaines: 4, parSemaine: 3,
    texte: 'Tout le corps avec des charges moyennes et des séries de 12 à 15.',
    seances: [
      { nom: 'Bas du corps', format: 'series', repos: 60, blocs: [{ ex: 'hip-thrust', series: 4, reps: 12 }, { ex: 'goblet-squat', series: 3, reps: 15 }, { ex: 'fentes', series: 3, reps: 12 }, { ex: 'kettlebell-swing', series: 3, reps: 15 }] },
      { nom: 'Haut du corps', format: 'series', repos: 60, blocs: [{ ex: 'rowing-haltere', series: 3, reps: 12 }, { ex: 'developpe-militaire', series: 3, reps: 12 }, { ex: 'elevations-laterales', series: 3, reps: 15 }, { ex: 'curl', series: 3, reps: 12 }, { ex: 'extension-triceps', series: 3, reps: 12 }] },
      { nom: 'Full body', format: 'circuit', tours: 3, repos: 20, reposTour: 60, blocs: [{ ex: 'souleve-terre', reps: 10 }, { ex: 'developpe-couche', reps: 12 }, { ex: 'goblet-squat', reps: 12 }, { ex: 'gainage', sec: 40 }] },
    ] },
  { id: 'debutant', nom: 'Remise en forme', objectif: 'forme', lieu: 'maison', niveau: 1, semaines: 4, parSemaine: 3,
    texte: 'Pour reprendre doucement. 15 minutes, des mouvements simples, sans sauter si tu préfères.',
    seances: [
      { nom: 'Premiers pas', format: 'series', repos: 45, blocs: [{ ex: 'squat', series: 2, reps: 10 }, { ex: 'pompes-genoux', series: 2, reps: 8 }, { ex: 'pont-fessier', series: 2, reps: 12 }, { ex: 'gainage', series: 2, sec: 20 }] },
      { nom: 'Bouger plus', format: 'series', repos: 45, blocs: [{ ex: 'montees-genoux', series: 2, sec: 30 }, { ex: 'fentes', series: 2, reps: 10 }, { ex: 'superman', series: 2, reps: 10 }, { ex: 'crunch', series: 2, reps: 12 }] },
      { nom: 'Tout le corps', format: 'circuit', tours: 2, repos: 30, reposTour: 60, blocs: [{ ex: 'jumping-jacks', sec: 30 }, { ex: 'squat', reps: 12 }, { ex: 'pompes-genoux', reps: 8 }, { ex: 'pont-fessier', reps: 12 }, { ex: 'gainage', sec: 25 }] },
    ] },
];

/** Applique la progression de la semaine (1 à 4) à un bloc. */
export function progression(bloc, semaine, seance) {
  const b = { ...bloc };
  const w = semaine - 1;
  if (b.reps) b.reps += w <= 1 ? w : (w === 2 ? 2 : 3);
  if (b.sec) b.sec += w * 5;
  if (seance.format === 'series' && b.series && semaine >= 3) b.series += 1;
  return b;
}
export function toursSemaine(seance, semaine) {
  return (seance.tours || 1) + (semaine >= 3 ? 1 : 0);
}

// ---------- alimentation ----------
export const ACTIVITE = [
  { v: 1.2, nom: 'Peu actif (assis toute la journée)' },
  { v: 1.375, nom: 'Un peu actif (1 à 3 séances par semaine)' },
  { v: 1.55, nom: 'Actif (3 à 5 séances par semaine)' },
  { v: 1.725, nom: 'Très actif (6 séances ou plus, ou travail physique)' },
];

export const NUTRITION = {
  minceur: {
    titre: 'Manger pour mincir',
    regles: [
      'Un léger déficit suffit : environ 15 à 20 % de moins que ton besoin. Les régimes trop stricts font reprendre le poids.',
      'Des protéines à chaque repas (œufs, poulet, poisson, légumineuses, fromage blanc) : elles calment la faim et protègent tes muscles.',
      'La moitié de l\'assiette en légumes : du volume, des fibres, peu de calories.',
      'Garde des féculents complets (riz complet, pâtes complètes, flocons d\'avoine), surtout autour des séances.',
      'Bois de l\'eau : les sodas et jus sont des calories qui ne calment pas la faim.',
      'Dors 7 à 9 heures : le manque de sommeil augmente l\'appétit.',
    ],
    repas: {
      'Petit-déjeuner': ['Fromage blanc, flocons d\'avoine, fruits rouges', 'Omelette 2 œufs, pain complet, une pomme'],
      'Déjeuner': ['Poulet grillé, riz complet, haricots verts', 'Salade de lentilles, thon, tomates, concombre'],
      'Collation': ['Un yaourt nature et une poignée d\'amandes', 'Une banane et un verre de lait'],
      'Dîner': ['Saumon, patate douce, brocolis', 'Soupe de légumes, œufs durs, salade verte'],
    },
  },
  masse: {
    titre: 'Manger pour prendre du muscle',
    regles: [
      'Mange un peu plus que ton besoin : environ 10 à 15 % en plus. Trop, c\'est surtout du gras qu\'on prend.',
      'Environ 1,6 à 2 g de protéines par kilo de poids, réparties sur 3 à 5 repas.',
      'Les féculents sont ton carburant : riz, pâtes, pommes de terre, pain, avoine.',
      'Un repas avec protéines et féculents dans les 2 heures après la séance.',
      'Ajoute des bons gras faciles : huile d\'olive, avocat, oléagineux, beurre de cacahuète.',
      'Pèse-toi une fois par semaine : vise environ +0,25 à 0,5 kg par semaine.',
    ],
    repas: {
      'Petit-déjeuner': ['Flocons d\'avoine au lait, banane, beurre de cacahuète', '3 œufs brouillés, 2 tartines complètes, un jus d\'orange'],
      'Déjeuner': ['Pâtes, bœuf haché, sauce tomate, parmesan', 'Riz, poulet, avocat, légumes sautés'],
      'Collation': ['Fromage blanc, miel, noix', 'Sandwich complet dinde et fromage'],
      'Dîner': ['Pommes de terre, saumon, légumes, huile d\'olive', 'Semoule, pois chiches, poulet, légumes (façon couscous)'],
    },
  },
  tonus: {
    titre: 'Manger pour tonifier',
    regles: [
      'Mange à ton besoin, ou très légèrement en dessous si tu veux aussi affiner.',
      'Des protéines à chaque repas pour construire du muscle ferme.',
      'Des féculents complets en quantité modérée, plus les jours d\'entraînement.',
      'Beaucoup de légumes et de fruits pour les vitamines et la récupération.',
      'Limite les produits très transformés (biscuits, chips, fast-food).',
    ],
    repas: {
      'Petit-déjeuner': ['Yaourt grec, granola maison, kiwi', 'Pain complet, œuf au plat, avocat'],
      'Déjeuner': ['Quinoa, poulet, légumes grillés', 'Wrap complet, thon, crudités'],
      'Collation': ['Une pomme et du fromage', 'Une poignée de noix et un carré de chocolat noir'],
      'Dîner': ['Poisson blanc, riz, courgettes', 'Omelette aux légumes, salade, pain complet'],
    },
  },
  forme: {
    titre: 'Manger pour être en forme',
    regles: [
      'Trois vrais repas par jour, à heures régulières.',
      'Dans chaque assiette : des légumes, une protéine, un féculent.',
      'Bois de l\'eau tout au long de la journée.',
      'Fais-toi plaisir de temps en temps : c\'est la régularité qui compte, pas la perfection.',
      'Bouge aussi en dehors des séances : marche, escaliers, vélo.',
    ],
    repas: {
      'Petit-déjeuner': ['Pain complet, fromage, un fruit', 'Porridge, pomme, cannelle'],
      'Déjeuner': ['Assiette équilibrée : légumes, poulet ou œufs, riz', 'Pâtes complètes, légumes, thon'],
      'Collation': ['Un fruit et un yaourt', 'Une compote et quelques amandes'],
      'Dîner': ['Soupe, pain complet, fromage', 'Poisson, légumes vapeur, pommes de terre'],
    },
  },
};

export const ALIMENTS_PROTEINES = [
  ['Blanc de poulet (100 g)', 31], ['Thon en boîte (100 g)', 26], ['Bœuf haché 5 % (100 g)', 21], ['Saumon (100 g)', 20],
  ['Œufs (2)', 13], ['Fromage blanc (150 g)', 12], ['Lentilles cuites (200 g)', 18], ['Pois chiches cuits (200 g)', 15],
  ['Tofu (100 g)', 12], ['Yaourt grec (150 g)', 14], ['Amandes (30 g)', 6], ['Lait (250 ml)', 8],
];
