/* ---------------- TikTok interface: everything the web game does with HTML, drawn on the canvas ---------------- */
const FONT = '-apple-system, Segoe UI, Roboto, sans-serif';
const HUD_H = 62, HUD_FADE = SAFE.top + HUD_H + 8;   // map labels fade out under the score bar
const INK = '#0f172a', MUTED = '#64748b', BLUE = '#1f6feb', TONE = { good: '#15803d', info: '#1e3a8a', bad: '#b91c1c' };
let screen = 'menu', routeIdx = todayIdx, last = null;
let buttons = [], pressed = null, drag = null, concert = null, result = null;
const keys = {};                                  // the shared flight code also reads a keyboard; phones have none
const buzz = ms => sfx(typeof ms === 'number' ? 'pin' : ms[0] >= 30 ? 'bad' : 'good');

/* ---- Drawing helpers ---- */
function box(x, y, w, h, r, fill, stroke) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
}
function text(s, x, y, size, color, weight = '600', align = 'center', maxW = 0) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  if (maxW) { const w = ctx.measureText(s).width; if (w > maxW) ctx.font = `${weight} ${Math.max(9, size * maxW / w)}px ${FONT}`; }
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(s, x, y); ctx.textBaseline = 'alphabetic';
}
function wrapText(s, maxW, size, weight = '600') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const out = []; let line = '';
  for (const word of s.split(' ')) { const t = line ? line + ' ' + word : word; if (line && ctx.measureText(t).width > maxW) { out.push(line); line = word; } else line = t; }
  if (line) out.push(line); return out;
}
function button(name, x, y, w, h, fn, draw) { buttons.push({ name, x, y, w, h, fn }); ctx.save(); if (pressed === name) ctx.globalAlpha = .7; draw(); ctx.restore(); }
function textButton(name, str, x, y, w, h, fn, main) {
  button(name, x, y, w, h, fn, () => { box(x, y, w, h, 14, main ? BLUE : '#e2e8f0'); text(str, x + w / 2, y + h / 2 + 1, main ? 18 : 15, main ? '#fff' : INK, '800', 'center', w - 16); });
}
const plain = html => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const num = n => n.toLocaleString('en-US');

