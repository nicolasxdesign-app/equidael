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
    if (direct) { window.scrollTo(0, y); return; }
    var start = window.scrollY, d = y - start, t0 = performance.now();
    var duur = Math.min(1600, Math.max(700, Math.abs(d) / 3));
    var eio = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    function stop() { cancelAnimationFrame(actieveTween); actieveTween = null; window.removeEventListener("wheel", stop); window.removeEventListener("touchstart", stop); }
    window.addEventListener("wheel", stop, { passive: true }); window.addEventListener("touchstart", stop, { passive: true });
    (function stap(nu) {
      var t = Math.min(1, (nu - t0) / duur);
      window.scrollTo(0, start + d * eio(t));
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
  var sineIn = function (t) { return 1 - Math.cos(t * Math.PI / 2); };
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

  /* ---------- 4 · voor elk paard: de woorden van kop en zin kleuren één voor één in op de scroll
     (BYQ Stringer Intro Text 2); alles staat vol voor het blok het midden van het scherm voorbij is ---------- */
  (function () {
    var blok = document.querySelector("[data-kleur]");
    if (!blok) return;
    var w = Array.prototype.slice.call(blok.querySelectorAll("[data-scrub] .w"));
    var n = w.length, cur = 0, laatst = -1;
    taken.push(function (dt) {
      var r = blok.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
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

  /* ---------- 9 · contact: door de Q van het woordmerk de wei in (BYQ gem Text Mask Zoom, 380vh, scrub 0,9) ---------- */
  (function () {
    var sec = document.querySelector("[data-masker]");
    if (!sec) return;
    var podium = sec.querySelector(".masker-podium");
    var foto = sec.querySelector(".masker-foto");
    var svg = sec.querySelector(".masker-laag");
    var mask = svg.querySelector("mask");
    var mRect = svg.querySelector(".m-rect"), vlak = svg.querySelector(".masker-vlak"), woord = svg.querySelector(".m-woord");
    var patrijs = sec.querySelector(".masker-patrijs");
    // the hole of the Q in the wordmark (src/assets/logo/wordmark.svg, 6776 × 991): centre 1299 / 495, inner radius 415
    var NAT_W = 6776, NAT_H = 991, Q = { x: 1299, y: 495, r: 415 };
    var L = null, cur = 0;

    function layout() {
      var w = podium.clientWidth, h = podium.clientHeight;
      if (!w || !h) return;
      svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      [mask, mRect, vlak].forEach(function (el) { el.setAttribute("width", w); el.setAttribute("height", h); });
      var iw = Math.min(w * 0.9, h * 0.42 * NAT_W / NAT_H), ih = iw * NAT_H / NAT_W, x = (w - iw) / 2, y = (h - ih) / 2, k = iw / NAT_W;
      woord.setAttribute("x", x); woord.setAttribute("y", y); woord.setAttribute("width", iw); woord.setAttribute("height", ih);
      var cxU = x + Q.x * k, cyU = y + Q.y * k, a = Q.r * k, b = Q.r * k;
      var aU = a * 0.78, bU = b * 0.78, dKx = w / 2 * 1.45, dKy = h / 2 * 1.45;
      var u1 = Math.min(0.5, Math.max(2 * bU * 1.2 / h, 2 * aU * 1.2 / w, 1 / 20));
      var K = Math.max(6, Math.sqrt(Math.pow(w / 2 / a, 2) + Math.pow(h / 2 / b, 2)) * 1.12);
      var ox = (K * cxU - w / 2) / (K - 1), oy = (K * cyU - h / 2) / (K - 1);
      svg.style.transformOrigin = ox + "px " + oy + "px";
      L = { w: w, h: h, K: K, ox: ox, oy: oy, cxU: cxU, cyU: cyU, aU: aU, bU: bU, u1: u1, dKx: dKx, dKy: dKy };
      apply(cur * 10.2);
    }
    function dive(s) {
      var K = L.K, f0 = 0.8 * K, f1 = 0.95 * K;
      svg.style.transform = "scale(" + s + ")";
      svg.style.opacity = s <= f0 ? 1 : 1 - c01((s - f0) / (f1 - f0));
      var t = Math.log(s) / Math.log(K);
      var u = Math.exp((1 - t) * Math.log(L.u1));
      var cx = L.ox + s * (L.cxU - L.ox), cy = L.oy + s * (L.cyU - L.oy);
      var ex = Math.min(Math.exp((1 - t) * Math.log(L.aU) + t * Math.log(L.dKx)) / u, L.w / 2);
      var ey = Math.min(Math.exp((1 - t) * Math.log(L.bU) + t * Math.log(L.dKy)) / u, L.h / 2);
      patrijs.style.transform = "translate(" + (cx - u * L.w / 2) + "px," + (cy - u * L.h / 2) + "px) scale(" + u + ")";
      patrijs.style.clipPath = "ellipse(" + ex + "px " + ey + "px at 50% 50%)";
    }
    function apply(time) {
      if (!L) return;
      dive(Math.pow(L.K, sineIn(c01((time - 0.8) / 6.2))));
      patrijs.style.opacity = 1 - c01((time - 7.05) / 0.15);
      foto.style.transform = "scale(" + (1 + 0.06 * c01((time - 7.35) / 2.4)) + ")";
      var band = p2Out(c01((time - 7.6) / 1.1));
      podium.style.setProperty("--band", band);
      podium.style.setProperty("--donker", band);
      podium.style.setProperty("--band-zicht", band > 0.02 ? "visible" : "hidden");
    }
    taken.push(function (dt) {
      var r = sec.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) return;
      var p = c01(-r.top / Math.max(1, sec.offsetHeight - vh));
      cur = smooth(cur, p, dt, 0.9);
      apply(cur * 10.2);
    });
    // links naar #contact gaan naar het einde van de duik, waar de gegevens staan
    doelen.contact = function () { return sec.getBoundingClientRect().top + window.scrollY + sec.offsetHeight - vh; };
    var rz; window.addEventListener("resize", function () { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
    layout();
  })();

  var vorige = performance.now();
  function lus(nu) {
    var dt = Math.min(nu - vorige, 100) / 1000; vorige = nu;
    for (var i = 0; i < taken.length; i++) taken[i](dt);
    requestAnimationFrame(lus);
  }
  requestAnimationFrame(lus);
})();
