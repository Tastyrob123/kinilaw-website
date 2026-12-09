/* KINILAW · Website Fassung 7 (06.12.2026). Keine fremde Bibliothek.
   Vorlage: Bareiss Baiersbronn assets/js/bareiss.js (Website-Bau Kern 3). Erster Blick komplett, Kopf jeder Unterseite,
   Überschriften und Lauftext aus dem Schlitz, jedes Stück fliegt einzeln herauf, Foto zoomt im Rahmen, Wände kommen als Fläche,
   Fenster, Hochzählen, Glanzstreif, Polaroids im Auftakt, Filme laufen nur im Bild, Leiste, Menü. Nur transform, nativer Scroll. */
(function () {
  var D = document, H = D.documentElement, ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1 Erster Blick ---------------------------------------------------------------- */
  function imBild(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && r.width > 2; }
  var schrift = !(D.fonts && D.fonts.load), bilderFertig = false;
  if (!schrift) Promise.all([D.fonts.load('780 1em Archivo'), D.fonts.load('400 1em "Instrument Sans"'), D.fonts.load('400 1em "DM Mono"')])
    .then(function () { return D.fonts.ready; }, function () {}).then(function () { schrift = true; if (bilderFertig) zeigen(); });
  setTimeout(function () { schrift = true; if (bilderFertig) zeigen(); }, 3000);
  function zeigen() {
    bilderFertig = true; if (!schrift) return;
    if (H.classList.contains('bereit')) return;
    try { kopf(); } catch (e) {}
    H.classList.add('bereit'); H.classList.remove('laed');
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      var a = D.querySelector('.auftakt'); if (a) a.classList.add('auf');
      D.querySelectorAll('.kopf-auf [data-schlitz]').forEach(function (h) { h.classList.add('da'); });
    }); });
    auftritte();
  }
  function warten() {
    var erste = [].slice.call(D.querySelectorAll('img')).filter(function (i) { return i.getAttribute('loading') !== 'lazy' || imBild(i); });
    erste = erste.filter(function (i) { return i.offsetParent !== null && imBild(i); });
    erste.forEach(function (i) { i.loading = 'eager'; });
    var offen = erste.filter(function (i) { return !(i.complete && i.naturalWidth); }).length;
    if (!offen) return zeigen();
    erste.forEach(function (i) {
      if (i.complete && i.naturalWidth) return;
      var f = function () { if (--offen <= 0) zeigen(); };
      i.addEventListener('load', f, { once: true }); i.addEventListener('error', f, { once: true });
    });
    setTimeout(zeigen, 6000);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', warten); else warten();

  /* 1b Kopf jeder Unterseite: Bilder zoomen heran, Titel und Satz rollen aus dem Schlitz */
  function kopf() {
    var k = D.querySelector('main>.skopf'); if (!k || ruhig) return;
    k.classList.add('kopf-auf');
    k.querySelectorAll('.rahmen img').forEach(function (im) { im.classList.add('kopf-b'); });
    var t = k.querySelector('.skopf__titel'); t.setAttribute('data-schlitz', ''); zeilen(t);
    [].forEach.call(k.querySelectorAll('.skopf__satz, .skopf__ort'), function (p, i) { p.setAttribute('data-schlitz', ''); p.style.setProperty('--d', (0.3 + i * 0.2) + 's'); zeilen(p); });
  }

  /* 2 Text in Zeilen für den Schlitz ------------------------------------------------ */
  function zeilen(h) {
    if (h.dataset.z) return; h.dataset.z = '1';
    var woerter = [];
    (function lauf(knoten) {
      knoten.childNodes.forEach(function (n) {
        if (n.nodeType === 3) n.textContent.split(/\s+/).forEach(function (w) { if (w) woerter.push(w); });
        else if (n.nodeName === 'BR') woerter.push('\n');
        else lauf(n);
      });
    })(h);
    h.textContent = '';
    var spans = [];
    woerter.forEach(function (w) {
      if (w === '\n') { h.appendChild(D.createElement('br')); return; }
      var s = D.createElement('span'); s.textContent = w; s.style.whiteSpace = 'nowrap'; s._w = w;
      h.appendChild(s); h.appendChild(D.createTextNode(' ')); spans.push(s);
    });
    var rows = [], top = null;
    spans.forEach(function (s) { var t = s.offsetTop; if (top === null || Math.abs(t - top) > 4) { top = t; rows.push([]); } rows[rows.length - 1].push(s._w); });
    h.textContent = '';
    rows.forEach(function (r, i) {
      var z = D.createElement('span'); z.className = 'zl';
      var inn = D.createElement('span'); inn.className = 'zi'; inn.style.setProperty('--z', i);
      inn.textContent = r.join(' ');
      z.appendChild(inn); h.appendChild(z);
    });
  }

  /* 3 Auftritte: jedes Stück einzeln, sobald es den Rand berührt ----------------------- */
  function sichtbar(e) { return !!(e.offsetParent || e.getClientRects().length); }
  function bereit(el, dann) {
    var ims = [].filter.call(el.tagName === 'IMG' ? [el] : el.querySelectorAll('img'), function (im) { return im.offsetParent !== null; });
    var n = ims.length, los = false, fertig = function () { if (!los) { los = true; dann(); } };
    if (!n) return fertig();
    var eins = function () { if (--n <= 0) fertig(); };
    ims.forEach(function (im) {
      var ent = function () { (im.decode ? im.decode() : Promise.resolve()).then(eins, eins); };
      if (im.complete && im.naturalWidth > 1) return ent();
      im.loading = 'eager'; im.addEventListener('load', ent, { once: true }); im.addEventListener('error', eins, { once: true });
    });
    setTimeout(fertig, 2500);
  }
  var AUSSEN = '.auftakt, .skopf, .fenster, .leiste, .vollmenu';
  var STUECK = '.rahmen, .kachel__bild--schrift, .gang__bild--schrift, h3, p, .knoepfe, .worte li, .vgl__z, .neun li, .fang__liste li, .saeure__stufe, .zahl b, .zeit__st b, .weiter__t';
  function markieren() {
    D.querySelectorAll('main section, .fuss').forEach(function (sek) {
      if (sek.matches(AUSSEN)) return;
      sek.querySelectorAll(STUECK).forEach(function (e) {
        if (e.closest('[data-r],[data-schlitz]') || !sichtbar(e)) return;
        if (e.matches('.gang__nr')) return;   /* Nummer über dem Namen steht still: im Flug von unten käme sie in den Namen (Prüfpunkt 21) */
        if (e.matches('.saeure__stufe')) { e.setAttribute('data-r', 't'); return; }
        /* Satz direkt unter einer Überschrift fliegt mit ihr, nicht durch den Schlitz: sonst kreuzt die Überschrift im Flug den stehenden Satz (Prüfpunkt 21) */
        var nachTitel = false; for (var v = e.previousElementSibling; v; v = v.previousElementSibling) if (/^H[1-4]$/.test(v.tagName)) { nachTitel = true; break; }
        var lang = e.tagName === 'P' && e.textContent.trim().length >= 30 && !e.children.length && !e.closest('[data-flaeche]') && !nachTitel;
        if (lang) { e.setAttribute('data-schlitz', ''); return; }
        e.setAttribute('data-r', (e.matches('.rahmen, .kachel__bild--schrift, .gang__bild--schrift')) ? 'b' : 't');
        if (e.closest('[data-staffel]') || e.closest('[data-flaeche]')) return;    /* Staffel: --i kommt vom Stück der Reihe */
        var i = 0, v = e.previousElementSibling; while (v && i < 4) { if (v.hasAttribute('data-r') || v.hasAttribute('data-schlitz')) i++; v = v.previousElementSibling; }
        e.style.setProperty('--i', i);
      });
      sek.querySelectorAll('h2[data-schlitz], .fenster__satz [data-schlitz]').forEach(function () {});
    });
    /* Überschriften mit weichem Trennstrich nie in Zeilen zerlegen (sonst bricht das Wort nicht): sie fliegen als Ganzes */
    D.querySelectorAll('main [data-schlitz]').forEach(function (h) {
      if (h.closest('.skopf')) return;
      if (h.textContent.indexOf('­') >= 0) { h.removeAttribute('data-schlitz'); h.setAttribute('data-r', 't'); }
    });
  }
  var io, iofl;
  function auftritte() {
    if (ruhig) { D.querySelectorAll('[data-r],[data-schlitz]').forEach(function (e) { e.classList.add('da'); }); zaehlenAlle(true); return; }
    markieren();
    D.querySelectorAll('main [data-schlitz], .fuss [data-schlitz]').forEach(function (h) { if (sichtbar(h)) zeilen(h); });
    var vor = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; vor.unobserve(e.target); var im = e.target; im.loading = 'eager'; if (im.decode) im.decode().catch(function () {}); });
    }, { rootMargin: '0px 0px 150% 0px' });
    D.querySelectorAll('img[loading="lazy"]').forEach(function (im) { if (!im.closest('.fenster')) vor.observe(im); });
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting && e.boundingClientRect.bottom >= 0) return;
        io.unobserve(e.target);
        bereit(e.target, function () { e.target.classList.add('da'); if (e.target.matches('[data-zaehl]')) zaehlen(e.target); });
      });
    }, { rootMargin: '0px 0px 12% 0px' });
    /* Fläche gemeinsam: die ganze Wand startet in einem Moment */
    iofl = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting && e.boundingClientRect.bottom >= 0) return;
        iofl.unobserve(e.target);
        var teile = e.target.querySelectorAll('[data-r],[data-schlitz]');
        bereit(e.target, function () { teile.forEach(function (t) { t.classList.add('da'); }); });
      });
    }, { rootMargin: '0px 0px 6% 0px' });
    D.querySelectorAll('[data-flaeche]').forEach(function (f) { iofl.observe(f); });
    D.querySelectorAll('main [data-r], main [data-schlitz], .fuss [data-r], .fuss [data-schlitz]').forEach(function (e) {
      if (e.closest('.fenster, .skopf, [data-flaeche]') || e.classList.contains('da')) return;
      io.observe(e);
    });
    D.querySelectorAll('[data-zaehl]').forEach(function (z) { if (!z.hasAttribute('data-r')) io.observe(z); });
  }

  /* 3b Hochzählen: nur grosse Zahlen mit Zusammenhang */
  function form(n, ziel) { var s = Math.round(n); return (s < 0 ? '−' + Math.abs(s) : String(s)); }
  function zaehlen(el) {
    if (el.dataset.gezaehlt) return; el.dataset.gezaehlt = '1';
    var ziel = +el.getAttribute('data-zaehl'), von = el.hasAttribute('data-von') ? +el.getAttribute('data-von') : 0, t0 = null, dauer = 1600;
    if (ruhig) { el.textContent = form(ziel); return; }
    el.textContent = form(von);
    function schritt(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dauer), e = 1 - Math.pow(1 - p, 3);
      el.textContent = form(von + (ziel - von) * e);
      if (p < 1) requestAnimationFrame(schritt);
    }
    setTimeout(function () { requestAnimationFrame(schritt); }, 250);
  }
  function zaehlenAlle() { D.querySelectorAll('[data-zaehl]').forEach(function (z) { z.textContent = form(+z.getAttribute('data-zaehl')); }); }

  /* 4 Fenster: Bildschicht nur sichtbar, solange das Fenster nahe ist; Satz rollt aus dem Schlitz; Film läuft nur dann */
  var fio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      e.target.classList.toggle('sicht', e.isIntersecting);
      e.target.querySelectorAll('video[data-film]').forEach(function (v) { e.isIntersecting ? spiel(v) : v.pause(); });
    });
  }, { rootMargin: '60% 0px 60% 0px' });
  var sio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.querySelectorAll('[data-schlitz]').forEach(function (z) { zeilen(z); requestAnimationFrame(function () { z.classList.add('da'); }); }); sio.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -55% 0px' });
  D.querySelectorAll('.fenster').forEach(function (f) { fio.observe(f); sio.observe(f); });

  /* 5 Filme: laufen nur, solange sie im Bild sind; das Standbild bleibt darunter, bis das erste Bild läuft */
  function spiel(v) {
    if (ruhig) return;
    if (v.preload !== 'auto') v.preload = 'auto';
    v.addEventListener('playing', function () { v.classList.add('laeuft'); }, { once: true });
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.isIntersecting ? spiel(e.target) : e.target.pause(); });
  }, { rootMargin: '10% 0px 10% 0px' });
  D.querySelectorAll('.rahmen--film video[data-film]').forEach(function (v) { vio.observe(v); });

  /* 6 Auftakt: Fotos und Karte antworten leise auf die Maus (Kern 3), jedes nach seiner Tiefe */
  var auftakt = D.querySelector('.auftakt');
  if (auftakt && !ruhig && matchMedia('(hover:hover)').matches) {
    var pols = [].slice.call(auftakt.querySelectorAll('.hb__maus')), karte = auftakt.querySelector('.auftakt__karte'), wx = 0, wy = 0, lauf = false;
    auftakt.addEventListener('pointermove', function (e) {
      var r = auftakt.getBoundingClientRect();
      wx = (e.clientX - r.left) / r.width - .5; wy = (e.clientY - r.top) / r.height - .5;
      if (lauf) return; lauf = true;
      requestAnimationFrame(function () {
        pols.forEach(function (p, i) { var t = 14 + (i % 4) * 6; p.style.transform = 'translate3d(' + (-wx * t).toFixed(1) + 'px,' + (-wy * t).toFixed(1) + 'px,0)'; });
        if (karte) karte.style.transform = 'translate3d(' + (wx * 10).toFixed(1) + 'px,' + (wy * 8).toFixed(1) + 'px,0)';
        lauf = false;
      });
    });
    auftakt.addEventListener('pointerleave', function () { pols.forEach(function (p) { p.style.transform = ''; }); if (karte) karte.style.transform = ''; });
  }

  /* 6b Bühnen: Fotos folgen der Maus nach ihrer Tiefe (data-tiefe); Tafeln stehen still (Robert 06.12.2026) */
  function buehne(b) {
    if (ruhig || !matchMedia('(hover:hover)').matches || b._buehne) return; b._buehne = 1;
    var sch = [].slice.call(b.querySelectorAll('[data-tiefe]')), lauf2 = false, mx = 0, my = 0;
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5;
      if (lauf2) return; lauf2 = true;
      requestAnimationFrame(function () { sch.forEach(function (s) { var k = +s.getAttribute('data-tiefe') * 18; s.style.transform = 'translate3d(' + (-mx * k).toFixed(1) + 'px,' + (-my * k).toFixed(1) + 'px,0)'; }); lauf2 = false; });
    });
    b.addEventListener('pointerleave', function () { sch.forEach(function (s) { s.style.transform = ''; }); });
  }
  D.querySelectorAll('[data-buehne]').forEach(buehne);
  /* Für die Wahl auf der Seite (wahl.js): ein ausgetauschter Abschnitt läuft wie beim ersten Mal an */
  // 6c Robert 06.12.2026: grosses Bild geht beim Scrollen von innen nach aussen auf.
  // <figure class="auf" data-auf="0.55"><img></figure>: der Rahmen wächst von 0,55 auf 1, das Bild darin bleibt gleich gross.
  var aufs = [], aufTick = false;
  function aufStand() {
    aufTick = false; var vh = innerHeight;
    aufs.forEach(function (f) {
      if (!f.isConnected) return;
      var r = f.getBoundingClientRect(), top0 = r.top - (f.offsetHeight - r.height) / 2;
      var p = ruhig ? 1 : Math.min(1, Math.max(0, (vh - top0) / (vh * 0.85)));
      p = p * p * (3 - 2 * p);
      var a = +(f.getAttribute('data-auf') || 0.55), sk = a + (1 - a) * p;
      f.style.transform = 'scale(' + sk.toFixed(4) + ')';
      var im = f.querySelector('img'); if (im) im.style.transform = 'scale(' + (1.04 / sk).toFixed(4) + ')';
    });
  }
  function aufWeiter() { if (aufTick) return; aufTick = true; requestAnimationFrame(aufStand); }
  function auf(f) { if (f._auf) return; f._auf = 1; aufs.push(f); aufStand(); }
  addEventListener('scroll', aufWeiter, { passive: true }); addEventListener('resize', aufWeiter);
  D.querySelectorAll('[data-auf]').forEach(auf);

  window.KINILAW = { zeilen: zeilen, zaehlen: zaehlen, buehne: buehne, spiel: spiel, bereit: bereit, ruhig: ruhig, auf: auf };

  /* 7 Leiste: weg beim Hinunterscrollen, zurück beim Hinaufscrollen ---------------- */
  var leiste = D.querySelector('.leiste'), letzt = scrollY, tick = false;
  function leisteStand() {
    var y = scrollY, d = y - letzt;
    if (y < 80) leiste.classList.remove('weg');
    else if (d > 6) leiste.classList.add('weg');
    else if (d < -6) leiste.classList.remove('weg');
    leiste.classList.toggle('fest', y > 30);
    letzt = y; tick = false;
  }
  if (leiste) { leisteStand(); addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(leisteStand); }, { passive: true }); }

  /* 8 Menü am Handy ------------------------------------------------------------- */
  var mk = D.querySelector('.leiste__menu'), mv = D.querySelector('.vollmenu');
  if (mk && mv) {
    mk.addEventListener('click', function () { var auf = !H.classList.contains('menu-auf'); H.classList.toggle('menu-auf', auf); mk.setAttribute('aria-expanded', auf); });
    mv.addEventListener('click', function (e) { if (e.target.closest('a') || e.target === mv) { H.classList.remove('menu-auf'); mk.setAttribute('aria-expanded', 'false'); } });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && H.classList.contains('menu-auf')) { H.classList.remove('menu-auf'); mk.setAttribute('aria-expanded', 'false'); mk.focus(); } });
  }

  /* 9 Zurück aus dem Speicher des Browsers (Safari): alles steht schon da */
  addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    H.classList.add('bereit'); H.classList.remove('laed', 'menu-auf');
    D.querySelectorAll('[data-r],[data-schlitz]').forEach(function (x) { x.classList.add('da'); });
    var a = D.querySelector('.auftakt'); if (a) a.classList.add('auf');
  });
})();

/* Bilder vorladen (Robert 09.12.2026: Bilder laden beim Scrollen nach): Safari und Chrome holen Bilder mit loading=lazy erst kurz vor dem Rand. Sobald das erste Bild fertig ist, lädt die Seite alle übrigen Bilder still im Hintergrund. */
(function () {
  function alle() { document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; }); }
  if (document.readyState === 'complete') setTimeout(alle, 200); else addEventListener('load', function () { setTimeout(alle, 200); });
})();
