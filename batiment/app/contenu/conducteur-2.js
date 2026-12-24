/* Spécialité — Conducteur de travaux, niveau 2 (suite de conducteur.js) */
window.SPECIALITES = window.SPECIALITES || [];
window.SPECIALITES.push({
  id: "conducteur-2", nom: "Conducteur de travaux niveau 2", emoji: "🏢",
  resume: "Sous-traitance, seuils de sécurité, chemin critique, budget, qualité et réception : les calculs et les règles.",
  role: "La suite du parcours **Conducteur de travaux**. Tu connais les bases : ici on passe aux **calculs** (planning, quantités, dérive du budget) et aux **règles** qui évitent les litiges. Les règles valent pour la France, vérifiées en décembre 2026.",
  missions: [
    "Faire accepter un sous-traitant et vérifier ses papiers",
    "Savoir quand un chantier doit être déclaré et sous quel délai fournir le PPSPS",
    "Calculer un chemin critique, une marge et un retard",
    "Calculer des quantités et le coût à fin de chantier",
    "Tenir les points d'arrêt et le tri des déchets",
    "Rédiger une réserve et récupérer la retenue de garantie"
  ],
  acces: "termine d'abord le parcours Conducteur de travaux (marche 4). Les exemples chiffrés sont inventés pour l'exercice.",
  modules: [
    {
      id: "sous-traitance", emoji: "🤝", titre: "Sous-traiter sans se faire piéger", duree: "25 min",
      intro: "Un sous-traitant ne démarre pas sans l'accord du client et des papiers vérifiés.",
      sections: [
        { titre: "Les deux accords du client", liste: [
          "Le maître d'ouvrage **accepte le sous-traitant** et **agrée ses conditions de paiement**.",
          "La demande précise qui il est, la nature des travaux, leur montant et les conditions de paiement.",
          "**Marché privé** : le silence du client ne vaut pas accord. Il faut un oui clair, par écrit.",
          "**Marché public** : 21 jours de silence après réception du dossier complet valent accord."
        ] },
        { titre: "Le paiement direct", texte: [
          "En marché public, le client paie lui-même le sous-traitant direct accepté, dès **600 € TTC**."] },
        { titre: "L'attestation de vigilance", liste: [
          "Dès **5 000 € HT** au total, demande-la à la signature, puis **tous les 6 mois** jusqu'à la fin du contrat.",
          "Contrôle qu'elle est authentique sur le site de l'Urssaf, avec le code de sécurité.",
          "Demande aussi la preuve d'immatriculation de l'entreprise."
        ] },
        { titre: "Qui est responsable ?", texte: [
          "L'entreprise principale reste responsable des travaux devant le client, même ceux du sous-traitant."] }
      ],
      retenir: [
        "Accord écrit du client avant l'arrivée du sous-traitant.",
        "600 € TTC : paiement direct en marché public.",
        "5 000 € HT : attestation de vigilance, à renouveler tous les 6 mois."
      ],
      terrain: "Fais une fiche par sous-traitant : accord du client, contrat signé, attestation, assurance décennale, PPSPS si le chantier l'exige. S'il manque une ligne, il n'entre pas.",
      quiz: [
        { q: "Chantier privé : le client ne répond pas à ta demande d'acceptation. Que fais-tu ?", choix: ["Je le relance et j'attends son accord écrit", "Je démarre, son silence vaut accord", "Je démarre au bout de 21 jours"], ok: 0, pourquoi: "En marché privé, le silence ne vaut pas acceptation." },
        { q: "En marché public, à partir de quel montant le sous-traitant accepté est-il payé directement ?", choix: ["600 € TTC", "5 000 € HT", "60 000 € TTC"], ok: 0, pourquoi: "C'est le seuil du paiement direct pour le sous-traitant de premier rang." },
        { q: "Un contrat de 8 000 € HT est payé en quatre fois 2 000 €. Faut-il l'attestation de vigilance ?", choix: ["Oui, on regarde le montant total", "Non, chaque paiement est sous 5 000 €", "Seulement au dernier paiement"], ok: 0, pourquoi: "Le seuil de 5 000 € HT s'apprécie sur toute la prestation." },
        { q: "Le contrat dure 14 mois. Quand redemandes-tu l'attestation de vigilance ?", choix: ["Tous les 6 mois", "Jamais, une fois suffit", "Seulement à la réception"], ok: 0, pourquoi: "L'obligation court jusqu'à la fin du contrat." },
        { q: "Le carrelage du sous-traitant est raté. Qui en répond devant le client ?", choix: ["L'entreprise principale", "Le fournisseur du carrelage", "Personne avant la réception"], ok: 0, pourquoi: "C'est elle qui a signé le marché avec le client." }
      ]
    },
    {
      id: "seuils-securite", emoji: "🛡️", titre: "Sécurité : les seuils et les délais", duree: "25 min",
      intro: "La taille du chantier décide des documents obligatoires, et elle se calcule.",
      sections: [
        { titre: "Calculer en hommes-jours", texte: [
          "**Hommes-jours = nombre de mois × 20 jours ouvrés × nombre moyen de travailleurs par jour.** On compte tout le monde, sous-traitants et indépendants compris.",
          "Exemple : 5 mois × 20 × 8 personnes = **800 hommes-jours**."] },
        { titre: "La déclaration préalable SPS", liste: [
          "Obligatoire si le chantier dépasse **500 hommes-jours**.",
          "Obligatoire aussi s'il dure **plus de 30 jours ouvrés** avec **plus de 20 travailleurs** à un moment.",
          "C'est le **maître d'ouvrage** qui l'envoie : inspection du travail, OPPBTP et Carsat (Cramif en Île-de-France).",
          "Quand : au dépôt du permis de construire. Sans permis, au moins 30 jours avant les travaux.",
          "Elle est ensuite affichée sur le chantier."
        ] },
        { titre: "PGC et PPSPS", liste: [
          "**PGC** : obligatoire en catégories 1 et 2. En catégorie 3, une version simplifiée s'impose s'il y a des travaux à risques particuliers.",
          "**PPSPS** : l'entreprise a **30 jours** pour l'établir après réception du contrat signé.",
          "Ce délai tombe à **8 jours** pour le second œuvre sans risques particuliers."
        ] }
      ],
      retenir: [
        "Plus de 500 hommes-jours : déclaration préalable.",
        "C'est le client qui déclare, pas l'entreprise.",
        "PPSPS : 30 jours, ou 8 jours en second œuvre sans risque particulier."
      ],
      terrain: "Mets les délais de PPSPS dans le planning de préparation. Un sous-traitant choisi trop tard, c'est un PPSPS bâclé ou un démarrage repoussé.",
      quiz: [
        { q: "4 mois de travaux, 10 personnes par jour en moyenne. Combien d'hommes-jours ?", choix: ["800", "40", "400"], ok: 0, pourquoi: "4 × 20 × 10 = 800." },
        { q: "Un chantier de 800 hommes-jours est-il soumis à la déclaration préalable SPS ?", choix: ["Oui, il dépasse 500 hommes-jours", "Non, il faut 10 000 hommes-jours", "Non, il faut plus de 20 personnes"], ok: 0, pourquoi: "Dépasser 500 hommes-jours suffit." },
        { q: "Qui envoie la déclaration préalable SPS ?", choix: ["Le maître d'ouvrage", "Le chef de chantier", "Le sous-traitant"], ok: 0, pourquoi: "C'est une obligation du client qui fait construire." },
        { q: "Un peintre fait du second œuvre sans risque particulier. Quel délai a-t-il pour établir son PPSPS ?", choix: ["8 jours", "24 heures", "60 jours"], ok: 0, pourquoi: "Les 30 jours habituels sont ramenés à 8 dans ce cas." },
        { q: "Les indépendants et les sous-traitants comptent-ils dans l'effectif ?", choix: ["Oui, tous", "Non, seulement les salariés de l'entreprise principale", "Seulement les sous-traitants"], ok: 0, pourquoi: "On compte toutes les personnes qui travaillent sur le chantier." }
      ]
    },
    {
      id: "chemin-critique", emoji: "📅", titre: "Planning : calculer le chemin critique", duree: "30 min",
      intro: "Le chemin le plus long entre le début et la fin donne la durée du chantier.",
      sections: [
        { titre: "Exemple : une petite maison", texte: [
          "Durées en jours ouvrés. Pour garder l'exemple simple, les cloisons et les réseaux avancent en parallèle."],
          liste: [
          "**A. Gros œuvre** : 30 jours, au début.",
          "**B. Charpente et couverture** : 10 jours, après A.",
          "**C. Menuiseries extérieures** : 5 jours, après B.",
          "**D. Cloisons** : 10 jours, après C.",
          "**E. Électricité et plomberie** : 12 jours, après C.",
          "**F. Peinture** : 8 jours, après D et E."
        ] },
        { titre: "Trouver la durée et la marge", liste: [
          "Chemin par D : 30 + 10 + 5 + 10 + 8 = 63 jours.",
          "Chemin par E : 30 + 10 + 5 + 12 + 8 = **65 jours**. C'est le **chemin critique**, donc la durée du chantier.",
          "**Marge de D** : 12 − 10 = 2 jours."
        ] },
        { titre: "Rattraper et chiffrer un retard", liste: [
          "Renforcer une équipe, faire deux tâches en même temps ou revoir l'ordre. On agit sur une **tâche critique**, sinon la fin ne bouge pas.",
          "**Effectif nécessaire = quantité restante ÷ (rendement × jours restants).**",
          "**Pénalités** : le CCAP donne la formule. Exemple avec 1/1000 du marché par jour : 400 000 € donnent 400 € par jour de retard."
        ] }
      ],
      retenir: [
        "Durée du chantier = chemin le plus long.",
        "Un retard décale la fin seulement s'il dépasse la marge.",
        "On renforce d'abord les tâches critiques."
      ],
      terrain: "Chaque semaine, note l'avancement réel et recalcule la date de fin. Annonce un glissement de 3 jours tout de suite : trois semaines plus tard, il sera bien plus dur à rattraper.",
      quiz: [
        { q: "Chantier de 65 jours. Une tâche du chemin critique prend 3 jours de retard. Nouvelle durée ?", choix: ["68 jours", "65 jours", "66 jours"], ok: 0, pourquoi: "Une tâche critique n'a pas de marge : 65 + 3 = 68." },
        { q: "Une tâche a 2 jours de marge et prend 4 jours de retard. De combien recule la fin ?", choix: ["2 jours", "4 jours", "0 jour"], ok: 0, pourquoi: "La marge absorbe 2 jours : 4 − 2 = 2." },
        { q: "Tu gagnes 1 jour sur une tâche qui n'est pas critique. Que devient la fin du chantier ?", choix: ["Elle ne bouge pas", "Elle avance de 1 jour", "Elle avance de 2 jours"], ok: 0, pourquoi: "Seul le chemin critique fixe la date de fin." },
        { q: "Il reste 300 m² à poser en 6 jours, à 10 m² par jour et par personne. Combien de poseurs ?", choix: ["5", "3", "6"], ok: 0, pourquoi: "300 ÷ (10 × 6) = 5." },
        { q: "Marché de 400 000 €, pénalité de 1/1000 par jour, 6 jours de retard. Combien ?", choix: ["2 400 €", "400 €", "24 000 €"], ok: 0, pourquoi: "400 € par jour × 6 = 2 400 €." }
      ]
    },
    {
      id: "calculs-budget", emoji: "🧮", titre: "Quantités et budget par le calcul", duree: "35 min",
      intro: "Combien commander, et combien le chantier va coûter à la fin.",
      sections: [
        { titre: "Béton, terres et camions", liste: [
          "**Semelle** : longueur × largeur × hauteur. 40 × 0,60 × 0,30 = 7,20 m³. Avec 5 % de pertes : 7,20 × 1,05 = **7,56 m³**.",
          "**Foisonnement** : une fois creusée, la terre prend plus de place. 100 m³ en place × 1,25 = **125 m³** à transporter. Le coefficient dépend du sol.",
          "**Voyages** : 125 m³ ÷ 10 m³ par camion = 12,5, donc **13 voyages**. On arrondit toujours au-dessus."
        ] },
        { titre: "Repérer une dérive du budget", texte: [
          "Marché de 156 000 € HT, budget de 120 000 €. À mi-chantier, 66 000 € sont dépensés et il reste 64 000 € à dépenser."],
          liste: [
          "Valeur du travail fait : 50 % × 120 000 = 60 000 €.",
          "Surcoût à ce jour : 66 000 − 60 000 = **6 000 €**.",
          "Coût à fin de chantier : 66 000 + 64 000 = **130 000 €**.",
          "Marge prévue : 156 000 − 120 000 = 36 000 €.",
          "Marge à fin : 156 000 − 130 000 = **26 000 €**. Elle doit encore payer les frais généraux : ce n'est pas le bénéfice net."
        ] }
      ],
      retenir: [
        "Pertes et foisonnement s'ajoutent à la quantité calculée.",
        "Coût à fin = dépensé + reste à dépenser.",
        "Avoir dépensé la moitié du budget ne veut pas dire avoir fait la moitié du travail."
      ],
      terrain: "Estime le reste à dépenser poste par poste avec le chef de chantier. Prendre simplement « budget moins dépensé » cache la dérive.",
      quiz: [
        { q: "Semelle de 25 m × 0,50 m × 0,40 m. Volume de béton, sans pertes ?", choix: ["5 m³", "0,5 m³", "50 m³"], ok: 0, pourquoi: "25 × 0,50 × 0,40 = 5." },
        { q: "80 m³ de terre en place, foisonnement de 1,25. Volume à transporter ?", choix: ["100 m³", "64 m³", "81,25 m³"], ok: 0, pourquoi: "80 × 1,25 = 100." },
        { q: "65 m³ à évacuer avec un camion de 10 m³. Combien de voyages ?", choix: ["7", "6", "5"], ok: 0, pourquoi: "65 ÷ 10 = 6,5, qu'on arrondit au-dessus." },
        { q: "Budget 200 000 €, avancement 40 %, dépensé 90 000 €. Où en es-tu ?", choix: ["10 000 € de surcoût", "110 000 € d'économie", "Pile dans le budget"], ok: 0, pourquoi: "Travail fait = 80 000 €, dépensé = 90 000 €." },
        { q: "Marché 300 000 €, dépensé 150 000 €, reste à dépenser 110 000 €. Marge à fin ?", choix: ["40 000 €", "150 000 €", "190 000 €"], ok: 0, pourquoi: "300 000 − (150 000 + 110 000) = 40 000." }
      ]
    },
    {
      id: "qualite-dechets", emoji: "✅", titre: "Points d'arrêt et tri des déchets", duree: "20 min",
      intro: "On contrôle avant que l'ouvrage soit caché, on trie avant que la benne parte.",
      sections: [
        { titre: "Le plan de contrôle", liste: [
          "Pour chaque étape : quoi vérifier, qui le fait, quand, et quelle preuve garder.",
          "**Point critique** : contrôle important et tracé, mais le travail peut continuer.",
          "**Point d'arrêt** : on ne continue pas sans accord écrit. Exemple courant : les aciers avant coulage, si le marché le prévoit.",
          "**Non-conformité** : décrire, isoler, proposer une réparation, la faire valider, recontrôler."
        ] },
        { titre: "Le tri 8 flux", liste: [
          "Métal, plastique, bois, verre, papier-carton, fractions minérales, plâtre et textile (depuis janvier 2025).",
          "**Plâtre** : toujours à part, même quand les autres flux peuvent être mélangés.",
          "**Exceptions** : moins de 10 m³ de déchets sur tout le chantier, ou moins de 40 m² disponibles pour les stocker. Une troisième existe pour les petits producteurs collectés par la commune.",
          "**Déchets dangereux et amiante** : toujours à part, avec un bordereau de suivi sur **Trackdéchets**. Quelques cas particuliers restent sur papier."
        ] }
      ],
      retenir: [
        "Point d'arrêt : pas d'accord écrit, pas de suite.",
        "8 flux, et le plâtre toujours seul.",
        "Dangereux et amiante : à part, avec un bordereau de suivi."
      ],
      terrain: "Photographie tout ce qui va disparaître : aciers, réseaux, étanchéité. Mets un mètre et un repère de lieu sur la photo, sinon elle ne prouve pas grand-chose.",
      quiz: [
        { q: "Les aciers sont un point d'arrêt au marché. La toupie arrive, l'accord manque. Que fais-tu ?", choix: ["Je ne coule pas sans accord écrit", "Je coule et je prends des photos", "Je coule la moitié"], ok: 0, pourquoi: "Un point d'arrêt bloque la suite tant qu'il n'est pas levé." },
        { q: "Quelle différence entre point critique et point d'arrêt ?", choix: ["Le point d'arrêt bloque la suite des travaux", "Aucune", "Le point critique ne se note pas"], ok: 0, pourquoi: "Les deux sont tracés, un seul stoppe le travail." },
        { q: "Quel déchet reste toujours à part parmi les 8 flux ?", choix: ["Le plâtre", "Le bois", "Le métal"], ok: 0, pourquoi: "La dérogation de mélange ne vaut pas pour le plâtre." },
        { q: "Ton chantier produira 6 m³ de déchets en tout. Le tri 8 flux est-il obligatoire ?", choix: ["Non, il est sous 10 m³", "Oui, toujours", "Oui, dès 1 m³"], ok: 0, pourquoi: "Sous 10 m³ sur tout le chantier, il y a dérogation. Les déchets dangereux restent à part." },
        { q: "Où se fait le bordereau de suivi de déchets amiantés ?", choix: ["Sur Trackdéchets", "Sur le journal de chantier", "À la mairie"], ok: 0, pourquoi: "Il est dématérialisé depuis 2022." }
      ]
    },
    {
      id: "reserves-litiges", emoji: "🔑", titre: "Réserves, retenue et litiges", duree: "25 min",
      intro: "Une réserve floue coûte cher à tout le monde.",
      sections: [
        { titre: "Écrire une bonne réserve", liste: [
          "Elle dit **où, quoi et pour quand** : « Chambre 2, mur nord : reprendre 1 m² de peinture cloquée avant le 15 mars. »",
          "Mauvaise réserve : « Peinture à revoir ».",
          "**Levée** : réparer, prendre une photo, faire signer avec la date.",
          "La garantie de parfait achèvement court dès la **date d'effet de la réception**, même avec réserves."
        ] },
        { titre: "La retenue de garantie en marché privé", liste: [
          "**5 % maximum**, et seulement si le contrat la prévoit.",
          "L'argent est déposé chez un tiers, ou remplacé par une **caution**.",
          "Elle couvre les **réserves faites à la réception**, pas les pénalités de retard.",
          "Elle est libérée **un an après la réception**, sauf opposition motivée du client, envoyée en recommandé au tiers ou à la caution."
        ] },
        { titre: "En cas de litige", texte: [
          "Des faits datés, des photos, un courrier recommandé, puis un échange amiable ou une expertise. Pour un gros enjeu, on prend un avocat."] }
      ],
      retenir: [
        "Une réserve = un lieu, un défaut, une date.",
        "La réception avec réserves lance quand même les garanties.",
        "Retenue : 5 % maximum, libérée à un an sauf opposition motivée."
      ],
      terrain: "Mets une alerte 11 mois après chaque réception : tu fais le tour des réserves restantes et tu prépares la demande de libération de la retenue.",
      quiz: [
        { q: "Quelle réserve est bien rédigée ?", choix: ["« Salle de bain 1 : joint de douche décollé sur 40 cm, à refaire avant le 10 mai »", "« Joints de la salle de bain à revoir rapidement par l'entreprise concernée »", "« Salle de bain à revoir »"], ok: 0, pourquoi: "Elle donne le lieu, le défaut et la date." },
        { q: "Réception prononcée avec réserves. Quand démarre la garantie de parfait achèvement ?", choix: ["À la date d'effet de la réception", "À la levée de la dernière réserve", "Un an plus tard"], ok: 0, pourquoi: "Les réserves ne repoussent pas le point de départ." },
        { q: "Marché privé de 200 000 €. Retenue de garantie maximum ?", choix: ["10 000 €", "20 000 €", "5 000 €"], ok: 0, pourquoi: "5 % × 200 000 = 10 000." },
        { q: "Marché privé : le client veut garder la retenue pour des pénalités de retard. Est-ce son rôle ?", choix: ["Non, elle couvre les réserves de la réception", "Oui, elle sert à tout", "Oui, après 6 mois"], ok: 0, pourquoi: "La retenue légale garantit la levée des réserves." },
        { q: "Marché privé : un an après la réception, aucune opposition envoyée. Que devient la retenue ?", choix: ["Elle doit être libérée", "Le client la garde", "Elle attend la fin de la décennale"], ok: 0, pourquoi: "Seule une opposition motivée, notifiée en recommandé, peut la bloquer." }
      ]
    }
  ]
});
