/* Jack Bours — page « La salle des marchés » : tout bouge avec le vrai moteur du simulateur (marché fictif). */
(function () {
  var M = window.JB_MARCHE, G = window.JB_GRAPH;
  if (!M || !G) return;
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var m = M.creer();
  var fr2 = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function px(v) { return fr2.format(v) + " €"; }
  function pct(v) { return (v >= 0 ? "+" : "−") + fr2.format(Math.abs(v)) + " %"; }
  function sens(v) { return v >= 0 ? "hausse" : "baisse"; }
  var logo = function (sym) { return "app/images/societes/" + sym + ".webp"; };
  var cryptos = M.CRYPTO.filter(function (a) { return !a.stable; });
  var liste = M.ACTIFS.concat(cryptos.slice(0, 6));

  /* Bandeau de cotations (deux fois la liste, pour boucler sans saut) */
  var piste = document.querySelector(".ticker-piste");
  function itemTicker(a) {
    return '<span class="ticker-item" data-sym="' + a.sym + '"><img src="' + logo(a.sym) + '" alt=""><b>' + a.sym + '</b><span class="px"></span><span class="var"></span></span>';
  }
  if (piste) piste.innerHTML = liste.map(itemTicker).join("") + liste.map(itemTicker).join("");

  /* Tableaux de cotation */
  function ligne(a) {
    return '<tr data-sym="' + a.sym + '"><td><div class="nom"><img src="' + logo(a.sym) + '" alt="" loading="lazy"><div><b>' + a.nom + '</b><small>' + a.secteur + '</small></div></div></td><td class="num px"></td><td class="num var"></td></tr>';
  }
  var tA = document.querySelector("#cote-actions tbody"), tC = document.querySelector("#cote-cryptos tbody");
  if (tA) tA.innerHTML = M.ACTIFS.map(ligne).join("");
  if (tC) tC.innerHTML = M.CRYPTO.map(ligne).join("");

  /* Les deux postes avec graphique */
  var postes = Array.prototype.map.call(document.querySelectorAll(".poste[data-sym]"), function (el) {
    return { el: el, sym: el.dataset.sym, g: G.creerBougies(el.querySelector("canvas")), leonH: el.querySelector(".leon-h"), leonB: el.querySelector(".leon-b"), bulle: el.querySelector(".bulle") };
  });
  var dernier = {};

  function maj(premier) {
    document.querySelectorAll("[data-sym]").forEach(function (el) {
      if (el.classList.contains("poste")) return;
      var s = el.dataset.sym, p = M.prix(m, s), v = M.variation(m, s);
      var cP = el.querySelector(".px"), cV = el.querySelector(".var");
      if (cP) cP.textContent = px(p);
      if (cV) { cV.textContent = pct(v); cV.className = cV.className.replace(/ ?(hausse|baisse)/g, "") + " " + sens(v); }
      if (!premier && el.tagName === "TR" && dernier[s] != null && dernier[s] !== p) {
        cP.classList.remove("flash-h", "flash-b"); void cP.offsetWidth; cP.classList.add(p > dernier[s] ? "flash-h" : "flash-b");
      }
      if (el.tagName === "TR") dernier[s] = p;
    });
    postes.forEach(function (P) {
      var v = M.variation(m, P.sym), haut = v >= 0;
      P.g.maj(M.bougies(m, P.sym), { n: 46, mm20: true, volume: true, libelleJour: function (i) { return M.date(i).toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); } });
      var t = P.el.querySelector(".cotation-tete");
      t.querySelector(".px").textContent = px(M.prix(m, P.sym));
      var cv = t.querySelector(".var"); cv.textContent = pct(v); cv.className = "var " + sens(v);
      P.el.classList.toggle("baisse-etat", !haut);
      if (P.leonH) { P.leonH.classList.toggle("cache", !haut); P.leonB.classList.toggle("cache", haut); }
      if (P.bulle) P.bulle.textContent = haut ? "Ça monte ! Je deviens tout vert." : "Ça baisse… je vire au rouge. On garde son calme.";
    });
  }
  maj(true);
  if (!calme) setInterval(function () { M.avancer(m); maj(false); }, 1600);
  addEventListener("resize", function () { maj(true); });
})();
