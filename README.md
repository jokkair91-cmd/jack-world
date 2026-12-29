# Jack World

J-DJ, JACK22 Studio, Jack Radio, Jack Blabla, Jack Fusion, Jack Finance, Jack Bours, Jack Desk, Jack Bâtiment, AI JACK, JACK JEU, JACK SPORT et NEW DUC réunis sur un seul site.

| Dossier | Appli | Version source |
|---|---|---|
| `studio/` | Site vitrine JACK22 Studio | `NEW DUC - travail/JACK22-VITRINE-SILLAGE` |
| `studio/studio/` | JACK22 Studio (l'appli) | 7.9 Mute MIDI (`JACK22 Claude/dist-7.9`) |
| `j-dj/` | Site vitrine J-DJ | `NEW DUC - travail/J-DJ-VITRINE` |
| `j-dj/console.html` | J-DJ Club Graphite (l'appli) | M6 (`J-DJ/J-DJ-CLUB-GRAPHITE-M6.html`), aussi copiée dans `j-dj/downloads/` |
| `radio/index.html` | Site vitrine Jack Radio | créé le 18 nov. 2026 (identité de la radio) |
| `radio/studio.html` | Jack Radio (l'appli) | `Jack Radio/jack-radio/dist` (13 nov. 2026) |
| `blabla/` | Site vitrine Jack Blabla | créé le 14 nov. 2026 (couleurs et polices de l'appli) |
| `blabla/app/` | Jack Blabla (l'appli) | copie de `Jack Blabla/` du 19 nov. 2026 (italien, portugais, thèmes bâtiment, cours écrits ; sans le dossier versions/), + icônes et bouton « Changer de site » |
| `fusion/index.html` | Site vitrine Jack Fusion | créé le 18 nov. 2026 (logo et couleurs de l'appli) |
| `fusion/app/` | Jack Fusion (l'appli) | v0.8 « Atelier » bêta (`Documents/Codex/…/JACK-FUSION`, 18 nov. 2026), sans les .exe ni les tests, + icônes et bouton « Changer de site » |
| `finance/index.html` | Site vitrine Jack Finance | créé le 18 nov. 2026 (vert nuit, or et monogramme JF de l'appli) |
| `finance/app/` | Jack Finance (l'appli) | copie de `Bureau/Jack Finance` du 18 nov. 2026 à 23 h 56 (logo JF doré, sans serveur.ps1), + icônes et bouton « Changer de site » |
| `bours/index.html` | Site vitrine Jack Bours | page de présentation d'origine de `Bureau/Jack Bours`, adaptée (liens vers `app/`, police multicolore, « Changer de site », pub) |
| `bours/app/` | Jack Bours (l'appli) | copie de `Bureau/Jack Bours` du 19 nov. 2026, avec l'espace Jack World (`app.html` devenu `index.html`, sans serveur.ps1 ; lien « page de présentation » vers `../index.html`), + icônes et bouton « Changer de site ». Outil d'apprentissage, argent fictif, pas un conseil en investissement |
| `desk/` | Jack Desk (l'appli) | séparé de Jack Bours le 24 déc. 2026 : quatre bots, Bot Trader, analyste (bulletin de la semaine, mes actions, dossier, panier, suivi ; règle des feux dans `desk/regles.js`, bulletins gardés dans `bulletin.json` sur la branche `prix`), 11 outils et labo, en argent fictif. Les prix viennent du robot GitHub (branche `prix`, copie de secours dans `desk/prix/`) et de l'API publique Hyperliquid pour les cryptos. Aucun ordre réel. Tout est gardé dans le navigateur (`jackbours-bots-v2`, `jackbours-atelier-v1`, `jackdesk-labo-v1`, `jackdesk-analyste-v1`) |
| `batiment/index.html` | Site vitrine Jack Bâtiment | créé le 19 nov. 2026 (thème chantier de l'appli, David le castor) |
| `batiment/app/` | Jack Bâtiment (l'appli) | copie de `Bureau/Jack Batiment` du 19 nov. 2026 à 3 h 41, avec Prix et devis (sans serveur.ps1 ni l'image jack-jungle inutilisée), + icônes et bouton « Changer de site ». Formation d'auto-apprentissage, ne remplace pas les formations obligatoires |
| `ia/index.html` | Site vitrine AI JACK | créé le 22 nov. 2026 (logo robot vert et bleu, paysage de nuit) |
| `ia/app/` | AI JACK (l'appli) | créé le 22 nov. 2026 à partir de `Bureau/AI-JACK-Claude` (même look), mais l'IA tourne dans le navigateur avec WebLLM 0.2.89 (WebGPU, chargé depuis cdn.jsdelivr.net) : gratuit, sans clé, sans serveur. Le « cerveau » (modèle de 0,5 à 3 Go selon Léger / Rapide / Malin) se télécharge une fois dans le navigateur puis marche hors ligne. Il faut Edge ou Chrome à jour sur ordinateur. Le `sw.js` garde aussi le moteur WebLLM pour le hors ligne |
| `prompt/` | Jack Prompt (l'appli) | créé le 28 déc. 2026 : aide à écrire des prompts (image, manga, vidéo Kling, appli, jeu, texte), avec les règles de chaque univers. Tout reste sur l'appareil. La version ouverte dans Claude a en plus des questions posées par Claude |
| `jeu/index.html` | Site vitrine JACK JEU | créé le 24 nov. 2026, refait le même jour pour la version 3D (captures, galerie, commandes) |
| `jeu/app/` | JACK JEU · La Cassette Perdue en 3D (le jeu) | créé le 24 nov. 2026 : un seul fichier, Three.js 0.160 chargé depuis jsdelivr (il faut internet la première fois, puis ça marche hors connexion ; marche aussi en double-clic). Île de Vinylia, Jack et sa Lame Néon, Mamie Bobine, Gloops, Grésils, Amplis, le Grand Larsen (boss en 3 phases), cinématiques, dialogues, sauvegarde à chaque fragment, record, clavier / souris / manette / tactile |
| `jeu/salle/` | JACK JEUX (quatre jeux en 3D) | créé le 28 déc. 2026 : course de voitures, combat (persos JACK STREET), football à 5, aventure « Les trois sceaux ». Three.js r128 inclus, tout est dans le dossier, avec son propre `sw.js` (cache `jackworld-jeux-`). Toujours à l'horizontale au téléphone |
| `jeu/retro/` | JACK JEU · version rétro 2D | le premier jeu en pixels (23 nov. 2026), gardé tel quel, avec son propre `sw.js` (cache `jackworld-jeuretro-`) |
| `sport/index.html` | Site vitrine JACK SPORT | créé le 23 nov. 2026, complété le 24 (captures, pub, police, coach qui parle) |
| `sport/app/` | JACK SPORT (l'appli) | coach en 3D (Three.js chargé depuis jsdelivr) : marche en ligne, pas en double-clic sur le fichier. Depuis le 24 nov. 2026, le coach parle pendant la séance (voix du navigateur + sous-titres) : explications pendant le repos, décompte 3-2-1, consignes, comptage des répétitions, fête de fin ; bouton « Le coach t'explique » dans chaque fiche |
| `street/` | JACK STREET (le manga) | créé le 24 déc. 2026 à partir de la bible et de l’histoire de l’arc 1 (originaux dans `street/textes/`). `street/manga-1.html` : lecteur du chapitre 1 dessiné, 96 pages dans `street/planches/`, musique « Kanzora s’éveille » dans `street/musique/` (lancée par le lecteur), illustrations couleur dans `street/galerie/` |
| `newduc/` | Site NEW DUC | V6 (`NEW DUC - travail/NEWDUKE-V6`) |

## Ajouts propres à la version en ligne (19 nov. 2026)

- **Applis installables et hors connexion** : chaque appli a `manifest.webmanifest`, `sw.js` (réseau d'abord : toujours la dernière version en ligne, la dernière copie hors ligne) et `icon-192.png` / `icon-512.png`. L'enregistrement se fait par `jack-appli.js` (le Studio enregistre son `sw.js` lui-même). Après une mise à jour d'appli, rien à faire : la nouvelle version arrive à la prochaine ouverture en ligne.
- **Sauvegarder ma progression** : dans la languette « Changer de site » (`jack-world-nav.js`), un fichier `.json` avec la progression de toutes les applis de ce navigateur, et « Reprendre une sauvegarde ».
- **J-DJ** : guide « Mon premier mix » (`j-dj/premier-mix.js`, branché en bas de `console.html`).
- **Jack Finance** : import d'un relevé bancaire `.csv` (`releve.js`), aussi ajouté dans `Bureau/Jack Finance`.
- **Jack Bours** : défis entre amis (un code = le même marché fictif pour tous, 40 jours de bourse). Le hasard du marché est « à graine » quand il y a un code (`marche.js`), l'écran est dans `app.js`. Fait aussi dans `Bureau/Jack Bours`. Attention : changer le calcul du marché dans `marche.js` change les marchés des codes existants.

Quand on recopie une appli depuis son dossier du Bureau, garder ces lignes dans sa page : le lien `manifest.webmanifest`, `jack-appli.js` et `jack-world-nav.js`.

## JACK22 Studio et J-DJ : découpés en morceaux

Depuis le 19 nov. 2026, `studio/studio/index.html` et `j-dj/console.html` sont **produits** à partir de `sources/` par `sources/assembler.ps1`. On modifie les morceaux dans `sources/studio` ou `sources/j-dj`, puis on relance l'assemblage (voir `sources/LISEZMOI.md`). Ne pas modifier ces deux pages à la main : la modification serait perdue au prochain assemblage.

## Mettre à jour une appli

Remplacer le fichier de l'appli par la nouvelle version, sous le même nom (`studio/studio/index.html`, `j-dj/console.html` et `j-dj/downloads/J-DJ-CLUB-GRAPHITE.html`), puis envoyer la modification sur GitHub.

## Logos et icônes

Chaque projet a sa propre icône (onglet du navigateur et écran d'accueil du téléphone) : `favicon.svg`, `favicon-32.png` et `apple-touch-icon.png`, à la racine, dans `j-dj/`, `studio/` et `radio/`, et des PNG dans `newduc/`.

- **29 déc. 2026, accueil en affiches** : `index.html` présente les 14 applis comme une plateforme de streaming (vedette, rangées d’affiches, fiche avec 4 écrans et une musique de 32 s, recherche, favoris, récents, « Défiler en grand »). Images, musiques et police dans `accueil/v2/`. L’ancien accueil est gardé dans `index.avant-affiches.html`.
- **29 déc. 2026, nouveau style** : logos, emblèmes et mascottes faits avec ChatGPT, versions web dans `accueil/world/`, `radio/logo/`, `ia/app/logo/`, `sport/app/logo/`, `jeu/salle/logo/`, `prompt/logo/`, `desk/logo/`, `street/logo/` et `newduc/assets/logo/`. L'accueil passe du rouge à l'or et au bleu nuit (J0kkair le lion), Jack Radio du rose au vert fluo. Les anciens fichiers cités ci-dessous restent dans le dépôt.
- Jack World : planète-vinyle (`jack-world-logo.svg`).
- J-DJ : deux platines, cyan et orange.
- JACK22 Studio : le J22.
- Jack Radio : la cassette (`radio/radio-logo.svg`, aussi en haut de la page), plus `radio-192.png` et `radio-512.png` pour l'appli installable.
- NEW DUC : le logo ND rouge avec Sillage en noir et blanc, sur fond noir (`favicon-32.png`, `favicon-192.png`, `apple-touch-icon.png`, sans version SVG). Le logo source est `newduc/assets/nd/nd-sillage-noir-blanc.png` (1536 px) ; sa version web `nd-sillage.png` (768 px) remplace l'ancien logo ND sur le site NEW DUC, dans Jack Radio (`radio/nd-sillage.png`) et dans l'encart « Découvrir NEW DUC » des sites J-DJ et Studio.

## Mise en ligne

Site statique, sans serveur : GitHub Pages, branche `main`, dossier racine.

## Taille sur téléphone (9 déc. 2026)

Juste après la balise `viewport` de chaque page, un petit script `/*jack-mobile*/` règle l'affichage **sur téléphone seulement** (rien ne change sur ordinateur ni sur tablette) :
- applis normales : tout environ 20 % plus petit, en vertical comme en horizontal ;
- grosses applis (`BIG=1` : JACK22 Studio, console J-DJ, Jack Fusion) : en horizontal, l'appli s'affiche sur 1180 px de large pour tout voir d'un coup ; en vertical, un écran « Tourne ton téléphone » s'affiche (bouton « Continuer quand même »).

À garder quand on recopie une appli depuis le Bureau (y compris dans `sources/studio/page.html` et `sources/j-dj/page.html`).
