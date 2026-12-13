/* Jack Finance — page « Le coffre » : la porte s'ouvre au premier passage, poussière d'or, coffres au toucher. */
(function () {
  var calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var porte = document.querySelector(".porte-entree");
  var dejaVu = false;
  try { dejaVu = sessionStorage.getItem("jf-site-porte") === "1"; sessionStorage.setItem("jf-site-porte", "1"); } catch (e) {}
  if (porte) {
    if (calme || dejaVu) porte.remove();
    else {
      document.documentElement.classList.add("porte-active");
      setTimeout(function () { porte.classList.add("ouvre"); }, 900);
      setTimeout(function () { porte.remove(); document.documentElement.classList.remove("porte-active"); }, 2300);
      porte.addEventListener("click", function () { porte.remove(); document.documentElement.classList.remove("porte-active"); });
    }
  }
  /* Coffres : ouverture au toucher (les écrans tactiles n'ont pas de survol) */
  document.querySelectorAll(".coffret").forEach(function (c) {
    c.addEventListener("click", function () { c.classList.toggle("ouvert"); });
    c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.classList.toggle("ouvert"); } });
  });
  /* Poussière d'or dans le haut de page */
  var hero = document.querySelector(".hero");
  if (hero && !calme) {
    var z = document.createElement("div"); z.className = "poussiere"; z.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 26; i++) {
      var p = document.createElement("i");
      p.style.left = (Math.random() * 100).toFixed(1) + "%";
      p.style.animationDelay = (-Math.random() * 14).toFixed(1) + "s";
      p.style.animationDuration = (9 + Math.random() * 8).toFixed(1) + "s";
      var t = (2 + Math.random() * 3).toFixed(1) + "px"; p.style.width = t; p.style.height = t;
      z.appendChild(p);
    }
    hero.prepend(z);
  }
})();
