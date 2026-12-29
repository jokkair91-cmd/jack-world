/* Jack Desk : menu, pages et thème. */
(function () {
  const vue = document.getElementById("vue");
  function ecrire(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { alert("Ton navigateur refuse d’enregistrer. Tes essais seront perdus en fermant la page."); } }
  const jack = (html, classe, pose) => `<div class="jack"><img src="images/lynx-tete-${{ hausse: "content", reflechit: "reflechit" }[pose] || "explique"}.webp" alt="" class="jack-avatar"><div class="jack-bulle"><b>Victor</b><div>${html}</div></div></div>`;
  function route() {
    const h = location.hash.replace(/^#\/?/, "").replace(/^bot\/?/, "").split("/").map(decodeURIComponent), v = ["trader", "analyste", "outils", "labo"].includes(h[0]) ? h[0] : "bots";
    document.querySelectorAll("#nav a").forEach(a => { const on = a.dataset.v === v; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
    document.title = { bots: "Jack Desk", trader: "Bot Trader, Jack Desk", analyste: "L’analyste, Jack Desk", outils: "Les 11 outils, Jack Desk", labo: "Le labo, Jack Desk" }[v];
    vue._traces = null; vue.classList.remove("entre"); void vue.offsetWidth; vue.classList.add("entre");
    window.JB_VUE_BOT(vue, { jack, ecrire }, h[0], h[1], h[2]); scrollTo(0, 0);
  }
  document.getElementById("theme").onclick = () => { const t = document.documentElement.dataset.theme === "light" ? "dark" : "light"; document.documentElement.dataset.theme = t; try { localStorage.setItem("jackdesk-theme", t); } catch (e) { } if (vue._traces) vue._traces(); };
  addEventListener("hashchange", route); route();
})();
