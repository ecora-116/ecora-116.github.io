/* RAV · pantallas con más contenido: podio, puntos, insignias, retos, etc.
   Usa lo que ya hay en app.js (state, ranking, REWARDS, CONFIG). */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (v) { return String(v).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); };

  var MASCOT = '<img class="mascot" src="img/rav-hoja.webp" alt="Hojita, la mascota de RAV" width="120" height="120">';
  var LOCK = '<svg class="lock" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2Zm-7-2a2 2 0 0 1 4 0v2h-4V7Z"/></svg>';
  var CROWN = '<svg class="crown" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="#f5b800" d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8Z"/></svg>';

  var FACTS = [
    "Una botella de PET puede tardar cientos de años en degradarse.",
    "El aluminio se puede reciclar una y otra vez sin perder calidad.",
    "Reciclar una lata de aluminio ahorra cerca del 95 % de la energía que cuesta hacerla nueva.",
    "El cartón limpio y seco se puede reciclar varias veces.",
    "Las botellas de PET recicladas pueden convertirse en ropa y mochilas.",
    "Un residuo mojado o con comida es más difícil de reciclar: sécalo antes de tirarlo."
  ];

  var BADGES = [
    { name: "Primera basura", hint: "Haz tu primer depósito", ok: function (s) { return s.escaneos >= 1; } },
    { name: "10 depósitos", hint: "Llega a 10 depósitos", ok: function (s) { return s.escaneos >= 10; } },
    { name: "100 puntos", hint: "Gana 100 puntos", ok: function (s) { return s.ganados >= 100; } },
    { name: "250 puntos", hint: "Gana 250 puntos", ok: function (s) { return s.ganados >= 250; } },
    { name: "500 puntos", hint: "Gana 500 puntos", ok: function (s) { return s.ganados >= 500; } },
    { name: "Top 3", hint: "Llega al podio", ok: function (s) { return s.posicion > 0 && s.posicion <= 3; } }
  ];

  function logged() { return Boolean(state.token); }

  /* ---------- RANKING ---------- */
  function renderPodium() {
    var el = $("podium");
    if (!el) return;
    var top = (ranking || []).slice(0, 3);
    if (top.length < 1) { el.innerHTML = ""; return; }
    var order = [1, 0, 2];
    el.innerHTML = order.map(function (i) {
      var r = top[i];
      if (!r) return '<div class="pod empty"></div>';
      var place = i + 1;
      return '<div class="pod p' + place + '">' +
        (place === 1 ? CROWN : "") +
        '<span class="pod-av">' + esc(String(r.usuario).charAt(0).toUpperCase()) + '</span>' +
        '<strong class="pod-name">' + esc(r.usuario) + '</strong>' +
        '<span class="pod-pts">' + (Number(r.ganados) || 0) + ' pts</span>' +
        '<span class="pod-base">' + place + '</span></div>';
    }).join("");
  }

  function renderMyRank() {
    var el = $("myRank");
    if (!el) return;
    if (!logged()) { el.innerHTML = '<p class="myrank-text">Entra a tu cuenta para ver tu lugar.</p>'; return; }
    var pos = state.posicion || 0;
    var msg = "Aún no estás en el ranking. ¡Haz tu primer depósito!";
    if (pos) {
      var above = ranking[pos - 2];
      var falta = above ? Math.max(1, (Number(above.ganados) || 0) - state.ganados + 1) : 0;
      msg = pos === 1 ? "Vas en el lugar 1. ¡Sigue así!" :
        "Vas en el lugar " + pos + (falta ? ", te faltan " + falta + " puntos para subir." : ".");
    }
    el.innerHTML = '<span class="myrank-pos">' + (pos ? "#" + pos : "—") + '</span><p class="myrank-text">' + esc(msg) + '</p>';
  }

  function renderGroups() {
    var el = $("groups");
    if (!el) return;
    var g = window.RAV_GRUPOS || [];
    if (!g.length) { el.hidden = true; return; }
    el.hidden = false;
    var max = Math.max.apply(null, g.map(function (x) { return x.puntos; })) || 1;
    el.innerHTML = '<p class="eyebrow dark">RETO DE GRUPOS</p><h2>¿Qué grupo va ganando?</h2>' +
      g.map(function (x, i) {
        return '<div class="grow"><span class="gname">' + esc(x.nombre) + '</span>' +
          '<div class="progress"><div style="width:' + Math.round(x.puntos / max * 100) + '%"></div></div>' +
          '<span class="gpts">' + x.puntos + '</span></div>';
      }).join("");
  }

  /* ---------- PREMIOS ---------- */
  function renderPointsBar() {
    var el = $("pointsBar");
    if (!el) return;
    if (!logged()) {
      el.innerHTML = '<div class="pb-top"><div><p class="pb-label">Tus puntos</p><p class="pb-num">—</p></div><img src="img/regalo.png" alt="" width="64" height="64"></div><p class="muted">Entra a tu cuenta para ver cuánto te falta para tu primer premio.</p>';
      return;
    }
    var next = REWARDS.slice().sort(function (a, b) { return a.cost - b.cost; }).find(function (r) { return state.saldo < r.cost; });
    var pct = next ? Math.min(100, Math.round(state.saldo / next.cost * 100)) : 100;
    var txt = next ? "Te faltan " + (next.cost - state.saldo) + " puntos para: " + next.name : "Ya alcanzas todos los premios.";
    el.innerHTML = '<div class="pb-top"><div><p class="pb-label">Tus puntos</p><p class="pb-num">' + state.saldo + '</p></div><img src="img/regalo.png" alt="" width="64" height="64"></div>' +
      '<div class="progress" aria-hidden="true"><div style="width:' + pct + '%"></div></div><p class="pb-next">' + esc(txt) + '</p>';
  }

  function decorateRewards() {
    var list = $("rewardList");
    if (!list) return;
    var items = list.querySelectorAll(".reward");
    REWARDS.forEach(function (r, i) {
      var el = items[i];
      if (!el) return;
      var locked = !logged() || state.saldo < r.cost;
      el.classList.toggle("locked", locked);
      var old = el.querySelector(".lock"); if (old) old.remove();
      if (locked) el.insertAdjacentHTML("afterbegin", LOCK);
    });
    if (!list.querySelector(".soon")) {
      list.insertAdjacentHTML("beforeend", '<article class="reward soon locked">' + LOCK + '<img class="reward-icon" src="img/estrella.png" alt="" width="46" height="46"><div class="reward-body"><h3>Premio sorpresa</h3><p>Muy pronto habrá más premios.</p><p class="reward-cost">Próximamente</p></div></article>');
    }
  }

  function renderRedeems() {
    var el = $("myRedeems");
    if (!el) return;
    var list = (state.canjes || []);
    el.innerHTML = '<h2>Mis canjes</h2>' + (list.length ?
      '<ul class="canjes">' + list.slice().reverse().map(function (c) {
        return '<li><img src="img/' + esc(c.icon || "regalo") + '.png" alt="" width="32" height="32"><span>' + esc(c.name) + '</span><em>-' + c.cost + ' pts</em></li>';
      }).join("") + '</ul>' :
      '<p class="muted">Todavía no has canjeado nada. Cuando lo hagas, aparecerá aquí.</p>');
  }

  function renderBadges() {
    var el = $("badges");
    if (!el) return;
    var s = { escaneos: state.escaneos || 0, ganados: state.ganados || 0, posicion: state.posicion || 0 };
    var got = BADGES.filter(function (b) { return logged() && b.ok(s); }).length;
    el.innerHTML = '<div class="section-head"><div><h2>Insignias</h2><p class="muted">Llevas ' + got + ' de ' + BADGES.length + '.</p></div></div><div class="badges">' +
      BADGES.map(function (b) {
        var ok = logged() && b.ok(s);
        return '<div class="badge' + (ok ? " got" : "") + '"><span class="badge-ic">' + (ok ? '<img src="img/estrella.png" alt="" width="34" height="34">' : LOCK) + '</span><strong>' + esc(b.name) + '</strong><small>' + esc(ok ? "¡Conseguida!" : b.hint) + '</small></div>';
      }).join("") + '</div>';
  }

  /* ---------- ESCANEAR ---------- */
  function renderScan() {
    var big = $("escanear");
    if (big) big.innerHTML = '<div class="mascot-row">' + MASCOT + '<p class="bubble">' + esc(logged() ? "¡Listo! Toca el botón y apunta al QR del bote." : "¡Hola! Toca el botón y apunta al QR del bote.") + '</p></div>' + '<a class="bigscan-btn" href="ra.html"><span class="ring"></span><span class="ring r2"></span><img src="img/logo.png" alt="" width="150"><strong>Basura en su lugar</strong><small>Toca para abrir la cámara</small></a>' +
      '<img class="float f1" width="40" src="img/botella.png" alt="" aria-hidden="true"><img class="float f2" width="54" src="img/lata.png" alt="" aria-hidden="true"><img class="float f3" width="64" src="img/carton.png" alt="" aria-hidden="true">';
    var mini = $("scanMini");
    if (mini) mini.innerHTML =
      '<div><strong>' + (logged() ? state.escaneos : "—") + '</strong><span>Depósitos</span></div>' +
      '<div><strong>' + (logged() ? state.ganados : "—") + '</strong><span>Puntos ganados</span></div>' +
      '<div><strong>' + (logged() && state.posicion ? "#" + state.posicion : "—") + '</strong><span>Tu lugar</span></div>';
    var steps = $("scanSteps");
    if (steps) steps.innerHTML = [
      ["botella", "1", "Escanea el QR del bote"],
      ["lata", "2", "Deposita tu residuo"],
      ["carton", "3", "La IA lo ve"],
      ["estrella", "4", "Ganas puntos"]
    ].map(function (p) { return '<div class="mstep"><img src="img/' + p[0] + '.png" alt="" width="34" height="34"><b>' + p[1] + '</b><span>' + p[2] + '</span></div>'; }).join("");
    var fact = $("fact");
    if (fact) {
      var day = Math.floor(Date.now() / 86400000);
      fact.innerHTML = '<p class="eyebrow dark">¿SABÍAS QUE…?</p><p class="fact-text">' + esc(FACTS[day % FACTS.length]) + '</p>';
    }
  }

  /* ---------- INICIO ---------- */
  function renderHello() {
    var el = $("hello");
    if (!el) return;
    var nombre = logged() && state.usuario ? String(state.usuario).split(" ")[0] : "";
    var msg = logged() ?
      "¡Hola, " + nombre + "! " + (state.escaneos ? "Llevas " + state.escaneos + " depósitos. ¡Sigue así!" : "Haz tu primer depósito y gana 20 puntos.") :
      "¡Hola! Entra a tu cuenta para guardar tus puntos y subir en el ranking.";
    el.innerHTML = MASCOT + '<p class="bubble">' + esc(msg) + '</p>';
  }

  function renderHome() {
    renderHello();
    /* Impacto y reto de la semana necesitan datos del servidor (material y fecha de cada depósito).
       Mientras no existan, esa fila se esconde. */
    var extra = $("inicioExtra");
    var m = window.RAV_IMPACTO || null;
    if (extra) extra.hidden = !(logged() && m);
    var imp = $("impact");
    if (imp && logged() && m) {
      imp.innerHTML = '<p class="eyebrow dark">TU IMPACTO</p><h2>Lo que has depositado</h2><div class="impact"><div><img src="img/botella.png" alt="" width="40"><strong>' + m.pet + '</strong><span>PET</span></div><div><img src="img/lata.png" alt="" width="40"><strong>' + m.alu + '</strong><span>Aluminio</span></div><div><img src="img/carton.png" alt="" width="40"><strong>' + m.car + '</strong><span>Cartón</span></div></div>';
    }
    var wk = $("weekly");
    if (wk && logged() && m) {
      var meta = 5, n = window.RAV_SEMANA || 0;
      wk.innerHTML = '<p class="eyebrow dark">RETO DE LA SEMANA</p><h2>Haz ' + meta + ' depósitos</h2><p class="muted">Cada semana hay un reto nuevo.</p><div class="progress" aria-hidden="true"><div style="width:' + Math.min(100, Math.round(n / meta * 100)) + '%"></div></div><p class="small">' + Math.min(n, meta) + " de " + meta + " esta semana</p>";
    }
    var b = $("binsCard");
    if (b) b.innerHTML = '<p class="eyebrow dark">DÓNDE ESTÁN LOS BOTES</p><h2>Botes RAV</h2><ul class="bins"><li><img src="img/reciclaje.png" alt="" width="34" height="34"><div><strong>Bote prototipo</strong><span>Código ECORA-PROTOTIPO · Escuela</span></div><em>Activo</em></li></ul>';
  }

  function renderExtras() {
    try {
      renderPodium(); renderMyRank(); renderGroups();
      renderPointsBar(); decorateRewards(); renderBadges();
      renderScan(); renderHome();
    } catch (e) { /* si algo falla aquí, el resto de la página sigue funcionando */ }
  }

  /* Se vuelve a dibujar cada vez que app.js dibuja */
  var origAll = renderAll, origRank = renderRanking, origRew = renderRewards;
  renderAll = function () { origAll(); renderExtras(); };
  renderRanking = function () { origRank(); renderPodium(); renderMyRank(); };
  renderRewards = function () { origRew(); decorateRewards(); };

  renderExtras();
})();