/* ---- Messages during a flight: one at a time; warnings go first (same rules as the web game) ---- */
const TQ = { cur: null, queue: [] };
function toastClear() { TQ.cur = null; TQ.queue = []; }
function toast(html, cls = 'info', ms = 1800) {   // the shared flight code writes messages as HTML: read out photo, title and small print
  const img = /<img[^>]*src="([^"]+)" style="border-color:([^"]+)"/.exec(html), small = /<small>([\s\S]*?)<\/small>/.exec(html);
  const item = { cls, ms: ms / 1000, title: plain(html.replace(/<small>[\s\S]*?<\/small>/, '')), sub: small ? plain(small[1]) : '', img: img && { src: img[1], ring: img[2] } };
  if (cls === 'bad') { TQ.queue = TQ.queue.filter(q => q.cls !== 'bad'); TQ.queue.unshift(item); TQ.cur = null; return; }
  TQ.queue.push(item);
  while (TQ.queue.length > 3) { const i = TQ.queue.findIndex(q => q.cls === 'info'); TQ.queue.splice(i < 0 ? 0 : i, 1); }
}
function drawToast(dt) {
  const inSchool = G.tut && !G.tut.done;
  if (!TQ.cur && TQ.queue.length && (!inSchool || TQ.queue[0].cls === 'bad')) { TQ.cur = TQ.queue.shift(); TQ.cur.t = 0; }
  const c = TQ.cur; if (!c) return;
  c.t += dt; const life = TQ.queue.length ? Math.min(c.ms, 1.3) : c.ms;
  if (c.t > life + .2) { TQ.cur = null; return; }
  const w = Math.min(W - 24, 350), tx = c.img ? 58 : 14, a = wrapText(c.title, w - tx - 14, 14, '700'), b = c.sub ? wrapText(c.sub, w - tx - 14, 11.5) : [];
  const h = Math.max(c.img ? 52 : 0, 18 + a.length * 18 + b.length * 15), x = (W - w) / 2, y = SAFE.top + HUD_H + (inSchool ? 104 : 10);
  ctx.save(); ctx.globalAlpha = c.t > life ? 1 - (c.t - life) / .2 : Math.min(1, c.t / .12);
  box(x, y, w, h, 13, 'rgba(255,255,255,.96)', TONE[c.cls]);
  if (c.img) drawPhotoBadge(photo(c.img.src), x + 31, y + h / 2, 19, c.img.ring);
  let ty = y + (h - a.length * 18 - b.length * 15) / 2 + 9;
  for (const l of a) { text(l, x + tx, ty, 14, TONE[c.cls], '700', 'left'); ty += 18; }
  for (const l of b) { text(l, x + tx, ty - 1, 11.5, MUTED, '600', 'left'); ty += 15; }
  ctx.restore();
}

/* ---- Score bar ---- */
function updateHud() {}                           // the bar is redrawn every frame below
function drawHud() {
  const x = 10, y = SAFE.top, w = W - 20;
  box(x, y, w, HUD_H, 14, 'rgba(8,20,36,.82)');
  const a = altitudeFt(), alt = a >= 18000 ? 'FL' + String(Math.round(a / 100)).padStart(3, '0') : num(a) + ' ft';
  [['SCORE', num(G.score)], ['PINS', `${G.pinsGot} / ${G.pins.length}`], ['ALTITUDE', alt]].forEach(([k, v], i) => {
    const cx = x + w * (i * 2 + 1) / 6; text(k, cx, y + 13, 9.5, '#94a3b8', '700'); text(v, cx, y + 29, 17, '#fff', '800'); });
  const p = Math.min(1, G.d / (RUNWAY.d + 30)), bx = x + 46, bw = w - 92, by = y + 49;
  text(RT.from.code, x + 24, by, 11, '#fff', '800'); text(RT.to.code, x + w - 24, by, 11, '#fff', '800');
  box(bx, by - 2.5, bw, 5, 2.5, 'rgba(255,255,255,.25)'); if (p > .01) box(bx, by - 2.5, bw * p, 5, 2.5, '#38bdf8');
  ctx.save(); ctx.translate(bx + bw * p, by); ctx.rotate(Math.PI / 2); ctx.scale(.27, .27); ctx.fillStyle = '#fff'; heroPath(); ctx.fill(); ctx.restore();
  const s = 42, yy = SAFE.bottom - s - 12;
  button('pause', 12, yy, s, s, pause, () => { box(12, yy, s, s, 21, 'rgba(8,20,36,.75)'); ctx.fillStyle = '#fff'; ctx.fillRect(12 + 14, yy + 13, 5, 16); ctx.fillRect(12 + 23, yy + 13, 5, 16); });
  if (G.t < 6 && !G.tut) ['Drag to steer · Drag down to slow', 'Double-tap the plane to boost'].forEach((l, i) => label(l, W / 2, SAFE.bottom - 84 + i * 17, 12, INK, '700', 'rgba(255,255,255,.9)'));
}
function soundButton(x, y, w, h) { textButton('sound', muted ? 'Sound: off' : 'Sound: on', x, y, w, h, () => { muted = !muted; store.set('muted', muted); if (!muted) sfx('pin'); }); }

/* ---- Flight school ---- */
function showTutStep() { if (TUT_STEPS[G.tut.step].dir === 'boost') G.boostUsed = false; }
function endTutorial(skipped) {
  if (!G.tut || G.tut.done) return; G.tut.done = true; store.set('tutorialDone', 1); G.hint = null;
  if (skipped) toast('Flight school skipped. Replay it any time from the menu', 'info', 2200);
  else { toast('✅ You\'ve got it! Fly over badges, dodge storms and traffic, then land on the runway', 'good', 2800); sfx('good'); }
  if (G.featToast) G.featToast();
  track('tutorial_' + (skipped ? 'skipped' : 'done'));
}
function drawTutorial() {
  const T = G.tut; if (!T || T.done) return;
  const w = Math.min(W - 24, 350), x = (W - w) / 2, y = SAFE.top + HUD_H + 10, rows = wrapText(plain(TUT_STEPS[T.step].text), w - 28, 15, '700');
  box(x, y, w, 86, 14, 'rgba(255,255,255,.96)', '#16a34a');
  text(`FLIGHT SCHOOL · ${T.step + 1} / ${TUT_STEPS.length}`, x + 14, y + 17, 10.5, '#15803d', '800', 'left');
  rows.slice(0, 3).forEach((l, i) => text(l, x + 14, y + 39 + i * 18, 15, INK, '700', 'left'));
  button('skip', x + w - 70, y, 70, 34, () => endTutorial(true), () => text('Skip', x + w - 14, y + 17, 13, BLUE, '800', 'right'));
}

/* ---- Concert poster: the flight waits until it closes ---- */
function openConcert(f, pts) { G.state = 'quiz'; drag = null; concert = { f, pts, t: 0 }; spTrack(f.key, 'popup'); }
function closeConcert() { spTrack(concert.f.key, 'popup_close'); concert = null; G.state = 'fly'; }
function openQuiz() {}                            // questions are switched off (NO_QUIZZES), so this never runs
function drawConcert(dt) {
  const { f, pts } = concert, P = f.popup, w = Math.min(W - 48, 310), h = 310, x = (W - w) / 2, y = (H - h) / 2, LIFE = 3.6;
  concert.t += dt; if (concert.t > LIFE) { closeConcert(); return; }
  shade(.55);
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, P.c1); g.addColorStop(.62, P.c2); g.addColorStop(1, '#0b0820');
  box(x, y, w, h, 20, g);
  text(P.emoji, W / 2, y + 48, 44, '#fff'); text(P.artist, W / 2, y + 100, 30, '#fff', '900', 'center', w - 30);
  text(P.line, W / 2, y + 132, 14, '#fff', '700', 'center', w - 30); text(P.venue, W / 2, y + 154, 12.5, 'rgba(255,255,255,.85)', '600', 'center', w - 30);
  text(`+${pts} · Demo reward: ${f.reward}`, W / 2, y + 190, 13, '#fde68a', '800', 'center', w - 30);
  textButton('concert', 'Keep flying', x + 24, y + 216, w - 48, 48, closeConcert);
  box(x + 24, y + h - 22, (w - 48) * (1 - concert.t / LIFE), 4, 2, 'rgba(255,255,255,.8)');
}

