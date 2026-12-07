/* RAV · app instalable: registra el service worker y ofrece "Instalar app". */
(function () {
  "use strict";

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }

  var instalada = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (instalada) return;
  try { if (localStorage.getItem("rav.pwa.oculto") === "1") return; } catch (_) {}

  var esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  var evento = null;

  function mostrar(texto, conBoton) {
    if (document.getElementById("pwaBanner")) return;
    var b = document.createElement("div");
    b.id = "pwaBanner";
    b.setAttribute("role", "dialog");
    b.setAttribute("aria-label", "Instalar RAV");
    b.innerHTML =
      '<img src="img/pwa-192.png" alt="" width="44" height="44">' +
      "<p>" + texto + "</p>" +
      (conBoton ? '<button type="button" id="pwaInstalar">Instalar</button>' : "") +
      '<button type="button" id="pwaCerrar" aria-label="Cerrar">✕</button>';
    var css = document.createElement("style");
    css.textContent =
      "#pwaBanner{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:99999;display:flex;align-items:center;gap:10px;" +
      "max-width:460px;margin:0 auto;padding:10px 12px;border-radius:18px;background:#0e4a22;color:#fff;box-shadow:0 8px 28px rgba(0,0,0,.35);font:600 15px/1.25 MiLetra,system-ui,sans-serif}" +
      "#pwaBanner img{border-radius:10px;background:#f7eed9}#pwaBanner p{margin:0;flex:1}" +
      "#pwaBanner button{font:inherit;border:0;border-radius:12px;padding:9px 14px;cursor:pointer}" +
      "#pwaInstalar{background:#8bd84a;color:#0e4a22;font-weight:800}#pwaCerrar{background:transparent;color:#fff;padding:6px 8px}";
    document.head.appendChild(css);
    document.body.appendChild(b);
    document.getElementById("pwaCerrar").onclick = function () {
      b.remove();
      try { localStorage.setItem("rav.pwa.oculto", "1"); } catch (_) {}
    };
    var inst = document.getElementById("pwaInstalar");
    if (inst) {
      inst.onclick = function () {
        if (!evento) return;
        evento.prompt();
        evento.userChoice.then(function () {}, function () {});
        evento = null;
        b.remove();
      };
    }
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    evento = e;
    mostrar("Instala RAV en tu celular y ábrela como una app.", true);
  });
  window.addEventListener("appinstalled", function () {
    var b = document.getElementById("pwaBanner");
    if (b) b.remove();
  });

  // iPhone no tiene botón de instalar: se explica cómo hacerlo desde Safari.
  if (esIOS) {
    window.addEventListener("load", function () {
      setTimeout(function () {
        mostrar("Para instalar RAV: toca <b>Compartir</b> ⬆︎ y luego <b>Añadir a pantalla de inicio</b>.", false);
      }, 2500);
    });
  }
})();
