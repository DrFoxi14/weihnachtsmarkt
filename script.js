// Weihnachtsmärkte aus der Luft — v5, modern luxury (Apple-like).
// Real Leaflet map, cities at their real coordinates, drone flight = map flight.
// Order: Nürnberg -> Dresden -> Wien -> München -> Köln.
// v5: visual system only — airy hero, minimal HUD, slim route pill, soft radii,
// restrained burgundy/gold/green, grain + bokeh removed, snow subtle.
// All behaviour from v4 kept: flights, gallery, tasting, quiz, timeline, cinema.
(function () {
  'use strict';

  var MARKETS = [
    { id: 'nuernberg', num: 1, name: 'Nürnberg', lat: 49.4521, lng: 11.0767,
      leg: { dir: 'Start', km: null, label: 'Start · Hauptmarkt' } },
    { id: 'dresden', num: 2, name: 'Dresden', lat: 51.0504, lng: 13.7373,
      leg: { dir: 'Nordost', km: 308, label: 'Nordost · ca. 308 km' } },
    { id: 'wien', num: 3, name: 'Wien', lat: 48.2082, lng: 16.3738,
      leg: { dir: 'Südost', km: 481, label: 'Südost · ca. 481 km' } },
    { id: 'muenchen', num: 4, name: 'München', lat: 48.1371, lng: 11.5754,
      leg: { dir: 'West', km: 402, label: 'West · ca. 402 km' } },
    { id: 'koeln', num: 5, name: 'Köln', lat: 50.9375, lng: 6.9603,
      leg: { dir: 'Nordwest', km: 575, label: 'Nordwest · ca. 575 km' } }
  ];
  var TOTAL_KM = 1766;

  /* ---------- Extras per market (only verified facts from REPORT.md) ---------- */
  var EXTRAS = {
    nuernberg: {
      timeline: [
        { d: '27. Nov.', t: 'Eröffnung', s: 'Das Christkind spricht den Prolog, 17.30 Uhr, vom Balkon der Frauenkirche.' },
        { d: 'täglich', t: 'Marktzeit', s: '10–21 Uhr — Rostbratwürste, Elisenlebkuchen und Glühwein.' },
        { d: '24. Dez.', t: 'Schluss', s: 'Letzter Markttag, 10–14 Uhr.' }
      ],
      taste: [
        { n: 'Nürnberger Rostbratwürste', s: 'Kleine Würste vom Grill — mit Senf, direkt auf dem Hauptmarkt gegessen.' },
        { n: 'Elisenlebkuchen', s: 'Weicher Lebkuchen mit Nüssen — das Gebäck, nach dem der Markt riecht.' },
        { n: 'Glühwein', s: 'Heißer, gewürzter Wein — er riecht nach Zimt und gebrannten Mandeln.' }
      ],
      quiz: { q: 'Wer eröffnet den Nürnberger Christkindlesmarkt?', opts: ['Das Christkind — eine gewählte Nürnbergerin', 'Der Weihnachtsmann', 'Der Bürgermeister'], a: 0, why: 'Das Christkind ist eine junge Nürnbergerin, 16–19 Jahre alt, für zwei Jahre gewählt. 2026 ist Nora Falk im zweiten Jahr.' }
    },
    dresden: {
      timeline: [
        { d: '25. Nov.', t: 'Eröffnung', s: '16 Uhr — Start der 592. Ausgabe des Striezelmarkts.' },
        { d: '5. Dez.', t: 'Stollenfest', s: 'Ein Riesenstollen von über drei Tonnen wird durch die Altstadt getragen und auf dem Altmarkt angeschnitten.' },
        { d: '24. Dez.', t: 'Schluss', s: 'Letzter Markttag, 10–14 Uhr.' }
      ],
      taste: [
        { n: 'Dresdner Christstollen', s: 'Der Kuchen mit Siegel — das Siegel zeigt August den Starken.' },
        { n: 'Pulsnitzer Pfefferkuchen', s: 'Würziges Gebäck aus Pulsnitz — nicht nur süß.' },
        { n: 'Pflaumentoffel', s: 'Ein kleines Männchen aus Backpflaumen — das Wahrzeichen des Markts.' }
      ],
      quiz: { q: 'Was wird am 5. Dezember 2026 auf dem Altmarkt angeschnitten?', opts: ['Ein Riesenstollen von über drei Tonnen', 'Ein Lebkuchenhaus', 'Ein Weihnachtsbaum'], a: 0, why: 'Stollenfest: Der Riesenstollen wird in einer Parade durch die Altstadt zum Altmarkt getragen und dort mit dem Dresdner Stollenmesser angeschnitten.' }
    },
    wien: {
      timeline: [
        { d: '13. Nov.', t: 'Eröffnung', s: 'Der Markt und der Eistraum starten — täglich 10–22 Uhr.' },
        { d: '24. Dez.', t: 'Heiligabend', s: 'Markt 10–18.30 Uhr.' },
        { d: '26. Dez.', t: 'Schluss', s: 'Letzter Markttag. Der Eistraum läuft weiter bis 6. Jan. 2027 (31. Dez. geschlossen).' }
      ],
      taste: [
        { n: 'Punsch', s: 'In Wien trinkt man Punsch, keinen Glühwein.' },
        { n: 'Punsch-Tasse', s: 'Die Tassen werden jedes Jahr neu gestaltet und gesammelt.' },
        { n: 'Eistraum', s: 'Über 3.000 m² Eis und ca. 300 m Wege durch den Rathauspark — Schlittschuhlaufen direkt neben dem Markt.' }
      ],
      quiz: { q: 'Was trinkt man in Wien auf dem Christkindlmarkt?', opts: ['Punsch', 'Glühwein', 'Kakao'], a: 0, why: 'In Wien trinkt man Punsch, keinen Glühwein. Die Tassen sind jedes Jahr neu gestaltet und werden gesammelt.' }
    },
    muenchen: {
      timeline: [
        { d: '20. Nov.', t: 'Eröffnung', s: 'Der Baum — eine ca. 22 m hohe Weißtanne aus Sauerlach — wird um 17 Uhr zum ersten Mal angezündet.' },
        { d: '13. Dez.', t: 'Krampuslauf', s: 'Sonntag, 15–17 Uhr, auf dem Marienplatz.' },
        { d: '24. Dez.', t: 'Schluss', s: 'Letzter Markttag, 10–14 Uhr. Am 22. Nov. (Totensonntag) bleibt der Markt geschlossen.' }
      ],
      taste: [
        { n: 'Glühwein', s: 'Heißer Wein auf dem Marienplatz, vor dem Neuen Rathaus.' },
        { n: 'Strohsterne', s: 'Sterne aus Stroh — Handwerk von den Ständen des Markts.' },
        { n: 'Eine Krippe', s: 'Vom Kripperlmarkt vor dem Alten Peter — Figuren, Ställe, Laternen. Nur Krippen.' }
      ],
      quiz: { q: 'Seit wann gibt es den Kripperlmarkt vor dem Alten Peter?', opts: ['Seit 1757', 'Seit 1972', 'Seit 2026'], a: 0, why: 'Der Kripperlmarkt ist seit 1757 belegt — die Stadt nennt ihn den größten Krippenmarkt Deutschlands.' }
    },
    koeln: {
      timeline: [
        { d: '16. Nov.', t: 'Eröffnung', s: 'Weihnachtsmarkt am Dom, Roncalliplatz.' },
        { d: '23. Nov.', t: 'Heinzels Wintermärchen', s: 'Ab 23. November — der zweite Markt der Heinzelmännchen auf Alter Markt und Heumarkt.' },
        { d: '23. Dez.', t: 'Schluss', s: 'Letzter Markttag am Dom. Am 22. Nov. (Totensonntag) bleibt der Markt geschlossen.' }
      ],
      taste: [
        { n: 'Das Lichterdach', s: 'Ein Dach aus Licht über den Ständen — abends das Bild, das man von Köln kennt.' },
        { n: 'Die Bühne', s: 'Über 100 kostenlose Auftritte in der Saison — Orchester, Bands, Kinderprogramme.' },
        { n: 'Die Heinzelmännchen', s: 'Die Hausgeister, die nachts heimlich arbeiteten — sie haben ihren eigenen Markt, Heinzels Wintermärchen.' }
      ],
      quiz: { q: 'Wer hat in Köln nachts heimlich die Arbeit der Kölner erledigt?', opts: ['Die Heinzelmännchen', 'Die Weihnachtsmänner', 'Die Dom-Baumeister'], a: 0, why: 'Die Heinzelmännchen sind Hausgeister, die nachts heimlich arbeiteten — bis eine neugierige Schneidersfrau Erbsen auf die Treppe streute, um sie zu ertappen.' }
    }
  };

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = function () { return window.innerWidth <= 760; };

  var $ = function (id) { return document.getElementById(id); };
  var hudAlt = $('hud-alt'), hudMarket = $('hud-market'), progress = $('progress');
  var panel = $('panel'), panelContent = $('panel-content'), intro = $('intro');
  var current = -1; // index into MARKETS, -1 = overview
  var map = null, markers = [], bounds = null, pendingOpen = -1, flying = false;
  var flightStage = null, stagedTarget = -1, stagedCaption = '';
  var routeLine = null, legMarkers = [];
  /* Route visibility: the gold route line must NEVER be visible zoomed in.
     Bug v2: Leaflet scales the whole overlay SVG during flyTo zoom
     animation, so the 3px polyline became a huge blurry gold smear,
     and after landing it stayed at full opacity across the view.
     Fix: hide it (and the leg labels) while flying, at zoom >= 10 and
     whenever a panel is open; show it only on the overview. */
  function setRouteVisible(v) {
    if (routeLine) routeLine.setStyle({ opacity: v ? 0.55 : 0 });
    legMarkers.forEach(function (mk) { if (!map) return; if (v) mk.addTo(map); else map.removeLayer(mk); });
    var m = document.getElementById('map');
    if (m) m.classList.toggle('route-hidden', !v);
  }
  function updateRouteVisibility() {
    if (!map) return;
    var show = map.getZoom() < 10 && panel.hidden && !flying;
    setRouteVisible(show);
  }

  /* ---------- v4: Letterbox (Kino-Balken) während des Flugs ---------- */
  var cinemaCap = $('cinema-cap'), cinemaAlt = $('cinema-alt');
  function setFlyingUI(on, caption) {
    if (reduce) on = false;
    document.body.classList.toggle('flying', !!on);
    if (on && caption) cinemaCap.textContent = caption;
    if (!on) cinemaAlt.textContent = '';
  }

  /* ---------- v4: Kino-Modus (Auto-Play durch alle 5 Märkte) ---------- */
  var cinemaActive = false, cinemaTimer = null;
  function updateCinemaButtons() {
    document.querySelectorAll('.btn-cinema').forEach(function (b) {
      if (!b.dataset.orig) b.dataset.orig = b.textContent;
      b.classList.toggle('playing', cinemaActive);
      // Icon-only buttons (route pill) stay an icon; text buttons swap text.
      b.textContent = b.dataset.icon
        ? (cinemaActive ? '■' : '▶')
        : (cinemaActive ? '■ Film stoppen' : b.dataset.orig);
    });
  }
  function stopCinema() {
    if (!cinemaActive) return;
    cinemaActive = false;
    if (cinemaTimer) { clearTimeout(cinemaTimer); cinemaTimer = null; }
    updateCinemaButtons();
  }
  function cinemaNext() {
    if (!cinemaActive) return;
    if (current >= MARKETS.length - 1) { stopCinema(); closePanel(true); return; }
    flyToCity(current + 1, true);
  }
  function startCinema() {
    cinemaActive = true;
    updateCinemaButtons();
    intro.classList.add('hidden');
    if (current < 0) flyToCity(0, true);
    else cinemaNext();
  }

  /* ---------- v4: Schnee (Canvas, leicht, abschaltbar) ---------- */
  var snowCanvas = $('snow'), snowCtx = snowCanvas ? snowCanvas.getContext('2d') : null;
  var snowBtn = $('btn-snow'), snowOn = !reduce, flakes = [], snowRAF = null;
  function snowResize() {
    if (!snowCanvas) return;
    snowCanvas.width = window.innerWidth;
    snowCanvas.height = window.innerHeight;
  }
  function snowInit() {
    snowResize();
    // v5.1: richer snow, still luxury-subtle — about twice as many flakes,
    // most small and faint, a few larger and softer for depth, all slow.
    var n = window.innerWidth <= 760 ? 42 : 72;
    flakes = [];
    for (var i = 0; i < n; i++) {
      var big = Math.random() < 0.15;
      flakes.push({
        x: Math.random() * snowCanvas.width,
        y: Math.random() * snowCanvas.height,
        r: big ? 2.4 + Math.random() * 1.0 : 0.7 + Math.random() * 1.6,
        s: 0.25 + Math.random() * 0.65,
        ph: Math.random() * Math.PI * 2,
        ps: 0.002 + Math.random() * 0.004,
        o: big ? 0.08 + Math.random() * 0.07 : 0.2 + Math.random() * 0.35
      });
    }
  }
  function snowTick() {
    if (!snowCtx) return;
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.s;
      f.ph += f.ps;
      f.x += Math.sin(f.ph) * 0.4;
      if (f.y > snowCanvas.height + 4) { f.y = -4; f.x = Math.random() * snowCanvas.width; }
      if (f.x > snowCanvas.width + 4) f.x = -4;
      if (f.x < -4) f.x = snowCanvas.width + 4;
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fillStyle = 'rgba(255,255,255,' + f.o + ')';
      snowCtx.fill();
    }
    snowRAF = requestAnimationFrame(snowTick);
  }
  function setSnow(on) {
    snowOn = !!on;
    if (snowBtn) {
      snowBtn.textContent = '❄ Schnee';
      snowBtn.setAttribute('aria-pressed', snowOn ? 'true' : 'false');
    }
    if (snowOn && !reduce) {
      snowInit();
      if (!snowRAF) snowRAF = requestAnimationFrame(snowTick);
    } else {
      if (snowRAF) { cancelAnimationFrame(snowRAF); snowRAF = null; }
      if (snowCtx) snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    }
  }



  /* ---------- HUD ---------- */
  // Simulated drone altitude from map zoom: zoom 6 -> ca. 160 km, zoom 16 -> ca. 156 m.
  function altForZoom(z) {
    var m = 160000 / Math.pow(2, z - 6);
    if (m >= 1000) return 'Höhe ca. ' + (m / 1000).toFixed(m >= 10000 ? 0 : 1).replace('.', ',') + ' km';
    return 'Höhe ca. ' + Math.round(m) + ' m';
  }
  function updateHUD() {
    if (map) {
      hudAlt.textContent = altForZoom(map.getZoom());
      if (document.body.classList.contains('flying') && cinemaAlt) cinemaAlt.textContent = altForZoom(map.getZoom());
    }
    hudMarket.textContent = current >= 0
      ? MARKETS[current].name + ' · ' + (current + 1) + ' / 5'
      : 'Start · 0 / 5';
    progress.style.width = (current >= 0 ? ((current + 1) / 5) * 100 : 0) + '%';
    $('btn-prev').disabled = current <= 0;
    $('btn-panel-prev').disabled = current <= 0;
    $('btn-next').textContent = current >= MARKETS.length - 1 ? 'Zur Übersicht ↑' : 'Weiterflug →';
    $('btn-panel-next').textContent = current >= MARKETS.length - 1 ? 'Zur Übersicht ↑' : 'Weiterflug →';
    document.querySelectorAll('.route-dot').forEach(function (dot, i) {
      dot.classList.toggle('active', i === current);
      dot.setAttribute('aria-label', MARKETS[i].name + (i === current ? ' (aktuell)' : ''));
    });
    var rl = $('route-label');
    if (rl) {
      if (current < 0) rl.innerHTML = '5 Märkte · ca. 1.766 km';
      else if (current < MARKETS.length - 1) rl.innerHTML = '<b>' + MARKETS[current].name + '</b> → ' + MARKETS[current + 1].name + ' · ca. ' + MARKETS[current + 1].leg.km + ' km';
      else rl.innerHTML = '<b>' + MARKETS[current].name + '</b> · letzter Markt';
    }
    markers.forEach(function (mk, i) {
      var el = mk.getElement && mk.getElement();
      if (el) el.querySelector('.mk').classList.toggle('active', i === current);
    });
  }

  /* ---------- Panel ---------- */
  function openPanel(i) {
    current = i;
    var tpl = $('tpl-' + MARKETS[i].id);
    panelContent.innerHTML = '';
    if (tpl) panelContent.appendChild(tpl.content.cloneNode(true));
    panel.hidden = false;
    document.body.classList.add('panel-open');
    panel.scrollTop = 0;
    setRouteVisible(false);
    setFlyingUI(false); // gelandet: die Kino-Balken fahren wieder weg
    enhancePanel(i);
    try { history.replaceState(null, '', '#markt=' + MARKETS[i].id); } catch (e) {}
    updateHUD();
    // Kino-Modus: nach einer Weile von selbst zum nächsten Markt fliegen.
    if (cinemaActive) {
      if (cinemaTimer) clearTimeout(cinemaTimer);
      cinemaTimer = setTimeout(cinemaNext, 6500);
    }
  }
  function closePanel(flyHome) {
    stopCinema();
    panel.hidden = true;
    document.body.classList.remove('panel-open');
    current = -1;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    updateHUD();
    if (flyHome !== false) flyOverview();
  }

  /* ---------- Map flight ---------- */
  function overviewPadding() {
    // v5: intro is a centred hero, no card to clear — just HUD + slim pill.
    return isMobile()
      ? { paddingTopLeft: [30, 110], paddingBottomRight: [30, 150] }
      : { paddingTopLeft: [80, 90], paddingBottomRight: [80, 150] };
  }
  function flyOverview() {
    if (!map || !bounds) { updateHUD(); return; }
    flying = true;
    flightStage = null; stagedTarget = -1;
    var pad = overviewPadding();
    setRouteVisible(false);
    setFlyingUI(true, 'RÜCKFLUG · ZUR ÜBERSICHT');
    map.flyToBounds(bounds, { paddingTopLeft: pad.paddingTopLeft, paddingBottomRight: pad.paddingBottomRight, duration: reduce ? 0 : 2.4 });
    setTimeout(function () { flying = false; setFlyingUI(false); updateRouteVisibility(); }, reduce ? 50 : 2500);
  }
  function hidePanelForFlight() {
    // Next/Prev must close the panel FIRST, so the user sees the map
    // fly cinematically, and the next panel opens only after landing.
    panel.hidden = true;
    document.body.classList.remove('panel-open');
  }
  function flyToCity(i, fromCinema) {
    if (cinemaActive && !fromCinema) stopCinema(); // Hand-Eingriff stoppt den Film
    var prev = current;
    current = i;
    updateHUD();
    intro.classList.add('hidden');
    hidePanelForFlight();
    if (!map) { openPanel(i); return; } // fallback: no map, panel only
    var caption = 'DROHNENFLUG · ' + (prev >= 0 ? MARKETS[prev].name + ' → ' : '') + MARKETS[i].name;
    startCityFlight(i, caption, prev >= 0);
  }
  function startCityFlight(i, caption, fromCity) {
    // v5.1 staged flight (city -> city only): a direct flyToBounds from a
    // landed city never loads mid-zoom tiles — Leaflet scales the zoom-16
    // tiles down to a small fragment and the rest is bare background.
    // So climb out to the overview first, let its tiles load, then dive
    // to the next city. From the overview the direct leg already shows
    // a full map, so it needs no staging.
    if (fromCity && map && map.getZoom() >= 10) {
      stagedTarget = i; stagedCaption = caption; flightStage = 'out';
      pendingOpen = -1;
      flying = true;
      setRouteVisible(false);
      setFlyingUI(true, caption);
      var pad = overviewPadding();
      map.flyToBounds(bounds, {
        paddingTopLeft: pad.paddingTopLeft,
        paddingBottomRight: pad.paddingBottomRight,
        duration: reduce ? 0 : 1.5
      });
      if (reduce) { flightStage = null; startCityFlightIn(i, caption); }
      return;
    }
    startCityFlightIn(i, caption);
  }
  function startCityFlightIn(i, caption) {
    var m = MARKETS[i];
    pendingOpen = i;
    flying = true;
    setRouteVisible(false);
    setFlyingUI(true, caption);
    var padRight = isMobile() ? 20 : 600; // v5 panel is 560 px wide
    var padBottom = isMobile() ? 320 : 20;
    var box = [[m.lat - 0.006, m.lng - 0.009], [m.lat + 0.006, m.lng + 0.009]];
    map.flyToBounds(box, {
      paddingTopLeft: [20, 80],
      paddingBottomRight: [padRight, padBottom],
      duration: reduce ? 0 : 2.2
    });
    if (reduce) { pendingOpen = -1; flying = false; openPanel(i); }
  }
  function goNext() {
    if (current >= MARKETS.length - 1) { closePanel(true); return; }
    flyToCity(current < 0 ? 0 : current + 1);
  }
  function goPrev() {
    if (current <= 0) return;
    flyToCity(current - 1);
  }


  /* ---------- Panel extras: gallery, timeline, tasting cards, quiz ---------- */
  function enhancePanel(i) {
    var ex = EXTRAS[MARKETS[i].id];
    if (!ex) return;
    // 1) Photo gallery: the two <figure>s become one carousel.
    var figs = Array.prototype.slice.call(panelContent.querySelectorAll('figure'));
    if (figs.length > 1) {
      var gal = document.createElement('div');
      gal.className = 'gallery';
      figs[0].parentNode.insertBefore(gal, figs[0]);
      figs.forEach(function (f, k) { f.classList.add('g-slide'); if (k === 0) f.classList.add('on'); gal.appendChild(f); });
      var ctrl = document.createElement('div');
      ctrl.className = 'g-ctrl';
      ctrl.innerHTML = '<button type="button" class="g-btn" aria-label="Vorheriges Foto">‹</button>'
        + '<span class="g-count">1 / ' + figs.length + '</span>'
        + '<span class="g-dots">' + figs.map(function (_, k) { return '<i class="' + (k === 0 ? 'on' : '') + '"></i>'; }).join('') + '</span>'
        + '<button type="button" class="g-btn" aria-label="Nächstes Foto">›</button>';
      gal.appendChild(ctrl);
      var idx = 0;
      var show = function (n) {
        idx = (n + figs.length) % figs.length;
        figs.forEach(function (f, k) { f.classList.toggle('on', k === idx); });
        ctrl.querySelector('.g-count').textContent = (idx + 1) + ' / ' + figs.length;
        ctrl.querySelectorAll('.g-dots i').forEach(function (d, k) { d.classList.toggle('on', k === idx); });
      };
      ctrl.querySelectorAll('.g-btn')[0].addEventListener('click', function () { show(idx - 1); });
      ctrl.querySelectorAll('.g-btn')[1].addEventListener('click', function () { show(idx + 1); });
      var tx = null;
      gal.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
      gal.addEventListener('touchend', function (e) {
        if (tx === null) return;
        var dx = e.changedTouches[0].clientX - tx; tx = null;
        if (dx < -40) show(idx + 1); else if (dx > 40) show(idx - 1);
      }, { passive: true });
    }
    // 2-4) Timeline, tasting cards, quiz — inserted after the facts table.
    var anchor = panelContent.querySelector('.facts') || panelContent.querySelector('.ro');
    var wrap = document.createElement('div');
    wrap.className = 'extras';
    var html = '<h3 class="x-h">Wann? — Die wichtigsten Tage</h3><ol class="timeline">'
      + ex.timeline.map(function (s) { return '<li><b>' + s.d + '</b><span><strong>' + s.t + '</strong>' + s.s + '</span></li>'; }).join('')
      + '</ol>'
      + '<h3 class="x-h">Probieren &amp; Entdecken</h3><p class="x-sub">Tippe auf eine Karte — sie dreht sich um.</p><div class="taste-grid">'
      + ex.taste.map(function (t) { return '<button type="button" class="taste" aria-expanded="false"><span class="t-front"><b>' + t.n + '</b><i>Tippen ›</i></span><span class="t-back">' + t.s + '</span></button>'; }).join('')
      + '</div>'
      + '<h3 class="x-h">Weißt du?</h3><div class="quiz"><p class="q">' + ex.quiz.q + '</p><div class="q-opts">'
      + ex.quiz.opts.map(function (o, k) { return '<button type="button" class="q-opt" data-k="' + k + '">' + o + '</button>'; }).join('')
      + '</div><p class="q-fb" hidden></p><button type="button" class="q-again" hidden>Nochmal</button></div>';
    wrap.innerHTML = html;
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(wrap, anchor.nextSibling);
    else panelContent.appendChild(wrap);
    wrap.querySelectorAll('.taste').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var open = btn.classList.toggle('flipped');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    var quiz = wrap.querySelector('.quiz');
    var fb = quiz.querySelector('.q-fb'), again = quiz.querySelector('.q-again');
    var opts = quiz.querySelectorAll('.q-opt');
    var reset = function () {
      opts.forEach(function (o) { o.disabled = false; o.classList.remove('right', 'wrong'); });
      fb.hidden = true; again.hidden = true;
    };
    opts.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ok = Number(btn.getAttribute('data-k')) === ex.quiz.a;
        opts.forEach(function (o) { o.disabled = true; if (Number(o.getAttribute('data-k')) === ex.quiz.a) o.classList.add('right'); });
        if (!ok) btn.classList.add('wrong');
        fb.textContent = (ok ? 'Richtig! ' : 'Nicht ganz. ') + ex.quiz.why;
        fb.hidden = false; again.hidden = false;
      });
    });
    again.addEventListener('click', reset);
  }

  /* ---------- Route pill: five quiet dots, no chunky chips (v5) ---------- */
  var routeDots = $('route-dots');
  if (routeDots) {
    MARKETS.forEach(function (m, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'route-dot';
      b.setAttribute('aria-label', m.name);
      b.addEventListener('click', function () { flyToCity(i); });
      routeDots.appendChild(b);
    });
  }

  $('btn-next').addEventListener('click', goNext);
  $('btn-panel-next').addEventListener('click', goNext);
  $('btn-prev').addEventListener('click', goPrev);
  $('btn-panel-prev').addEventListener('click', goPrev);
  // v4: Kino-Modus an/aus (alle drei Buttons steuern denselben Film)
  document.querySelectorAll('.btn-cinema').forEach(function (b) {
    b.addEventListener('click', function () { if (cinemaActive) stopCinema(); else startCinema(); });
  });
  // v4: Schnee an/aus
  if (snowBtn) snowBtn.addEventListener('click', function () { setSnow(!snowOn); });
  window.addEventListener('resize', function () {
    if (snowOn && !reduce) snowResize();
  });
  setSnow(!reduce);
  $('btn-close-panel').addEventListener('click', function () { closePanel(true); });
  $('btn-overview').addEventListener('click', function () { closePanel(true); });
  $('btn-start').addEventListener('click', function () { flyToCity(0); });
  $('btn-intro-close').addEventListener('click', function () {
    intro.classList.add('hidden');
  });
  $('btn-sources').addEventListener('click', function () { $('sources-modal').hidden = false; });
  $('btn-close-sources').addEventListener('click', function () { $('sources-modal').hidden = true; });
  $('sources-modal').addEventListener('click', function (e) {
    if (e.target === $('sources-modal')) $('sources-modal').hidden = true;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!$('sources-modal').hidden) $('sources-modal').hidden = true;
      else if (!panel.hidden) closePanel(true);
    }
  });

  /* ---------- Leaflet map ---------- */
  function initMap() {
    if (typeof L === 'undefined') { initFallback(); return; }
    bounds = L.latLngBounds(MARKETS.map(function (m) { return [m.lat, m.lng]; }));
    map = L.map('map', {
      zoomControl: false,
      attributionControl: true,
      minZoom: 5,
      maxZoom: 18,
      worldCopyJump: false
    });
    var osmAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>-Mitwirkende';
    // CARTO dark_all now returns "API key required" tiles (HTTP 200, so no
    // tileerror fires) - do NOT use it. Esri World Dark Gray needs no key.
    var tileLayer = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      attribution: osmAttribution + ' &copy; <a href="https://www.esri.com/">Esri</a>'
    }).addTo(map);
    // If the Esri tiles fail (offline / blocked), fall back to standard OSM tiles.
    var tileErrors = 0, osmFallbackAdded = false;
    tileLayer.on('tileerror', function () {
      tileErrors++;
      if (tileErrors > 8 && !osmFallbackAdded) {
        osmFallbackAdded = true;
        map.removeLayer(tileLayer);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19, attribution: osmAttribution
        }).addTo(map);
      }
    });
    L.control.scale({ imperial: false, position: 'bottomleft' }).addTo(map);
    var pad0 = overviewPadding();
    map.fitBounds(bounds, { paddingTopLeft: pad0.paddingTopLeft, paddingBottomRight: pad0.paddingBottomRight });

    // Flight path in route order (hidden whenever zoomed in / landed — see setRouteVisible)
    // v5: thin, elegant dotted line — the map breathes.
    routeLine = L.polyline(MARKETS.map(function (m) { return [m.lat, m.lng]; }), {
      color: '#d4af37', weight: 2, dashArray: '1 10', lineCap: 'round', opacity: 0.55
    }).addTo(map);

    // v5: no leg labels on the map at all — direction + distance live in the
    // slim route pill and in the panel. Fewer labels = more breathing room.

    MARKETS.forEach(function (m, i) {
      var mk = L.marker([m.lat, m.lng], {
        icon: L.divIcon({
          className: '',
          html: '<span class="mk"><span class="mk-num">' + m.num + '</span><span class="mk-name">' + m.name + '</span></span>',
          iconSize: [44, 32], iconAnchor: [22, 16]
        })
      }).addTo(map);
      mk.on('click', function () { flyToCity(i); });
      markers.push(mk);
    });

    var openTimer = null;
    map.on('zoom', updateHUD); // live Höhenanzeige während des Flugs (Letterbox)
    map.on('zoomend moveend', function () {
      document.getElementById('map').classList.toggle('map-zoomed', map.getZoom() >= 10);
      updateHUD();
      updateRouteVisibility();
      if (flightStage === 'out') {
        // v5.1: climb-out finished at the overview — let its tiles load
        // for a beat, then dive to the staged city. Guarded: if the user
        // flew home or started another flight meanwhile, do nothing.
        flightStage = 'in';
        var target = stagedTarget, cap = stagedCaption;
        setTimeout(function () {
          if (flightStage !== 'in') return;
          flightStage = null;
          startCityFlightIn(target, cap);
        }, reduce ? 50 : 450);
        return;
      }
      if (pendingOpen >= 0) {
        var idx = pendingOpen; pendingOpen = -1; flying = false;
        // Let the landed map breathe for a beat before the panel opens,
        // so the flight is actually seen, not covered up.
        if (openTimer) clearTimeout(openTimer);
        openTimer = setTimeout(function () { openPanel(idx); }, 550);
      }
    });
    updateHUD();

    // Deep link: #markt=dresden etc.
    var match = (location.hash || '').match(/markt=([a-z]+)/);
    if (match) {
      var idx = MARKETS.findIndex(function (m) { return m.id === match[1]; });
      if (idx >= 0) setTimeout(function () { flyToCity(idx); }, 500);
    }
  }

  /* ---------- SVG fallback (no Leaflet) ---------- */
  function project(lat, lng) {
    return [(lng - 4.5) / 14 * 100, (53.2 - lat) / 6.4 * 100];
  }
  function initFallback() {
    var fb = $('map-fallback');
    fb.hidden = false;
    var svg = $('fb-svg');
    var pts = MARKETS.map(function (m) { var p = project(m.lat, m.lng); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var html = '<polyline points="' + pts + '" fill="none" stroke="#d4af37" stroke-width="0.7" stroke-dasharray="2 1.4"/>';
    MARKETS.forEach(function (m) {
      var p = project(m.lat, m.lng);
      html += '<g data-city="' + m.id + '" style="cursor:pointer">'
        + '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.2" fill="#d4af37" stroke="#fff3d0" stroke-width="0.5"/>'
        + '<text x="' + (p[0] + 4.5).toFixed(1) + '" y="' + (p[1] + 1.2).toFixed(1) + '" fill="#f4ead8" font-size="3.4" font-family="system-ui,sans-serif" style="paint-order:stroke;stroke:#20060f;stroke-width:1.4">' + m.num + ' · ' + m.name + '</text></g>';
    });
    svg.innerHTML = html;
    svg.querySelectorAll('[data-city]').forEach(function (g) {
      g.addEventListener('click', function () {
        var idx = MARKETS.findIndex(function (m) { return m.id === g.getAttribute('data-city'); });
        if (idx >= 0) { intro.classList.add('hidden'); openPanel(idx); }
      });
    });
    hudAlt.textContent = 'Karte offline';
    updateHUD();
  }

  initMap();
})();
