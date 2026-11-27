/* Accessibility toolbar: self-hosted, no third parties, no tracking. Settings are kept in the visitor's own browser (localStorage). */
(function () {
  'use strict';
  var KEY = 'a11y-settings-v1';
  var root = document.documentElement;
  var defaults = { size: 0, gray: false, hc: false, invert: false, light: false, links: false, font: false, motion: false };
  var st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { st = {}; }
  for (var k in defaults) { if (!(k in st)) st[k] = defaults[k]; }

  var css = '\
.a11y-btn{position:fixed;left:16px;bottom:16px;z-index:2147483000;width:52px;height:52px;border-radius:50%;border:2px solid #fff;background:#1a56db;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.4);padding:0}\
.a11y-btn:focus-visible,.a11y-panel button:focus-visible,.a11y-panel a:focus-visible{outline:3px solid #ffd54a;outline-offset:2px}\
.a11y-btn svg{width:30px;height:30px;fill:#fff}\
.a11y-panel{position:fixed;left:16px;bottom:80px;z-index:2147483000;width:300px;max-width:calc(100vw - 32px);max-height:calc(100vh - 110px);overflow:auto;background:#fff;color:#111;border-radius:14px;box-shadow:0 10px 34px rgba(0,0,0,.45);direction:rtl;text-align:right;font:15px/1.4 Arial,Helvetica,sans-serif;display:none}\
.a11y-panel.open{display:block}\
.a11y-head{display:flex;align-items:center;justify-content:space-between;background:#1a56db;color:#fff;padding:12px 14px;border-radius:14px 14px 0 0}\
.a11y-head h2{margin:0;font-size:17px;font-weight:700;color:#fff}\
.a11y-close{background:none;border:0;color:#fff;font-size:24px;line-height:1;cursor:pointer;padding:2px 8px}\
.a11y-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px}\
.a11y-panel .a11y-opt{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:62px;padding:8px 6px;border:2px solid #c9d3ea;border-radius:10px;background:#f4f7ff;color:#111;font:600 14px/1.25 Arial,Helvetica,sans-serif;cursor:pointer;text-align:center}\
.a11y-panel .a11y-opt[aria-pressed=true]{background:#1a56db;color:#fff;border-color:#0f3aa8}\
.a11y-opt .ic{font-size:20px;line-height:1}\
.a11y-foot{padding:0 12px 12px;display:flex;flex-direction:column;gap:8px}\
.a11y-panel .a11y-reset{border:2px solid #b42318;color:#b42318;background:#fff;border-radius:10px;padding:10px;font:700 15px Arial,sans-serif;cursor:pointer}\
.a11y-panel .a11y-stmt{display:block;text-align:center;color:#1a56db;font-weight:700;text-decoration:underline;padding:6px}\
html.a11y-links .lp a,html.a11y-links .lp a *{background:#ffeb3b!important;color:#000!important;text-decoration:underline!important;outline:2px solid #000!important}\
html.a11y-font .lp,html.a11y-font .lp *{font-family:Arial,Helvetica,sans-serif!important;letter-spacing:.02em}\
html.a11y-light .lp,html.a11y-light .lp *:not(img):not(svg):not(path){background:#fff!important;color:#000!important;text-shadow:none!important;box-shadow:none!important;border-color:#666!important}\
html.a11y-hc .lp,html.a11y-hc .lp *:not(img):not(svg):not(path){background:#000!important;color:#fff!important;border-color:#fff!important;text-shadow:none!important;box-shadow:none!important}\
html.a11y-hc .lp a,html.a11y-hc .lp a *{color:#ffeb3b!important;text-decoration:underline!important}\
html.a11y-motion *,html.a11y-motion *::before,html.a11y-motion *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}\
.lp{filter:var(--a11y-filter,none)}\
@media (prefers-reduced-motion:reduce){.a11y-btn,.a11y-panel{transition:none}}';
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  var sizes = [0.9, 1, 1.15, 1.3, 1.5];
  function apply() {
    var c = root.classList;
    c.toggle('a11y-links', st.links); c.toggle('a11y-font', st.font);
    c.toggle('a11y-light', st.light); c.toggle('a11y-hc', st.hc); c.toggle('a11y-motion', st.motion);
    var f = [];
    if (st.gray) f.push('grayscale(1)');
    if (st.invert) f.push('invert(1) hue-rotate(180deg)');
    root.style.setProperty('--a11y-filter', f.length ? f.join(' ') : 'none');
    var lp = document.querySelector('.lp');
    if (lp) { lp.style.zoom = sizes[st.size + 1] === undefined ? '' : (sizes[st.size + 1] === 1 ? '' : sizes[st.size + 1]); }
    var btns = panel.querySelectorAll('[data-k]');
    for (var i = 0; i < btns.length; i++) { var k = btns[i].getAttribute('data-k'); btns[i].setAttribute('aria-pressed', st[k] ? 'true' : 'false'); }
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'a11y-btn';
  btn.setAttribute('aria-label', 'פתיחת תפריט נגישות'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'a11y-panel');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm8.5 6.5h-5.2l.1-1.1c0-.4-.3-.8-.7-.9-.4 0-.8.3-.9.7L13.6 8.5H10c-.6 0-1 .4-1 1s.4 1 1 1h3.2l-.3 2.5H9.6c-.5 0-.9.3-1 .8L7.4 19c-.1.5.2 1.1.8 1.2.5.1 1.1-.2 1.2-.8l.9-4.4h4.9l1.6 5.4c.1.4.5.7.9.7.1 0 .2 0 .3-.1.5-.2.8-.7.6-1.2l-1.8-6 .4-3.4h2.3c.6 0 1-.4 1-1s-.4-1-1-1z" transform="translate(0 0)"/></svg>';

  var panel = document.createElement('div');
  panel.id = 'a11y-panel'; panel.className = 'a11y-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'תפריט נגישות'); panel.lang = 'he';
  function opt(label, icon, attr) { return '<button type="button" class="a11y-opt" ' + attr + '><span class="ic" aria-hidden="true">' + icon + '</span><span>' + label + '</span></button>'; }
  panel.innerHTML = '<div class="a11y-head"><h2>תפריט נגישות</h2><button type="button" class="a11y-close" aria-label="סגירת תפריט נגישות">×</button></div>' +
    '<div class="a11y-grid">' +
    opt('הגדלת טקסט', 'A+', 'data-act="inc"') + opt('הקטנת טקסט', 'A-', 'data-act="dec"') +
    opt('גווני אפור', '◐', 'data-k="gray" aria-pressed="false"') + opt('ניגודיות גבוהה', '◑', 'data-k="hc" aria-pressed="false"') +
    opt('ניגודיות הפוכה', '◒', 'data-k="invert" aria-pressed="false"') + opt('רקע בהיר', '☀', 'data-k="light" aria-pressed="false"') +
    opt('הדגשת קישורים', '🔗', 'data-k="links" aria-pressed="false"') + opt('גופן קריא', 'Aa', 'data-k="font" aria-pressed="false"') +
    opt('עצירת אנימציות', '⏸', 'data-k="motion" aria-pressed="false"') +
    '</div><div class="a11y-foot"><button type="button" class="a11y-reset" data-act="reset">איפוס הגדרות</button><a class="a11y-stmt" href="#accessibility">הצהרת נגישות</a></div>';

  function open(o) { panel.classList.toggle('open', o); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) { panel.querySelector('.a11y-close').focus(); } else { btn.focus(); } }
  btn.addEventListener('click', function () { open(!panel.classList.contains('open')); });
  panel.addEventListener('click', function (e) {
    var t = e.target.closest('button,a'); if (!t) return;
    if (t.classList.contains('a11y-close')) { open(false); return; }
    if (t.classList.contains('a11y-stmt')) { open(false); return; }
    var act = t.getAttribute('data-act'), k = t.getAttribute('data-k');
    if (act === 'inc') st.size = Math.min(st.size + 1, 3);
    else if (act === 'dec') st.size = Math.max(st.size - 1, -1);
    else if (act === 'reset') { for (var d in defaults) st[d] = defaults[d]; }
    else if (k) {
      st[k] = !st[k];
      if (k === 'hc' && st.hc) { st.light = false; st.invert = false; }
      if (k === 'light' && st.light) { st.hc = false; st.invert = false; }
      if (k === 'invert' && st.invert) { st.hc = false; st.light = false; }
    }
    apply();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && panel.classList.contains('open')) open(false); });

  function init() { document.body.appendChild(btn); document.body.appendChild(panel); apply(); }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
