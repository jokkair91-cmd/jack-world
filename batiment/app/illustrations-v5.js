/* =========================================================
   Jack Bâtiment — illustrations V5 (dessins ChatGPT)
   Remplace le dessin des illustrations de illustrations.js
   par l'image du pack + des étiquettes en texte (toujours exactes).
   Coordonnées en pixels de l'image d'origine (w × h).
   Étiquette : [texte, cibles [[x, y], …] ou null, x, y, ancrage]
   ancrage : "g" l'étiquette part vers la droite, "d" vers la gauche, "c" centrée.
   ========================================================= */
(function () {
  "use strict";
  const ILLUS = window.ILLUS;
  if (!ILLUS) return;

  const V5 = {
    tranchee: { w: 1672, h: 941, scene: true, e: [
      ["Déblais tenus à distance du bord", [[1398, 152]], 1655, 330, "d"],
      ["Échelle d'accès", [[988, 578]], 1655, 520, "d"],
      ["Blindage : panneaux + étais", [[684, 413]], 25, 640, "g"],
      ["Plus de 1,30 m de profondeur : on blinde", [[684, 851]], 25, 800, "g"],
    ] },
    chaussee: { w: 1672, h: 941, scene: true, e: [
      ["Compacteur : couche par couche", [[1034, 304]], 1655, 60, "d"],
      ["Roulement (enrobé)", [[380, 524]], 1655, 540, "d"],
      ["Couche de base", [[608, 575]], 1655, 615, "d"],
      ["Fondation (grave)", [[836, 654]], 1655, 690, "d"],
      ["Couche de forme", [[1064, 760]], 1655, 765, "d"],
      ["Plate-forme (sol support)", [[1292, 882]], 1655, 860, "d"],
    ] },
    reseaux: { w: 1672, h: 941, scene: true, e: [
      ["Grillage 20 à 30 cm au-dessus du tuyau : tu le vois, tu arrêtes la pelle", [[230, 390]], 25, 245, "g"],
      ["Électricité", [[213, 640]], 213, 790, "c"],
      ["Gaz", [[486, 640]], 486, 790, "c"],
      ["Eau potable", [[737, 640]], 737, 790, "c"],
      ["Assainissement", [[988, 640]], 988, 790, "c"],
      ["Télécom", [[1216, 640]], 1216, 790, "c"],
      ["Chauffage", [[1459, 640]], 1459, 790, "c"],
    ] },
    "angles-morts": { w: 1672, h: 941, scene: true, e: [
      ["Angle mort", null, 274, 532, "c"],
      ["Angle mort", null, 684, 152, "c"],
      ["Champ de vision : devant et côté cabine", null, 1216, 700, "c"],
    ] },
    signalisation: { w: 1672, h: 941, scene: true, e: [
      ["Feux d'alternat", [[608, 140], [1365, 370]], 330, 120, "c"],
      ["Zone de travaux", [[1250, 360]], 1655, 120, "d"],
      ["Panneau « travaux » bien en amont", [[230, 610]], 25, 450, "g"],
      ["Cônes en biseau : la voie se rétrécit", [[640, 330], [950, 500]], 700, 700, "c"],
    ] },
    puits: { w: 1672, h: 941, scene: true, e: [
      ["Treuil + harnais, détecteur de gaz, jamais seul", [[1000, 75]], 1655, 150, "d"],
      ["Margelle + couvercle", [[1150, 330], [1330, 300]], 1420, 450, "c"],
      ["Buses béton", [[1080, 520]], 1655, 560, "d"],
      ["Pompe", [[830, 770]], 1655, 690, "d"],
      ["Nappe d'eau", null, 300, 830, "c"],
    ] },
    forage: { w: 1672, h: 941, scene: true, e: [
      ["Cimentation de tête", [[745, 300]], 25, 360, "g"],
      ["Tube plein", [[795, 470]], 25, 480, "g"],
      ["Pompe immergée", [[822, 620]], 1655, 560, "d"],
      ["Crépine (tube fendu) + gravier filtrant", [[822, 820], [755, 700]], 1655, 660, "d"],
      ["Nappe d'eau", null, 300, 830, "c"],
    ] },
    anc: { w: 1672, h: 941, scene: true, e: [
      ["Eaux usées de la maison", [[240, 560]], 25, 870, "g"],
      ["Fosse toutes eaux", [[600, 700]], 560, 880, "c"],
      ["Épandage : tuyaux dans du gravier, à 5 m minimum de la maison", [[1150, 660]], 1150, 880, "c"],
      ["Puits ou captage : au moins 35 m de l'épandage", [[1560, 600]], 1655, 60, "d"],
    ] },
    "autocad-ecran": { w: 1672, h: 941, scene: true, e: [
      ["1. Ruban : les outils", [[700, 125]], 25, 130, "g"],
      ["2. Zone de dessin", [[1250, 300]], 1655, 300, "d"],
      ["3. Ligne de commande : lis-la toujours", [[700, 625]], 25, 770, "g"],
      ["4. Barre d'état (F3, F8…)", [[1180, 662]], 1655, 770, "d"],
    ] },
    "autocad-coord": { w: 1672, h: 941, scene: true, e: [
      ["0,0 : l'origine", [[315, 780]], 360, 870, "g"],
      ["250,0 (absolu)", [[1170, 780]], 1190, 870, "g"],
      ["@0,150 (relatif) : 150 vers le haut depuis le dernier point", [[1170, 287]], 1655, 170, "d"],
      ["@200<30 (polaire) : 200 dans la direction 30°", [[740, 535]], 640, 400, "d"],
      ["30°", null, 615, 722, "c"],
    ] },
    echafaudage: { w: 1672, h: 941, scene: true, e: [
      ["Lisse haute (1 m)", [[1300, 240]], 1655, 45, "d"],
      ["Lisse intermédiaire", [[1300, 505]], 1655, 420, "d"],
      ["Plinthe", [[608, 640]], 25, 620, "g"],
      ["Ancrage dans la façade", [[1600, 770]], 1560, 905, "d"],
    ] },
    "ferraillage-cage": { w: 1672, h: 941, scene: true, e: [
      ["Barres filantes (HA) : elles portent l'effort", [[836, 330]], 1655, 40, "d"],
      ["Cadres / étriers : ils tiennent les barres", [[1003, 552]], 1655, 640, "d"],
      ["Cales d'enrobage", [[719, 803], [1304, 502]], 1655, 790, "d"],
    ] },
    enrobage: { w: 1672, h: 941, scene: true, e: [
      ["Coffrage", [[552, 502]], 25, 120, "g"],
      ["Armatures (acier)", [[702, 600]], 25, 640, "g"],
      ["Cales d'enrobage : elles tiennent l'acier écarté du coffrage", [[610, 318], [610, 752]], 25, 880, "g"],
      ["Enrobage : l'épaisseur de béton qui protège l'acier (souvent 3 cm dedans, 4 à 5 cm dehors ; valeur exacte : le plan)", [[940, 420]], 1655, 560, "d"],
    ] },
    recouvrement: { w: 1672, h: 941, scene: true, e: [
      ["Longueur de recouvrement ≈ 40 à 50 Ø (HA12 : environ 50 à 60 cm)", [[300, 440], [1480, 490]], 1100, 250, "c"],
      ["Ligatures (fil recuit)", [[370, 400], [660, 400], [1065, 400], [1335, 400]], 836, 640, "c"],
    ] },
    banche: { w: 1672, h: 941, scene: true, e: [
      ["Tiges de serrage (dans des fourreaux)", [[470, 415], [910, 425]], 25, 130, "g"],
      ["Passerelle + garde-corps", [[1000, 180]], 1655, 60, "d"],
      ["Banche : panneau métallique", [[1350, 520]], 1655, 640, "d"],
      ["Béquilles de réglage", [[720, 600], [1190, 560]], 900, 900, "c"],
    ] },
    coulage: { w: 1672, h: 941, scene: true, e: [
      ["Benne à béton", [[600, 120]], 25, 60, "g"],
      ["Hauteur de chute limitée (sinon goulotte)", [[690, 380]], 25, 360, "g"],
      ["Aiguille vibrante : verticale, tous les 30 à 50 cm", [[910, 600]], 1655, 380, "d"],
      ["Couches d'environ 50 cm", [[880, 660], [880, 760]], 1655, 700, "d"],
    ] },
    "mur-angles": { w: 1672, h: 941, scene: true, e: [
      ["1. Les angles, d'aplomb et de niveau", [[200, 300], [1490, 330]], 836, 60, "c"],
      ["2. Cordeau tendu d'angle à angle", [[520, 418]], 25, 560, "g"],
      ["3. On remplit le rang en suivant le cordeau", [[1130, 500]], 1655, 880, "d"],
      ["Joints de 1 cm environ, croisés au rang suivant", [[760, 620]], 25, 720, "g"],
    ] },
    fondations: { w: 1672, h: 941, scene: true, e: [
      ["Mur (élévation)", [[840, 90]], 1655, 50, "d"],
      ["Dallage béton armé (treillis + béton)", [[1250, 265]], 1655, 190, "d"],
      ["Film (polyane) + isolant", [[1250, 370], [1300, 432]], 1655, 330, "d"],
      ["Hérisson (cailloux)", [[1250, 510]], 1655, 600, "d"],
      ["Mur de soubassement", [[700, 400]], 25, 120, "g"],
      ["Profondeur hors gel : la semelle est sous la zone qui gèle", [[420, 860]], 25, 760, "g"],
      ["Semelle filante armée", [[650, 700]], 25, 880, "g"],
      ["Béton de propreté", [[640, 885]], 1655, 880, "d"],
    ] },
    "maison-etapes": { w: 1672, h: 941, scene: true, e: [
      ["1. Terrassement", [[100, 480]], 120, 610, "c"],
      ["2. Fondations", [[310, 490]], 310, 245, "c"],
      ["3. Soubassement", [[515, 470]], 515, 610, "c"],
      ["4. Murs", [[720, 440]], 720, 245, "c"],
      ["5. Plancher", [[930, 430]], 930, 610, "c"],
      ["6. Charpente", [[1135, 400]], 1135, 245, "c"],
      ["7. Toiture + fenêtres : hors d'eau, hors d'air", [[1345, 430]], 1345, 610, "c"],
      ["8. Finitions et réception", [[1560, 440]], 1662, 245, "d"],
    ] },
    chaises: { w: 1672, h: 941, scene: true, e: [
      ["Chaises (en retrait des fouilles)", [[240, 200], [1250, 140], [1550, 560], [190, 660]], 836, 40, "c"],
      ["Fil à plomb sous le croisement → piquet au sol", [[820, 440]], 25, 260, "g"],
      ["Nu des murs = croisement des cordeaux", [[1555, 555]], 1655, 420, "d"],
      ["Diagonales égales = d'équerre", [[560, 500], [1050, 300]], 900, 780, "c"],
    ] },
    enduit: { w: 1672, h: 941, scene: true, e: [
      ["Mur (support)", [[560, 240]], 25, 60, "g"],
      ["1. Gobetis : accroche (projeté)", [[790, 250]], 1655, 150, "d"],
      ["2. Corps d'enduit : dresse, protège de l'eau", [[1010, 330]], 1655, 260, "d"],
      ["3. Finition : grattée, talochée, lissée…", [[1350, 420]], 1655, 370, "d"],
      ["Ni au gel, ni en plein soleil, ni sous la pluie", null, 1300, 520, "c"],
    ] },
  };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function rendre(id, d) {
    const lignes = d.e.map(([, cibles, x, y]) => (cibles || []).map(([tx, ty]) =>
      `<line class="fond" x1="${x}" y1="${y}" x2="${tx}" y2="${ty}"/><line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}"/><circle cx="${tx}" cy="${ty}" r="7"/>`).join("")).join("");
    const etiquettes = d.e.map(([t, , x, y, a]) =>
      `<span class="etq etq-${a}" style="left:${(x / d.w * 100).toFixed(2)}%;top:${(y / d.h * 100).toFixed(2)}%">${esc(t)}</span>`).join("");
    // Sur téléphone : pastilles numérotées sur le dessin + légende dessous (les étiquettes seraient trop serrées)
    const pastilles = d.e.map(([, cibles, x, y], i) => {
      const [px, py] = cibles ? cibles[0] : [x, y];
      return `<span class="etq-num" style="left:${(px / d.w * 100).toFixed(2)}%;top:${(py / d.h * 100).toFixed(2)}%">${i + 1}</span>`;
    }).join("");
    const legende = `<ol class="illus-legende">${d.e.map(([t]) => `<li>${esc(t)}</li>`).join("")}</ol>`;
    return `<div class="illus-v5${d.scene ? " scene" : ""}" style="aspect-ratio:${d.w} / ${d.h};--ar:${(d.w / d.h).toFixed(3)}">
      <img src="images/v5/illus/${id}.webp" alt="" loading="lazy">
      <svg class="illus-lignes" viewBox="0 0 ${d.w} ${d.h}" preserveAspectRatio="none" aria-hidden="true">${lignes}</svg>
      ${etiquettes}${pastilles}</div>${legende}`;
  }
  Object.entries(V5).forEach(([id, d]) => { if (ILLUS[id]) ILLUS[id].svg = rendre(id, d); });
  // Légende alignée sur les valeurs du schéma
  if (ILLUS["autocad-coord"]) ILLUS["autocad-coord"].legende = "0,0 et 250,0 : coordonnées absolues (depuis l'origine). @0,150 : on avance de 150 en Y depuis le dernier point. @200<30 : on avance de 200 dans la direction 30°.";
})();
