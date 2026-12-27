/* ---------------- Flying lesson: one move at a time, shown by a big cartoon hand and tried by the player ----------------
   The lesson flies over an empty map, so nothing can go wrong while learning. The real flight starts fresh after it. */
const LESSON_VERSION = 2;                         // raise this to show the lesson once more to players who saw an older one
const GREEN = '#22c55e', GREEN_DARK = '#14532d';
const LESSON = [
  { move: 'right', title: 'Swipe right', sub: 'The plane follows your finger', ok: () => G.off > 40 },
  { move: 'left', title: 'Swipe left', sub: 'Now go the other way', ok: () => G.off < -40 },
  { move: 'boost', title: 'Double-tap the plane', sub: 'Tap it twice, fast, to speed up', ok: () => G.boostUsed, cheer: '3× speed!', hold: 2 },
  { move: 'slow', title: 'Pull down', sub: 'Hold it there to slow the plane', ok: () => G.brake > .6, cheer: 'Nice and slow!' } ];

/* ---- The hand: an original four-finger cartoon glove. (x, y) is the pointing fingertip. ---- */
function drawHand(x, y, s, press = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.3); ctx.scale(s * (1 - press * .1), s * (1 - press * .1));
  ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = GREEN_DARK; ctx.lineWidth = 4.5;
  box(-1, 100, 52, 24, 11, '#fff'); ctx.stroke();                                           // cuff
  ctx.fillStyle = GREEN; ctx.beginPath(); ctx.moveTo(-12, 12);                              // finger, palm and thumb in one outline
  ctx.arc(0, 12, 12, Math.PI, 0); ctx.lineTo(12, 48); ctx.quadraticCurveTo(58, 42, 58, 68); ctx.quadraticCurveTo(58, 92, 46, 104);
  ctx.lineTo(4, 104); ctx.quadraticCurveTo(-10, 92, -28, 72); ctx.quadraticCurveTo(-38, 58, -26, 54); ctx.quadraticCurveTo(-18, 52, -12, 62);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  for (const [fx, fy] of [[21, 54], [36, 55], [50, 60]]) { ctx.beginPath(); ctx.ellipse(fx, fy, 9.5, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }   // curled fingers
  ctx.lineWidth = 3; for (const lx of [14, 26, 38]) { ctx.beginPath(); ctx.moveTo(lx, 80); ctx.lineTo(lx + 1, 91); ctx.stroke(); }   // glove stitching
  ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-5, 13); ctx.lineTo(-5, 34); ctx.stroke();   // shine
  ctx.restore();
}
function swipeTrail(x, y, dx, dy, w) {            // a fat arrow from (x, y), as long as the swipe so far
  const len = Math.hypot(dx, dy); if (len < 6) return;
  const head = w * 1.1;
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(0, -w * .28); ctx.lineTo(len, -w * .5); ctx.lineTo(len, -w); ctx.lineTo(len + head, 0); ctx.lineTo(len, w); ctx.lineTo(len, w * .5); ctx.lineTo(0, w * .28); ctx.closePath();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke(); ctx.fillStyle = GREEN; ctx.fill(); ctx.restore();
}
function ripple(x, y, k, r) { if (k <= 0 || k >= 1) return; ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 7 * (1 - k) + 2; ctx.beginPath(); ctx.arc(x, y, 12 + r * k, 0, 7); ctx.stroke(); }
const ease = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 2.4);