/* ---- Menu ---- */
function shade(a) { ctx.fillStyle = `rgba(6,16,32,${a})`; ctx.fillRect(0, 0, W, H); }
function showMenu() { screen = 'menu'; toastClear(); concert = null; result = null; engine(false); setupRoute(ROUTES[routeIdx]); newGame(); }
function turnRoute(step) { routeIdx = (routeIdx + step + ROUTES.length) % ROUTES.length; showMenu(); }
function arrow(name, x, y, dir) {
  button(name, x - 24, y - 30, 48, 60, () => turnRoute(dir), () => { ctx.strokeStyle = BLUE; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x - dir * 5, y - 10); ctx.lineTo(x + dir * 5, y); ctx.lineTo(x - dir * 5, y + 10); ctx.stroke(); });
}
function drawMenu() {
  shade(.58);
  const w = Math.min(W - 32, 360), x = (W - w) / 2, cx = W / 2, r = RT, today = routeIdx === todayIdx, done = store.get('dailyDone', -9) === DAY;
  const top = Math.max(SAFE.top + 20, (SAFE.top + SAFE.bottom) / 2 - 270);
  text('Aerostart', cx, top + 30, 46, '#fff', '900');
  text('Collect pins, dodge storms, nail the landing', cx, top + 66, 14, '#e2e8f0', '600', 'center', w);
  const y = top + 96, h = 316;
  box(x, y, w, h, 22, '#fff');
  text(today ? (done ? "TODAY'S FLIGHT · DONE" : `TODAY'S FLIGHT · +${DAILY_BONUS}`) : `ROUTE ${routeIdx + 1} OF ${ROUTES.length}`, cx, y + 24, 11.5, today ? '#b45309' : MUTED, '800');
  text(`${r.from.code} → ${r.to.code}`, cx, y + 62, 34, INK, '900'); text(`${r.from.city} → ${r.to.city}`, cx, y + 94, 14, MUTED, '600', 'center', w - 100);
  arrow('prev', x + 28, y + 68, -1); arrow('next', x + w - 28, y + 68, 1);
  text(`Level ${routeLevel(r)}   ·   Best ${num(store.get('best_' + r.id, 0))}`, cx, y + 124, 14, INK, '700');
  textButton('fly', 'Fly', x + 20, y + 146, w - 40, 56, startFlight, true);
  textButton('school', 'How to fly', x + 20, y + 214, (w - 50) / 2, 44, () => { tutForce = true; startFlight(); });
  soundButton(x + 30 + (w - 50) / 2, y + 214, (w - 50) / 2, 44);
  const st = streakNow(), n = store.get('flights', 0);
  text(n ? `${n} flight${n === 1 ? '' : 's'} flown${st ? ` · ${st}-day streak` : ''}` : 'Your first flight starts with a short lesson', cx, y + 286, 12.5, MUTED);
  ['Game demo. Sponsors and rewards are fictional.', 'Contains flashing lights.'].forEach((l, i) => text(l, cx, y + h + 24 + i * 17, 11.5, '#e2e8f0'));
}

