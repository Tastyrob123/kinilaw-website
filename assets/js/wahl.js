/* KINILAW · Wahl auf der Seite (Robert 06.12.2026: «in der Seite nach rechts und links klicken mit den Pfeiltasten»).
   Nur mit ?wahl in der Adresse. Jeder Abschnitt mit data-wahl hat seine Fassungen als <template data-wahl-fuer>.
   ← → tauschen den Abschnitt, der gerade im Bild ist. Stand in der Adresse: #kilaw-5&gerichte-3. */
(function () {
  if (!/[?&]wahl\b/.test(location.search)) return;
  var D = document, K = window.KINILAW || {};
  var namen = { kilaw: 'Kilaw heisst roh essen', gerichte: 'Die Gerichte', band: 'Die sechs Gerichte', karte: 'Die Gerichte', saeure: 'Essig und Zitrus', sinuglaw: 'Sinuglaw und Kilawin', ceviche: 'Kinilaw und Ceviche', hero: 'Hero' };
  var reihe = {}, stand = {};
  D.querySelectorAll('template[data-wahl-fuer]').forEach(function (t) {
    var e = t.getAttribute('data-wahl-fuer'); (reihe[e] = reihe[e] || []).push(t);
  });
  Object.keys(reihe).forEach(function (e) { reihe[e].sort(function (a, b) { return +a.dataset.n - +b.dataset.n; }); stand[e] = 0; });

  function anlaufen(el) {
    el.querySelectorAll('img').forEach(function (im) { im.loading = 'eager'; });
    el.querySelectorAll('[data-schlitz]').forEach(function (h) { if (K.zeilen) K.zeilen(h); });
    var los = function () { requestAnimationFrame(function () { requestAnimationFrame(function () {
      if (el.classList.contains('auftakt')) el.classList.add('auf');  // Robert 07.12.2026: Hero-Fassungen
      [el].concat([].slice.call(el.querySelectorAll('[data-r],[data-schlitz]'))).forEach(function (x) { if (x.matches('[data-r],[data-schlitz]')) x.classList.add('da'); });
      el.querySelectorAll('[data-zaehl]').forEach(function (z) { if (K.zaehlen) K.zaehlen(z); });
    }); }); };
    K.bereit ? K.bereit(el, los) : los();
    [el].concat([].slice.call(el.querySelectorAll('[data-buehne]'))).forEach(function (b) { if (b.matches('[data-buehne]') && K.buehne) K.buehne(b); });
    el.querySelectorAll('video').forEach(function (v) { if (K.spiel) K.spiel(v); });
    [el].concat([].slice.call(el.querySelectorAll('[data-auf]'))).forEach(function (f) { if (f.matches('[data-auf]') && K.auf) K.auf(f); });
  }
  function einheit(e) { return D.querySelector('[data-wahl="' + e + '"]'); }
  function setzen(e, n, ruhigBleiben) {
    var liste = reihe[e], alt = einheit(e); if (!liste || !alt) return;
    n = (n + liste.length) % liste.length; stand[e] = n;
    var neu = liste[n].content.firstElementChild.cloneNode(true);
    var top = alt.getBoundingClientRect().top;
    alt.replaceWith(neu);
    if (!ruhigBleiben) scrollBy(0, neu.getBoundingClientRect().top - top);
    anlaufen(neu); adresse(); zeigen();
  }
  function adresse() {
    var h = Object.keys(stand).filter(function (e) { return stand[e]; }).map(function (e) { return e + '-' + (stand[e] + 1); }).join('&');
    history.replaceState(null, '', location.pathname + location.search + (h ? '#' + h : ''));
  }
  function imBlick() {
    var best = null, bestW = 0;
    Object.keys(reihe).forEach(function (e) {
      var el = einheit(e); if (!el) return; var r = el.getBoundingClientRect();
      var w = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (w > bestW) { bestW = w; best = e; }
    });
    return bestW > 80 ? best : null;
  }
  /* Zählertafel */
  var st = D.createElement('style');
  st.textContent = '.wahlz{position:fixed;left:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:6px;background:#2A1206;color:#F9F4EA;border-radius:14px;padding:6px;font:400 14px/1.2 "DM Mono",monospace;letter-spacing:.06em;transition:opacity .3s}' +
    '.wahlz[hidden]{display:flex;opacity:0;pointer-events:none}.wahlz button{all:unset;cursor:pointer;width:38px;height:38px;display:grid;place-items:center;border-radius:10px;background:#4D230D;font-size:18px}.wahlz button:hover{background:#6a3416}' +
    '.wahlz span{padding:0 10px;white-space:nowrap}.wahlz b{font-weight:400;color:#ECE2CF}.wahlz i{font-style:normal;opacity:.7}';
  D.head.appendChild(st);
  var z = D.createElement('div'); z.className = 'wahlz'; z.hidden = true;
  z.innerHTML = '<button type="button" aria-label="Vorige Fassung">←</button><span></span><button type="button" aria-label="Nächste Fassung">→</button>';
  D.body.appendChild(z);
  var txt = z.querySelector('span'), aktiv = null;
  z.querySelectorAll('button')[0].onclick = function () { if (aktiv) setzen(aktiv, stand[aktiv] - 1); };
  z.querySelectorAll('button')[1].onclick = function () { if (aktiv) setzen(aktiv, stand[aktiv] + 1); };
  function zeigen() {
    aktiv = imBlick(); z.hidden = !aktiv; if (!aktiv) return;
    var t = reihe[aktiv][stand[aktiv]];
    txt.innerHTML = '<b>' + namen[aktiv] + '</b> · ' + (stand[aktiv] + 1) + ' / ' + reihe[aktiv].length + ' · <i>' + (t.dataset.name || '') + '</i>';
  }
  addEventListener('scroll', function () { requestAnimationFrame(zeigen); }, { passive: true });
  addEventListener('resize', zeigen);
  addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]')) return;
    var en = imBlick(); if (!en) return; e.preventDefault();
    setzen(en, stand[en] + (e.key === 'ArrowRight' ? 1 : -1));
  });
  /* Stand aus der Adresse */
  var erst = null;
  location.hash.slice(1).split('&').forEach(function (s) {
    var m = /^(\w+)-(\d+)$/.exec(s); if (!m || !reihe[m[1]]) return;
    setzen(m[1], +m[2] - 1, true); if (!erst) erst = m[1];
  });
  if (erst) { var el = einheit(erst); if (el) scrollTo(0, el.getBoundingClientRect().top + scrollY - (erst === 'band' ? 80 : 0)); }
  zeigen();
})();
