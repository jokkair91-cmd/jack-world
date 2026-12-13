/* Jack Bours : tout le contenu des cours.
   Pour ajouter une leçon : copier un bloc { id, titre, ... } dans le bon niveau.
   - texte : les paragraphes de la leçon
   - retenir : les points clés
   - cartes : les cartes mémoire { r: recto, v: verso }
   - quiz : { q: question, c: [choix], b: index de la bonne réponse (0 = la 1re), p: pourquoi }
   - mission (facultatif) : id d'une mission du simulateur liée à la leçon */
window.JB_NIVEAUX = [
{
  id: "n1", nom: "Débutant", emoji: "🌱", sousTitre: "Les bases de la Bourse",
  lecons: [
  {
    id: "bourse", titre: "C'est quoi la Bourse ?", emoji: "🏛️",
    texte: [
      "La Bourse est un marché, comme un marché de fruits et légumes, sauf qu'on y échange des morceaux d'entreprises (les actions) et des prêts (les obligations).",
      "Quand une entreprise veut grandir, elle peut vendre des actions au public pour récupérer de l'argent : c'est l'introduction en Bourse. C'est le marché primaire. Ensuite, ces actions s'échangent entre investisseurs, tous les jours : c'est le marché secondaire.",
      "En France, la Bourse s'appelle Euronext Paris. Aux États-Unis, les plus connues sont le NYSE et le Nasdaq. Les échanges se font par ordinateur, pendant les heures d'ouverture (à Paris, de 9 h à 17 h 30 en semaine)."
    ],
    retenir: ["La Bourse = un marché où l'on achète et vend des actions et des obligations.", "Marché primaire : l'entreprise vend ses actions. Marché secondaire : les investisseurs se les échangent.", "Paris : Euronext, ouvert de 9 h à 17 h 30."],
    cartes: [
      { r: "Bourse", v: "Marché organisé où l'on échange des titres financiers (actions, obligations…)." },
      { r: "Introduction en Bourse", v: "Moment où une entreprise vend pour la première fois ses actions au public (en anglais : IPO)." },
      { r: "Marché secondaire", v: "Marché où les investisseurs s'échangent entre eux des titres déjà émis." }
    ],
    quiz: [
      { q: "Que peut-on acheter en Bourse ?", c: ["Des actions et des obligations", "Uniquement des devises", "Des biens immobiliers en direct"], b: 0, p: "La Bourse sert surtout à échanger des actions (parts d'entreprises) et des obligations (prêts)." },
      { q: "Comment s'appelle la Bourse de Paris ?", c: ["Nasdaq", "Euronext Paris", "Wall Street"], b: 1, p: "La Bourse de Paris fait partie du groupe Euronext. Wall Street et le Nasdaq sont à New York." },
      { q: "Pourquoi une entreprise entre-t-elle en Bourse ?", c: ["Pour payer moins d'impôts", "Pour lever de l'argent et financer sa croissance", "Pour fermer plus vite"], b: 1, p: "En vendant des actions au public, l'entreprise récupère de l'argent pour investir et grandir." },
      { q: "Quand deux investisseurs s'échangent une action déjà existante, on est sur…", c: ["le marché primaire", "le marché secondaire", "le marché noir"], b: 1, p: "Le marché secondaire, c'est l'échange entre investisseurs. L'entreprise ne touche pas cet argent." }
    ]
  },
  {
    id: "action", titre: "L'action", emoji: "🧩", mission: "premier-achat",
    texte: [
      "Une action est une petite part d'une entreprise. Si une entreprise est découpée en 1 million d'actions et que vous en avez 1 000, vous possédez 0,1 % de l'entreprise : vous êtes actionnaire.",
      "Être actionnaire donne des droits : voter aux assemblées générales, et recevoir une part des bénéfices quand l'entreprise en distribue. Cette part s'appelle le dividende.",
      "Le prix d'une action bouge sans arrêt. Il dépend de l'offre et de la demande : si beaucoup de gens veulent acheter, le prix monte ; si beaucoup veulent vendre, il baisse. Ce que les gens pensent de l'avenir de l'entreprise compte énormément."
    ],
    retenir: ["Action = une part d'entreprise.", "L'actionnaire peut voter et toucher des dividendes.", "Le prix dépend de l'offre et de la demande."],
    cartes: [
      { r: "Action", v: "Titre de propriété représentant une part du capital d'une entreprise." },
      { r: "Actionnaire", v: "Personne qui possède des actions d'une entreprise." },
      { r: "Dividende", v: "Part des bénéfices que l'entreprise verse à ses actionnaires." }
    ],
    quiz: [
      { q: "Si vous avez 500 actions d'une entreprise qui en compte 100 000, vous possédez…", c: ["5 %", "0,5 %", "50 %"], b: 1, p: "500 ÷ 100 000 = 0,005, soit 0,5 % de l'entreprise." },
      { q: "Comment s'appelle la part des bénéfices versée aux actionnaires ?", c: ["Le coupon", "Le dividende", "Le salaire"], b: 1, p: "Le dividende. Le « coupon », c'est plutôt l'intérêt d'une obligation." },
      { q: "Beaucoup de gens veulent acheter une action et peu veulent la vendre. Que fait le prix ?", c: ["Il monte", "Il baisse", "Il ne bouge pas"], b: 0, p: "Quand la demande dépasse l'offre, les acheteurs acceptent de payer plus cher : le prix monte." },
      { q: "Une entreprise est-elle obligée de verser un dividende ?", c: ["Oui, chaque année", "Non, elle décide", "Seulement si l'action baisse"], b: 1, p: "Le dividende n'est jamais garanti. Certaines entreprises préfèrent réinvestir leurs bénéfices." }
    ]
  },
  {
    id: "acheter", titre: "Acheter et vendre", emoji: "🛒", mission: "premiere-vente",
    texte: [
      "Pour acheter des actions, il faut passer par un intermédiaire : une banque ou un courtier en ligne. On y ouvre un compte spécial : un compte-titres ordinaire (CTO) ou un PEA (Plan d'épargne en actions, réservé aux actions européennes).",
      "On passe ensuite un ordre : « acheter 10 actions de telle entreprise ». Le courtier prend des frais à chaque ordre, souvent un petit pourcentage avec un minimum. Les frais réduisent vos gains : les petits ordres très fréquents coûtent cher.",
      "Si vous revendez plus cher que vous n'avez acheté, vous faites une plus-value. Si vous revendez moins cher, c'est une moins-value. Tant que vous n'avez pas vendu, le gain ou la perte est « latent » : il n'existe que sur le papier."
    ],
    retenir: ["On passe par une banque ou un courtier, avec un CTO ou un PEA.", "Chaque ordre a des frais.", "Plus-value = gain à la revente ; latent = pas encore vendu."],
    cartes: [
      { r: "Courtier", v: "Intermédiaire qui passe vos ordres en Bourse (en anglais : broker)." },
      { r: "Plus-value", v: "Gain réalisé quand on revend plus cher qu'on a acheté." },
      { r: "Gain latent", v: "Gain qui existe sur le papier tant que la position n'est pas vendue." },
      { r: "PEA", v: "Plan d'épargne en actions : enveloppe française pour actions européennes, avec un avantage fiscal après 5 ans." }
    ],
    quiz: [
      { q: "Vous achetez à 20 € et revendez à 26 €. Vous faites…", c: ["une moins-value de 6 €", "une plus-value de 6 € par action (avant frais)", "aucun gain"], b: 1, p: "26 − 20 = 6 € de plus-value par action, à quoi il faut retirer les frais." },
      { q: "Votre action a monté mais vous ne l'avez pas vendue. Le gain est…", c: ["latent", "réalisé", "imposé"], b: 0, p: "Tant que vous n'avez pas vendu, c'est un gain latent : il peut encore disparaître." },
      { q: "Pourquoi faut-il faire attention aux frais ?", c: ["Ils sont toujours gratuits", "Ils réduisent les gains, surtout sur les petits ordres", "Ils augmentent le prix de l'action"], b: 1, p: "Avec 1 € de frais minimum, un ordre de 50 € coûte déjà 2 %. Ça s'accumule vite." },
      { q: "Le PEA permet d'acheter…", c: ["des actions européennes", "des actions du monde entier sans limite", "des cryptomonnaies"], b: 0, p: "Le PEA est réservé aux actions européennes (et à certains fonds qui respectent cette règle)." }
    ]
  },
  {
    id: "indices", titre: "Les indices", emoji: "📊", mission: "acheter-etf",
    texte: [
      "Un indice boursier est un « panier » d'actions qui donne la température du marché. Le CAC 40 regroupe 40 grandes entreprises françaises. Le S&P 500 suit 500 grandes entreprises américaines.",
      "Quand on dit « la Bourse a monté de 1 % aujourd'hui », on parle en général d'un indice. Dans le simulateur, l'indice s'appelle JUNGLE 10 : il suit les 10 entreprises fictives du marché.",
      "On ne peut pas acheter un indice directement, mais on peut acheter un ETF (aussi appelé tracker) qui le copie. C'est une façon simple d'acheter tout le panier d'un seul coup."
    ],
    retenir: ["Indice = panier d'actions qui mesure le marché.", "CAC 40 (France), S&P 500 (États-Unis).", "Un ETF permet d'acheter tout l'indice d'un coup."],
    cartes: [
      { r: "Indice boursier", v: "Panier d'actions dont la valeur résume l'évolution d'un marché." },
      { r: "CAC 40", v: "Indice des 40 plus grandes entreprises cotées à Paris." },
      { r: "ETF (tracker)", v: "Fonds coté en Bourse qui copie un indice." }
    ],
    quiz: [
      { q: "Combien d'entreprises dans le CAC 40 ?", c: ["400", "40", "4"], b: 1, p: "Comme son nom l'indique : 40 grandes entreprises françaises." },
      { q: "À quoi sert un indice ?", c: ["À donner la température d'un marché", "À fixer le prix des actions", "À payer les dividendes"], b: 0, p: "Un indice résume l'évolution d'un ensemble d'actions. Il ne fixe aucun prix." },
      { q: "Comment acheter facilement tout un indice ?", c: ["Avec un ETF", "Avec un livret A", "C'est impossible"], b: 0, p: "Un ETF (ou tracker) copie l'indice : en l'achetant, on a un peu de chaque entreprise." },
      { q: "Le S&P 500 concerne surtout…", c: ["la France", "les États-Unis", "le Japon"], b: 1, p: "Le S&P 500 suit 500 grandes entreprises américaines." }
    ]
  },
  {
    id: "risque", titre: "Le risque", emoji: "⚠️",
    texte: [
      "En Bourse, on peut perdre de l'argent, parfois beaucoup. Une action peut baisser de 30 %, 50 %, et même tomber à zéro si l'entreprise fait faillite. Rien n'est garanti.",
      "La volatilité mesure à quel point un prix bouge. Une action très volatile peut monter vite… et descendre aussi vite. En général, plus on espère gagner, plus on accepte de risque.",
      "Trois règles de bon sens : n'investir que l'argent dont on n'aura pas besoin avant longtemps ; garder une épargne de précaution à côté ; ne jamais emprunter pour jouer en Bourse. Plus on reste longtemps investi (l'horizon), plus les mauvaises années ont le temps d'être rattrapées, sans aucune garantie."
    ],
    retenir: ["On peut perdre tout ou partie de sa mise.", "Volatilité = ampleur des variations.", "Argent dont on n'a pas besoin, épargne de précaution, horizon long."],
    cartes: [
      { r: "Volatilité", v: "Mesure de l'ampleur des variations d'un prix. Forte volatilité = gros mouvements." },
      { r: "Horizon de placement", v: "Durée pendant laquelle on prévoit de laisser l'argent investi." },
      { r: "Épargne de précaution", v: "Argent disponible tout de suite pour les imprévus, à ne pas placer en Bourse." }
    ],
    quiz: [
      { q: "Une action peut-elle tomber à zéro ?", c: ["Non, jamais", "Oui, si l'entreprise fait faillite", "Seulement aux États-Unis"], b: 1, p: "En cas de faillite, les actionnaires passent en dernier et perdent souvent tout." },
      { q: "Une action très volatile…", c: ["bouge peu", "bouge beaucoup, dans les deux sens", "monte toujours"], b: 1, p: "La volatilité mesure l'ampleur des mouvements, à la hausse comme à la baisse." },
      { q: "Quel argent peut-on mettre en Bourse ?", c: ["L'argent du loyer du mois prochain", "Un crédit à la consommation", "De l'argent dont on n'aura pas besoin avant longtemps"], b: 2, p: "Si on a besoin de l'argent au mauvais moment, on risque de devoir vendre en perte." },
      { q: "Un horizon long sert surtout à…", c: ["garantir un gain", "laisser le temps de rattraper les mauvaises années", "éviter les frais"], b: 1, p: "Le temps aide souvent, mais ne garantit jamais rien." }
    ]
  }
  ]
},
{
  id: "n2", nom: "Initié", emoji: "🌿", sousTitre: "Lire un graphique",
  lecons: [
  {
    id: "bougies", titre: "Les bougies japonaises", emoji: "🕯️",
    texte: [
      "Une bougie résume les prix d'une période (un jour, une heure…). Elle donne 4 prix : l'ouverture (le premier prix), la clôture (le dernier), le plus haut et le plus bas.",
      "Le corps de la bougie va de l'ouverture à la clôture. Si la clôture est plus haute que l'ouverture, le prix a monté : la bougie est verte. Si elle est plus basse, la bougie est rouge.",
      "Les mèches (les traits fins au-dessus et en dessous) montrent jusqu'où le prix est allé. Une longue mèche du bas veut dire que le prix est descendu, puis que les acheteurs l'ont fait remonter."
    ],
    retenir: ["4 prix : ouverture, clôture, plus haut, plus bas.", "Verte = clôture au-dessus de l'ouverture. Rouge = en dessous.", "Les mèches montrent les extrêmes."],
    cartes: [
      { r: "Bougie verte", v: "Période où la clôture est au-dessus de l'ouverture : le prix a monté." },
      { r: "Mèche", v: "Trait fin d'une bougie qui montre le plus haut ou le plus bas atteint." },
      { r: "Clôture", v: "Dernier prix de la période. C'est le plus regardé." }
    ],
    quiz: [
      { q: "Une bougie rouge veut dire…", c: ["que la clôture est sous l'ouverture", "que le volume est faible", "que le marché est fermé"], b: 0, p: "Rouge : le prix a fini plus bas qu'il n'a commencé." },
      { q: "Combien de prix une bougie résume-t-elle ?", c: ["2", "4", "10"], b: 1, p: "Ouverture, clôture, plus haut, plus bas." },
      { q: "Que montre une longue mèche du bas ?", c: ["Que le prix n'a jamais baissé", "Que le prix est descendu puis a été racheté", "Une erreur du graphique"], b: 1, p: "Le prix est allé bas, mais les acheteurs l'ont fait remonter avant la clôture." },
      { q: "Le corps de la bougie va…", c: ["du plus bas au plus haut", "de l'ouverture à la clôture", "du lundi au vendredi"], b: 1, p: "Le corps relie l'ouverture et la clôture. Les mèches vont jusqu'aux extrêmes." }
    ]
  },
  {
    id: "tendances", titre: "Les tendances", emoji: "📈",
    texte: [
      "Une tendance haussière, c'est quand les sommets et les creux sont de plus en plus hauts. Une tendance baissière, c'est l'inverse : sommets et creux de plus en plus bas.",
      "Quand le prix fait du sur-place entre deux niveaux, on parle de marché latéral (ou de range).",
      "Un dicton dit « la tendance est ton amie ». Mais une tendance finit toujours par s'arrêter, et le passé ne prédit jamais l'avenir avec certitude."
    ],
    retenir: ["Haussière : sommets et creux montent.", "Baissière : sommets et creux descendent.", "Latérale : le prix tourne en rond."],
    cartes: [
      { r: "Tendance haussière", v: "Suite de sommets et de creux de plus en plus hauts." },
      { r: "Range (marché latéral)", v: "Période où le prix oscille entre deux niveaux sans direction claire." }
    ],
    quiz: [
      { q: "Des creux de plus en plus bas, c'est…", c: ["une tendance baissière", "une tendance haussière", "un range"], b: 0, p: "Sommets et creux qui descendent = tendance baissière." },
      { q: "Un prix qui oscille entre 48 € et 52 € depuis des semaines est en…", c: ["tendance haussière", "range", "krach"], b: 1, p: "Il tourne entre deux niveaux sans direction : c'est un range." },
      { q: "Une tendance haussière va-t-elle forcément continuer ?", c: ["Oui", "Non, aucune tendance n'est garantie", "Oui, si elle dure depuis un mois"], b: 1, p: "Le passé ne garantit pas l'avenir. Toute tendance finit par s'arrêter." }
    ]
  },
  {
    id: "supports", titre: "Supports et résistances", emoji: "🧱",
    texte: [
      "Un support est un niveau de prix où l'action a déjà rebondi plusieurs fois vers le haut : beaucoup d'acheteurs s'y réveillent.",
      "Une résistance est un niveau où le prix a déjà été repoussé vers le bas plusieurs fois : beaucoup de vendeurs y attendent.",
      "Quand le prix casse franchement une résistance, elle devient parfois un support (et inversement). Ce ne sont pas des murs magiques, juste des zones où beaucoup de gens réagissent."
    ],
    retenir: ["Support = plancher où le prix rebondit.", "Résistance = plafond où le prix bloque.", "Une résistance cassée peut devenir un support."],
    cartes: [
      { r: "Support", v: "Zone de prix où les acheteurs ont souvent fait rebondir le cours." },
      { r: "Résistance", v: "Zone de prix où les vendeurs ont souvent bloqué la hausse." }
    ],
    quiz: [
      { q: "Le prix rebondit trois fois sur 30 €. 30 €, c'est…", c: ["une résistance", "un support", "un dividende"], b: 1, p: "Un niveau où le prix rebondit vers le haut est un support." },
      { q: "Une résistance franchement cassée peut devenir…", c: ["un support", "un indice", "une obligation"], b: 0, p: "L'ancien plafond sert souvent de nouveau plancher." },
      { q: "Les supports et résistances sont-ils infaillibles ?", c: ["Oui", "Non, ce sont des zones de réaction", "Seulement le lundi"], b: 1, p: "Ce sont des zones où beaucoup de gens réagissent, pas des garanties." }
    ]
  },
  {
    id: "volume", titre: "Le volume", emoji: "🔊",
    texte: [
      "Le volume, c'est le nombre d'actions échangées pendant une période. Sur le graphique, ce sont les petites barres en bas.",
      "Un mouvement avec beaucoup de volume est plus convaincant : beaucoup de gens y participent. Une hausse avec très peu de volume est plus fragile.",
      "Les gros volumes apparaissent souvent lors d'annonces : résultats, rachat, scandale…"
    ],
    retenir: ["Volume = nombre d'actions échangées.", "Fort volume = mouvement plus solide.", "Les annonces font exploser les volumes."],
    cartes: [
      { r: "Volume", v: "Nombre de titres échangés sur une période." }
    ],
    quiz: [
      { q: "Le volume mesure…", c: ["le prix moyen", "le nombre d'actions échangées", "le bénéfice"], b: 1, p: "C'est la quantité de titres qui ont changé de mains." },
      { q: "Une forte hausse avec un volume énorme est…", c: ["plus convaincante", "sans importance", "forcément une erreur"], b: 0, p: "Beaucoup de participants confirment le mouvement." },
      { q: "Quand voit-on souvent des pics de volume ?", c: ["Lors d'annonces importantes", "Le week-end", "Jamais"], b: 0, p: "Résultats, rachats, mauvaises nouvelles : tout le monde réagit en même temps." }
    ]
  },
  {
    id: "moyennes", titre: "Les moyennes mobiles", emoji: "〰️", mission: "voir-mm",
    texte: [
      "Une moyenne mobile sur 20 jours (MM20) calcule chaque jour la moyenne des 20 dernières clôtures. Elle lisse les prix pour voir la direction générale.",
      "Une MM courte (20 jours) réagit vite. Une MM longue (50 ou 200 jours) est plus lente et montre la tendance de fond.",
      "Quand la MM20 passe au-dessus de la MM50, beaucoup y voient un signal haussier ; en dessous, un signal baissier. Ces signaux arrivent toujours en retard et se trompent souvent dans un marché sans tendance. Dans le simulateur, cochez MM20 et MM50 sur le graphique."
    ],
    retenir: ["MM = moyenne des N dernières clôtures.", "Courte = rapide, longue = tendance de fond.", "Les croisements sont des signaux en retard, pas des certitudes."],
    cartes: [
      { r: "Moyenne mobile (MM20)", v: "Moyenne des 20 dernières clôtures, recalculée chaque jour." },
      { r: "Croisement de moyennes", v: "Quand une MM courte passe au-dessus ou en dessous d'une MM longue." }
    ],
    quiz: [
      { q: "La MM20 est la moyenne…", c: ["des 20 dernières clôtures", "des 20 plus hauts", "de 20 entreprises"], b: 0, p: "On prend les 20 dernières clôtures et on fait la moyenne." },
      { q: "Quelle moyenne réagit le plus vite ?", c: ["MM200", "MM50", "MM20"], b: 2, p: "Moins il y a de jours, plus elle suit vite le prix." },
      { q: "Un défaut des moyennes mobiles ?", c: ["Elles arrivent en retard", "Elles prédisent l'avenir", "Elles sont illégales"], b: 0, p: "Elles sont calculées sur le passé : le signal vient toujours après le mouvement." }
    ]
  }
  ]
},
{
  id: "n3", nom: "Confirmé", emoji: "🌳", sousTitre: "Ordres et gestion du risque",
  lecons: [
  {
    id: "ordres", titre: "Les types d'ordres", emoji: "📝", mission: "ordre-limite",
    texte: [
      "Ordre au marché : vous achetez (ou vendez) tout de suite, au prix du moment. C'est rapide, mais vous ne contrôlez pas exactement le prix.",
      "Ordre à cours limité : vous fixez un prix maximum pour acheter (ou minimum pour vendre). L'ordre attend jusqu'à ce que le prix l'atteigne. Vous contrôlez le prix, mais il peut ne jamais être exécuté.",
      "Ordre stop : il se déclenche quand le prix touche un seuil. Il sert surtout à couper une perte (stop-loss). Attention : si le prix saute le seuil d'un coup (un « gap »), vous serez vendu plus bas que prévu."
    ],
    retenir: ["Au marché : tout de suite, prix non garanti.", "Limité : prix garanti, exécution non garantie.", "Stop : se déclenche à un seuil, pour couper une perte."],
    cartes: [
      { r: "Ordre au marché", v: "Exécuté immédiatement au meilleur prix disponible." },
      { r: "Ordre à cours limité", v: "Exécuté seulement à un prix égal ou meilleur que la limite choisie." },
      { r: "Gap", v: "Saut de prix entre deux séances, sans échanges entre les deux niveaux." }
    ],
    quiz: [
      { q: "Vous voulez acheter, mais pas au-dessus de 40 €. Quel ordre ?", c: ["Au marché", "À cours limité à 40 €", "Stop à 40 €"], b: 1, p: "L'ordre limité fixe un prix maximum à l'achat." },
      { q: "Le défaut d'un ordre limité ?", c: ["Il peut ne jamais être exécuté", "Il coûte toujours plus cher", "Il n'existe pas en France"], b: 0, p: "Si le prix n'atteint jamais votre limite, l'ordre reste en attente." },
      { q: "Pourquoi un stop peut-il être exécuté plus bas que prévu ?", c: ["À cause d'un gap", "À cause du dividende", "Ça n'arrive jamais"], b: 0, p: "Si le prix ouvre directement sous le seuil, la vente se fait au premier prix disponible." }
    ]
  },
  {
    id: "stoploss", titre: "Stop-loss et prise de profit", emoji: "🛑", mission: "stop-loss",
    texte: [
      "Un stop-loss est un ordre de vente automatique placé sous votre prix d'achat. Exemple : achat à 50 €, stop à 45 €. Si le prix tombe à 45 €, vous êtes vendu : la perte est limitée à environ 10 %.",
      "La prise de profit (take profit) fait l'inverse : un ordre de vente limité au-dessus du prix d'achat, pour encaisser le gain automatiquement.",
      "L'intérêt : décider à l'avance, à froid, au lieu de décider dans la panique. Un stop trop serré se déclenche pour rien ; trop large, il ne protège plus beaucoup."
    ],
    retenir: ["Stop-loss = vente auto pour limiter la perte.", "Prise de profit = vente auto pour encaisser le gain.", "On décide avant, pas dans l'émotion."],
    cartes: [
      { r: "Stop-loss", v: "Ordre de vente automatique qui limite la perte si le prix baisse jusqu'à un seuil." },
      { r: "Prise de profit", v: "Ordre de vente à un prix plus haut que l'achat, pour encaisser un gain." }
    ],
    quiz: [
      { q: "Achat à 80 €, stop-loss à 72 €. Perte maximale prévue par action ?", c: ["8 €", "72 €", "80 €"], b: 0, p: "80 − 72 = 8 € par action (hors frais et hors gap)." },
      { q: "Un stop-loss trop serré…", c: ["se déclenche souvent pour rien", "ne se déclenche jamais", "augmente les dividendes"], b: 0, p: "Les petites variations normales suffisent à le toucher." },
      { q: "Le principal intérêt d'un stop-loss ?", c: ["Décider à froid, avant la panique", "Garantir un gain", "Supprimer les frais"], b: 0, p: "On fixe sa limite de perte quand on est calme." }
    ]
  },
  {
    id: "taille", titre: "La taille de position", emoji: "⚖️",
    texte: [
      "La taille de position, c'est combien vous mettez sur une seule action. Beaucoup de traders suivent la règle du 1 % : ne pas risquer plus de 1 à 2 % de son capital sur une seule idée.",
      "Exemple : capital de 10 000 €, risque max 1 % = 100 €. Achat à 50 €, stop à 45 € : on risque 5 € par action. Taille = 100 ÷ 5 = 20 actions.",
      "Cette règle évite qu'une seule erreur coûte très cher. Dix pertes de suite à 1 % font perdre environ 10 %, pas tout le compte."
    ],
    retenir: ["Risquer 1 à 2 % du capital par position.", "Taille = risque accepté ÷ (prix d'achat − stop).", "Aucune position ne doit pouvoir tout faire perdre."],
    cartes: [
      { r: "Règle du 1 %", v: "Ne pas risquer plus de 1 % de son capital sur une seule position." },
      { r: "Calcul de la taille", v: "Nombre d'actions = risque accepté en € ÷ écart entre prix d'achat et stop." }
    ],
    quiz: [
      { q: "Capital 5 000 €, risque 1 %. Combien en € ?", c: ["5 €", "50 €", "500 €"], b: 1, p: "1 % de 5 000 € = 50 €." },
      { q: "Risque 100 €, achat 20 €, stop 18 €. Combien d'actions ?", c: ["50", "5", "100"], b: 0, p: "On risque 2 € par action : 100 ÷ 2 = 50 actions." },
      { q: "Pourquoi limiter le risque par position ?", c: ["Pour qu'une erreur ne ruine pas le compte", "Pour payer moins de frais", "C'est obligatoire par la loi"], b: 0, p: "Même une série de pertes reste supportable." }
    ]
  },
  {
    id: "diversif", titre: "La diversification", emoji: "🧺", mission: "diversifier",
    texte: [
      "« Ne pas mettre tous ses œufs dans le même panier. » Si vous n'avez qu'une action et qu'elle s'effondre, tout votre portefeuille s'effondre.",
      "Diversifier, c'est répartir entre plusieurs entreprises, plusieurs secteurs (tech, santé, énergie…) et parfois plusieurs pays. Quand un secteur souffre, un autre peut tenir.",
      "Attention : avoir 5 actions du même secteur, ce n'est pas vraiment diversifier. Et la diversification réduit le risque propre à une entreprise, pas le risque d'une crise générale où tout baisse ensemble."
    ],
    retenir: ["Répartir entre entreprises, secteurs et pays.", "5 actions du même secteur ≠ diversifié.", "On réduit le risque d'une entreprise, pas celui du marché entier."],
    cartes: [
      { r: "Diversification", v: "Répartir son argent sur plusieurs placements pour réduire le risque." },
      { r: "Secteur", v: "Famille d'activités : tech, santé, énergie, banque…" }
    ],
    quiz: [
      { q: "Lequel de ces portefeuilles est le plus diversifié ?", c: ["3 banques", "1 tech, 1 santé, 1 énergie", "1 seule action"], b: 1, p: "Trois secteurs différents réagissent moins pareil que trois banques." },
      { q: "La diversification protège-t-elle d'un krach général ?", c: ["Oui, totalement", "Non, pas du risque de marché", "Seulement le vendredi"], b: 1, p: "Quand tout le marché baisse, presque tout baisse ensemble." },
      { q: "Un ETF sur un grand indice est…", c: ["très concentré", "déjà diversifié", "interdit au PEA"], b: 1, p: "Il contient des dizaines ou des centaines d'entreprises." }
    ]
  },
  {
    id: "ratio", titre: "Le ratio risque / rendement", emoji: "🎯",
    texte: [
      "Avant d'acheter, on compare ce qu'on risque et ce qu'on espère gagner. Achat 50 €, stop 45 € (risque 5 €), objectif 60 € (gain 10 €) : le ratio est de 1 pour 2.",
      "Avec un ratio de 1 pour 2, même en ayant raison seulement une fois sur deux, on gagne plus qu'on ne perd (hors frais).",
      "Un bon ratio ne rend pas l'opération sûre : l'objectif peut ne jamais être atteint. C'est un outil pour trier les idées, pas une promesse."
    ],
    retenir: ["Ratio = gain espéré ÷ risque.", "1 pour 2 ou plus : on peut avoir tort souvent.", "Un outil de tri, pas une garantie."],
    cartes: [
      { r: "Ratio risque/rendement", v: "Comparaison entre la perte possible (jusqu'au stop) et le gain visé (jusqu'à l'objectif)." }
    ],
    quiz: [
      { q: "Achat 100 €, stop 95 €, objectif 115 €. Ratio ?", c: ["1 pour 3", "1 pour 1", "3 pour 1 contre vous"], b: 0, p: "Risque 5 €, gain visé 15 € : 15 ÷ 5 = 3, soit 1 pour 3." },
      { q: "Avec un ratio de 1 pour 2 et une réussite sur deux, on est…", c: ["gagnant (hors frais)", "perdant", "à zéro pile"], b: 0, p: "Une perte de 1, un gain de 2 : bilan +1." },
      { q: "Un bon ratio garantit-il un gain ?", c: ["Oui", "Non", "Oui si le volume est fort"], b: 1, p: "L'objectif peut ne jamais être atteint. Rien n'est garanti." }
    ]
  }
  ]
},
{
  id: "n4", nom: "Avancé", emoji: "💼", sousTitre: "Analyser une entreprise",
  lecons: [
  {
    id: "resultats", titre: "Chiffre d'affaires et bénéfice", emoji: "🧾",
    texte: [
      "Le chiffre d'affaires (CA), c'est tout l'argent des ventes. Le bénéfice (ou résultat net), c'est ce qui reste après avoir payé toutes les dépenses : salaires, matières, impôts, intérêts…",
      "Une entreprise peut avoir un énorme CA et perdre de l'argent. Ce qui compte pour l'actionnaire, c'est surtout la croissance du bénéfice dans le temps.",
      "Les entreprises cotées publient leurs résultats régulièrement (chaque trimestre ou semestre). Le jour des résultats, l'action peut bouger fort, surtout si les chiffres surprennent par rapport aux attentes."
    ],
    retenir: ["CA = ventes. Bénéfice = ce qui reste.", "Gros CA ne veut pas dire rentable.", "Les résultats surprenants font bouger le prix."],
    cartes: [
      { r: "Chiffre d'affaires", v: "Total des ventes d'une entreprise sur une période." },
      { r: "Bénéfice net", v: "Ce qui reste du chiffre d'affaires après toutes les dépenses et les impôts." }
    ],
    quiz: [
      { q: "Une entreprise vend pour 10 M€ et dépense 12 M€. Elle fait…", c: ["un bénéfice de 10 M€", "une perte de 2 M€", "un bénéfice de 2 M€"], b: 1, p: "10 − 12 = −2 M€ : c'est une perte." },
      { q: "Pourquoi l'action bouge fort le jour des résultats ?", c: ["Parce que les chiffres peuvent surprendre", "Parce que la Bourse est fermée", "Elle ne bouge jamais"], b: 0, p: "Le prix intègre déjà des attentes. Une surprise force tout le monde à réviser." },
      { q: "Ce qui compte le plus à long terme pour l'actionnaire ?", c: ["La couleur du logo", "La croissance des bénéfices", "Le nombre de salariés"], b: 1, p: "Sur la durée, le prix d'une action suit en général les bénéfices." }
    ]
  },
  {
    id: "per", titre: "Le PER", emoji: "🔍",
    texte: [
      "Le PER (Price Earning Ratio) = prix de l'action ÷ bénéfice par action. Un PER de 15 veut dire qu'on paye l'action 15 fois son bénéfice annuel.",
      "Un PER élevé (30, 50…) veut dire que le marché attend une forte croissance. Un PER bas peut signaler une action bon marché… ou une entreprise en difficulté.",
      "On compare toujours le PER à celui d'entreprises du même secteur : une entreprise tech a souvent un PER plus élevé qu'une banque. Dans le simulateur, le PER de chaque entreprise est affiché dans sa fiche."
    ],
    retenir: ["PER = prix ÷ bénéfice par action.", "PER élevé = grandes attentes.", "Comparer dans le même secteur."],
    cartes: [
      { r: "PER", v: "Prix de l'action divisé par le bénéfice par action. Mesure à quel point l'action est « chère »." },
      { r: "BPA", v: "Bénéfice par action : bénéfice net divisé par le nombre d'actions." }
    ],
    quiz: [
      { q: "Action à 60 €, bénéfice par action 4 €. PER ?", c: ["15", "240", "64"], b: 0, p: "60 ÷ 4 = 15." },
      { q: "Un PER très élevé signifie souvent…", c: ["que le marché attend beaucoup de croissance", "que l'entreprise est en faillite", "qu'il n'y a pas de dividende"], b: 0, p: "On paye cher aujourd'hui en espérant de gros bénéfices demain." },
      { q: "Avec quoi comparer un PER ?", c: ["Le PER d'entreprises du même secteur", "Le prix du pain", "La météo"], b: 0, p: "Chaque secteur a ses niveaux habituels." }
    ]
  },
  {
    id: "dividende", titre: "Dividende et rendement", emoji: "💶", mission: "toucher-dividende",
    texte: [
      "Le rendement du dividende = dividende annuel ÷ prix de l'action. Action à 50 € qui verse 2 € par an : rendement de 4 %.",
      "Un rendement très élevé n'est pas toujours une bonne nouvelle : il peut venir d'un prix qui s'est effondré, et le dividende risque d'être réduit.",
      "Le jour du détachement, le prix de l'action baisse à peu près du montant du dividende : l'argent sort de l'entreprise pour aller chez l'actionnaire. Dans le simulateur, les dividendes sont versés tous les trimestres."
    ],
    retenir: ["Rendement = dividende ÷ prix.", "Rendement trop haut = méfiance.", "Au détachement, le prix baisse d'environ le dividende."],
    cartes: [
      { r: "Rendement du dividende", v: "Dividende annuel divisé par le prix de l'action, en %." },
      { r: "Détachement du dividende", v: "Jour où le dividende est retiré du prix de l'action pour être versé aux actionnaires." }
    ],
    quiz: [
      { q: "Action à 40 €, dividende 2 €/an. Rendement ?", c: ["2 %", "5 %", "20 %"], b: 1, p: "2 ÷ 40 = 0,05 = 5 %." },
      { q: "Un rendement de 15 % doit…", c: ["rendre méfiant", "être acheté tout de suite", "être garanti"], b: 0, p: "Souvent, le prix a chuté et le dividende risque d'être coupé." },
      { q: "Que fait le prix le jour du détachement ?", c: ["Il baisse d'environ le dividende", "Il double", "Rien"], b: 0, p: "L'argent sort de l'entreprise : sa valeur baisse d'autant." }
    ]
  },
  {
    id: "etf", titre: "Les ETF en détail", emoji: "🧺",
    texte: [
      "Un ETF réplique un indice. Ses frais annuels (souvent entre 0,05 % et 0,5 %) sont en général bien plus bas que ceux d'un fonds géré activement.",
      "Sur de longues périodes, une grande partie des gérants actifs font moins bien que leur indice une fois les frais payés. C'est pour ça que beaucoup d'investisseurs préfèrent la gestion passive avec des ETF.",
      "Un ETF « monde » contient des milliers d'entreprises de nombreux pays. Il reste exposé aux baisses du marché : diversifié ne veut pas dire sans risque. Dans le simulateur, l'ETF JB10 copie l'indice JUNGLE 10."
    ],
    retenir: ["ETF = copie d'un indice, frais faibles.", "Beaucoup de gérants actifs font moins bien que l'indice sur la durée.", "Diversifié ne veut pas dire sans risque."],
    cartes: [
      { r: "Gestion passive", v: "Suivre un indice au lieu d'essayer de le battre, souvent via un ETF." },
      { r: "Frais courants d'un ETF", v: "Frais annuels prélevés par le fonds, souvent entre 0,05 % et 0,5 %." }
    ],
    quiz: [
      { q: "Un ETF cherche à…", c: ["battre l'indice", "copier l'indice", "éviter la Bourse"], b: 1, p: "Il réplique l'indice, avec des frais bas." },
      { q: "Un ETF monde est-il sans risque ?", c: ["Oui", "Non, il baisse quand le marché baisse", "Oui s'il est en euros"], b: 1, p: "Il est diversifié, mais exposé aux baisses du marché." },
      { q: "Avantage principal des ETF ?", c: ["Des frais bas et une diversification immédiate", "Un gain garanti", "Aucune fiscalité"], b: 0, p: "On achète tout un panier pour peu de frais." }
    ]
  },
  {
    id: "composes", titre: "Intérêts composés et long terme", emoji: "⏳",
    texte: [
      "Les intérêts composés, c'est quand les gains produisent eux-mêmes des gains. 1 000 € qui rapportent 7 % par an deviennent environ 1 967 € en 10 ans, et environ 7 612 € en 30 ans, si les gains sont réinvestis.",
      "Ces 7 % sont un exemple de calcul, pas une promesse : certaines années sont négatives. Mais le temps est l'allié principal de l'investisseur patient.",
      "Investir un peu chaque mois (l'investissement programmé) lisse le prix d'achat : on achète plus d'actions quand c'est bas et moins quand c'est haut."
    ],
    retenir: ["Les gains réinvestis produisent d'autres gains.", "Le temps compte plus que le moment parfait.", "Investir chaque mois lisse le prix d'achat."],
    cartes: [
      { r: "Intérêts composés", v: "Effet boule de neige : les gains réinvestis rapportent à leur tour." },
      { r: "Investissement programmé", v: "Investir une somme fixe à intervalles réguliers, quel que soit le prix (en anglais : DCA)." }
    ],
    quiz: [
      { q: "Les intérêts composés, c'est…", c: ["des gains qui rapportent d'autres gains", "des frais cachés", "une taxe"], b: 0, p: "C'est l'effet boule de neige des gains réinvestis." },
      { q: "Investir 100 € chaque mois permet…", c: ["de lisser le prix d'achat", "de garantir un gain", "d'éviter tout risque"], b: 0, p: "On achète à des prix variés : la moyenne est lissée." },
      { q: "Le rendement de 7 % par an est-il garanti ?", c: ["Oui", "Non, c'est un exemple", "Oui sur 30 ans"], b: 1, p: "Aucun rendement boursier n'est garanti." }
    ]
  }
  ]
},
{
  id: "n5", nom: "Expert", emoji: "🏆", sousTitre: "Psychologie, crises et fiscalité",
  lecons: [
  {
    id: "biais", titre: "Les pièges du cerveau", emoji: "🧠",
    texte: [
      "Le FOMO (la peur de rater le train) pousse à acheter après une grosse hausse… souvent juste avant la baisse.",
      "L'aversion à la perte : une perte fait environ deux fois plus mal qu'un gain de même taille fait plaisir. Résultat : on garde les actions perdantes trop longtemps en espérant « revenir à zéro », et on vend les gagnantes trop tôt.",
      "Le biais de confirmation : on ne lit que les avis qui vont dans notre sens. Un bon réflexe : chercher exprès les arguments contraires avant d'acheter."
    ],
    retenir: ["FOMO : acheter par peur de rater.", "Aversion à la perte : garder les perdantes, vendre les gagnantes trop tôt.", "Biais de confirmation : chercher les avis contraires."],
    cartes: [
      { r: "FOMO", v: "Fear Of Missing Out : peur de rater une hausse, qui pousse à acheter trop tard." },
      { r: "Aversion à la perte", v: "Tendance à ressentir une perte plus fort qu'un gain de même montant." },
      { r: "Biais de confirmation", v: "Tendance à ne retenir que les informations qui confirment ce qu'on pense déjà." }
    ],
    quiz: [
      { q: "Acheter une action parce qu'elle a pris 80 % en un mois et que tout le monde en parle, c'est souvent…", c: ["du FOMO", "de la diversification", "un stop-loss"], b: 0, p: "La peur de rater le train fait acheter tard et cher." },
      { q: "Garder une action en perte « jusqu'à ce qu'elle remonte », c'est…", c: ["l'aversion à la perte", "le PER", "une prise de profit"], b: 0, p: "On refuse d'accepter la perte, quitte à la laisser grossir." },
      { q: "Le meilleur réflexe contre le biais de confirmation ?", c: ["Chercher les arguments contraires", "Lire uniquement les avis positifs", "Acheter plus"], b: 0, p: "Se forcer à voir l'autre côté avant de décider." }
    ]
  },
  {
    id: "krachs", titre: "Bulles et krachs", emoji: "💥", mission: "survivre-krach",
    texte: [
      "Une bulle, c'est quand les prix montent bien plus que ce que valent réellement les entreprises, portés par l'enthousiasme. Exemples célèbres : la tulipe aux Pays-Bas (1637), les entreprises Internet (2000).",
      "Un krach, c'est une chute brutale. En 2008, la crise financière a fait perdre environ la moitié de leur valeur à de nombreux indices. En mars 2020, le Covid a fait chuter les marchés de plus de 30 % en quelques semaines.",
      "Les krachs font partie de l'histoire de la Bourse. Ceux qui ont le moins souffert avaient souvent un horizon long, de l'épargne de côté et pas d'emprunt. Dans le simulateur, des chocs de marché arrivent parfois : regardez comment réagit votre portefeuille."
    ],
    retenir: ["Bulle = prix bien au-dessus de la valeur réelle.", "Krach = chute brutale (2000, 2008, 2020).", "Horizon long, épargne de côté, pas d'emprunt."],
    cartes: [
      { r: "Bulle spéculative", v: "Hausse des prix bien au-delà de la valeur réelle, portée par l'enthousiasme." },
      { r: "Krach", v: "Chute brutale et rapide des marchés." }
    ],
    quiz: [
      { q: "La bulle Internet a éclaté vers…", c: ["1637", "2000", "2020"], b: 1, p: "La bulle des valeurs Internet a éclaté en 2000." },
      { q: "En 2008, de nombreux indices ont perdu environ…", c: ["5 %", "la moitié de leur valeur", "rien"], b: 1, p: "La crise financière a fait chuter beaucoup d'indices d'environ 50 %." },
      { q: "Qu'est-ce qui aide le plus à traverser un krach ?", c: ["Avoir emprunté pour investir", "Un horizon long et une épargne de côté", "Tout vendre au plus bas"], b: 1, p: "Sans besoin urgent d'argent, on n'est pas forcé de vendre au pire moment." }
    ]
  },
  {
    id: "obligations", titre: "Obligations et taux", emoji: "🏦",
    texte: [
      "Une obligation est un prêt fait à un État ou une entreprise. En échange, vous recevez des intérêts (le coupon) et votre argent est rendu à la fin (l'échéance), si l'emprunteur ne fait pas défaut.",
      "Quand les taux d'intérêt montent, les anciennes obligations, qui rapportent moins, perdent de la valeur. Et les actions baissent souvent aussi, car l'argent devient plus cher à emprunter et les placements sans risque deviennent plus attractifs.",
      "Les obligations sont en général moins risquées que les actions, mais rapportent en moyenne moins sur le long terme."
    ],
    retenir: ["Obligation = prêt avec intérêts (coupon).", "Taux qui montent = obligations existantes qui baissent.", "Moins risqué, mais rapporte moins en moyenne."],
    cartes: [
      { r: "Obligation", v: "Titre de dette : un prêt à un État ou une entreprise, qui verse des intérêts." },
      { r: "Coupon", v: "Intérêt versé régulièrement au détenteur d'une obligation." }
    ],
    quiz: [
      { q: "Acheter une obligation, c'est…", c: ["prêter de l'argent", "devenir propriétaire de l'entreprise", "parier sur une devise"], b: 0, p: "Vous êtes créancier, pas actionnaire." },
      { q: "Si les taux montent, les obligations existantes…", c: ["prennent de la valeur", "perdent de la valeur", "ne bougent pas"], b: 1, p: "Les nouvelles rapportent plus : les anciennes deviennent moins intéressantes." },
      { q: "En moyenne, sur le long terme, les obligations rapportent…", c: ["plus que les actions", "moins que les actions", "exactement pareil"], b: 1, p: "Moins de risque, en général moins de rendement." }
    ]
  },
  {
    id: "fiscalite", titre: "La fiscalité (France)", emoji: "🧮",
    texte: [
      "Sur un compte-titres ordinaire, les plus-values et les dividendes sont en général taxés au prélèvement forfaitaire unique (la « flat tax »), autour de 30 % (impôt + prélèvements sociaux). Le taux exact peut changer avec les lois de finances : vérifiez-le chaque année.",
      "Le PEA est plus avantageux : après 5 ans, les gains ne paient plus d'impôt sur le revenu, seulement les prélèvements sociaux. Il est plafonné (150 000 € de versements pour un PEA classique) et réservé aux actions européennes.",
      "Ces règles sont un résumé simplifié, pas un conseil fiscal : pour votre situation, renseignez-vous sur impots.gouv.fr ou auprès d'un professionnel."
    ],
    retenir: ["CTO : flat tax d'environ 30 % sur les gains (à vérifier chaque année).", "PEA : avantage fiscal après 5 ans.", "Résumé simplifié : vérifier sa propre situation."],
    cartes: [
      { r: "Flat tax (PFU)", v: "Prélèvement forfaitaire unique sur les revenus du capital, autour de 30 % (à vérifier chaque année)." },
      { r: "PEA après 5 ans", v: "Les gains ne paient plus d'impôt sur le revenu, seulement les prélèvements sociaux." }
    ],
    quiz: [
      { q: "Après combien d'années le PEA devient-il fiscalement avantageux ?", c: ["1 an", "5 ans", "20 ans"], b: 1, p: "Après 5 ans, les gains échappent à l'impôt sur le revenu." },
      { q: "La flat tax sur un CTO tourne autour de…", c: ["10 %", "30 %", "60 %"], b: 1, p: "Environ 30 %, impôt et prélèvements sociaux compris. Le taux peut évoluer." },
      { q: "Le PEA permet d'acheter…", c: ["des actions européennes", "des actions américaines en direct", "des cryptomonnaies"], b: 0, p: "Il est réservé aux actions européennes et aux fonds éligibles." }
    ]
  },
  {
    id: "methode", titre: "Construire sa méthode", emoji: "🗺️", mission: "battre-indice",
    texte: [
      "Avant chaque achat, écrivez pourquoi vous achetez, où est votre stop, où est votre objectif et combien vous risquez. C'est votre plan.",
      "Tenez un journal : chaque opération, la raison, le résultat, ce que vous avez appris. Au bout de quelques mois, vous verrez vos erreurs qui reviennent.",
      "Comparez-vous toujours à l'indice. Si, sur plusieurs années, vous faites moins bien qu'un simple ETF, la gestion passive est peut-être meilleure pour vous. Le simulateur affiche votre performance à côté de celle de l'indice JUNGLE 10."
    ],
    retenir: ["Un plan avant chaque achat : raison, stop, objectif, risque.", "Un journal pour repérer ses erreurs.", "Se comparer à l'indice."],
    cartes: [
      { r: "Plan de trading", v: "Règles écrites à l'avance : pourquoi on achète, stop, objectif, taille." },
      { r: "Benchmark", v: "Indice de référence auquel on compare sa performance." }
    ],
    quiz: [
      { q: "Que doit contenir votre plan avant un achat ?", c: ["Raison, stop, objectif, risque", "Juste le nom de l'action", "L'avis d'un ami"], b: 0, p: "Décider de tout à l'avance évite d'improviser sous le stress." },
      { q: "À quoi sert un journal de trading ?", c: ["À repérer ses erreurs récurrentes", "À payer moins d'impôts", "À rien"], b: 0, p: "Écrire permet de voir ce qui marche et ce qui ne marche pas." },
      { q: "À quoi comparer sa performance ?", c: ["À un indice de référence", "Au prix du café", "À rien"], b: 0, p: "Si l'indice fait mieux, un ETF aurait suffi." }
    ]
  }
  ]
},
{
  id: "n6", nom: "Maître", emoji: "🌐", sousTitre: "Crypto, placements et autres marchés",
  lecons: [
  {
    id: "crypto", titre: "Les cryptomonnaies", emoji: "🪙", mission: "premiere-crypto",
    texte: [
      "Une cryptomonnaie est une monnaie numérique qui n'est émise par aucune banque centrale. Les échanges sont enregistrés dans un grand registre public, copié sur des milliers d'ordinateurs : la blockchain. Personne ne peut modifier seul ce registre.",
      "Le bitcoin (2009) est la première et la plus connue : son nombre est limité à 21 millions. L'ether, la monnaie du réseau Ethereum, sert aussi à faire tourner des programmes automatiques (les « smart contracts »). Il existe des milliers d'autres « tokens », dont beaucoup disparaissent.",
      "Différence clé avec une action : derrière une crypto, il n'y a ni entreprise, ni bénéfice, ni dividende. Son prix dépend surtout de l'offre et de la demande, donc de la confiance et de la mode. Résultat : des hausses et des baisses énormes, parfois -50 % ou plus en quelques semaines. Et le marché est ouvert 24 h/24, 7 j/7."
    ],
    retenir: ["Crypto = monnaie numérique sans banque centrale, enregistrée sur une blockchain.", "Pas d'entreprise ni de dividende derrière : le prix dépend de la demande.", "Très volatil, ouvert tout le temps : n'y mettre que ce qu'on accepte de perdre."],
    cartes: [
      { r: "Blockchain", v: "Registre public et partagé où sont enregistrées toutes les transactions d'une cryptomonnaie." },
      { r: "Bitcoin", v: "Première cryptomonnaie (2009), limitée à 21 millions d'unités." },
      { r: "Token", v: "Jeton numérique créé sur une blockchain (cryptomonnaie, jeton d'un projet…)." }
    ],
    quiz: [
      { q: "Qui émet le bitcoin ?", c: ["La Banque centrale européenne", "Personne : il est créé par le réseau selon des règles fixes", "Une entreprise américaine"], b: 1, p: "Aucune banque centrale ni entreprise : le réseau crée les bitcoins selon un programme, jusqu'à 21 millions." },
      { q: "Qu'y a-t-il derrière une cryptomonnaie, contrairement à une action ?", c: ["Des bénéfices et des dividendes", "Rien de tout ça : son prix dépend de l'offre et de la demande", "Un bâtiment en garantie"], b: 1, p: "Une action est un morceau d'entreprise. Une crypto n'a ni bénéfice ni dividende." },
      { q: "Quand le marché des cryptos est-il ouvert ?", c: ["De 9 h à 17 h 30", "24 h/24, 7 j/7", "Seulement le week-end"], b: 1, p: "Il ne ferme jamais : les prix bougent même la nuit et le dimanche." },
      { q: "Quelle somme mettre en crypto ?", c: ["Toute son épargne", "Seulement ce qu'on accepte de perdre", "L'argent de son loyer"], b: 1, p: "Avec des chutes de 50 % ou plus, seul l'argent dont on n'a pas besoin peut y aller." }
    ]
  },
  {
    id: "crypto-securite", titre: "Crypto : plateformes, stablecoins et arnaques", emoji: "🔐",
    texte: [
      "Pour acheter des cryptos, on passe par une plateforme d'échange. En Europe, elles doivent être agréées (règlement européen MiCA). En France, l'AMF publie une liste noire des sites non autorisés : à vérifier avant d'envoyer le moindre euro.",
      "Un « stablecoin » est une crypto qui cherche à valoir toujours la même chose, par exemple 1 dollar ou 1 euro, grâce à des réserves. Il sert surtout à se mettre à l'abri de la volatilité sans quitter le monde crypto. Mais « stable » ne veut pas dire « sans risque » : certains ont déjà perdu leur valeur.",
      "Les arnaques sont nombreuses : promesses de gains garantis, faux conseillers sur les réseaux sociaux, sites copiés, demandes de « phrase secrète ». Règle d'or : celui qui possède les clés (la phrase de récupération) possède les cryptos. Ne la donnez jamais à personne."
    ],
    retenir: ["Plateforme agréée en Europe (MiCA) et absente de la liste noire de l'AMF.", "Stablecoin : vise un prix fixe, mais n'est pas sans risque.", "Jamais de gain garanti, jamais sa phrase secrète à quelqu'un."],
    cartes: [
      { r: "Stablecoin", v: "Cryptomonnaie qui vise une valeur fixe (1 dollar, 1 euro…), adossée à des réserves." },
      { r: "Phrase de récupération", v: "Suite de mots secrets qui donne l'accès complet à un portefeuille crypto. À ne jamais partager." },
      { r: "MiCA", v: "Règlement européen qui encadre les cryptoactifs et les plateformes qui les proposent." }
    ],
    quiz: [
      { q: "Un inconnu vous promet +20 % par mois garantis en crypto. C'est…", c: ["une belle opportunité", "très probablement une arnaque", "normal en crypto"], b: 1, p: "Aucun placement ne garantit de tels gains. C'est le signe classique d'une escroquerie." },
      { q: "Que faire de sa phrase de récupération ?", c: ["La donner au support s'il la demande", "La garder secrète, hors ligne", "La publier pour la sauvegarder"], b: 1, p: "Qui a la phrase a les cryptos. Aucun vrai service ne vous la demandera." },
      { q: "Un stablecoin cherche à…", c: ["doubler chaque année", "garder une valeur fixe, comme 1 dollar", "payer un dividende"], b: 1, p: "Il vise un prix stable grâce à des réserves, sans garantie absolue." },
      { q: "Où vérifier qu'un site crypto n'est pas frauduleux, en France ?", c: ["Sur la liste noire de l'AMF", "Dans les commentaires du site", "Nulle part"], b: 0, p: "L'AMF (Autorité des marchés financiers) publie les sites non autorisés." }
    ]
  },
  {
    id: "enveloppes", titre: "PEA, CTO, assurance-vie, PER : où placer ?", emoji: "🗂️",
    texte: [
      "Une enveloppe est le « compte » dans lequel on range ses placements. Elle change surtout la fiscalité. Le CTO (compte-titres ordinaire) accepte presque tout, partout dans le monde, sans plafond, mais les gains sont taxés chaque année où l'on vend. Le PEA est réservé aux actions européennes, plafonné, et devient avantageux après 5 ans.",
      "L'assurance-vie n'est pas que de l'assurance : c'est un placement très utilisé en France. On y met des fonds en euros (capital garanti par l'assureur, rendement faible) et des unités de compte (fonds, ETF… sans garantie). Elle a des avantages fiscaux après 8 ans et pour la transmission.",
      "Attention au piège de vocabulaire : le PER de ce niveau est le Plan d'épargne retraite, rien à voir avec le PER « prix / bénéfices » vu au niveau 4. Les versements peuvent réduire l'impôt aujourd'hui, mais l'argent reste en principe bloqué jusqu'à la retraite (sauf cas prévus par la loi, comme l'achat de la résidence principale). Les règles changent souvent : vérifiez sur service-public.fr."
    ],
    retenir: ["CTO : tout, partout, sans plafond, gains taxés.", "PEA : actions européennes, avantage après 5 ans.", "Assurance-vie : fonds euros + unités de compte, avantage après 8 ans.", "PER retraite : déduction d'impôt, argent bloqué jusqu'à la retraite."],
    cartes: [
      { r: "Enveloppe fiscale", v: "Compte dans lequel on range ses placements ; il détermine surtout la fiscalité (CTO, PEA, assurance-vie, PER…)." },
      { r: "Fonds en euros", v: "Support d'assurance-vie dont le capital est garanti par l'assureur, avec un rendement modeste." },
      { r: "Unité de compte", v: "Support d'assurance-vie investi en fonds, actions ou ETF, sans garantie du capital." },
      { r: "PER (retraite)", v: "Plan d'épargne retraite : versements déductibles des impôts, argent en principe bloqué jusqu'à la retraite." }
    ],
    quiz: [
      { q: "Quelle enveloppe permet d'acheter des actions américaines en direct ?", c: ["Le PEA", "Le CTO", "Le livret A"], b: 1, p: "Le CTO accepte les titres du monde entier. Le PEA est réservé à l'Europe." },
      { q: "Dans une assurance-vie, le fonds en euros…", c: ["a un capital garanti par l'assureur", "peut perdre 50 % en un jour", "est une cryptomonnaie"], b: 0, p: "C'est la partie sécurisée, au rendement modeste. Les unités de compte, elles, ne sont pas garanties." },
      { q: "Le PER (plan d'épargne retraite)…", c: ["se retire quand on veut sans condition", "bloque l'argent en principe jusqu'à la retraite", "mesure si une action est chère"], b: 1, p: "Sauf cas prévus par la loi, l'argent est disponible à la retraite. Ne pas confondre avec le PER prix / bénéfices." },
      { q: "Après combien d'années l'assurance-vie devient-elle fiscalement plus intéressante ?", c: ["1 an", "8 ans", "30 ans"], b: 1, p: "Après 8 ans, un abattement s'applique sur les gains retirés." }
    ]
  },
  {
    id: "levier", titre: "Effet de levier : CFD, turbos, options", emoji: "🎢",
    texte: [
      "L'effet de levier permet de prendre une position plus grosse que son argent. Avec un levier de 5, 1 000 € « pèsent » comme 5 000 €. Si l'actif monte de 10 %, vous gagnez 500 € au lieu de 100 €. Mais s'il baisse de 10 %, vous perdez 500 €, soit la moitié de votre mise. Un levier multiplie les gains ET les pertes.",
      "Les CFD et les turbos sont des produits à levier qui suivent le prix d'un actif sans le posséder. Une option donne le droit (pas l'obligation) d'acheter ou de vendre à un prix fixé, avant une date. Ce sont des outils de professionnels, complexes, avec des frais et des dates limites.",
      "Les autorités européennes obligent les courtiers à afficher le pourcentage de clients particuliers qui perdent de l'argent sur les CFD : il est souvent supérieur à 70 %. Le levier est aussi limité pour les particuliers. Dans le simulateur de Jack Bours, tu peux essayer un levier x2, x5 ou x10 avec de l'argent fictif : regarde à quelle vitesse une position peut être liquidée avant de jamais l'essayer en vrai."
    ],
    retenir: ["Le levier multiplie les gains et les pertes.", "CFD, turbos, options : produits complexes, pour initiés.", "La majorité des particuliers perdent de l'argent avec les CFD."],
    cartes: [
      { r: "Effet de levier", v: "Prendre une position plus grande que sa mise ; gains et pertes sont multipliés d'autant." },
      { r: "CFD", v: "Contrat sur différence : produit à levier qui suit le prix d'un actif sans le posséder." },
      { r: "Option", v: "Droit (pas obligation) d'acheter (call) ou de vendre (put) un actif à un prix fixé avant une date." }
    ],
    quiz: [
      { q: "Levier de 5, l'actif baisse de 10 %. Votre perte sur la mise est de…", c: ["10 %", "50 %", "2 %"], b: 1, p: "10 % × 5 = 50 % de la mise. Le levier multiplie aussi les pertes." },
      { q: "Une option d'achat (call) donne…", c: ["l'obligation d'acheter", "le droit, pas l'obligation, d'acheter à un prix fixé", "un dividende garanti"], b: 1, p: "C'est un droit : si ce n'est pas intéressant, on ne l'exerce pas (et on perd ce qu'on a payé pour l'option)." },
      { q: "Que montrent les chiffres affichés par les courtiers de CFD ?", c: ["Que presque tout le monde gagne", "Qu'une majorité de particuliers perd de l'argent", "Rien d'utile"], b: 1, p: "Souvent plus de 70 % des comptes de particuliers perdent de l'argent." },
      { q: "Avec un CFD, vous possédez…", c: ["l'action elle-même", "un contrat qui suit son prix, pas l'action", "une part de l'entreprise avec droit de vote"], b: 1, p: "Le CFD suit le prix sans donner l'actif : pas de droit de vote, et souvent des frais de financement." }
    ]
  },
  {
    id: "decouvert", titre: "Gagner à la baisse : la vente à découvert", emoji: "🔻",
    texte: [
      "Vendre à découvert, c'est vendre une action qu'on ne possède pas (on l'emprunte), en espérant la racheter moins cher plus tard. Si elle passe de 100 € à 80 €, on gagne 20 €. Les professionnels appellent ça « être short » ; acheter pour gagner à la hausse, c'est « être long ».",
      "Le danger : à la hausse, il n'y a pas de limite. Une action peut doubler, tripler… La perte d'une vente à découvert est donc en théorie illimitée, alors que celle d'un achat classique s'arrête à 100 % de la mise.",
      "Quand beaucoup de vendeurs à découvert doivent racheter en même temps, le prix peut s'envoler : c'est un « short squeeze ». Pour un débutant, mieux vaut comprendre le mécanisme (il explique certains mouvements brutaux) que l'utiliser."
    ],
    retenir: ["Vendre à découvert = parier sur la baisse.", "Perte possible illimitée si le prix monte.", "Short squeeze : les vendeurs rachètent en panique, le prix s'envole."],
    cartes: [
      { r: "Vente à découvert (short)", v: "Vendre un titre emprunté pour le racheter plus tard, si possible moins cher." },
      { r: "Position longue (long)", v: "Acheter un titre pour profiter de sa hausse." },
      { r: "Short squeeze", v: "Envolée du prix quand de nombreux vendeurs à découvert doivent racheter en même temps." }
    ],
    quiz: [
      { q: "Être « short » sur une action, c'est parier…", c: ["sur sa hausse", "sur sa baisse", "sur son dividende"], b: 1, p: "On vend d'abord, on rachète ensuite : on gagne si le prix baisse." },
      { q: "Quelle est la perte maximale d'un achat classique d'action ?", c: ["100 % de la mise", "Illimitée", "10 %"], b: 0, p: "Une action ne peut pas valoir moins que 0. En vente à découvert, en revanche, la perte peut dépasser la mise." },
      { q: "Pourquoi la vente à découvert est-elle risquée ?", c: ["Parce qu'un prix peut monter sans limite", "Parce qu'elle est interdite", "Parce qu'elle ne rapporte jamais"], b: 0, p: "Si le prix double ou triple, la perte grossit sans plafond." },
      { q: "Un short squeeze provoque…", c: ["une chute du prix", "une envolée du prix", "une suspension du dividende"], b: 1, p: "Les vendeurs à découvert rachètent en urgence, ce qui fait monter le prix encore plus." }
    ]
  },
  {
    id: "devises", titre: "Les devises (forex)", emoji: "💱",
    texte: [
      "Le marché des changes (forex) est celui où l'on échange des monnaies : euro contre dollar, dollar contre yen… C'est le plus grand marché du monde. Un cours se lit par paire : EUR/USD = 1,10 veut dire qu'1 euro vaut 1,10 dollar.",
      "Même sans faire de forex, les devises vous concernent : si vous achetez une action américaine, vous êtes exposé au dollar. Si l'action monte de 10 % mais que le dollar baisse de 10 % face à l'euro, votre gain en euros est presque nul. C'est le risque de change.",
      "Le forex pour particuliers se pratique presque toujours avec du levier (souvent via des CFD) : c'est l'un des terrains où les débutants perdent le plus. Pour un investisseur, l'important est surtout de savoir que la monnaie compte dans la performance."
    ],
    retenir: ["Forex = marché des monnaies, cotées par paires (EUR/USD).", "Risque de change : la monnaie peut annuler ou amplifier un gain.", "Forex à levier : très risqué pour les débutants."],
    cartes: [
      { r: "Paire de devises", v: "Cours d'une monnaie exprimé dans une autre, par exemple EUR/USD." },
      { r: "Risque de change", v: "Risque que la variation d'une monnaie réduise (ou augmente) la performance d'un placement à l'étranger." }
    ],
    quiz: [
      { q: "EUR/USD = 1,10 signifie…", c: ["1 dollar = 1,10 euro", "1 euro = 1,10 dollar", "le dollar a gagné 10 %"], b: 1, p: "La première devise (EUR) vaut 1,10 fois la seconde (USD)." },
      { q: "Vous détenez une action américaine qui monte de 10 %, le dollar baisse de 10 % face à l'euro. En euros…", c: ["vous gagnez 20 %", "votre gain est quasi nul", "vous gagnez 10 %"], b: 1, p: "La baisse du dollar efface presque le gain : c'est le risque de change." },
      { q: "Le forex pour particuliers se fait souvent…", c: ["sans aucun risque", "avec du levier, donc très risqué", "uniquement en banque"], b: 1, p: "Le levier, souvent via des CFD, amplifie les pertes." }
    ]
  },
  {
    id: "matieres", titre: "Matières premières et or", emoji: "🛢️",
    texte: [
      "Les matières premières sont les produits de base : pétrole, gaz, blé, café, cuivre, or, argent… Leur prix dépend de l'offre et de la demande mondiale, de la météo, des guerres, de la croissance économique.",
      "L'or a un statut à part : on le considère comme une valeur refuge. Il ne verse ni intérêt ni dividende, mais il a tendance à mieux résister quand la peur domine ou quand l'inflation inquiète. Ce n'est pas une règle absolue : son prix peut aussi baisser longtemps.",
      "Un particulier y accède surtout par des ETF ou des ETC (produits cotés qui suivent un prix), par des actions d'entreprises du secteur (compagnies pétrolières, minières) ou, pour l'or, en pièces et lingots. Les matières premières sont volatiles : on les utilise plutôt comme petit complément de diversification."
    ],
    retenir: ["Matières premières : énergie, métaux, agriculture.", "L'or : valeur refuge, sans intérêt ni dividende.", "Accès simple : ETF/ETC ou actions du secteur ; en petite part."],
    cartes: [
      { r: "Matière première", v: "Produit de base échangé dans le monde : pétrole, blé, cuivre, or…" },
      { r: "Valeur refuge", v: "Actif vers lequel les investisseurs se tournent quand ils ont peur, comme l'or." },
      { r: "ETC", v: "Produit coté qui suit le prix d'une matière première (par exemple l'or)." }
    ],
    quiz: [
      { q: "Pourquoi appelle-t-on l'or une valeur refuge ?", c: ["Il verse un gros dividende", "Il résiste souvent mieux quand la peur domine", "Son prix ne baisse jamais"], b: 1, p: "Il rassure en période de crise, mais son prix peut aussi baisser." },
      { q: "Qu'est-ce qui fait bouger le prix du blé ?", c: ["La météo et la demande mondiale", "Le dividende du blé", "Rien, il est fixe"], b: 0, p: "Une mauvaise récolte ou une guerre peuvent faire flamber les prix agricoles." },
      { q: "Comment un particulier investit-il simplement dans l'or ?", c: ["Via un ETC ou des pièces", "En achetant une mine entière", "C'est impossible"], b: 0, p: "Les ETC suivent le prix de l'or ; les pièces et lingots sont l'autre voie." }
    ]
  },
  {
    id: "immobilier", titre: "L'immobilier en Bourse", emoji: "🏢",
    texte: [
      "On peut investir dans l'immobilier sans acheter d'appartement. Les foncières (en France, les SIIC) sont des entreprises cotées qui possèdent des bureaux, des centres commerciaux ou des logements, et reversent une grande partie de leurs loyers en dividendes. Dans le simulateur, Mangrove Immo en est une.",
      "Les SCPI (« pierre-papier ») achètent aussi des immeubles et redistribuent les loyers, mais elles ne sont pas cotées en Bourse : leurs parts se revendent plus lentement, avec des frais d'entrée élevés.",
      "L'immobilier est sensible aux taux d'intérêt : quand les taux montent, les emprunts coûtent plus cher et la valeur des immeubles a tendance à baisser. C'est pourquoi les foncières ont beaucoup chuté lors des hausses de taux."
    ],
    retenir: ["Foncière cotée : immobilier en Bourse, gros dividendes.", "SCPI : immobilier collectif, non coté, moins liquide.", "Taux qui montent = mauvaise nouvelle pour l'immobilier."],
    cartes: [
      { r: "Foncière (SIIC)", v: "Entreprise cotée qui possède et loue des immeubles ; elle reverse une large part de ses loyers." },
      { r: "SCPI", v: "Société civile de placement immobilier : immobilier collectif, non coté en Bourse." }
    ],
    quiz: [
      { q: "Une foncière cotée gagne surtout de l'argent grâce…", c: ["aux loyers", "aux cryptos", "aux options"], b: 0, p: "Elle possède des immeubles et encaisse des loyers, qu'elle redistribue en partie." },
      { q: "Les SCPI sont-elles cotées en Bourse ?", c: ["Oui, comme une action", "Non, leurs parts se revendent hors Bourse", "Seulement le lundi"], b: 1, p: "Elles ne sont pas cotées : la revente peut prendre du temps." },
      { q: "Que fait souvent l'immobilier quand les taux d'intérêt montent ?", c: ["Il monte", "Il baisse", "Rien"], b: 1, p: "Crédit plus cher et placements concurrents plus rémunérés : la valeur des immeubles recule." }
    ]
  },
  {
    id: "macro", titre: "Inflation et banques centrales", emoji: "🏦",
    texte: [
      "L'inflation, c'est la hausse générale des prix : avec 3 % d'inflation, ce qui coûtait 100 € coûte 103 € un an plus tard. Votre argent qui dort perd donc du pouvoir d'achat. Un placement doit rapporter plus que l'inflation pour vraiment vous enrichir.",
      "Les banques centrales (la BCE pour la zone euro, la Fed aux États-Unis) fixent les taux directeurs. Pour freiner l'inflation, elles montent les taux : emprunter coûte plus cher, l'économie ralentit. Pour relancer l'économie, elles les baissent.",
      "Les marchés guettent chacune de leurs décisions. En général, des taux qui montent pèsent sur les actions (surtout de croissance) et sur les obligations déjà émises ; des taux qui baissent les soutiennent. Dans le simulateur, une actualité « les taux s'envolent » fait d'ailleurs tout plonger."
    ],
    retenir: ["Inflation = hausse des prix, perte de pouvoir d'achat.", "BCE et Fed montent les taux pour freiner l'inflation.", "Taux en hausse = pression sur les actions et les obligations."],
    cartes: [
      { r: "Inflation", v: "Hausse générale et durable des prix ; elle réduit le pouvoir d'achat de l'argent." },
      { r: "Taux directeur", v: "Taux fixé par la banque centrale, qui influence tous les taux d'emprunt de l'économie." },
      { r: "BCE", v: "Banque centrale européenne : elle fixe les taux directeurs de la zone euro." }
    ],
    quiz: [
      { q: "Avec 3 % d'inflation et un livret à 1 %, votre pouvoir d'achat…", c: ["augmente", "baisse", "ne bouge pas"], b: 1, p: "Les prix montent plus vite que votre placement : vous perdez environ 2 % de pouvoir d'achat." },
      { q: "Pour freiner l'inflation, une banque centrale…", c: ["baisse ses taux", "monte ses taux", "achète des cryptos"], b: 1, p: "Des taux plus hauts rendent le crédit plus cher et calment l'économie." },
      { q: "En général, des taux qui montent sont pour les actions…", c: ["une bonne nouvelle", "une mauvaise nouvelle", "sans effet"], b: 1, p: "Les entreprises empruntent plus cher et les placements sans risque deviennent plus attractifs." },
      { q: "Qui fixe les taux directeurs de la zone euro ?", c: ["La BCE", "La Bourse de Paris", "Le ministère de l'Économie"], b: 0, p: "La Banque centrale européenne, à Francfort." }
    ]
  },
  {
    id: "vie-action", titre: "La vie d'une action : IPO, split, rachat", emoji: "🔁",
    texte: [
      "L'introduction en Bourse (IPO) est le premier jour où une entreprise met ses actions en vente au public. Les premiers jours sont souvent très agités : le prix peut s'envoler ou décevoir.",
      "Une division d'action (split) découpe chaque action en plusieurs : un split « 1 pour 10 » transforme 1 action à 1 000 € en 10 actions à 100 €. Votre part de l'entreprise ne change pas, l'action est juste plus accessible. Ce n'est pas un cadeau.",
      "Un rachat d'actions, c'est quand l'entreprise utilise son argent pour racheter ses propres actions et les annuler. Il y a moins d'actions : chaque action restante représente un plus gros morceau des bénéfices. C'est une autre façon, avec le dividende, de rendre de l'argent aux actionnaires."
    ],
    retenir: ["IPO : entrée en Bourse, début souvent agité.", "Split : plus d'actions, moins chères, même valeur totale.", "Rachat d'actions : moins d'actions, plus de bénéfice par action."],
    cartes: [
      { r: "IPO", v: "Introduction en Bourse : première mise en vente des actions d'une entreprise au public." },
      { r: "Split (division)", v: "Découpage d'une action en plusieurs ; la valeur totale détenue ne change pas." },
      { r: "Rachat d'actions", v: "L'entreprise rachète ses propres actions, souvent pour les annuler, ce qui augmente le bénéfice par action." }
    ],
    quiz: [
      { q: "Vous avez 2 actions à 600 €. Après un split 1 pour 3, vous avez…", c: ["2 actions à 600 €", "6 actions à 200 €", "6 actions à 600 €"], b: 1, p: "Trois fois plus d'actions, trois fois moins chères : toujours 1 200 € au total." },
      { q: "Un split rend-il l'actionnaire plus riche ?", c: ["Oui, c'est un cadeau", "Non, la valeur totale ne change pas", "Oui, il double tout"], b: 1, p: "On découpe le même gâteau en plus de parts : il n'est pas plus gros." },
      { q: "Pourquoi une entreprise rachète-t-elle ses actions ?", c: ["Pour rendre de l'argent aux actionnaires", "Pour quitter la Bourse forcément", "Pour payer ses salariés"], b: 0, p: "Moins d'actions en circulation : chaque action restante pèse plus dans les bénéfices." },
      { q: "IPO veut dire…", c: ["introduction en Bourse", "impôt sur les plus-values", "indice des prix officiel"], b: 0, p: "Initial Public Offering : la première vente d'actions au public." }
    ]
  }
  ]
},
{
  id: "n7", nom: "Crypto Pro", emoji: "⛓️", sousTitre: "Tout comprendre de la crypto",
  lecons: [
  {
    id: "bitcoin", titre: "Le bitcoin en détail", emoji: "🟠",
    texte: [
      "Le bitcoin a été créé en 2009 par une personne (ou un groupe) qui signe Satoshi Nakamoto et dont on ne connaît toujours pas l'identité. Son idée : une monnaie qu'on peut s'envoyer de personne à personne, sans banque au milieu.",
      "Les nouveaux bitcoins sont créés par le « minage » : des ordinateurs très puissants résolvent un calcul, et le gagnant ajoute le bloc suivant à la blockchain et touche une récompense. C'est la « preuve de travail ». Elle sécurise le réseau, mais consomme beaucoup d'électricité.",
      "Tous les quatre ans environ, la récompense des mineurs est divisée par deux : c'est le « halving ». Il ralentit la création de bitcoins jusqu'au plafond de 21 millions, vers 2140. Cette rareté programmée explique pourquoi certains le voient comme de l'or numérique… mais elle ne garantit pas que le prix monte."
    ],
    retenir: ["Bitcoin : créé en 2009 par Satoshi Nakamoto (inconnu).", "Minage = preuve de travail : sécurise, mais consomme beaucoup d'énergie.", "Halving tous les 4 ans environ, plafond de 21 millions."],
    cartes: [
      { r: "Minage", v: "Travail de calcul qui ajoute des blocs à la blockchain du bitcoin, récompensé en nouveaux bitcoins." },
      { r: "Preuve de travail", v: "Méthode de sécurité où l'on prouve avoir fait un gros calcul pour valider un bloc." },
      { r: "Halving", v: "Division par deux de la récompense des mineurs, environ tous les quatre ans." },
      { r: "Satoshi", v: "Plus petite unité du bitcoin : un cent-millionième de bitcoin." }
    ],
    quiz: [
      { q: "Qui a créé le bitcoin ?", c: ["Une grande banque", "Satoshi Nakamoto, dont l'identité reste inconnue", "Le gouvernement américain"], b: 1, p: "Le créateur signe Satoshi Nakamoto ; personne ne sait qui c'est." },
      { q: "Que se passe-t-il lors d'un halving ?", c: ["Le prix est divisé par deux", "La récompense des mineurs est divisée par deux", "Le nombre de bitcoins double"], b: 1, p: "C'est la création de nouveaux bitcoins qui ralentit, pas le prix qui change mécaniquement." },
      { q: "Combien de bitcoins existeront au maximum ?", c: ["21 millions", "1 milliard", "Sans limite"], b: 0, p: "Le programme fixe un plafond de 21 millions." },
      { q: "Le principal reproche fait à la preuve de travail ?", c: ["Elle est trop lente à lire", "Elle consomme beaucoup d'électricité", "Elle est illégale"], b: 1, p: "Le minage mobilise d'énormes quantités d'énergie." }
    ]
  },
  {
    id: "ethereum", titre: "Ethereum, smart contracts et frais de gas", emoji: "💠",
    texte: [
      "Ethereum (2015) n'est pas seulement une monnaie : c'est un ordinateur mondial partagé. On peut y déposer des « smart contracts », des programmes qui s'exécutent tout seuls quand les conditions sont remplies (par exemple : « si Paul envoie 10, il reçoit tel jeton »). Sa monnaie s'appelle l'ether (ETH).",
      "Chaque opération coûte des frais, appelés « gas », payés en ether. Quand le réseau est encombré, le gas monte. C'est pour ça que sont nées les « couches 2 » (layer 2) : des réseaux construits au-dessus d'Ethereum qui regroupent les opérations pour les rendre plus rapides et moins chères.",
      "Depuis 2022, Ethereum utilise la « preuve d'enjeu » : au lieu de miner, des validateurs bloquent (« stakent ») leurs ethers pour avoir le droit de valider les blocs. Ça consomme beaucoup moins d'énergie que la preuve de travail."
    ],
    retenir: ["Ethereum = ordinateur mondial qui fait tourner des smart contracts.", "Gas = frais payés en ether ; ils montent quand le réseau est chargé.", "Couches 2 : plus rapide, moins cher ; preuve d'enjeu depuis 2022."],
    cartes: [
      { r: "Smart contract", v: "Programme déposé sur une blockchain qui s'exécute automatiquement selon des règles fixées." },
      { r: "Gas", v: "Frais de transaction sur Ethereum, payés en ether." },
      { r: "Couche 2 (layer 2)", v: "Réseau construit au-dessus d'une blockchain pour la rendre plus rapide et moins chère." },
      { r: "Preuve d'enjeu", v: "Méthode de validation où l'on bloque ses cryptos pour avoir le droit de valider des blocs." }
    ],
    quiz: [
      { q: "Un smart contract, c'est…", c: ["un contrat papier signé chez le notaire", "un programme qui s'exécute tout seul sur la blockchain", "une assurance"], b: 1, p: "Il applique automatiquement des règles écrites dans son code." },
      { q: "Les frais de gas augmentent quand…", c: ["le réseau est encombré", "il fait froid", "le bitcoin baisse forcément"], b: 0, p: "Plus il y a de demandes, plus les utilisateurs paient cher pour passer en premier." },
      { q: "À quoi sert une couche 2 ?", c: ["À rendre les transactions plus rapides et moins chères", "À créer des bitcoins", "À payer des impôts"], b: 0, p: "Elle regroupe les opérations au-dessus du réseau principal." },
      { q: "La preuve d'enjeu consomme…", c: ["beaucoup plus d'énergie que le minage", "beaucoup moins d'énergie que le minage", "autant"], b: 1, p: "Pas de calculs géants : on bloque des cryptos à la place." }
    ]
  },
  {
    id: "familles-crypto", titre: "Les grandes familles de cryptos", emoji: "🗃️",
    texte: [
      "Il existe des milliers de cryptos, mais on peut les ranger en familles. Les blockchains de base (« couche 1 ») : bitcoin, Ethereum, Solana… Les couches 2, construites au-dessus. Les stablecoins (USDT, USDC, EURC), qui visent une valeur fixe. Les jetons de plateformes d'échange (comme le BNB).",
      "Viennent ensuite les jetons de la finance décentralisée (DeFi), comme Uniswap ou Aave ; les oracles (comme Chainlink), qui apportent des données du monde réel ; les jetons de jeux vidéo et de NFT ; les « RWA », qui représentent des actifs réels (obligations, immobilier) sur une blockchain ; et les memecoins (dogecoin…), nés de blagues.",
      "Le simulateur a une crypto inventée pour chaque famille : JungleCoin joue le rôle du bitcoin, Lianeum celui d'Ethereum, Guépard Chain celui de Solana, Pontoon celui d'une couche 2 comme Arbitrum ou Polygon, ColibriPay celui de XRP, Toucan Token celui du BNB, Mangue Swap celui d'Uniswap, Hibou Oracle celui de Chainlink, Jungle Arena celui d'un jeton de jeu vidéo, SingeCoin celui du dogecoin, et Jungle Dollar et Jungle Euro ceux de l'USDC et de l'EURC. En général, plus on s'éloigne du bitcoin, plus c'est risqué."
    ],
    retenir: ["Couche 1, couche 2, stablecoins, jetons de plateforme.", "DeFi, oracles, jeux/NFT, actifs réels (RWA), memecoins.", "En général, plus c'est petit et récent, plus c'est risqué."],
    cartes: [
      { r: "Couche 1 (layer 1)", v: "Blockchain de base, qui fonctionne seule : bitcoin, Ethereum, Solana…" },
      { r: "Memecoin", v: "Crypto née d'une blague ou d'un mème, sans vrai projet derrière (ex. : dogecoin)." },
      { r: "Oracle", v: "Service qui apporte aux blockchains des données du monde réel (prix, météo…)." },
      { r: "RWA", v: "Real World Assets : actifs du monde réel (obligations, immobilier…) représentés par des jetons sur une blockchain." }
    ],
    quiz: [
      { q: "Le dogecoin est un exemple de…", c: ["stablecoin", "memecoin", "oracle"], b: 1, p: "Il est né d'une blague autour d'un chien Shiba." },
      { q: "À quoi sert un oracle ?", c: ["À prédire l'avenir", "À apporter des données du monde réel aux blockchains", "À miner des bitcoins"], b: 1, p: "Les smart contracts ont besoin d'infos extérieures, comme un prix : c'est le rôle des oracles." },
      { q: "L'USDC est…", c: ["un stablecoin", "un memecoin", "une couche 2"], b: 0, p: "Il vise à valoir 1 dollar." },
      { q: "En général, une petite crypto récente est…", c: ["moins risquée que le bitcoin", "plus risquée que le bitcoin", "sans risque"], b: 1, p: "Moins d'échanges, moins d'historique : les variations sont plus violentes et le risque de disparition plus grand." }
    ]
  },
  {
    id: "wallets", titre: "Les portefeuilles (wallets) et les clés", emoji: "👛",
    texte: [
      "Un portefeuille crypto (wallet) ne contient pas vraiment des cryptos : elles restent sur la blockchain. Il contient les clés qui permettent de les dépenser. La clé publique (ou adresse) se partage pour recevoir ; la clé privée, jamais.",
      "Si vos cryptos sont sur une plateforme, c'est elle qui garde les clés (portefeuille « custodial ») : pratique, mais si la plateforme fait faillite ou se fait pirater, vous pouvez tout perdre. Les connaisseurs disent : « pas tes clés, pas tes cryptos ».",
      "Un portefeuille chaud est connecté à Internet (appli, extension de navigateur) ; un portefeuille froid est hors ligne (clé matérielle). Avec un portefeuille à vous, la phrase de récupération (12 ou 24 mots) est la seule façon de tout retrouver si vous perdez l'appareil. Perdue = cryptos perdues pour toujours. Volée = cryptos volées."
    ],
    retenir: ["Le wallet garde les clés, pas les cryptos.", "Adresse publique : on la donne. Clé privée et phrase secrète : jamais.", "Plateforme = elle garde les clés ; wallet froid = hors ligne, plus sûr."],
    cartes: [
      { r: "Clé privée", v: "Code secret qui permet de dépenser les cryptos d'une adresse. Qui l'a, possède les cryptos." },
      { r: "Adresse (clé publique)", v: "Identifiant qu'on peut partager pour recevoir des cryptos." },
      { r: "Portefeuille froid", v: "Wallet hors ligne (souvent une clé matérielle), plus difficile à pirater." },
      { r: "Custodial", v: "Quand une plateforme garde vos clés pour vous." }
    ],
    quiz: [
      { q: "Que contient vraiment un wallet ?", c: ["Les cryptos elles-mêmes", "Les clés qui permettent de les utiliser", "Des euros"], b: 1, p: "Les cryptos restent sur la blockchain ; le wallet garde les clés." },
      { q: "Que peut-on partager sans danger ?", c: ["Sa clé privée", "Sa phrase de récupération", "Son adresse publique"], b: 2, p: "L'adresse sert à recevoir. La clé privée et la phrase secrète donnent tout pouvoir." },
      { q: "« Pas tes clés, pas tes cryptos » veut dire…", c: ["si une plateforme garde tes clés, tu dépends d'elle", "il faut acheter des clés", "les cryptos n'existent pas"], b: 0, p: "En cas de faillite ou de piratage de la plateforme, vos cryptos peuvent disparaître." },
      { q: "Un portefeuille froid est…", c: ["stocké au congélateur", "hors ligne, donc plus difficile à pirater", "plus rapide pour trader"], b: 1, p: "Sans connexion permanente, les pirates ont beaucoup plus de mal à l'atteindre." }
    ]
  },
  {
    id: "acheter-crypto", titre: "Acheter des cryptos : frais, spread et DCA", emoji: "🛒",
    texte: [
      "Sur une plateforme, le prix affiché n'est pas tout. Il y a les frais de transaction, le « spread » (l'écart entre le prix d'achat et le prix de vente), et parfois des frais de retrait. Sur les petites cryptos, le spread peut être important. Les applis « achat facile » cachent souvent leurs frais dans le prix.",
      "Quand peu de gens échangent une crypto (faible liquidité), un gros ordre fait bouger le prix : on achète plus cher que prévu. C'est le « slippage ». Avec des ordres à cours limité, comme vu au niveau 3, on fixe le prix maximum qu'on accepte.",
      "Pour éviter de tout acheter au plus haut, beaucoup investissent la même somme à intervalles réguliers, par exemple 50 € par mois : c'est le DCA (« dollar cost averaging »), ou investissement programmé. On achète plus d'unités quand c'est bas, moins quand c'est haut, sans chercher le bon moment."
    ],
    retenir: ["Regarder frais, spread et frais de retrait, pas seulement le prix.", "Faible liquidité = slippage : préférer les ordres à cours limité.", "DCA : même somme à intervalles réguliers, sans chercher le bon moment."],
    cartes: [
      { r: "Spread", v: "Écart entre le prix auquel on peut acheter et celui auquel on peut vendre." },
      { r: "Slippage", v: "Différence entre le prix attendu et le prix réellement obtenu, quand le marché bouge ou manque d'acheteurs/vendeurs." },
      { r: "DCA", v: "Investir la même somme à intervalles réguliers, quel que soit le prix." },
      { r: "Liquidité", v: "Facilité à acheter ou vendre un actif rapidement sans faire bouger son prix." }
    ],
    quiz: [
      { q: "Le spread, c'est…", c: ["l'écart entre prix d'achat et prix de vente", "le nom d'une crypto", "un impôt"], b: 0, p: "Plus il est grand, plus on perd en achetant puis revendant aussitôt." },
      { q: "Avec le DCA, on…", c: ["achète tout d'un coup au meilleur moment", "investit la même somme régulièrement", "vend tous les mois"], b: 1, p: "On lisse le prix d'achat sans essayer de deviner le point bas." },
      { q: "Pourquoi le slippage arrive-t-il surtout sur les petites cryptos ?", c: ["Elles manquent de liquidité", "Elles sont gratuites", "Elles ne bougent jamais"], b: 0, p: "Peu d'ordres en face : un gros achat fait monter le prix." },
      { q: "Comment éviter de payer bien plus cher que prévu ?", c: ["Ordre au marché à minuit", "Ordre à cours limité", "Acheter en panique"], b: 1, p: "L'ordre limite fixe le prix maximum accepté." }
    ]
  },
  {
    id: "defi", titre: "La DeFi : finance décentralisée et staking", emoji: "🏗️",
    texte: [
      "La DeFi (finance décentralisée) propose des services financiers sans banque : échanger des cryptos (DEX comme Uniswap), prêter et emprunter (Aave), placer pour toucher un rendement. Tout passe par des smart contracts.",
      "Le « staking » consiste à bloquer ses cryptos pour aider à sécuriser un réseau en preuve d'enjeu, en échange d'une récompense. Les « pools de liquidité » rémunèrent ceux qui déposent deux cryptos pour permettre les échanges, mais on peut y perdre si les prix bougent beaucoup (« perte impermanente »).",
      "Les risques sont nombreux : bug dans le code, piratage (des milliards ont déjà été volés), « rug pull » (les créateurs partent avec la caisse), rendements affichés irréalistes. Un rendement très élevé est presque toujours le signe d'un risque très élevé."
    ],
    retenir: ["DeFi : échanger, prêter, placer sans banque, via des smart contracts.", "Staking : bloquer ses cryptos contre une récompense.", "Risques : bugs, piratages, rug pulls ; gros rendement = gros risque."],
    cartes: [
      { r: "DeFi", v: "Finance décentralisée : services financiers rendus par des smart contracts, sans banque." },
      { r: "DEX", v: "Échange décentralisé : plateforme où l'on échange des cryptos directement entre utilisateurs." },
      { r: "Staking", v: "Bloquer ses cryptos pour participer à la validation d'un réseau, contre une récompense." },
      { r: "Rug pull", v: "Arnaque où les créateurs d'un projet partent avec l'argent des investisseurs." }
    ],
    quiz: [
      { q: "Dans la DeFi, qui remplace la banque ?", c: ["Des smart contracts", "La Poste", "Personne, rien ne marche"], b: 0, p: "Les règles sont écrites dans des programmes sur la blockchain." },
      { q: "Le staking, c'est…", c: ["vendre ses cryptos", "bloquer ses cryptos contre une récompense", "acheter à crédit"], b: 1, p: "On aide à sécuriser un réseau en preuve d'enjeu." },
      { q: "Un site promet 300 % de rendement par an. Votre réaction ?", c: ["Je mets tout", "C'est le signe d'un risque énorme, voire d'une arnaque", "C'est normal en DeFi"], b: 1, p: "Un rendement irréaliste cache presque toujours un risque majeur." },
      { q: "Un rug pull, c'est quand…", c: ["le prix monte très vite", "les créateurs partent avec l'argent", "on gagne un tapis"], b: 1, p: "Le projet est abandonné et la caisse vidée par ses créateurs." }
    ]
  },
  {
    id: "nft", titre: "NFT, jeux et tokens", emoji: "🖼️",
    texte: [
      "Un NFT (jeton non fongible) est un jeton unique sur une blockchain, qui prouve qu'on possède un objet numérique : une image, un objet de jeu vidéo, un billet de concert… « Non fongible » veut dire qu'il n'est pas interchangeable, contrairement à un euro ou à un bitcoin.",
      "En 2021, certains NFT d'images se sont vendus des millions, puis le marché s'est effondré : beaucoup ne valent presque plus rien. Posséder le NFT ne donne pas forcément les droits d'auteur sur l'image.",
      "Les jeux « play to earn » paient les joueurs en jetons. Leur valeur dépend du nombre de nouveaux joueurs : quand l'intérêt retombe, le jeton s'écroule. Dans le simulateur, Jungle Arena montre bien ce genre de montagnes russes."
    ],
    retenir: ["NFT = jeton unique qui prouve la possession d'un objet numérique.", "Le marché des NFT a monté puis s'est effondré.", "Jetons de jeux : leur valeur dépend de l'intérêt des joueurs."],
    cartes: [
      { r: "NFT", v: "Jeton non fongible : jeton unique qui représente la propriété d'un objet numérique." },
      { r: "Fongible", v: "Interchangeable : un euro vaut un autre euro. Un NFT, lui, est unique." }
    ],
    quiz: [
      { q: "« Non fongible » signifie…", c: ["unique, pas interchangeable", "gratuit", "impossible à vendre"], b: 0, p: "Chaque NFT est différent, contrairement à une pièce de 1 €." },
      { q: "Acheter le NFT d'une image donne automatiquement…", c: ["les droits d'auteur", "pas forcément les droits d'auteur", "la propriété de l'artiste"], b: 1, p: "On possède le jeton, pas toujours les droits sur l'œuvre." },
      { q: "De quoi dépend surtout la valeur d'un jeton de jeu ?", c: ["De l'intérêt des joueurs", "Des taux de la BCE", "Du prix du pétrole"], b: 0, p: "Sans nouveaux joueurs, la demande disparaît et le jeton chute." }
    ]
  },
  {
    id: "cycles-crypto", titre: "Capitalisation, dominance et cycles", emoji: "🌀",
    texte: [
      "La capitalisation d'une crypto = son prix × le nombre d'unités en circulation. C'est elle qui dit sa vraie taille, pas le prix d'une unité : une crypto à 0,01 € peut valoir plus au total qu'une crypto à 1 000 €. Méfiez-vous de « elle ne coûte que quelques centimes, elle peut faire ×100 ».",
      "La « dominance du bitcoin » est sa part dans la capitalisation totale du marché crypto. Quand les investisseurs ont peur, ils reviennent souvent vers le bitcoin et les stablecoins ; quand ils sont euphoriques, l'argent part vers les petites cryptos.",
      "Le marché crypto a connu plusieurs grands cycles : une forte hausse (« bull run ») suivie d'une chute de 70 % ou plus (« bear market »). Les émotions dominent : FOMO (la peur de rater le train) à la hausse, FUD (peur, incertitude, doute) à la baisse. Personne ne sait prévoir le prochain cycle."
    ],
    retenir: ["Capitalisation = prix × nombre d'unités : c'est la vraie taille.", "Dominance du bitcoin = sa part du marché crypto.", "Cycles violents : bull run puis chute de 70 % ou plus."],
    cartes: [
      { r: "Capitalisation", v: "Valeur totale : prix d'une unité × nombre d'unités en circulation." },
      { r: "Dominance du bitcoin", v: "Part du bitcoin dans la capitalisation totale des cryptos." },
      { r: "FOMO", v: "Fear of missing out : peur de rater une hausse, qui pousse à acheter trop tard." },
      { r: "FUD", v: "Fear, uncertainty, doubt : peur et doute qui poussent à vendre." },
      { r: "Bull run / bear market", v: "Période de forte hausse / période de forte baisse prolongée." }
    ],
    quiz: [
      { q: "Une crypto à 0,01 € est-elle forcément « petite » ?", c: ["Oui, toujours", "Non, il faut regarder la capitalisation", "Oui, sinon elle coûterait plus"], b: 1, p: "S'il existe des centaines de milliards d'unités, sa valeur totale peut être énorme." },
      { q: "La capitalisation se calcule…", c: ["prix × nombre d'unités", "prix ÷ 2", "nombre d'acheteurs"], b: 0, p: "C'est la valeur totale de toutes les unités." },
      { q: "Le FOMO pousse à…", c: ["acheter trop tard, par peur de rater", "vendre au meilleur moment", "ne rien faire"], b: 0, p: "On achète parce que tout le monde achète, souvent près du sommet." },
      { q: "Après un grand bull run, le marché crypto a déjà chuté de…", c: ["2 %", "70 % ou plus", "jamais"], b: 1, p: "Les marchés baissiers crypto sont très profonds." }
    ]
  },
  {
    id: "fisc-crypto", titre: "La fiscalité des cryptos (France)", emoji: "🧾",
    texte: [
      "En France, pour un particulier, on est imposé quand on vend des cryptos contre des euros (ou qu'on paie un bien avec), et qu'on fait une plus-value. Le taux est la « flat tax », autour de 30 % (à vérifier chaque année, il peut changer). Échanger une crypto contre une autre crypto n'est en principe pas imposable sur le moment.",
      "Si le total de vos ventes de l'année ne dépasse pas 305 €, vous êtes exonéré. Le calcul se fait avec le formulaire 2086, et il faut aussi déclarer ses comptes ouverts sur des plateformes à l'étranger (formulaire 3916-bis), même vides ou peu utilisés : l'oublier coûte une amende.",
      "Ce résumé est simplifié et concerne l'investisseur particulier occasionnel. Les règles changent souvent : pour votre situation, vérifiez sur impots.gouv.fr ou auprès d'un professionnel."
    ],
    retenir: ["Imposé à la vente contre des euros, s'il y a plus-value.", "Crypto contre crypto : pas imposable sur le moment (en principe).", "Moins de 305 € de ventes par an : exonéré ; déclarer ses comptes étrangers."],
    cartes: [
      { r: "Fait générateur (crypto)", v: "Moment où l'impôt est dû : vente contre des euros ou paiement d'un bien avec des cryptos." },
      { r: "Formulaire 3916-bis", v: "Formulaire pour déclarer ses comptes de cryptoactifs ouverts à l'étranger." }
    ],
    quiz: [
      { q: "Vous échangez du bitcoin contre de l'ether, sans repasser en euros. En principe…", c: ["vous payez l'impôt tout de suite", "ce n'est pas imposable sur le moment", "c'est interdit"], b: 1, p: "L'impôt arrive quand on repasse en euros (ou qu'on achète un bien)." },
      { q: "En dessous de quel total de ventes par an est-on exonéré ?", c: ["305 €", "3 000 €", "30 000 €"], b: 0, p: "Si le total des cessions de l'année ne dépasse pas 305 €, pas d'impôt." },
      { q: "Faut-il déclarer un compte sur une plateforme étrangère ?", c: ["Non, jamais", "Oui, avec le formulaire 3916-bis", "Seulement s'il est plein"], b: 1, p: "Même peu utilisé, il doit être déclaré." }
    ]
  },
  {
    id: "arnaques-crypto", titre: "Pump and dump, phishing et faux airdrops", emoji: "🎣",
    texte: [
      "Le « pump and dump » : un groupe fait monter artificiellement une petite crypto (pump) en créant le buzz sur les réseaux, puis revend tout d'un coup au sommet (dump). Ceux qui ont acheté sur la promesse se retrouvent avec une crypto qui s'effondre.",
      "Le phishing (hameçonnage) imite un vrai site ou une vraie appli pour voler vos identifiants ou votre phrase secrète. Les faux « airdrops » (cadeaux de jetons gratuits) vous demandent de connecter votre wallet à un site piégé qui vide le portefeuille.",
      "Autres classiques : les faux influenceurs et faux comptes de célébrités, les « investissements » promis par une rencontre en ligne, les chaînes de parrainage où les anciens sont payés avec l'argent des nouveaux (pyramide de Ponzi). Réflexe : ralentir, vérifier l'adresse du site, ne jamais signer ce qu'on ne comprend pas, et signaler sur la plateforme de l'AMF."
    ],
    retenir: ["Pump and dump : buzz artificiel puis revente massive.", "Phishing et faux airdrops : ne jamais connecter son wallet à un site douteux.", "Ponzi : les anciens payés par les nouveaux, jusqu'à l'effondrement."],
    cartes: [
      { r: "Pump and dump", v: "Manipulation : faire monter un actif par le buzz puis tout revendre au sommet." },
      { r: "Phishing", v: "Faux site ou faux message qui imite un vrai pour voler des identifiants ou une phrase secrète." },
      { r: "Airdrop", v: "Distribution gratuite de jetons ; les faux airdrops servent à vider les portefeuilles." },
      { r: "Pyramide de Ponzi", v: "Escroquerie qui paie les anciens investisseurs avec l'argent des nouveaux." }
    ],
    quiz: [
      { q: "Un groupe Telegram annonce « on fait monter ce jeton à 18 h ». C'est…", c: ["une bonne affaire", "un pump and dump", "une analyse sérieuse"], b: 1, p: "Les organisateurs revendent au sommet ; les derniers arrivés perdent." },
      { q: "Un site vous offre des jetons gratuits si vous connectez votre wallet et signez. Risque ?", c: ["Aucun", "Que le wallet soit vidé", "Recevoir trop de jetons"], b: 1, p: "C'est la technique des faux airdrops." },
      { q: "Dans une pyramide de Ponzi, les gains des premiers viennent…", c: ["de vrais bénéfices", "de l'argent des nouveaux participants", "de la BCE"], b: 1, p: "Quand les nouveaux arrivent moins vite, tout s'effondre." },
      { q: "Le bon réflexe face à une offre crypto trop belle ?", c: ["Se dépêcher", "Ralentir, vérifier, ne rien signer", "Donner sa phrase secrète pour vérifier"], b: 1, p: "Les arnaques jouent sur l'urgence. Prendre son temps protège." }
    ]
  }
  ]
},
{
  id: "n8", nom: "Légende", emoji: "👑", sousTitre: "La Bourse comme les pros",
  lecons: [
  {
    id: "indices-monde", titre: "Les grandes Bourses et indices du monde", emoji: "🗺️",
    texte: [
      "En France, l'indice phare est le CAC 40 : les 40 plus grosses entreprises cotées à Paris. Le SBF 120 en compte 120. En Europe, l'Euro Stoxx 50 réunit 50 géants de la zone euro ; l'Allemagne a le DAX, le Royaume-Uni le FTSE 100.",
      "Aux États-Unis, le S&P 500 suit 500 grandes entreprises : c'est la référence mondiale. Le Dow Jones n'en compte que 30, et le Nasdaq est rempli de valeurs technologiques. Au Japon, c'est le Nikkei 225. L'indice MSCI World regroupe environ 1 500 entreprises de pays développés : beaucoup d'ETF « monde » le copient.",
      "Les Bourses n'ouvrent pas aux mêmes heures : Tokyo ouvre pendant la nuit en France, Paris de 9 h à 17 h 30, New York à partir de 15 h 30 (heure de Paris). C'est pour ça que l'ouverture à Paris réagit souvent à ce qui s'est passé en Asie et à New York la veille."
    ],
    retenir: ["France : CAC 40. Europe : Euro Stoxx 50. Allemagne : DAX.", "États-Unis : S&P 500, Dow Jones, Nasdaq. Monde : MSCI World.", "Les Bourses s'enchaînent : Asie, Europe, puis New York."],
    cartes: [
      { r: "CAC 40", v: "Indice des 40 plus grosses entreprises cotées à la Bourse de Paris." },
      { r: "S&P 500", v: "Indice de 500 grandes entreprises américaines, référence mondiale." },
      { r: "MSCI World", v: "Indice d'environ 1 500 grandes entreprises de pays développés, copié par beaucoup d'ETF « monde »." },
      { r: "Nasdaq", v: "Bourse américaine et indice très chargé en valeurs technologiques." }
    ],
    quiz: [
      { q: "Combien d'entreprises dans le CAC 40 ?", c: ["40", "100", "500"], b: 0, p: "Les 40 plus grosses capitalisations de la Bourse de Paris." },
      { q: "Quel indice regroupe environ 1 500 entreprises de pays développés ?", c: ["Le Dow Jones", "Le MSCI World", "Le Nikkei"], b: 1, p: "C'est pour ça qu'on parle d'ETF « monde »." },
      { q: "À quelle heure (heure de Paris) ouvre la Bourse de New York ?", c: ["9 h", "15 h 30", "22 h"], b: 1, p: "New York ouvre à 9 h 30 heure locale, soit 15 h 30 à Paris en général." },
      { q: "Quel indice est rempli de valeurs technologiques ?", c: ["Le Nasdaq", "Le FTSE 100", "Le CAC 40"], b: 0, p: "Apple, Microsoft, Nvidia… y pèsent très lourd." }
    ]
  },
  {
    id: "carnet", titre: "Le carnet d'ordres : qui achète, qui vend", emoji: "📒",
    texte: [
      "Derrière chaque prix, il y a un carnet d'ordres : la liste des acheteurs (avec le prix qu'ils proposent, le « bid ») et des vendeurs (avec le prix qu'ils demandent, l'« ask »). Une transaction a lieu quand un acheteur et un vendeur sont d'accord. L'écart entre le meilleur bid et le meilleur ask, c'est le spread.",
      "À l'ouverture et à la clôture, la Bourse de Paris fait un « fixing » : elle rassemble tous les ordres et calcule un prix unique qui permet d'échanger le plus de titres. Entre les deux, les échanges sont continus.",
      "Si une action bouge trop vite, la Bourse peut la « réserver » ou la suspendre quelques minutes pour calmer le jeu. Une entreprise peut aussi être suspendue avant une annonce importante, pour que tout le monde reçoive l'info en même temps."
    ],
    retenir: ["Carnet d'ordres : bid (acheteurs) et ask (vendeurs).", "Fixing à l'ouverture et à la clôture.", "Suspension possible si le prix s'emballe ou avant une annonce."],
    cartes: [
      { r: "Bid", v: "Meilleur prix proposé par un acheteur dans le carnet d'ordres." },
      { r: "Ask", v: "Meilleur prix demandé par un vendeur dans le carnet d'ordres." },
      { r: "Fixing", v: "Calcul d'un prix unique d'équilibre à partir de tous les ordres, à l'ouverture et à la clôture." }
    ],
    quiz: [
      { q: "Le bid, c'est…", c: ["le prix demandé par les vendeurs", "le prix proposé par les acheteurs", "le prix d'hier"], b: 1, p: "Bid = offre d'achat ; ask = demande des vendeurs." },
      { q: "Qu'est-ce que le fixing ?", c: ["Un prix unique calculé avec tous les ordres", "Une réparation", "Un dividende"], b: 0, p: "Il a lieu à l'ouverture et à la clôture à Paris." },
      { q: "Pourquoi suspendre une action avant une grosse annonce ?", c: ["Pour que tout le monde reçoive l'info en même temps", "Pour la punir", "Pour baisser son prix"], b: 0, p: "C'est une question d'égalité entre investisseurs." }
    ]
  },
  {
    id: "indicateurs", titre: "RSI, MACD et bandes de Bollinger", emoji: "📐",
    texte: [
      "Le RSI (indice de force relative) va de 0 à 100. Au-dessus de 70, on dit l'action « surachetée » (elle a beaucoup monté, elle pourrait souffler) ; en dessous de 30, « survendue ». Ce n'est pas un signal magique : une action peut rester surachetée longtemps.",
      "Le MACD compare deux moyennes mobiles (une rapide, une lente). Quand la rapide passe au-dessus de la lente, certains y voient un signal d'achat ; en dessous, de vente. C'est une version plus fine du croisement de moyennes vu au niveau 2.",
      "Les bandes de Bollinger entourent le prix d'une bande qui s'élargit quand la volatilité augmente et se resserre quand le marché se calme. Tous ces indicateurs regardent le passé : utilisez-les pour mieux lire un graphique, jamais comme une boule de cristal."
    ],
    retenir: ["RSI > 70 : suracheté ; < 30 : survendu.", "MACD : croisement de deux moyennes mobiles.", "Bollinger : bande qui mesure la volatilité. Aucun indicateur ne prédit l'avenir."],
    cartes: [
      { r: "RSI", v: "Indicateur de 0 à 100 : au-dessus de 70, suracheté ; en dessous de 30, survendu." },
      { r: "MACD", v: "Indicateur basé sur l'écart entre deux moyennes mobiles, rapide et lente." },
      { r: "Bandes de Bollinger", v: "Bande autour du prix qui s'élargit quand la volatilité monte." }
    ],
    quiz: [
      { q: "Un RSI à 82 indique une action…", c: ["survendue", "surachetée", "suspendue"], b: 1, p: "Au-dessus de 70, elle a beaucoup monté récemment." },
      { q: "Les bandes de Bollinger s'élargissent quand…", c: ["la volatilité augmente", "le dividende baisse", "la Bourse ferme"], b: 0, p: "Plus le prix s'agite, plus la bande est large." },
      { q: "Un indicateur technique permet de…", c: ["prédire l'avenir à coup sûr", "mieux lire le passé et le présent du graphique", "éviter tout risque"], b: 1, p: "Ils sont calculés sur les prix passés : utiles, jamais infaillibles." }
    ]
  },
  {
    id: "styles", titre: "Trader ou investir : les styles", emoji: "⏱️",
    texte: [
      "Le scalping enchaîne des dizaines d'opérations de quelques secondes ou minutes. Le day trading ouvre et ferme ses positions dans la journée. Le swing trading garde ses positions quelques jours à quelques semaines. Ces styles demandent du temps, de la discipline, et les frais s'accumulent vite.",
      "L'investissement de long terme achète des entreprises (ou des ETF) pour des années, en touchant les dividendes et en laissant jouer les intérêts composés. La gestion passive se contente d'un ou deux ETF larges, achetés régulièrement.",
      "Les études montrent que la grande majorité des particuliers qui font du day trading perdent de l'argent sur la durée, et que peu de gérants professionnels battent leur indice sur 10 ans. Il n'y a pas de honte à choisir la méthode la plus simple."
    ],
    retenir: ["Scalping, day trading, swing : du très court au court terme.", "Long terme et gestion passive : simple, peu de frais.", "La plupart des day traders particuliers perdent de l'argent."],
    cartes: [
      { r: "Day trading", v: "Ouvrir et fermer ses positions dans la même journée." },
      { r: "Swing trading", v: "Garder ses positions de quelques jours à quelques semaines pour profiter d'un mouvement." },
      { r: "Scalping", v: "Enchaîner de très nombreuses opérations de quelques secondes ou minutes." },
      { r: "Gestion passive", v: "Suivre le marché avec des ETF au lieu d'essayer de le battre." }
    ],
    quiz: [
      { q: "Garder une position trois semaines, c'est plutôt…", c: ["du scalping", "du swing trading", "du day trading"], b: 1, p: "Quelques jours à quelques semaines : swing trading." },
      { q: "Ce qui pèse le plus sur un trader très actif ?", c: ["Les frais qui s'accumulent", "Le manque d'opérations", "Les dividendes"], b: 0, p: "Chaque aller-retour coûte des frais et du spread." },
      { q: "Sur 10 ans, combien de gérants pros battent leur indice ?", c: ["Presque tous", "Une minorité", "Exactement la moitié"], b: 1, p: "C'est pourquoi la gestion passive par ETF est si populaire." }
    ]
  },
  {
    id: "fonds", titre: "Fonds, OPCVM et frais courants", emoji: "🧺",
    texte: [
      "Un fonds (OPCVM en France) rassemble l'argent de nombreux épargnants pour l'investir dans des dizaines ou centaines de titres. Un fonds « actif » a un gérant qui choisit les titres ; un fonds « passif » (comme un ETF) copie un indice.",
      "Les frais courants (TER) sont prélevés chaque année sur l'argent investi. Un ETF coûte souvent entre 0,05 % et 0,5 % par an, un fonds actif souvent 1,5 % à 2 %, parfois plus avec des frais d'entrée. Sur 20 ans, cette différence peut représenter une grosse partie des gains.",
      "Un ETF « capitalisant » réinvestit automatiquement les dividendes ; un ETF « distribuant » les verse. Un ETF à réplication physique achète vraiment les actions de l'indice ; un ETF synthétique utilise un contrat avec une banque pour obtenir la même performance."
    ],
    retenir: ["Fonds actif : un gérant choisit. Passif (ETF) : copie un indice.", "Frais courants (TER) : quelques dixièmes de % pour un ETF, 1,5–2 % pour un fonds actif.", "Capitalisant = dividendes réinvestis ; distribuant = versés."],
    cartes: [
      { r: "OPCVM", v: "Organisme de placement collectif : fonds qui investit l'argent de nombreux épargnants." },
      { r: "Frais courants (TER)", v: "Frais annuels prélevés par un fonds ou un ETF, en % de l'argent investi." },
      { r: "ETF capitalisant", v: "ETF qui réinvestit automatiquement les dividendes au lieu de les verser." }
    ],
    quiz: [
      { q: "Un ETF capitalisant…", c: ["verse les dividendes", "réinvestit les dividendes", "n'a pas de dividendes"], b: 1, p: "Ils restent dans l'ETF et font grossir sa valeur." },
      { q: "Des frais de 2 % par an au lieu de 0,2 %, sur 20 ans…", c: ["ça ne change rien", "ça peut coûter une grosse partie des gains", "ça rapporte plus"], b: 1, p: "Les frais se composent comme les intérêts, mais contre vous." },
      { q: "Un fonds passif…", c: ["copie un indice", "est géré par un devin", "ne contient qu'une action"], b: 0, p: "Il ne cherche pas à battre le marché, seulement à le suivre." }
    ]
  },
  {
    id: "bilan", titre: "Lire les comptes : marge, dette, cash-flow", emoji: "📊",
    texte: [
      "Au-delà du chiffre d'affaires et du bénéfice (niveau 4), les investisseurs regardent la marge : quelle part de chaque euro vendu reste en bénéfice. Une marge de 20 % signifie que sur 100 € de ventes, 20 € restent après les coûts.",
      "La dette compte aussi : une entreprise très endettée souffre quand les taux montent ou quand les ventes baissent. On compare souvent la dette au bénéfice d'exploitation : plus le rapport est élevé, plus c'est fragile.",
      "Le « cash-flow libre » est l'argent réellement encaissé après les investissements. Une entreprise peut afficher un bénéfice mais manquer de trésorerie. Le ROE (rentabilité des capitaux propres) mesure ce que l'entreprise gagne avec l'argent de ses actionnaires."
    ],
    retenir: ["Marge = part des ventes qui reste en bénéfice.", "Trop de dette = fragilité quand les taux montent.", "Cash-flow libre = argent vraiment encaissé ; ROE = rentabilité pour l'actionnaire."],
    cartes: [
      { r: "Marge nette", v: "Bénéfice net ÷ chiffre d'affaires : la part de chaque euro vendu qui reste en bénéfice." },
      { r: "Cash-flow libre", v: "Argent réellement encaissé par l'entreprise après ses investissements." },
      { r: "ROE", v: "Rentabilité des capitaux propres : bénéfice ÷ argent apporté par les actionnaires." }
    ],
    quiz: [
      { q: "100 € de ventes, 15 € de bénéfice net : la marge nette est de…", c: ["15 %", "85 %", "115 %"], b: 0, p: "15 ÷ 100 = 15 %." },
      { q: "Une entreprise très endettée souffre surtout quand…", c: ["les taux montent", "il fait beau", "son action monte"], b: 0, p: "Ses intérêts à payer augmentent." },
      { q: "Peut-on avoir un bénéfice et manquer d'argent en caisse ?", c: ["Non, jamais", "Oui, c'est pourquoi on regarde le cash-flow", "Seulement le dimanche"], b: 1, p: "Le bénéfice comptable n'est pas toujours de l'argent encaissé." }
    ]
  },
  {
    id: "calendrier", titre: "Résultats, assemblées et date de détachement", emoji: "📅",
    texte: [
      "Les entreprises cotées publient leurs résultats régulièrement (chaque trimestre ou semestre). Les analystes publient avant une estimation moyenne, le « consensus ». Ce qui fait bouger le prix, ce n'est pas le résultat seul, c'est l'écart avec ce qui était attendu.",
      "L'assemblée générale réunit les actionnaires une fois par an : ils votent sur les comptes, le dividende, les dirigeants. Avec une seule action, on a le droit de voter.",
      "Pour toucher un dividende, il faut détenir l'action avant la « date de détachement ». Ce jour-là, le prix de l'action baisse mécaniquement d'environ le montant du dividende : acheter juste avant pour toucher le dividende ne fait donc pas gagner d'argent magiquement."
    ],
    retenir: ["Le prix réagit à l'écart entre résultats et consensus.", "Assemblée générale : les actionnaires votent.", "Date de détachement : l'action baisse d'environ le dividende."],
    cartes: [
      { r: "Consensus", v: "Moyenne des prévisions des analystes pour les résultats d'une entreprise." },
      { r: "Assemblée générale", v: "Réunion annuelle où les actionnaires votent (comptes, dividende, dirigeants)." },
      { r: "Date de détachement", v: "Jour à partir duquel acheter l'action ne donne plus droit au prochain dividende ; le prix baisse d'autant." }
    ],
    quiz: [
      { q: "Une entreprise annonce un bénéfice en hausse de 10 %, mais le consensus attendait +20 %. Le prix…", c: ["monte forcément", "peut baisser", "ne bouge pas"], b: 1, p: "Le marché avait déjà intégré mieux : c'est une déception." },
      { q: "Le jour du détachement d'un dividende de 2 €, l'action…", c: ["monte de 2 €", "baisse d'environ 2 €", "est suspendue"], b: 1, p: "L'argent sort de l'entreprise, sa valeur baisse d'autant." },
      { q: "Faut-il beaucoup d'actions pour voter en assemblée générale ?", c: ["Oui, 1 000 minimum", "Non, une seule suffit", "Seuls les dirigeants votent"], b: 1, p: "Chaque actionnaire peut voter." }
    ]
  },
  {
    id: "secteurs", titre: "Secteurs, tailles et styles d'actions", emoji: "🧭",
    texte: [
      "Les secteurs cycliques (automobile, aérien, luxe, banques) suivent la santé de l'économie : ils montent fort en période de croissance et chutent en récession. Les secteurs défensifs (santé, alimentation, services publics) résistent mieux. Dans le simulateur, Panthère Auto et Liane Santé illustrent bien ces deux familles.",
      "On classe aussi les entreprises par taille de capitalisation : grandes (large caps), moyennes (mid caps), petites (small caps). Les petites peuvent croître plus vite, mais sont plus risquées et moins faciles à échanger.",
      "Enfin, deux styles s'opposent : la « croissance » (growth), des entreprises chères qui grandissent vite, et la « valeur » (value), des entreprises solides et peu chères. Selon les périodes, l'un ou l'autre domine : diversifier entre les deux lisse les montagnes russes."
    ],
    retenir: ["Cycliques : suivent l'économie. Défensives : résistent mieux.", "Large, mid, small caps : plus c'est petit, plus c'est risqué.", "Croissance vs valeur : chacune a ses périodes."],
    cartes: [
      { r: "Valeur cyclique", v: "Action dont les résultats suivent les cycles de l'économie (auto, aérien, luxe…)." },
      { r: "Valeur défensive", v: "Action qui résiste mieux en période de crise (santé, alimentation…)." },
      { r: "Small cap", v: "Petite capitalisation boursière : potentiel de croissance, mais plus de risque." },
      { r: "Value", v: "Style qui achète des entreprises solides jugées peu chères." }
    ],
    quiz: [
      { q: "En récession, quel secteur résiste en général le mieux ?", c: ["L'aérien", "La santé", "L'automobile"], b: 1, p: "On continue de se soigner, même en crise." },
      { q: "Une small cap, c'est…", c: ["une petite capitalisation", "un petit dividende", "une petite action pas chère à l'unité"], b: 0, p: "C'est la taille totale de l'entreprise qui compte, pas le prix d'une action." },
      { q: "Le style « croissance » achète…", c: ["des entreprises qui grandissent vite, souvent chères", "des obligations", "des entreprises en faillite"], b: 0, p: "On paie cher aujourd'hui pour une croissance attendue." }
    ]
  },
  {
    id: "courtier", titre: "Choisir son courtier et protéger son argent", emoji: "🛡️",
    texte: [
      "Pour acheter en Bourse, il faut un intermédiaire : une banque ou un courtier en ligne. Comparez les frais de courtage, les frais de garde, les frais de change (pour les actions étrangères) et les enveloppes proposées (PEA, CTO, assurance-vie).",
      "Vérifiez qu'il est autorisé : en France, l'AMF et l'ACPR publient les listes officielles (registre REGAFI). Méfiez-vous des sites qui vous appellent sans que vous ayez rien demandé ou qui vous poussent à déposer vite.",
      "Vos titres vous appartiennent, même si le courtier fait faillite : ils sont conservés à part. En plus, un fonds de garantie (le FGDR) protège en France les titres jusqu'à 70 000 € et l'argent liquide en compte jusqu'à 100 000 € par établissement, dans certains cas. Cette garantie ne protège pas contre la baisse des marchés."
    ],
    retenir: ["Comparer courtage, garde, change, enveloppes.", "Vérifier l'autorisation (registre REGAFI, listes de l'AMF).", "Les titres sont à vous ; le FGDR ne protège pas contre la baisse."],
    cartes: [
      { r: "Frais de courtage", v: "Frais payés au courtier à chaque achat ou vente." },
      { r: "REGAFI", v: "Registre officiel des établissements financiers autorisés en France." },
      { r: "FGDR", v: "Fonds de garantie des dépôts et de résolution : protège les clients en cas de faillite d'un établissement français." }
    ],
    quiz: [
      { q: "Le FGDR vous protège…", c: ["contre la baisse de la Bourse", "en cas de faillite de votre établissement", "contre les impôts"], b: 1, p: "Il ne garantit jamais la valeur de vos placements." },
      { q: "Où vérifier qu'un intermédiaire est autorisé en France ?", c: ["Sur le registre REGAFI et les listes de l'AMF", "Sur sa page Instagram", "Nulle part"], b: 0, p: "Les registres officiels sont publics et gratuits." },
      { q: "Un « conseiller » vous appelle sans que vous ayez rien demandé et vous presse d'investir. Il faut…", c: ["investir vite", "se méfier et vérifier", "donner ses coordonnées bancaires"], b: 1, p: "Le démarchage pressant est un grand classique des arnaques." }
    ]
  },
  {
    id: "risque-avance", titre: "Mesurer le risque : volatilité, drawdown, Sharpe", emoji: "🎚️",
    texte: [
      "La volatilité mesure l'ampleur des variations d'un prix : 15 % de volatilité annuelle, c'est assez calme ; 60 %, c'est agité (c'est le cas de beaucoup de cryptos). Le bêta compare les mouvements d'une action à ceux du marché : un bêta de 1,5 bouge en moyenne 1,5 fois plus que l'indice.",
      "Le « drawdown » maximum est la pire chute depuis un sommet. Un portefeuille qui passe de 10 000 € à 6 000 € a un drawdown de 40 %. Pour revenir à 10 000 €, il lui faudra +67 % : plus on chute, plus il est dur de remonter.",
      "La corrélation dit si deux actifs bougent ensemble (proche de 1) ou pas (proche de 0). Diversifier, c'est mélanger des actifs peu corrélés. Le ratio de Sharpe compare le rendement au risque pris : à rendement égal, le portefeuille le moins agité est le meilleur."
    ],
    retenir: ["Volatilité : ampleur des variations ; bêta : sensibilité au marché.", "Drawdown : pire chute ; -40 % demande +67 % pour revenir.", "Corrélation faible = bonne diversification ; Sharpe = rendement par unité de risque."],
    cartes: [
      { r: "Volatilité", v: "Mesure de l'ampleur des variations d'un prix." },
      { r: "Bêta", v: "Sensibilité d'une action aux mouvements du marché (1 = comme le marché)." },
      { r: "Drawdown", v: "Baisse depuis le plus haut atteint ; le drawdown maximum est la pire chute." },
      { r: "Ratio de Sharpe", v: "Rendement obtenu au-delà du placement sans risque, divisé par la volatilité." }
    ],
    quiz: [
      { q: "Après une chute de 50 %, combien faut-il pour revenir au point de départ ?", c: ["+50 %", "+100 %", "+25 %"], b: 1, p: "5 000 € doivent doubler pour redevenir 10 000 €." },
      { q: "Un bêta de 1,5 signifie que l'action…", c: ["bouge en moyenne 1,5 fois plus que le marché", "verse 1,5 % de dividende", "est 1,5 fois plus chère"], b: 0, p: "Elle amplifie les mouvements de l'indice." },
      { q: "Pour bien diversifier, on cherche des actifs…", c: ["très corrélés", "peu corrélés", "identiques"], b: 1, p: "S'ils ne bougent pas ensemble, les baisses des uns sont amorties par les autres." },
      { q: "Deux portefeuilles font +8 % par an. Le meilleur selon Sharpe est…", c: ["le plus agité", "le moins agité", "aucun"], b: 1, p: "Même rendement avec moins de risque : meilleur ratio de Sharpe." }
    ]
  }
  ]
},
{
  /* Parcours bonus, toujours ouvert : le groupe Jack World (NEW DUC et ses filiales), coté pour de faux. */
  id: "jw", nom: "Jack World", emoji: "🌍", sousTitre: "Le groupe NEW DUC en Bourse (pour de faux)", bonus: true,
  lecons: [
  {
    id: "jw-groupe", titre: "Une maison mère et ses filiales", emoji: "🏛️", mission: "maison-mere",
    texte: [
      "Dans le simulateur, le groupe Jack World a sa propre Bourse imaginaire. En vrai, aucune de ces entreprises n'est cotée : les prix sont inventés pour s'entraîner sur des noms qu'on connaît.",
      "À la tête du groupe, il y a NEW DUC : c'est la maison mère, ou « holding ». Elle possède les filiales : JACK22 Studio, J-DJ, Jack Radio, Jack Blabla, Jack Fusion, Jack Finance et Jack Bours.",
      "Acheter une action NEW DUC, c'est donc posséder un petit bout de toutes les filiales d'un coup. Son cours suit à peu près la moyenne de ses filiales. C'est un peu comme un ETF, mais limité à un seul groupe.",
      "Dans la vraie vie, une holding vaut souvent un peu moins que la somme de ses filiales : on appelle ça la « décote de holding ». Les investisseurs paient moins cher parce qu'ils ne choisissent pas eux-mêmes les filiales et qu'il y a des frais de structure."
    ],
    retenir: ["Holding = maison mère qui possède des filiales.", "Acheter la holding = un bout de tout le groupe.", "Une holding se paie souvent avec une décote."],
    cartes: [
      { r: "Holding (maison mère)", v: "Entreprise qui possède d'autres entreprises, ses filiales. Ex. : NEW DUC dans le simulateur." },
      { r: "Filiale", v: "Entreprise contrôlée par une maison mère. Ex. : J-DJ est une filiale de NEW DUC." },
      { r: "Décote de holding", v: "Écart entre la valeur des filiales et le prix de la holding, souvent moins chère que la somme de ses parties." }
    ],
    quiz: [
      { q: "Dans le simulateur, quelle entreprise est la maison mère du groupe Jack ?", c: ["NEW DUC", "Jack Radio", "J-DJ"], b: 0, p: "NEW DUC est la holding : elle possède toutes les autres." },
      { q: "Acheter une action de la holding, c'est…", c: ["posséder un bout de toutes ses filiales", "prêter de l'argent aux filiales", "acheter une seule filiale au choix"], b: 0, p: "La holding détient les filiales : vous en avez donc un petit morceau indirectement." },
      { q: "Qu'appelle-t-on la « décote de holding » ?", c: ["La holding vaut moins que la somme de ses filiales", "Une réduction sur les frais", "Une baisse du dividende"], b: 0, p: "Les investisseurs acceptent rarement de payer le plein prix pour une structure qu'ils ne contrôlent pas." },
      { q: "Les entreprises du groupe Jack sont-elles vraiment cotées en Bourse ?", c: ["Non, leurs cours sont inventés pour s'entraîner", "Oui, à Paris", "Oui, à New York"], b: 0, p: "Tout est fictif dans le simulateur : les prix comme l'argent." }
    ]
  },
  {
    id: "jw-croissance", titre: "Croissance ou rendement ?", emoji: "🚀", mission: "croissance-rendement",
    texte: [
      "Toutes les filiales n'ont pas le même profil. J-DJ et JACK22 Studio sont des entreprises de croissance : les ventes grimpent vite, elles ne versent pas de dividende et réinvestissent tout. Leur PER est élevé, car on paie aujourd'hui les bénéfices espérés demain.",
      "Jack Fusion est encore en version bêta : elle ne gagne pas d'argent pour l'instant. Pas de bénéfice, donc pas de PER du tout. Son prix repose uniquement sur l'espoir : c'est l'action la plus agitée du groupe.",
      "À l'inverse, Jack Radio et Jack Finance sont des entreprises plus mûres : elles gagnent de l'argent régulièrement, grandissent plus lentement et en reversent une partie en dividendes. Leur PER est plus bas et leur cours plus calme.",
      "Aucun profil n'est « meilleur ». Les actions de croissance peuvent beaucoup monter… ou beaucoup baisser si la croissance déçoit. Les actions de rendement rapportent un revenu régulier mais montent moins vite. Beaucoup d'investisseurs mélangent les deux."
    ],
    retenir: ["Croissance : PER élevé, peu ou pas de dividende, prix agité.", "Pas de bénéfice = pas de PER (Jack Fusion).", "Rendement : PER plus bas, dividende, prix plus calme."],
    cartes: [
      { r: "Action de croissance", v: "Entreprise dont les bénéfices grandissent vite. Souvent PER élevé et peu de dividende. Ex. : J-DJ." },
      { r: "Action de rendement", v: "Entreprise mûre qui verse un dividende régulier. Ex. : Jack Radio." },
      { r: "Pourquoi pas de PER ?", v: "Le PER divise le prix par le bénéfice. Sans bénéfice (Jack Fusion en bêta), il ne veut rien dire." }
    ],
    quiz: [
      { q: "Pourquoi Jack Fusion n'a-t-elle pas de PER dans le simulateur ?", c: ["Elle ne fait pas encore de bénéfice", "Elle est trop chère", "Elle verse trop de dividendes"], b: 0, p: "PER = prix ÷ bénéfice. Sans bénéfice, le calcul n'a pas de sens." },
      { q: "Une action de croissance a en général…", c: ["un PER élevé et peu de dividende", "un PER bas et un gros dividende", "aucun risque"], b: 0, p: "On paie cher les bénéfices futurs, et l'entreprise garde son argent pour grandir." },
      { q: "Laquelle est plutôt une action de rendement ?", c: ["Jack Radio", "J-DJ", "Jack Fusion"], b: 0, p: "Jack Radio gagne de l'argent régulièrement et verse un dividende." },
      { q: "Si la croissance d'une entreprise au PER élevé déçoit, son cours…", c: ["peut chuter fortement", "monte forcément", "ne bouge pas"], b: 0, p: "Le prix contenait beaucoup d'espoir : quand l'espoir baisse, le prix aussi." }
    ]
  },
  {
    id: "jw-ensemble", titre: "Quand tout le groupe bouge ensemble", emoji: "🔗", mission: "jack-et-jungle",
    texte: [
      "Les filiales d'un même groupe ont souvent des points communs : la même marque, les mêmes clients, la même direction. Dans le simulateur, une bonne ou une mauvaise nouvelle pour Jack World fait bouger toutes ses filiales un peu dans le même sens. On dit qu'elles sont corrélées.",
      "Avoir cinq actions du groupe Jack, ce n'est donc pas aussi diversifié qu'avoir cinq entreprises de secteurs et de groupes différents. Si le groupe traverse une mauvaise passe, tout le portefeuille plonge en même temps.",
      "Pour le voir, comparez l'indice JACK WORLD (la moyenne des filiales) à l'indice JUNGLE 10 dans le simulateur. Ils ne montent et ne baissent pas toujours en même temps : c'est justement ce qui rend le mélange intéressant.",
      "Bonne pratique : mélanger plusieurs groupes et plusieurs secteurs, et éviter qu'un seul groupe pèse trop lourd dans le portefeuille."
    ],
    retenir: ["Les filiales d'un groupe sont corrélées : elles bougent souvent ensemble.", "5 actions du même groupe ≠ vraie diversification.", "Mélanger groupes et secteurs."],
    cartes: [
      { r: "Corrélation", v: "Tendance de deux actions à monter ou baisser en même temps." },
      { r: "Indice JACK WORLD", v: "Dans le simulateur, la moyenne des 7 filiales du groupe NEW DUC." },
      { r: "Risque de concentration", v: "Danger d'avoir trop d'argent dans un seul groupe, secteur ou pays." }
    ],
    quiz: [
      { q: "Que veut dire « deux actions corrélées » ?", c: ["Elles bougent souvent dans le même sens", "Elles ont le même prix", "Elles versent le même dividende"], b: 0, p: "La corrélation mesure à quel point deux prix évoluent ensemble." },
      { q: "Un portefeuille 100 % groupe Jack est…", c: ["peu diversifié", "parfaitement diversifié", "sans risque"], b: 0, p: "Si le groupe va mal, toutes les lignes baissent ensemble." },
      { q: "Pour mieux diversifier, il vaut mieux…", c: ["mélanger plusieurs groupes et secteurs", "acheter toutes les filiales d'un seul groupe", "tout mettre sur l'action qui a le plus monté"], b: 0, p: "Des entreprises qui ne bougent pas pareil amortissent les chocs." }
    ]
  }
  ]
}
];