/* ---- Flight ---- */
function startFlight() {
  const r = ROUTES[routeIdx]; toastClear(); concert = null; result = null; drag = null;
  setupRoute(r); newGame(routeLevel(r)); G.state = 'fly'; screen = 'fly';
  const kinds = [...new Set(G.flyovers.map(f => f.key))]; G.featured = kinds[(store.get('flights', 0) + routeIdx) % kinds.length];   // one featured sponsor per flight
  const fs = G.flyovers.find(f => f.key === G.featured);
  engine(true); track('flight_start', { route: r.id, level: G.level });
  if (tutForce || !store.get('tutorialDone', 0)) { G.tut = { step: 0, done: false, lastHint: G.t - 1.6 }; showTutStep(); }
  tutForce = false;
  toast(`Cleared for takeoff · ${r.from.code} → ${r.to.code} · Level ${G.level}`, 'info', 1800);
  G.featToast = () => toast(`<img src="${fs.photo}" style="border-color:${fs.ring}">⭐ Featured sponsor: ${fs.name}<small>Double points on your first flyover (look for ×2)</small>`, 'good', 2400);
  if (!G.tut) G.featToast();
}
function pause() { if (screen !== 'fly' || G.state === 'done') return; screen = 'pause'; drag = null; G.brakeIn = 0; engine(false); }
function resume() { screen = 'fly'; engine(true); }
function drawPause() {
  shade(.55); const w = Math.min(W - 48, 300), x = (W - w) / 2, y = H / 2 - 135;
  box(x, y, w, 270, 20, '#fff'); text('Paused', W / 2, y + 36, 24, INK, '900');
  textButton('resume', 'Keep flying', x + 20, y + 68, w - 40, 54, resume, true);
  soundButton(x + 20, y + 134, w - 40, 48); textButton('quit', 'End flight', x + 20, y + 194, w - 40, 48, showMenu);
}