function showMove(move, px, py, t, s = 1) {       // one looping demonstration at the plane
  const T = 1.7, k = (t % T) / T, fade = Math.min(1, k / .08, (1 - k) / .1);
  ctx.save(); ctx.globalAlpha = Math.max(0, fade);
  if (move === 'boost') {                         // two quick taps on the plane, a ring for each, then arrows shoot ahead
    const tap = c => Math.max(0, 1 - Math.abs(k - c) / .07), lift = 1 - Math.max(tap(.2), tap(.4));
    for (let i = 0; i < 3; i++) { const a = (k - .46 - i * .07) / .12; if (a <= 0) continue; const cy = py - 58 * s - i * 27 * s;
      ctx.save(); ctx.globalAlpha *= Math.min(1, a); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [c, w] of [['#fff', 15], ['#f97316', 9]]) { ctx.strokeStyle = c; ctx.lineWidth = w * s; ctx.beginPath(); ctx.moveTo(px - 22 * s, cy + 11 * s); ctx.lineTo(px, cy - 9 * s); ctx.lineTo(px + 22 * s, cy + 11 * s); ctx.stroke(); }
      ctx.restore(); }
    ripple(px, py + 6, (k - .2) / .3, 62 * s); ripple(px, py + 6, (k - .4) / .3, 62 * s);
    drawHand(px + lift * 9 * s, py + 6 + lift * 24 * s, s, 1 - lift);
  } else {
    const e = ease((k - .16) / .56), down = move === 'slow', dir = move === 'right' ? 1 : -1, y0 = py + (down ? 24 : 58) * s;
    const reach = down ? Math.min(120 * s, SAFE.bottom - y0 - 96) : Math.max(56, Math.min(130 * s, dir > 0 ? W - px - 92 * s : px - 62));
    const dx = down ? 0 : dir * reach * e, dy = down ? reach * e : 0;
    swipeTrail(px, y0, dx, dy, 17 * s); drawHand(px + dx, y0 + dy, s, k < .12 ? 0 : 1);
  }
  ctx.restore();
}
const COACH_TIME = 15;                            // seconds the hand keeps helping in the flight right after the lesson; never later
const coaching = () => G.coach && G.t < COACH_TIME;
function drawHint() {                             // the shared flight code asks for hints all flight long; most are ignored here
  const h = G.hint; if (!h || G.state !== 'fly' || G.crash || screen !== 'fly') return;
  const k = G.t - h.t0; if (k > (h.dir === 'boost' ? 3.4 : 1.7)) { G.hint = null; return; }
  const p = planeScreen();
  if (G.traffic.some(a => a.tcas && a.state === 'live' && a.safe === h.dir)) {      // collision warning: a plain arrow to the safe side
    ctx.save(); ctx.globalAlpha = .85 + .15 * Math.sin(k * 14); swipeTrail(p.x + h.dir * 46, p.y, h.dir * 34, 0, 15); ctx.restore();
  } else if (coaching()) showMove(h.dir === 'boost' ? 'boost' : h.dir > 0 ? 'right' : 'left', p.x, p.y, k, .8);
}
function updateTutorial() {                       // called by the shared flight code on every step of a flight
  if (screen === 'lesson') { if (G.d > 3600) G.d -= 3200; return; }   // the lesson never reaches the runway
  if (!coaching() || G.boosts || G.boostTip || G.hint || G.t < 7 || G.t > COACH_TIME - 3.4) return;   // one reminder of the double tap, when the sky is clear
  const clear = ![...G.traffic, ...G.drones].some(a => a.state === 'live') && !G.storms.some(s => s.d > G.d - 150 && s.d - G.d < 500);
  if (clear) { G.boostTip = true; hint('boost', true); }
}

/* ---- The lesson ---- */
function startLesson() {
  toastClear(); concert = null; result = null; drag = null;
  setupRoute(ROUTES[routeIdx]); newGame(1); G.state = 'fly'; screen = 'lesson';
  for (const k of ['pins', 'storms', 'ices', 'tornados', 'drones', 'traffic', 'flyovers']) G[k] = [];
  G.tut = { step: 0, t: 0, won: 0, done: false }; engine(true); track('lesson_start');
}
function endLesson(skipped) {
  store.set('lessonSeen', LESSON_VERSION); track('tutorial_' + (skipped ? 'skipped' : 'done'));
  if (skipped) startFlight(); else { screen = 'ready'; drag = null; engine(false); }
}
function drawLesson(dt) {
  const T = G.tut, st = LESSON[T.step], p = planeScreen();
  T.t += dt;
  if (T.won) { T.won += dt; if (T.won > (st.hold || 1.1)) { T.step++; T.t = 0; T.won = 0; G.boostUsed = false; if (T.step >= LESSON.length) { T.step--; endLesson(false); return; } } }
  else if (T.t > .5 && st.ok()) { T.won = .001; sfx('good'); }
  if (!T.won && !(drag && st.move !== 'boost')) showMove(st.move, p.x, p.y, T.t);          // the hand steps aside while the player tries

  const w = Math.min(W - 24, 380), x = (W - w) / 2, y = SAFE.top, h = 148;
  box(x, y, w, h, 22, 'rgba(255,255,255,.97)', T.won ? GREEN : null);
  LESSON.forEach((_, i) => { const done = i < T.step || (i === T.step && T.won); box(x + 20 + i * 34, y + 17, 28, 8, 4, done ? GREEN : i === T.step ? '#86efac' : '#e2e8f0'); });
  button('skip', x + w - 84, y, 84, 44, () => endLesson(true), () => text('Skip', x + w - 20, y + 21, 16, MUTED, '800', 'right'));
  if (T.won) { tick(x + 58, y + 88, 32 * Math.min(1, .6 + T.won * 2.5)); text(st.cheer || 'Great!', x + 108, y + 88, 30, '#15803d', '900', 'left', w - 126); }
  else { moveIcon(st.move, x + 58, y + 88, 78); text(st.title, x + 108, y + 76, 26, INK, '900', 'left', w - 126); text(st.sub, x + 108, y + 106, 15, '#475569', '600', 'left', w - 126); }
}
function tick(x, y, r) {
  ctx.fillStyle = GREEN; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = r * .24; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - r * .42, y + r * .04); ctx.lineTo(x - r * .1, y + r * .36); ctx.lineTo(x + r * .46, y - r * .32); ctx.stroke();
}

