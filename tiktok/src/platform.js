/* ---------------- TikTok platform layer: screen, storage, photos and sound ---------------- */
const tt = TTMinis.game;
const TOUCH = true;
const performance = { now: () => Date.now() };   // the runtime has no guaranteed performance.now()

// Screen. The first canvas the runtime creates is the one players see.
const cv = tt.createCanvas(), ctx = cv.getContext('2d');
let W = 0, H = 0, SAFE = { top: 0, bottom: 0 };   // SAFE.top: first row clear of the notch and TikTok's own ••• / ✕ buttons
function resize() {
  const info = tt.getSystemInfoSync(), dpr = Math.min(info.pixelRatio || 1, 2), sa = info.safeArea || {};
  W = info.windowWidth; H = info.windowHeight;
  let top = sa.top || 0;
  try { const m = tt.getMenuButtonBoundingClientRect(); if (m && m.bottom > 0) top = Math.max(top, m.bottom); } catch (e) {}
  SAFE = { top: top + 8, bottom: Math.min(H, sa.bottom || H) };
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
const wrap = { getBoundingClientRect: () => ({ left: 0, top: 0 }) };   // the canvas fills the screen

// Storage: same keys as the web game, kept on the player's device by TikTok.
const store = {
  get(k, d) { try { const v = tt.getStorageSync('aqns_' + k); return v === '' || v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { tt.setStorageSync('aqns_' + k, JSON.stringify(v)); } catch (e) {} }
};
function send() {}                               // nothing leaves the device; update privacy_01.html before changing this

function photo(src) {
  if (!PHOTOS[src]) { const im = tt.createImage(), p = PHOTOS[src] = { im, ready: false }; im.onload = () => { p.ready = true; }; im.src = src; }
  return PHOTOS[src];
}
function drawPhotoBadge(p, x, y, rad, ring) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
  if (p && p.ready) ctx.drawImage(p.im, x - rad, y - rad, rad * 2, rad * 2);
  else { ctx.fillStyle = '#334155'; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  ctx.restore();
  ctx.lineWidth = 3.5; ctx.strokeStyle = ring; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(x, y, rad - 2.3, 0, Math.PI * 2); ctx.stroke();
}

// Sound: null when the phone's TikTok version can't make sound in code, and the game plays silently.
function audio() {
  if (!AC) { try { const c = tt.createWebAudioContext(); if (typeof c.createOscillator === 'function') AC = c; } catch (e) {} }
  if (AC && AC.state === 'suspended' && AC.resume) AC.resume();
  return AC;
}
