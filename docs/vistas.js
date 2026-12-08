/* Pantallas de RAV: cada enlace muestra su propia pantalla (Inicio, Escanear, Ranking, Premios, Ayuda). */
(function () {
  "use strict";
  var DONDE = {
    inicio: "inicio", como: "inicio", cuenta: "inicio",
    escanear: "escanear", metas: "escanear",
    ranking: "ranking", recompensas: "premios", premios: "premios",
    ayuda: "ayuda"
  };
  var NAV = { inicio: "#inicio", escanear: "#escanear", ranking: "#ranking", premios: "#recompensas", ayuda: "#ayuda" };
  var actual = "";

  function mostrar(vista) {
    actual = vista;
    document.querySelectorAll("[data-view]").forEach(function (el) {
      el.classList.toggle("view-off", el.getAttribute("data-view") !== vista);
    });
    document.querySelectorAll(".links a, .tabbar a").forEach(function (a) {
      if (a.getAttribute("href") === NAV[vista]) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function ir() {
    var id = (location.hash || "#inicio").slice(1);
    var vista = DONDE[id] || "inicio";
    mostrar(vista);
    var el = document.getElementById(id);
    if (el && id !== vista && id !== "inicio") el.scrollIntoView();
    else { window.scrollTo(0, 0); setTimeout(function () { window.scrollTo(0, 0); }, 60); }
  }

  /* Si otro código pide mostrar algo que está en otra pantalla, se cambia de pantalla primero */
  var original = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () {
    var v = this.closest("[data-view]");
    if (v && v.classList.contains("view-off")) mostrar(v.getAttribute("data-view"));
    return original.apply(this, arguments);
  };

  window.addEventListener("hashchange", ir);
  ir();
})();
