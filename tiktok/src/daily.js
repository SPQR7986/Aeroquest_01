/* ---------------- Daily flights and the point chest ----------------
   Everyone gets the same free flights each day. What a player flies over fills a chest that opens the next day;
   its points pay for extra flights. Everything is kept on the player's device. */
const FREE_FLIGHTS = 5;                           // free flights a day for everyone
const EXTRA_FLIGHT_COST = 3000;                   // points for one more flight
const MAX_EXTRA_FLIGHTS = 5;                      // most extra flights a player can buy in one day
const PIN_CHEST_PTS = 300;                        // a pin puts the same in the chest as it adds to the score

/* ---- The day: changes at the player's own midnight, also while the game stays open ---- */
function dayNow() { const now = Date.now(); return Math.floor((now - new Date(now).getTimezoneOffset() * 60000) / 86400000); }
function untilMidnight() {
  const d = new Date(Date.now()), m = Math.max(1, Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 60000));
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`;
}
const emptyChest = () => ({ day: DAY, pts: 0, sponsors: 0, pins: 0 });
let flights, chest, ready, bank = store.get('bank', 0);   // today's flights, today's chest, a chest waiting to be opened, points to spend
function startDay() {
  DAY = dayNow(); todayIdx = DAY % ROUTES.length;
  flights = store.get('daily', null); if (!flights || flights.day !== DAY) flights = { day: DAY, free: 0, extra: 0 };
  ready = store.get('chestReady', null); chest = store.get('chest', null) || emptyChest();
  if (chest.day !== DAY) {                        // yesterday's chest is ready; unopened ones add up, so nothing is lost
    if (chest.pts) { const r = ready || { pts: 0, sponsors: 0, pins: 0 }; ready = { pts: r.pts + chest.pts, sponsors: r.sponsors + chest.sponsors, pins: r.pins + chest.pins }; store.set('chestReady', ready); }
    chest = emptyChest(); store.set('chest', chest);
  }
}
startDay();
function newDay() { const onToday = routeIdx === todayIdx; startDay(); if (screen === 'menu' && onToday) { routeIdx = todayIdx; showMenu(); } }

/* ---- Flights ---- */
const freeLeft = () => Math.max(0, FREE_FLIGHTS - flights.free);
const extraLeft = () => Math.max(0, MAX_EXTRA_FLIGHTS - flights.extra);
const flightsLabel = () => freeLeft() ? `${freeLeft()} of ${FREE_FLIGHTS} free flights left today` : 'No free flights left today';
function tryFly() {                               // every real flight starts here; the lesson is always free
  if (!freeLeft()) { screen = 'out'; toastClear(); return false; }
  flights.free++; store.set('daily', flights); startFlight(); return true;
}
function buyFlight() {
  if (bank < EXTRA_FLIGHT_COST || !extraLeft()) return;
  bank -= EXTRA_FLIGHT_COST; store.set('bank', bank); flights.extra++; store.set('daily', flights);
  track('extra_flight'); startFlight();
}

/* ---- Filling and opening the chest ---- */
const flownOver = () => ({ pts: G.flyPts + G.pinsGot * PIN_CHEST_PTS + (G.lounge.got ? LOUNGE.pts : 0), sponsors: G.flyGot + (G.lounge.got ? 1 : 0), pins: G.pinsGot });
function fillChest() {                            // saved as it happens, so ending a flight early or closing the game loses nothing
  const f = flownOver(), was = G.chested || { pts: 0, sponsors: 0, pins: 0 }; if (f.pts === was.pts) return;
  for (const k of ['pts', 'sponsors', 'pins']) chest[k] += f[k] - was[k];
  G.chested = f; G.chestT = G.t; store.set('chest', chest);
}
let opened = null;
function openChest() {
  if (!ready) return;
  opened = { ...ready, t: 0 }; bank += ready.pts; store.set('bank', bank); ready = null; store.set('chestReady', null);
  toastClear(); screen = 'chest'; sfx('good'); track('chest_open');
}
const count = (n, one) => `${num(n)} ${one}${n === 1 ? '' : 's'}`;

/* ---- Drawing ---- */
function drawCoin(x, y, r) { ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#b45309'; ctx.lineWidth = r * .22; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); }
function drawChestBox(x, y, s, full, open) {      // centered on (x, y), about s wide; full: 0 to 1; open: 0 to 1
  const u = s / 100;
  ctx.save(); ctx.translate(x, y); ctx.scale(u, u); ctx.lineJoin = 'round';
  const lift = 14 * Math.min(1, full * 3) + open * 12;
  ctx.save(); ctx.translate(open * 6, -8 - lift); ctx.rotate(open * .16); ctx.fillStyle = '#92400e'; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-46, -10); ctx.quadraticCurveTo(-46, -34, -22, -34); ctx.lineTo(22, -34); ctx.quadraticCurveTo(46, -34, 46, -10); ctx.lineTo(46, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fbbf24'; ctx.fillRect(-30, -31, 9, 29); ctx.fillRect(21, -31, 9, 29); ctx.restore();
  if (full > 0) {                                 // coins pile up under the lid
    const n = 3 + Math.round(4 * full), r = 11;
    if (full > .5 || open) for (let i = 0; i < n - 3; i++) drawCoin((i - (n - 4) / 2) * 15, -18, r);
    for (let i = 0; i < n; i++) drawCoin((i - (n - 1) / 2) * 12, -7, r);
  }
  box(-46, -6, 92, 44, 7, '#b45309'); ctx.strokeStyle = '#451a03'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#fbbf24'; ctx.fillRect(-30, -3, 9, 38); ctx.fillRect(21, -3, 9, 38);
  box(-10, 2, 20, 20, 5, '#fde68a'); ctx.strokeStyle = '#451a03'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
const fullness = pts => Math.min(1, pts / 10000);
function chestRow(x, y, w) {                      // the chest on the menu; a button once it can be opened
  const h = 62, tx = x + 74, tw = w - 84;
  const [title, sub] = ready ? ['Your chest is ready!', 'Tap to open it'] : chest.pts ? [`${num(chest.pts)} points in your chest`, `Opens in ${untilMidnight()}`]
    : ['Fill your chest', 'Fly over sponsors and pins'];
  const draw = () => {
    box(x, y, w, h, 14, ready ? '#dcfce7' : '#fef3c7', ready ? GREEN : null);
    drawChestBox(x + 38, y + 35, 46 * (ready ? 1 + .05 * Math.sin(Date.now() / 160) : 1), fullness((ready || chest).pts), 0);
    text(title, tx, y + 22, 15.5, INK, '800', 'left', tw); text(sub, tx, y + 42, 12.5, '#475569', '600', 'left', tw);
  };
  if (ready) button('chest', x, y, w, h, openChest, draw); else draw();
}
function drawChestChip(x, y) {                    // in flight: today's chest above the pause button, with a bump when something drops in
  const k = G.chestT === undefined ? 1 : Math.min(1, (G.t - G.chestT) / .45), s = 28 * (1 + .45 * Math.sin(k * Math.PI));
  box(x, y, 42, 48, 14, 'rgba(8,20,36,.75)'); drawChestBox(x + 21, y + 19, s, fullness(chest.pts), 0);
  text(num(chest.pts), x + 21, y + 39.5, 10.5, '#fde68a', '800', 'center', 38);
}
function drawChest(dt) {
  shade(.6); opened.t += dt;
  const w = Math.min(W - 32, 340), x = (W - w) / 2, h = 412, y = Math.max(SAFE.top, (SAFE.top + SAFE.bottom - h) / 2), cx = W / 2, k = Math.min(1, opened.t / .5), up = Math.min(1, opened.t / 1.1);
  box(x, y, w, h, 24, '#fff'); text('Your chest', cx, y + 34, 24, INK, '900');
  for (let i = 0; i < 10; i++) { const a = Math.min(1, opened.t / .9 - i * .04), d = (i - 4.5) * 15; if (a > 0 && a < 1) drawCoin(cx + d * a, y + 130 - Math.sin(a * Math.PI) * (50 + i % 3 * 12), 8); }
  drawChestBox(cx, y + 150, 116, Math.max(.6, fullness(opened.pts)), k);
  text(`+${num(Math.round(opened.pts * up))}`, cx, y + 226, 40, '#b45309', '900');
  const what = [opened.sponsors && count(opened.sponsors, 'sponsor'), opened.pins && count(opened.pins, 'pin')].filter(Boolean).join(' and ');
  text(`You flew over ${what}`, cx, y + 262, 15, INK, '700', 'center', w - 32);
  text(`${num(bank)} points to spend`, cx, y + 294, 14, MUTED, '700', 'center', w - 32);
  text(`${num(EXTRA_FLIGHT_COST)} points buy an extra flight`, cx, y + 315, 13, MUTED, '600', 'center', w - 32);
  textButton('collect', 'Collect', x + 20, y + h - 72, w - 40, 54, showMenu, true);
}
function drawOut() {                              // no free flights left: wait, open a chest, or spend points
  shade(.6);
  const w = Math.min(W - 32, 340), x = (W - w) / 2, cx = W / 2, can = extraLeft() && bank >= EXTRA_FLIGHT_COST, back = freeLeft() > 0;
  const h = 404, y = Math.max(SAFE.top, (SAFE.top + SAFE.bottom - h) / 2);
  box(x, y, w, h, 24, '#fff');
  text(back ? 'Your flights are back!' : 'Great flying today!', cx, y + 36, 24, INK, '900', 'center', w - 32);
  text(back ? flightsLabel() : `${FREE_FLIGHTS} new free flights in ${untilMidnight()}`, cx, y + 68, 15.5, BLUE, '800', 'center', w - 32);
  chestRow(x + 14, y + 94, w - 28);
  text('Points to spend', cx, y + 180, 13, MUTED, '700'); text(num(bank), cx, y + 208, 32, INK, '900');
  text(!extraLeft() ? `You've used all ${MAX_EXTRA_FLIGHTS} extra flights for today` : can ? `${count(extraLeft(), 'extra flight')} left today` : `An extra flight costs ${num(EXTRA_FLIGHT_COST)} points`, cx, y + 240, 13, MUTED, '600', 'center', w - 32);
  if (back) textButton('fly', 'Fly', x + 20, y + 266, w - 40, 54, tryFly, true);
  else if (can) textButton('buy', `Fly for ${num(EXTRA_FLIGHT_COST)} points`, x + 20, y + 266, w - 40, 54, buyFlight, true);
  else text(ready ? 'Open your chest to collect more' : 'Your next chest brings more', cx, y + 292, 14, INK, '700', 'center', w - 32);
  textButton('menu', 'Back to the menu', x + 20, y + h - 64, w - 40, 44, showMenu);
}
