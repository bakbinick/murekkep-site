// Mürekkep sitesi — dil seçimi, bağlantılar, stencil çizimi
(function () {
  'use strict';
  const CFG = window.MK_SITE || {};
  const STR = window.MK_STR || {};
  const LANGS = ['tr', 'en', 'ro', 'ru'];

  // Türkçe metinler sayfanın kendisinde: ilk açılışta oradan al
  const tr = Object.assign({}, window.MK_STR_TR_EXTRA || {});
  document.querySelectorAll('[data-t]').forEach((el) => { tr[el.dataset.t] = el.textContent; });
  tr.title = document.title;
  const md = document.querySelector('meta[name=description]');
  tr.desc = md ? md.content : '';
  STR.tr = tr;

  const store = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
                  set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} } };
  function pick() {
    const q = new URLSearchParams(location.search).get('lang');
    if (LANGS.includes(q)) return q;
    const s = store.get('mk-lang');
    if (LANGS.includes(s)) return s;
    const n = (navigator.languages || [navigator.language || 'tr']).map((x) => String(x).slice(0, 2).toLowerCase());
    return n.find((x) => LANGS.includes(x)) || 'en';
  }

  let lang = 'tr';
  function apply(l) {
    lang = l;
    const d = STR[l] || STR.en;
    const t = (k) => (d[k] != null ? d[k] : STR.en && STR.en[k] != null ? STR.en[k] : tr[k]);
    document.documentElement.lang = l;
    document.querySelectorAll('[data-t]').forEach((el) => { const v = t(el.dataset.t); if (v != null) el.textContent = v; });
    if (t('title') && document.body.dataset.page !== 'doc') document.title = t('title');
    if (md && t('desc')) md.content = t('desc');
    document.querySelectorAll('[data-img]').forEach((img) => { img.src = `img/${l}/${img.dataset.img}.webp`; });
    document.querySelectorAll('.langs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    document.querySelectorAll('[data-lang-block]').forEach((b) => b.classList.toggle('on', b.dataset.langBlock === l));
    // Mağaza bağlantısı henüz yoksa düğme "yakında" der
    document.querySelectorAll('[data-store]').forEach((a) => {
      const span = a.querySelector('[data-t]');
      if (CFG.storeUrl) { a.href = CFG.storeUrl; a.removeAttribute('aria-disabled'); if (span) span.textContent = t('cta_store'); }
      else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); if (span) span.textContent = t('cta_soon'); }
    });
    document.querySelectorAll('[data-buy]').forEach((a) => {
      if (CFG.buyUrl) { a.href = CFG.buyUrl; a.removeAttribute('aria-disabled'); a.textContent = t('pro_buy'); }
      else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.textContent = t('pro_soon'); }
    });
    document.querySelectorAll('[data-price]').forEach((el) => { el.textContent = CFG.price || ''; });
    document.querySelectorAll('[data-mail]').forEach((a) => { a.href = 'mailto:' + (CFG.support || ''); });
    document.querySelectorAll('[data-support]').forEach((a) => { a.href = 'mailto:' + (CFG.support || ''); a.textContent = CFG.support || ''; });
    // yasal sayfalardan ana sayfaya dönüşte dil korunsun
    document.querySelectorAll('a[data-doc]').forEach((a) => { a.href = a.dataset.doc + '?lang=' + l; });
  }
  document.querySelectorAll('.langs button').forEach((b) => b.addEventListener('click', () => { store.set('mk-lang', b.dataset.lang); apply(b.dataset.lang); }));
  apply(pick());

  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  // Üst çubuğa kaydırınca ince çizgi
  const top = document.getElementById('top');
  if (top) { const f = () => top.classList.toggle('scrolled', scrollY > 8); addEventListener('scroll', f, { passive: true }); f(); }

  // Girişteki stencil (dövme şablonu) çizimi: mandala
  const sv = document.getElementById('stencil');
  if (sv) {
    const c = 200, P = [];
    const circ = (r) => P.push(`<circle cx="${c}" cy="${c}" r="${r}"/>`);
    [190, 176, 118, 62, 30].forEach(circ);
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 2 * Math.PI, a2 = ((i + 0.5) / 24) * 2 * Math.PI, a3 = ((i + 1) / 24) * 2 * Math.PI;
      const p = (r, t) => `${(c + r * Math.cos(t)).toFixed(1)},${(c + r * Math.sin(t)).toFixed(1)}`;
      P.push(`<polyline points="${p(62, a)} ${p(118, a2)} ${p(62, a3)}"/>`);
      P.push(`<path d="M${p(118, a2)} Q${p(160, a)} ${p(176, a2)} Q${p(160, a3)} ${p(118, a2)}"/>`);
    }
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * 2 * Math.PI;
      P.push(`<line x1="${c + 176 * Math.cos(a)}" y1="${c + 176 * Math.sin(a)}" x2="${c + 190 * Math.cos(a)}" y2="${c + 190 * Math.sin(a)}"/>`);
    }
    sv.innerHTML = P.join('');
  }
})();
