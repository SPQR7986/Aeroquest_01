/* ---------------- TikTok platform layer: screen, storage, photos and sound ---------------- */
const tt = TTMinis.game;
const TOUCH = true;
const performance = { now: () => Date.now() };   // the runtime has no guaranteed performance.now()

// Screen. The first canvas the runtime creates is the one players see.
const cv = tt.createCanvas(), ctx = cv.getContext('2d');
let W = 0, H = 0, SAFE = { top: 0, bottom: 0 };   // SAFE.top: first row clear of the notch and TikTok's own ••• / ✕ buttons
let BAR = { x: 10, y: 0, w: 0 };                  // where the score bar goes: left of TikTok's buttons if it fits, else below them
function tiktokButtons(info) {                    // where TikTok's ••• / ✕ buttons are, or null when it doesn't say
  try {
    const m = tt.getMenuButtonBoundingClientRect(), k = m.right > W + 1 ? 1 / (info.pixelRatio || 1) : 1;   // iPhones answer in screen pixels, not in the units used everywhere else
    const b = { left: m.left * k, top: m.top * k, bottom: m.bottom * k };
    return b.bottom > 0 && b.bottom < H * .25 && b.top < b.bottom && b.left > W * .4 && b.left < W ? b : null;
  } catch (e) { return null; }
}
function resize() {
  const info = tt.getSystemInfoSync(), dpr = Math.min(info.pixelRatio || 1, 2), sa = info.safeArea || {};
  W = info.windowWidth; H = info.windowHeight;
  const inset = sa.top || 0, m = tiktokButtons(info);
  SAFE = { top: (m ? Math.max(inset, m.bottom) : inset + 40) + 8, bottom: Math.min(H, sa.bottom || H) };
  const room = m ? m.left - 18 : 0;
  BAR = room >= 255 ? { x: 10, y: Math.max(inset, m.top - 4), w: room } : { x: 10, y: SAFE.top, w: W - 20 };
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