/* ---- Icons ---- */
function moveIcon(move, x, y, s) {                // a move in a round badge: arrow or tap rings, plus the hand
  const u = s / 78;
  ctx.fillStyle = '#dcfce7'; ctx.beginPath(); ctx.arc(x, y, s / 2, 0, 7); ctx.fill();
  if (move === 'boost') { ctx.strokeStyle = '#f97316'; ctx.lineWidth = 4 * u; for (const r of [10, 19]) { ctx.beginPath(); ctx.arc(x - 6 * u, y - 10 * u, r * u, 0, 7); ctx.stroke(); } drawHand(x - 6 * u, y - 10 * u, .4 * u); }
  else if (move === 'slow') { swipeTrail(x - 19 * u, y - 22 * u, 0, 28 * u, 9 * u); drawHand(x + 1 * u, y - 17 * u, .36 * u); }
  else if (move === 'steer') { swipeTrail(x, y - 17 * u, 18 * u, 0, 9 * u); swipeTrail(x, y - 17 * u, -18 * u, 0, 9 * u); drawHand(x - 2 * u, y - 8 * u, .36 * u); }
  else { const d = move === 'right' ? 1 : -1; swipeTrail(x - d * 24 * u, y - 16 * u, d * 34 * u, 0, 10 * u); drawHand(x - 4 * u, y - 6 * u, .36 * u); }
}
function drawControls(y) {                        // reminder at the start of a flight
  const w = Math.min(W - 124, 270), x = (W - w) / 2;
  ctx.save(); ctx.globalAlpha = Math.min(1, (6 - G.t) / .4);
  box(x, y, w, 100, 20, 'rgba(255,255,255,.94)');
  [['steer', 'Steer'], ['boost', 'Boost'], ['slow', 'Slow']].forEach(([m, s], i) => { const cx = x + w * (i * 2 + 1) / 6; moveIcon(m, cx, y + 40, 60); text(s, cx, y + 84, 14, INK, '800'); });
  ctx.restore();
}
const THINGS = {
  pin(x, y) { ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(x, y - 6, 24, Math.PI * .85, Math.PI * .15); ctx.lineTo(x, y + 27); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 6, 15, 0, 7); ctx.fill(); ctx.font = `20px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🍕', x, y - 5); ctx.textBaseline = 'alphabetic'; },
  sponsor(x, y) { drawPhotoBadge(photo(BURGER.photo), x, y, 26, BURGER.ring); },
  airway(x, y) { ctx.lineCap = 'butt'; ctx.setLineDash([11, 8]); ctx.strokeStyle = BLUE; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 8, y + 27); ctx.quadraticCurveTo(x + 16, y, x - 2, y - 27); ctx.stroke(); ctx.setLineDash([]); },
  storm(x, y) { ctx.fillStyle = '#4b4b66'; for (const [a, b, r] of [[-15, 0, 14], [0, -9, 18], [16, 0, 14], [0, 4, 15]]) { ctx.beginPath(); ctx.arc(x + a, y + b, r, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.moveTo(x + 5, y - 10); ctx.lineTo(x - 9, y + 10); ctx.lineTo(x - 1, y + 10); ctx.lineTo(x - 5, y + 28); ctx.lineTo(x + 11, y + 4); ctx.lineTo(x + 2, y + 4); ctx.closePath(); ctx.fill(); },
  drone(x, y) { ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 17, y - 17); ctx.lineTo(x + 17, y + 17); ctx.moveTo(x + 17, y - 17); ctx.lineTo(x - 17, y + 17); ctx.stroke();
    ctx.fillStyle = '#94a3b8'; for (const a of [-17, 17]) for (const b of [-17, 17]) { ctx.beginPath(); ctx.arc(x + a, y + b, 10, 0, 7); ctx.fill(); } ctx.fillStyle = '#374151'; ctx.fillRect(x - 9, y - 8, 18, 16); ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(x, y, 4, 0, 7); ctx.fill(); },
  plane(x, y) { ctx.save(); ctx.translate(x, y); ctx.rotate(1.2); ctx.scale(.85, .85); ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; planePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#f97316'; ctx.fillRect(-2.4, -20, 4.8, 34); ctx.restore(); }
};
function drawReady() {                            // after the lesson: what to fly over and what to avoid, in pictures
  shade(.5);
  const w = Math.min(W - 32, 360), x = (W - w) / 2, h = 398, y = Math.max(SAFE.top, (SAFE.top + SAFE.bottom - h) / 2), cx = W / 2;
  box(x, y, w, h, 24, '#fff'); text("You're ready!", cx, y + 34, 27, INK, '900');
  const row = (ry, title, color, bg, items) => { box(x + 14, ry, w - 28, 122, 18, bg); text(title, cx, ry + 19, 16, color, '900');
    items.forEach(([k, s], i) => { const ix = x + 14 + (w - 28) * (i * 2 + 1) / 6; THINGS[k](ix, ry + 63); text(s, ix, ry + 107, 13, INK, '700'); }); };
  row(y + 60, 'Fly over these', '#15803d', '#dcfce7', [['pin', 'Pins'], ['sponsor', 'Sponsors'], ['airway', 'Blue line']]);
  row(y + 192, 'Steer around these', '#b91c1c', '#fee2e2', [['storm', 'Storms'], ['drone', 'Drones'], ['plane', 'Planes']]);
  textButton('start', 'Start flying', x + 20, y + h - 70, w - 40, 56, () => { startFlight(); G.coach = true; }, true);
}