/* Les missions du simulateur. Le contrôle (test) est dans app.js. */
window.JB_MISSIONS = [
  { id: "premier-achat", titre: "Premier achat", texte: "Achetez votre première action dans le simulateur.", emoji: "🛒" },
  { id: "premiere-vente", titre: "Première vente", texte: "Revendez une action (en gain ou en perte).", emoji: "💸" },
  { id: "acheter-etf", titre: "Tout l'indice d'un coup", texte: "Achetez l'ETF JB10 qui copie l'indice JUNGLE 10.", emoji: "🧺" },
  { id: "voir-mm", titre: "Œil de lynx", texte: "Affichez la MM20 et la MM50 sur le graphique.", emoji: "〰️" },
  { id: "ordre-limite", titre: "Patience récompensée", texte: "Faites exécuter un ordre à cours limité.", emoji: "📝" },
  { id: "stop-loss", titre: "Ceinture de sécurité", texte: "Placez un stop-loss sur une de vos actions.", emoji: "🛑" },
  { id: "diversifier", titre: "Le panier garni", texte: "Ayez des actions de 3 secteurs différents en même temps.", emoji: "🧩" },
  { id: "toucher-dividende", titre: "Rentier en herbe", texte: "Touchez votre premier dividende (versé tous les 60 jours de bourse).", emoji: "💶" },
  { id: "plus-value", titre: "Premier gain", texte: "Vendez une action avec une plus-value.", emoji: "🟢" },
  { id: "survivre-krach", titre: "Tenir le choc", texte: "Traversez un krach en ayant des actions, et gardez au moins 90 % de votre capital de départ.", emoji: "💥" },
  { id: "battre-indice", titre: "Plus fort que l'indice", texte: "Après au moins 60 jours de bourse, faites mieux que l'indice JUNGLE 10.", emoji: "🏆" },
  { id: "premiere-crypto", titre: "Premier bloc", texte: "Achetez votre première cryptomonnaie dans le simulateur (onglet Crypto).", emoji: "🪙" },
  { id: "action-jack", titre: "Dans la famille Jack", texte: "Achetez une action d'une entreprise du groupe Jack World.", emoji: "🌍" },
  { id: "maison-mere", titre: "Tout le groupe d'un coup", texte: "Achetez NEW DUC, la maison mère qui possède toutes les filiales.", emoji: "🏛️" },
  { id: "croissance-rendement", titre: "Fusée et tirelire", texte: "Ayez en même temps une action Jack de croissance (sans dividende) et une action Jack qui verse un dividende.", emoji: "🚀" },
  { id: "jack-et-jungle", titre: "Deux mondes", texte: "Ayez en même temps au moins 2 entreprises du groupe Jack et 2 entreprises du JUNGLE 10.", emoji: "🔗" }
];