/* ---- End of flight ---- */
function endGame() {
  G.state = 'done'; screen = 'end'; engine(false); toastClear();
  const before = routeLevel(RT), notes = [];
  if (G.crash) notes.push('When the red COLLISION! arrow shows, steer clear right away.');
  if (routeIdx === todayIdx && store.get('dailyDone', -9) !== DAY && !G.crash) {     // daily flight: once a day, builds a streak
    const streak = store.get('dailyDone', -9) === DAY - 1 ? store.get('streak', 0) + 1 : 1;
    store.set('dailyDone', DAY); store.set('streak', streak); addScore(DAILY_BONUS); notes.push(`Today's flight done: +${DAILY_BONUS} · ${streak}-day streak`);
  }
  store.set('flights', store.get('flights', 0) + 1); store.set('flights_' + RT.id, store.get('flights_' + RT.id, 0) + 1);
  const best = store.get('best_' + RT.id, 0); if (G.score > best) { store.set('best_' + RT.id, G.score); store.set('bestAt_' + RT.id, Date.now()); }
  const after = routeLevel(RT); if (after > before) notes.push(`Level ${after} unlocked: ${LEVEL_UNLOCK[after]}`);
  const rank = rankFor(G.score);
  track('flight_end', { route: RT.id, level: G.level, score: G.score, rank });
  result = { rank, notes, best: Math.max(best, G.score), isBest: best > 0 && G.score > best };
}
function drawEnd() {
  shade(.5);
  const w = Math.min(W - 32, 360), x = (W - w) / 2, cx = W / 2, notes = result.notes.flatMap(n => wrapText(n, w - 40, 12.5, '700'));
  const rows = [['Landing', G.landing ? `${G.landing.label} (+${G.landing.pts})` : 'Not landed'], ['Pins', `${G.pinsGot} / ${G.pins.length}`],
    ['Sponsor flyovers', `${G.flyGot} (+${num(G.flyPts)})`], ['Storms hit', String(G.stormHits + G.iceHits + G.tornadoHits)], ['Best on this route', num(result.best)]];
  const h = 176 + rows.length * 27 + notes.length * 17 + 134, y = Math.max(SAFE.top + 4, (SAFE.top + SAFE.bottom - h) / 2);
  box(x, y, w, h, 22, '#fff');
  text(`${RT.from.code} → ${RT.to.code}`, cx, y + 26, 14, MUTED, '800');
  text(G.crash ? 'Mid-air collision' : 'Flight complete', cx, y + 54, 22, G.crash ? TONE.bad : INK, '900');
  text(num(G.score), cx, y + 98, 48, BLUE, '900');
  text(result.isBest ? `${result.rank} · New best!` : result.rank, cx, y + 136, 15, INK, '800');
  let ty = y + 172;
  for (const [k, v] of rows) { text(k, x + 20, ty, 14, MUTED, '600', 'left'); text(v, x + w - 20, ty, 14, INK, '800', 'right'); ty += 27; }
  for (const l of notes) { text(l, cx, ty, 12.5, '#b45309', '700'); ty += 17; }
  textButton('again', 'Fly again', x + 20, y + h - 124, w - 40, 54, startFlight, true);
  textButton('routes', 'Choose a route', x + 20, y + h - 60, w - 40, 44, showMenu);
}

/* ---- Touch ---- */
const inside = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
const hit = (x, y) => buttons.find(b => inside(b, x, y));
tt.onTouchStart(e => {
  for (const t of e.changedTouches || e.touches) {
    const b = hit(t.clientX, t.clientY); if (b) { pressed = b.name; continue; }
    if (screen !== 'fly' || G.state !== 'fly') continue;
    checkDoubleTap(t);
    if (!drag) drag = { id: t.identifier, x: t.clientX, y: t.clientY, start: G.target };
  }
});
tt.onTouchMove(e => {
  for (const t of e.changedTouches || e.touches) {
    if (!drag || t.identifier !== drag.id || G.state !== 'fly') continue;
    G.target = clampOff(drag.start + (t.clientX - drag.x) * 1.5);
    G.brakeIn = Math.max(0, Math.min(1, (t.clientY - drag.y - BRAKE.dead) / (BRAKE.full - BRAKE.dead)));
  }
});
function lift(e, tapped) {
  for (const t of e.changedTouches || []) {
    if (drag && t.identifier === drag.id) { drag = null; G.brakeIn = 0; continue; }
    const b = hit(t.clientX, t.clientY), was = pressed; pressed = null;
    if (tapped && b && b.name === was) { buttons = []; audio(); b.fn(); }
  }
}
tt.onTouchEnd(e => lift(e, true)); tt.onTouchCancel(e => lift(e, false));

/* ---- Leaving and returning to the game ---- */
let hidden = false;
tt.onHide(() => { hidden = true; pause(); music(false); if (AC && AC.suspend) AC.suspend(); });
tt.onShow(() => { hidden = false; last = null; });

/* ---- Loop ---- */
function frame(now) {
  const dt = last === null ? 0 : Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
  if (screen === 'fly' && G.state === 'fly') update(dt);
  else if (screen === 'menu') { G.t += dt; G.d = (G.d + dt * 25) % 900; G.camL = corridorL(G.d); }   // gentle drift behind the menu
  buttons = [];
  render();
  if (screen === 'menu') drawMenu();
  else if (screen === 'end') drawEnd();
  else { drawHud(); drawTutorial(); drawToast(screen === 'fly' ? dt : 0);
    if (screen === 'pause') { buttons = []; drawPause(); } else if (concert) { buttons = []; drawConcert(dt); } }
  music(!hidden && screen === 'fly' && G.state === 'fly' && !G.crash);
  requestAnimationFrame(frame);
}
showMenu();
requestAnimationFrame(now => { frame(now); try { tt.reportScene({ sceneId: 9999 }); } catch (e) {} });   // tells TikTok the game is ready to play
