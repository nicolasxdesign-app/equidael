/* Equidael home page: the motion of the approved prototype (werk/ontwerp/proto-mix/mix.js), after BYQ Supply, in plain
   JavaScript (no GSAP: one requestAnimationFrame loop, the values of the BYQ code). Each part names its BYQ source.
   With prefers-reduced-motion nothing runs and everything stands in its end state; without JavaScript too (the
   styles in equidael.css only act under .js.beweeg). Loaded by src/pages/index.astro. */
(function () {
  "use strict";
  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


  /* vloeiend naar een sectie bij elke link naar #… (eigen tween, zodat het overal even zacht loopt) */
  var actieveTween = null;
  function scrollNaar(y, direct) {
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
    if (actieveTween) cancelAnimationFrame(actieveTween);
    if (direct) { window.scrollTo({ top: y, behavior: "instant" }); return; }
    var start = window.scrollY, d = y - start, t0 = performance.now();
    // korter en meteen vertrekken (Nicolas, 16-12-2026: "duurt lang"): was 0,7 tot 1,6 s met een trage start (cubic
    // in-out), en door scroll-behavior: smooth in global.css liep elke stap nog eens zelf na: tot 3 s in de praktijk
    // 18-12-2026 (Nicolas: "te rap, zoals een flits"): quart out legde het grootste stuk in de eerste 100 ms af.
    // Nu 0,8 tot 1,3 s met sine in-out: vertrekt zacht maar meteen, glijdt gelijkmatig en landt zacht.
    var duur = Math.min(1300, Math.max(800, Math.abs(d) / 5));
    var eio = function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; }; // sine in-out
    function stop() { cancelAnimationFrame(actieveTween); actieveTween = null; window.removeEventListener("wheel", stop); window.removeEventListener("touchstart", stop); }
    window.addEventListener("wheel", stop, { passive: true }); window.addEventListener("touchstart", stop, { passive: true });
    (function stap(nu) {
      var t = Math.min(1, (nu - t0) / duur);
      window.scrollTo({ top: start + d * eio(t), behavior: "instant" }); // nooit de CSS smooth erbovenop
      if (t < 1) actieveTween = requestAnimationFrame(stap); else stop();
    })(t0);
  }
  var doelen = {}; // per id een functie die de scrollpositie geeft (bv. #contact naar het einde van de duik)
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href*='#']");
    if (!a || a.origin !== location.origin || a.pathname.replace(/(index)?(\.html)?$/, "") !== location.pathname.replace(/(index)?(\.html)?$/, "")) return;
    var id = decodeURIComponent(a.hash.slice(1));
    var doel = id ? document.getElementById(id) : null;
    if (id && !doel) return;
    e.preventDefault();
    var kopH = (document.querySelector("[data-kop]") || { offsetHeight: 0 }).offsetHeight;
    var y = !doel || id === "top" ? 0 : (doelen[id] ? doelen[id]() : doel.getBoundingClientRect().top + window.scrollY - kopH);
    scrollNaar(y, reduce);
    if (doel && id !== "top") { if (!doel.hasAttribute("tabindex")) doel.setAttribute("tabindex", "-1"); doel.focus({ preventScroll: true }); }
    if (history.replaceState) history.replaceState(null, "", "#" + id);
  });

  /* fascia: de koperen lijn tussen de drie details wordt hier gebouwd, ook zonder beweging (dan staat ze er volledig) */
  var draad = (function () {
    var sec = document.querySelector("[data-draad]");
    if (!sec) return null;
    var veld = sec.querySelector(".draad-veld");
    var details = Array.prototype.slice.call(veld.querySelectorAll(".detail"));
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "draad-lijn"); svg.setAttribute("aria-hidden", "true"); svg.setAttribute("focusable", "false");
    var paden = [0, 1].map(function () { var p = document.createElementNS(NS, "path"); svg.appendChild(p); return p; });
    var stippen = details.map(function () { var c = document.createElementNS(NS, "circle"); c.setAttribute("r", "5"); svg.appendChild(c); return c; });
    veld.appendChild(svg);
    var lengte = [0, 0], stand = [1, 1];
    function teken(i, e) {
      e = Math.min(1, Math.max(0, e)); stand[i] = e;
      paden[i].style.strokeDasharray = lengte[i] + " " + lengte[i];
      paden[i].style.strokeDashoffset = (lengte[i] * (1 - e)).toFixed(2);
      paden[i].style.visibility = e > 0.001 ? "visible" : "hidden"; // anders tekent de ronde lijnkop een stipje
    }
    function layout() {
      var v = veld.getBoundingClientRect();
      svg.setAttribute("viewBox", "0 0 " + v.width.toFixed(1) + " " + v.height.toFixed(1));
      var m = details.map(function (el) { var r = el.getBoundingClientRect(); return { x: r.left - v.left + r.width / 2, y: r.top - v.top + r.height / 2 }; });
      [0, 1].forEach(function (i) {
        var a = m[i], b = m[i + 1], dy = b.y - a.y;
        paden[i].setAttribute("d", "M" + a.x.toFixed(1) + " " + a.y.toFixed(1) + " C" + a.x.toFixed(1) + " " + (a.y + dy * 0.62).toFixed(1) + " " + b.x.toFixed(1) + " " + (b.y - dy * 0.62).toFixed(1) + " " + b.x.toFixed(1) + " " + b.y.toFixed(1));
        lengte[i] = paden[i].getTotalLength();
        teken(i, stand[i]);
      });
      m.forEach(function (p, i) { stippen[i].setAttribute("cx", p.x.toFixed(1)); stippen[i].setAttribute("cy", p.y.toFixed(1)); });
    }
    layout();
    var rz; window.addEventListener("resize", function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
    window.addEventListener("load", layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    return {
      sec: sec, veld: veld, details: details, teken: teken,
      stip: function (i, aan) { stippen[i].classList.toggle("is-aan", aan); }
    };
  })();

  if (reduce) return;
  html.classList.add("beweeg");

  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var c01 = function (v) { return clamp(v, 0, 1); };
  var p1Out = function (t) { return 1 - (1 - t) * (1 - t); };
  var p2Out = function (t) { return 1 - Math.pow(1 - t, 3); };
  var p3Out = function (t) { return 1 - Math.pow(1 - t, 4); };
  var sineInOut = function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; };
  var smooth = function (cur, target, dt, lag) { return cur + (target - cur) * (1 - Math.exp(-dt / (lag * 0.35))); };
  var vh = window.innerHeight, vw = window.innerWidth;
  window.addEventListener("resize", function () { vh = window.innerHeight; vw = window.innerWidth; });
  var desktop = window.matchMedia("(min-width: 900px)");
  var draadVast = window.matchMedia("(min-width: 1100px) and (min-height: 700px)");
  var taken = [];
  var KOP = (document.querySelector("[data-kop]") || { offsetHeight: 72 }).offsetHeight;

  /* ---------- 1 · hero: ingezette foto zet open bij het scrollen (BYQ Babka Hero 7, hier op de scroll) ---------- */
  (function () {
    // data-hero-sectie, not data-hero: the starter puts data-hero="intro" on <html> (PageTransitions), and
    // querySelector("[data-hero]") then found the whole page, so the photo opened over 15,000 px instead of the hero.
    var sec = document.querySelector("[data-hero-sectie]");
    if (!sec) return;
    var vlak = sec.querySelector(".hero-vlak");
    var cur = 0;
    function zet(p) {
      var g = clamp(9.6 + 0.02 * vw, 16, 40);
      var e = 1 - p;
      vlak.style.setProperty("--in-x", g * e + "px");
      vlak.style.setProperty("--in-b", g * e + "px");
      vlak.style.setProperty("--in-r", 22 * e + "px");
      vlak.style.setProperty("--hero-s", 1 + 0.12 * e);
    }
    zet(0);
    taken.push(function (dt) {
      var r = sec.getBoundingClientRect();
      if (r.bottom < 0) return;
      var p = c01(-r.top / Math.max(1, sec.offsetHeight - (vh - KOP)));
      var n = smooth(cur, p, dt, 0.6);
      if (Math.abs(n - cur) < 1e-4) return;
      cur = n; zet(p2Out(cur));
    });
  })();

  /* ---------- koppen: woord per woord in met fade en blur, zodra ze 20 % in beeld zijn (in plaats van op de scroll,
     zodat er nooit een half verschoven kop blijft staan) ---------- */
  (function () {
    var koppen = Array.prototype.slice.call(document.querySelectorAll("main h2, .citaat p, [data-scrub]")).filter(function (h) { return !h.closest("[data-masker]"); });
    koppen.forEach(function (h) {
      var i = 0;
      (function split(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (deel) {
              if (!deel) return;
              if (/^\s+$/.test(deel)) { frag.appendChild(document.createTextNode(deel)); return; }
              var w = document.createElement("span"); w.className = "w"; w.textContent = deel; w.style.setProperty("--wi", i++); frag.appendChild(w);
            });
            n.parentNode.replaceChild(frag, n);
          } else if (n.nodeType === 1) split(n);
        });
      })(h);
      if (!h.hasAttribute("data-scrub")) h.classList.add("kop-in");
    });
    var o = new IntersectionObserver(function (items) {
      items.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("is-in"); o.unobserve(it.target); } });
    }, { threshold: 0.2 });
    koppen.forEach(function (h) { if (!h.hasAttribute("data-scrub")) o.observe(h); });
  })();

  /* ---------- 4 · voor elk paard: de woorden van de zin kleuren één voor één in op de scroll
     (BYQ Stringer Intro Text 2); alles staat vol voor het blok het midden van het scherm voorbij is ---------- */
  (function () {
    var blok = document.querySelector("[data-kleur]");
    if (!blok) return;
    var w = Array.prototype.slice.call(blok.querySelectorAll("[data-scrub] .w"));
    var n = w.length, cur = 0, laatst = -1;
    taken.push(function (dt) {
      var r = blok.getBoundingClientRect();
      // geen return als het blok boven het scherm is: wie snel voorbij scrolt, laat anders de laatste woorden
      // half ingekleurd achter (te weinig contrast); daar is p 1 en werkt de lus af tot alles vol staat
      if (r.top > vh && laatst <= 0) return;
      // begint als de bovenkant op 70 % staat, vol als de onderkant op 55 % van het scherm staat:
      // de kop is dan rond het midden van het scherm ingekleurd, de zin net daarna
      var p = c01((vh * 0.7 - r.top) / Math.max(1, r.height + vh * 0.15));
      cur = smooth(cur, p, dt, 0.25);
      if (Math.abs(cur - laatst) < 1e-3) return;
      laatst = cur;
      var k = cur * (n + 3);
      for (var i = 0; i < n; i++) w[i].style.setProperty("--o", (0.15 + 0.85 * c01((k - i) / 3)).toFixed(3));
    });
  })();

  /* ---------- opkomst (IO 0,1) ---------- */
  var io = new IntersectionObserver(function (items) {
    items.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add("is-in"); io.unobserve(it.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll("[data-op]").forEach(function (el) { io.observe(el); });

  /* parallax in het fotoblok */
  document.querySelectorAll("[data-parallax]").forEach(function (el) {
    var img = el.querySelector("img");
    taken.push(function () {
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = c01((vh - r.top) / (vh + r.height));
      img.style.setProperty("--py", (-6 + 12 * p) + "%");
    });
  });

  /* ---------- wissen: beelden openen bij binnenkomen (BYQ Nextwell: 15 % zichtbaar, rechterkaart 150 ms later) ---------- */
  var wis = Array.prototype.slice.call(document.querySelectorAll("[data-wis]"));
  wis.forEach(function (el) {
    if (el.closest(".m2")) el.style.transitionDelay = "0.15s";
  });
  taken.push(function () {
    for (var i = wis.length - 1; i >= 0; i--) {
      var r = wis[i].getBoundingClientRect();
      if (r.top < vh - r.height * 0.15 && r.bottom > 0) { wis[i].classList.add("is-in"); wis.splice(i, 1); }
    }
  });

  /* ---------- 6 · visie: kop gewoon bovenaan; de drie beelden wissen open (BYQ Nextwell) en drijven elk op een eigen snelheid ---------- */
  (function () {
    var kaarten = Array.prototype.slice.call(document.querySelectorAll(".mozaiek"));
    var snelheid = [-0.06, 0.08, -0.03];
    taken.push(function () {
      if (!desktop.matches) return;
      kaarten.forEach(function (k, i) {
        var r = k.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var midden = r.top + r.height / 2 - (parseFloat(k.style.getPropertyValue("--drijf")) || 0) - vh / 2;
        k.style.setProperty("--drijf", (midden * snelheid[i]).toFixed(1) + "px");
      });
    });
  })();

  /* ---------- 3 · fascia: de lijn tekent zich van detail naar detail; elk detail wist open als de lijn er aankomt.
     Op desktop vastgezet en op de scroll, op gsm volgt alles gewoon de scroll ---------- */
  (function () {
    if (!draad) return;
    var sec = draad.sec, d = draad.details, cur = -1;
    function wis(el, e) {
      e = p2Out(c01(e));
      el.style.setProperty("--wis", ((1 - e) * 100).toFixed(2) + "%");
      el.style.setProperty("--zoom", (1 + 0.18 * (1 - e)).toFixed(4));
    }
    function p2(e) {
      var v = p2Out(c01(e));
      sec.style.setProperty("--p2", v.toFixed(3));
      sec.classList.toggle("s1-uit", v > 0.995);
      sec.classList.toggle("s2-uit", v < 0.005);
    }
    function zetDesktop(p) {
      wis(d[0], p / 0.18);
      draad.teken(0, (p - 0.2) / 0.25);
      wis(d[1], (p - 0.4) / 0.12);
      p2((p - 0.42) / 0.12);
      draad.teken(1, (p - 0.5) / 0.25);
      wis(d[2], (p - 0.7) / 0.12);
      draad.stip(0, p > 0.12); draad.stip(1, p > 0.44); draad.stip(2, p > 0.74);
    }
    function zetGsm() {
      d.forEach(function (el) { wis(el, (vh * 0.92 - el.getBoundingClientRect().top) / (vh * 0.35)); });
      var v = draad.veld.getBoundingClientRect();
      var t = c01((vh * 0.7 - v.top) / (v.height * 0.8));
      draad.teken(0, t * 2); draad.teken(1, t * 2 - 1);
      draad.stip(0, t > 0.01); draad.stip(1, t >= 0.5); draad.stip(2, t >= 0.99);
      p2((vh * 0.92 - sec.querySelector(".s2").getBoundingClientRect().top) / (vh * 0.25));
    }
    taken.push(function (dt) {
      var r = sec.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      if (!draadVast.matches) { cur = -1; zetGsm(); return; }
      var t = c01((0.5 * vh - r.top) / Math.max(1, sec.offsetHeight - 0.5 * vh));
      var n = cur < 0 ? t : smooth(cur, t, dt, 0.5);
      if (Math.abs(n - cur) < 1e-4) return;
      cur = n; zetDesktop(cur);
    });
  })();

  /* ---------- 5 · praktisch: 90 telt op zodra het in beeld komt (BYQ Babka Stats 1: 1400 ms) ---------- */
  (function () {
    var tel = document.querySelector("[data-tel]");
    if (!tel) return;
    var doel = +tel.getAttribute("data-tel");
    tel.textContent = "0";
    var o = new IntersectionObserver(function (items) {
      if (!items[0].isIntersecting) return;
      o.disconnect();
      var t0 = performance.now();
      (function stap(nu) { var t = c01((nu - t0) / 1400); tel.textContent = Math.round(doel * p1Out(t)); if (t < 1) requestAnimationFrame(stap); })(t0);
    }, { threshold: 1 });
    o.observe(tel.closest("h3"));
  })();

  /* ---------- 9 · contact: de koperen lijn tekent de Q van het woordmerk, de Q gaat open als een lens op de wei
     (eigen code, QA 16-12-2026; geen pin). Loopt op de scroll terwijl de band binnenkomt, klaar als de bovenkant van
     de band de bovenkant van het scherm raakt. ---------- */
  (function () {
    var sec = document.querySelector("[data-q]");
    if (!sec) return;
    var podium = sec.querySelector(".masker-podium");
    var laag = sec.querySelector(".q-laag");
    var ring = laag.querySelector(".q-ring");
    // de Q in de eenheden van het woordmerk (6776 breed): midden 1299 / 495, ring op straal 450 (binnen 415)
    var NAT_W = 6776, Q = { x: 1299, y: 495, rBinnen: 415, rRing: 450, half: 35 };
    var L = null, cur = 0;
    // fases op de voortgang p (0 = de Q komt onderaan in beeld, 1 = band bovenaan)
    // Ritme (Nicolas, 16-12-2026: "iets met de snelheid"): de lijn tekent sneller (eerst de helft van de scroll), zodat
    // het opengaan meer dan de helft krijgt; voordien ging de lens van het oog naar de hele band in ~90 px scroll.
    var TEKEN = [0, 0.3], STAART = [0.22, 0.4], WIJK = [0.3, 0.5], OPEN = [0.34, 0.94], RAND = [0.8, 1], BAND = [0.74, 1];
    var fase = function (p, f) { return c01((p - f[0]) / (f[1] - f[0])); };

    function layout() {
      var pr = podium.getBoundingClientRect(), lr = laag.getBoundingClientRect();
      if (!pr.width || !lr.width) return;
      var k = lr.width / NAT_W;
      var cx = lr.left - pr.left + Q.x * k, cy = lr.top - pr.top + Q.y * k;
      var verst = Math.max(Math.hypot(cx, cy), Math.hypot(pr.width - cx, cy), Math.hypot(cx, pr.height - cy), Math.hypot(pr.width - cx, pr.height - cy));
      L = { k: k, cx: cx, cy: cy, rMax: verst + 2, qY: cy / pr.height, h: pr.height };
      podium.style.setProperty("--lens-x", cx + "px");
      podium.style.setProperty("--lens-y", cy + "px");
      zet(cur);
    }
    function zet(p) {
      if (!L) return;
      podium.style.setProperty("--ring", 1 - sineInOut(fase(p, TEKEN)));
      podium.style.setProperty("--staart", 1 - p1Out(fase(p, STAART)));
      podium.style.setProperty("--letters", 1 - fase(p, WIJK));
      // de lens: eerst vult het oog van de Q zich (tot de binnenstraal), dan groeit ze tot de hele band
      var o = fase(p, OPEN);
      var rBinnen = Q.rBinnen * L.k;
      // zonder stilstand bij het oog: het oog vult versnellend (t²), daarna loopt de straal met dezelfde snelheid door
      // en remt pas op het einde af (cubische Hermite met beginhelling = eindhelling van het vullen, eindhelling 0).
      // Voordien stopten beide curves bij het oog, zodat de lens daar even bleef hangen.
      var A = 0.18, r;
      if (o < A) { r = rBinnen * (o / A) * (o / A); }
      else {
        var t = (o - A) / (1 - A), d = L.rMax - rBinnen, m0 = Math.min((2 * rBinnen / A) * (1 - A), 3 * d);
        r = rBinnen + (3 * t * t - 2 * t * t * t) * d + (t * t * t - 2 * t * t + t) * m0;
      }
      podium.style.setProperty("--lens-r", r + "px");
      // de koperen rand groeit mee rond de lens en verdwijnt op het einde
      ring.setAttribute("r", Math.max(Q.rRing, r / L.k + Q.half));
      podium.style.setProperty("--rand", 1 - fase(p, RAND));
      var band = p2Out(fase(p, BAND));
      podium.style.setProperty("--band", band);
      podium.style.setProperty("--donker", band);
      podium.style.setProperty("--band-zicht", band > 0.02 ? "visible" : "hidden");
    }
    function voortgang() {
      // het midden van de Q, als deel van de schermhoogte: start zodra ze onderaan binnenkomt, klaar als de band bovenaan staat
      var top = sec.getBoundingClientRect().top;
      var eind = L.qY * L.h, start = vh;
      return c01((start - (top + eind)) / Math.max(1, start - eind));
    }
    taken.push(function (dt) {
      if (!L) return;
      var r = sec.getBoundingClientRect();
      // ver buiten beeld: meteen de juiste stand, zodat de band na een snelle sprong nooit half open binnenkomt
      if (r.bottom < -vh || r.top > vh * 1.5) { var doel = voortgang(); if (doel !== cur) { cur = doel; zet(cur); } return; }
      var n = smooth(cur, voortgang(), dt, 0.5);
      if (Math.abs(n - cur) < 1e-4) return;
      cur = n; zet(cur);
    });
    // links naar #contact: de band bovenaan, dan is de Q helemaal open en staan de gegevens er
    doelen.contact = function () { return sec.getBoundingClientRect().top + window.scrollY; };
    var rz; window.addEventListener("resize", function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
    layout();
    cur = voortgang(); zet(cur); // bij laden midden in of voorbij de band: meteen de juiste stand
    // rechtstreeks op /#contact: naar dezelfde plek als een klik, met de Q open (de browser zet het anker 180 px lager)
    // (PageTransitions zet de pagina bij het binnenkomen zelf op het anker: daarna, twee beelden later)
    if (location.hash === "#contact") window.addEventListener("load", function () {
      requestAnimationFrame(function () { requestAnimationFrame(function () { window.scrollTo({ top: doelen.contact(), behavior: "instant" }); }); });
    });
  })();

  var vorige = performance.now();
  function lus(nu) {
    var dt = Math.min(nu - vorige, 100) / 1000; vorige = nu;
    for (var i = 0; i < taken.length; i++) taken[i](dt);
    requestAnimationFrame(lus);
  }
  requestAnimationFrame(lus);
})();
