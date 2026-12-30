// Built by tiktok/build.mjs. Do not edit: change index.html or tiktok/src/ and build again.
(() => {
'use strict';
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
const PX = {"flyover-hospital.jpg":"images/flyover-hospital.jpg","flyover-concert.jpg":"images/flyover-concert.jpg","flyover-hotel.jpg":"images/flyover-hotel.jpg","flyover-gas.jpg":"images/flyover-gas.jpg","flyover-golf.jpg":"images/flyover-golf.jpg","flyover-cruise.jpg":"images/flyover-cruise.jpg","flyover-lobster.jpg":"images/flyover-lobster.jpg","flyover-burger.jpg":"images/flyover-burger.jpg","flyover-rental.jpg":"images/flyover-rental.jpg","flyover-lounge.jpg":"images/flyover-lounge.jpg"};
/* =====================================================================
   ROUTES — everything route-specific lives here. Add a route by copying
   one block. Coordinates are real [lat, lng]. Sponsors are fictional.
   ===================================================================== */
const SNAKE_SVG = `<svg viewBox="0 0 300 120" xmlns="http://www.w3.org/2000/svg" aria-label="Snake with a diamond-shaped head">
  <ellipse cx="150" cy="104" rx="130" ry="9" fill="rgba(0,0,0,.25)"/>
  <path d="M20 78 C55 40, 85 40, 110 70 S160 102, 190 70 S230 38, 248 58" fill="none" stroke="#7a5a2e" stroke-width="24" stroke-linecap="round"/>
  <path d="M20 78 C55 40, 85 40, 110 70 S160 102, 190 70 S230 38, 248 58" fill="none" stroke="#c9a064" stroke-width="18" stroke-linecap="round"/>
  <g fill="#6b4a22">
    <path d="M44 58 l9 -7 l9 7 l-9 7z"/><path d="M80 48 l9 -7 l9 7 l-9 7z"/><path d="M110 70 l9 -7 l9 7 l-9 7z"/>
    <path d="M142 86 l9 -7 l9 7 l-9 7z"/><path d="M176 80 l9 -7 l9 7 l-9 7z"/><path d="M206 56 l9 -7 l9 7 l-9 7z"/>
  </g>
  <path d="M236 58 L262 38 L292 56 L262 76 Z" fill="#a37a42" stroke="#5e4120" stroke-width="3" stroke-linejoin="round"/>
  <path d="M250 50 L262 44 L276 52" fill="none" stroke="#5e4120" stroke-width="2"/>
  <circle cx="270" cy="50" r="4" fill="#1b1b1b"/><circle cx="271" cy="49" r="1.3" fill="#fff"/>
  <path d="M291 56 L300 56 M300 56 l6 -5 M300 56 l6 5" stroke="#d3293a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
</svg>`;

const ROUTES = [
{
  id: 'jfk-mia',
  from: { code: 'JFK', city: 'New York', lat: 40.6413, lng: -73.7781 },
  to:   { code: 'MIA', city: 'Miami',    lat: 25.7959, lng: -80.2870 },
  airport: 'MIA · Miami Intl', palette: 'coastal', wiggle: { amp: 90, period: 1700, phase: .6 },
  cities: [['New York',40.71,-74.01,1],['Newark',40.74,-74.17],['Philadelphia',39.95,-75.17,1],['Atlantic City',39.36,-74.42,1],['Cape May',38.94,-74.91],
    ['Baltimore',39.29,-76.61,1],['Washington',38.91,-77.04,1],['Ocean City',38.34,-75.08],['Norfolk',36.85,-76.29,1],['Kitty Hawk',36.06,-75.70],['Morehead City',34.72,-76.73],
    ['Raleigh',35.78,-78.64,1],['Wilmington',34.23,-77.94,1],['Myrtle Beach',33.69,-78.89],['Charleston',32.78,-79.93,1],['Savannah',32.08,-81.09,1],
    ['Jacksonville',30.33,-81.66,1],['Daytona Beach',29.21,-81.02],['Orlando',28.54,-81.38,1],['Cape Canaveral',28.39,-80.60],
    ['West Palm Beach',26.71,-80.05,1],['Fort Lauderdale',26.12,-80.14,1],['Miami',25.76,-80.19,1]],
  water: [[[41.2,-71.8],[41.0,-72.0],[40.75,-73.0],[40.58,-73.9],[40.45,-74.0],[40.1,-74.03],[39.7,-74.12],[39.36,-74.42],[38.93,-74.92],
    [38.78,-75.08],[38.45,-75.05],[38.0,-75.25],[37.5,-75.6],[37.1,-75.95],[36.9,-75.98],[36.55,-75.87],[36.0,-75.65],[35.6,-75.47],
    [35.23,-75.53],[35.1,-75.95],[34.7,-76.6],[34.6,-77.1],[34.2,-77.8],[33.9,-78.0],[33.85,-78.6],[33.4,-79.1],[32.8,-79.85],[32.4,-80.4],
    [32.0,-80.85],[31.5,-81.2],[31.0,-81.4],[30.4,-81.4],[29.9,-81.3],[29.2,-81.0],[28.6,-80.6],[28.0,-80.55],[27.4,-80.25],[26.7,-80.03],
    [26.1,-80.1],[25.75,-80.15],[25.4,-80.3],[25.0,-80.5],[24.4,-80.6],[24.4,-68],[42,-68]],
    [[39.6,-76.1],[39.2,-76.3],[38.6,-76.4],[38.0,-76.25],[37.3,-76.3],[37.0,-76.0],[37.2,-75.95],[37.9,-75.75],[38.5,-76.0],[39.3,-76.0]]], // Chesapeake Bay
  rivers: [[[41.6,-73.95],[41.0,-73.92],[40.7,-74.02]], [[40.2,-74.75],[39.95,-75.13],[39.6,-75.55],[39.2,-75.4]],
    [[35.3,-78.9],[34.6,-78.3],[34.23,-77.95],[33.9,-78.0]], [[33.2,-81.8],[32.6,-81.3],[32.08,-81.09],[32.03,-80.9]],
    [[30.4,-81.62],[29.6,-81.65],[29.0,-81.35],[28.55,-81.05]]],
  road: [[40.71,-74.01],[39.95,-75.17],[39.29,-76.61],[38.91,-77.04],[37.54,-77.44],[35.05,-78.88],[34.2,-79.76],[32.4,-80.9],[32.08,-81.2],
    [30.33,-81.66],[29.21,-81.1],[28.0,-80.7],[26.71,-80.1],[25.76,-80.21]],
  regions: [['Pine Barrens',39.8,-74.55,190,'forest'],['Great Dismal Swamp',36.6,-76.5,150,'wetland'],['Atlantic Ocean',36.2,-73.6,0,'sea'],
    ['Gulf Stream',32.0,-78.6,0,'sea'],['Francis Marion Forest',33.1,-79.6,140,'forest'],['Everglades',25.95,-80.75,250,'wetland']],
  ships: [[40.0,-73.4],[38.6,-74.0],[37.0,-74.7],[35.7,-74.6],[34.0,-76.6],[32.2,-78.9],[30.5,-80.0],[28.8,-79.9],[27.0,-79.7]],
  pins: [{ f: .12, off: 95,  icon: '🥯', name: 'Liberty Bagel Co.',       reward: 'Free bagel at any NYC shop' },
         { f: .30, off: -100, icon: '🏄', name: 'Outer Banks Surf School', reward: '20% off a beginner lesson' },
         { f: .50, off: 90,  icon: '🦐', name: 'Lowcountry Shrimp Shack', reward: 'Free hushpuppies in Charleston' },
         { f: .70, off: -95, icon: '🚀', name: 'Space Coast Tours',       reward: '2-for-1 launch-viewing tickets' },
         { f: .88, off: 100, icon: '🚤', name: 'Biscayne Boat Rentals',   reward: '$25 off a half-day boat' }],
  quizzes: [{ lat: 36.02, lng: -75.67, title: '✈️ History below!',
    text: "You're passing the Outer Banks, where the <b>Wright brothers</b> made the first powered airplane flight in <b>1903</b>. Which state are you over?",
    options: ['Virginia', 'North Carolina', 'South Carolina'], answer: 'North Carolina' }],
  // Route-only flyover pinned to a real spot: hospital in West Palm Beach, on final approach into MIA (fictional demo name)
  flyovers: [{ key: 'hospital', lat: 26.7153, lng: -80.0534, r: 30, name: 'Lumen Ridge Medical Center', reward: 'Free wellness check-up', pts: 500,
    photo: PX['flyover-hospital.jpg'], ring: '#2563eb', glow: 'rgba(37,99,235,.22)', ink: '#1e3a8a', sub: '+500', chip: 'H', labelAbove: true }],
},
{
  id: 'lax-las',
  from: { code: 'LAX', city: 'Los Angeles', lat: 33.9416, lng: -118.4085 },
  to:   { code: 'LAS', city: 'Las Vegas',   lat: 36.0840, lng: -115.1537 },
  airport: 'LAS · Harry Reid Intl', palette: 'desert', wiggle: { amp: 80, period: 1500, phase: 1.4 },
  cities: [['Los Angeles',34.05,-118.24,1],['Santa Monica',34.02,-118.49],['Pasadena',34.15,-118.14],['Long Beach',33.77,-118.19,1],
    ['Ontario',34.06,-117.65],['San Bernardino',34.11,-117.29,1],['Palmdale',34.58,-118.12],['Wrightwood',34.36,-117.63],['Hesperia',34.43,-117.30],['Victorville',34.54,-117.29,1],
    ['Barstow',34.90,-117.02,1],['Baker',35.27,-116.07],['Primm',35.61,-115.39],['Henderson',36.04,-114.98],['Las Vegas',36.17,-115.14,1]],
  water: [[[33.0,-117.5],[33.6,-117.9],[33.72,-118.10],[33.70,-118.29],[33.77,-118.41],[33.86,-118.40],[33.97,-118.45],[34.03,-118.52],
    [34.04,-118.80],[34.08,-119.10],[34.1,-120.5],[33.0,-120.5]],
    [[36.15,-114.85],[36.10,-114.75],[36.05,-114.55],[36.15,-114.40],[36.25,-114.45],[36.20,-114.75]]],   // Lake Mead
  rivers: [[[34.25,-117.27],[34.55,-117.2],[34.9,-117.0],[35.05,-116.4],[35.2,-116.15]], [[34.17,-118.45],[34.05,-118.23],[33.77,-118.2]]],
  road: [[34.05,-118.24],[34.06,-117.65],[34.25,-117.43],[34.54,-117.29],[34.9,-117.02],[35.27,-116.07],[35.61,-115.39],[36.17,-115.14]],
  regions: [['San Gabriel Mountains',34.3,-117.95,210,'mtn'],['San Bernardino Mountains',34.2,-116.9,200,'mtn'],
    ['Mojave Desert',35.0,-116.6,320,'desert'],['Mojave Preserve',35.2,-115.6,220,'desert'],['Spring Mountains',36.25,-115.65,170,'mtn'],
    ['Pacific Ocean',33.75,-118.75,0,'sea'],['Lake Mead',36.12,-114.62,0,'sea']],
  ships: [[33.65,-118.35],[33.55,-118.1],[33.8,-118.75]],
  pins: [{ f: .12, off: -95, icon: '🌮', name: 'Sunset Taco Truck',  reward: 'Free taco in Santa Monica' },
         { f: .30, off: 100, icon: '⛽', name: 'Desert Oasis Fuel',   reward: 'Free iced drink with a fill-up' },
         { f: .50, off: -90, icon: '🏜️', name: 'Mojave Jeep Tours',  reward: '15% off a sunset tour' },
         { f: .70, off: 95,  icon: '🎭', name: 'Neon Nights Shows',  reward: '2-for-1 show tickets' },
         { f: .88, off: -100, icon: '🏨', name: 'Strip View Suites', reward: '15% off a Strip-view room' }],
  // Two concerts on the way to Vegas. Fly over the stage and a poster pops up (made-up demo acts and venues)
  flyovers: [
    { key: 'concert', f: .21, off: -62, r: 30, name: 'Nova Rae Live', reward: '2 VIP concert tickets', pts: 500, photo: PX['flyover-concert.jpg'],
      ring: '#ec4899', glow: 'rgba(236,72,153,.24)', ink: '#831843', sub: '🎤 +500', chip: '♪', labelAbove: true,
      popup: { artist: 'Nova Rae', emoji: '🌟', line: 'World Tour · Live tonight', venue: 'Desert Dome Arena · Victorville', c1: '#ff3d8b', c2: '#6d28d9' } },
    { key: 'concert', f: .61, off: 70, r: 30, name: 'Rio Blaze Live', reward: '2 VIP concert tickets', pts: 500, photo: PX['flyover-concert.jpg'],
      ring: '#06b6d4', glow: 'rgba(6,182,212,.24)', ink: '#164e63', sub: '🎤 +500', chip: '♪', labelAbove: true,
      popup: { artist: 'Rio Blaze', emoji: '🔥', line: 'Reggaetón Night · Live tonight', venue: 'Mojave Amphitheater · Baker', c1: '#22d3ee', c2: '#1e1b4b' } }],
  quizzes: [{ lat: 34.95, lng: -116.95, title: '🐍 Snake on the route!', art: 'photo', photo: 'copperhead.jpg', photoAlt: 'A real snake with a diamond-shaped head', photoCredit: 'Photo: copperhead · CDC / Public Health Image Library (public domain)', sprite: 'snake',
    text: "A snake with a <b>diamond-shaped head</b> just popped up on the route! Look at that head. What kind of snake is this?",
    options: ['Copperhead', 'Coral', 'Rat snake'], answer: 'Copperhead',
    explain: "🐍 That's a <b>copperhead</b>: a pit viper with a broad, diamond-shaped head and hourglass bands. Coral snakes and rat snakes have narrow heads. Copperheads live in the eastern US, though. Out here in the Mojave, the diamond-headed snake you'd actually meet is the <b>Mojave rattlesnake</b>, another pit viper. Keep your distance!" },
   { lat: 35.27, lng: -116.07, title: '🌡️ Landmark below!',
    text: "You're over <b>Baker</b>, home of the world's tallest thermometer (134 ft). Which desert are you crossing?",
    options: ['Sonoran', 'Great Basin', 'Mojave'], answer: 'Mojave' }],
},
{
  id: 'ord-den',
  from: { code: 'ORD', city: 'Chicago', lat: 41.9742, lng: -87.9073 },
  to:   { code: 'DEN', city: 'Denver',  lat: 39.8561, lng: -104.6737 },
  airport: 'DEN · Denver Intl', palette: 'plains', wiggle: { amp: 100, period: 1900, phase: 0 },
  cities: [['Chicago',41.88,-87.63,1],['Rockford',42.27,-89.09],['Davenport',41.52,-90.58,1],['Iowa City',41.66,-91.53],
    ['Des Moines',41.59,-93.62,1],['Omaha',41.26,-95.93,1],['Lincoln',40.81,-96.70,1],['Grand Island',40.92,-98.34],
    ['Kearney',40.70,-99.08],['North Platte',41.12,-100.77,1],['Sterling',40.63,-103.21],['Fort Morgan',40.25,-103.80],
    ['Denver',39.74,-104.99,1],['Boulder',40.01,-105.27]],
  water: [[[43.5,-87.8],[42.6,-87.8],[42.3,-87.83],[42.05,-87.68],[41.88,-87.61],[41.7,-87.52],[41.62,-87.3],[41.65,-87.0],
    [41.75,-86.75],[42.1,-86.48],[42.6,-86.25],[43.5,-86.4]]],
  rivers: [[[43.0,-91.2],[42.0,-90.2],[41.52,-90.55],[40.6,-91.1],[39.9,-91.4]], [[42.5,-96.4],[41.6,-96.05],[41.26,-95.9],[40.6,-95.7],[39.5,-95.0]],
    [[41.03,-96.1],[40.9,-97.5],[40.7,-99.0],[41.12,-100.77],[41.2,-101.6]], [[41.12,-100.77],[40.9,-101.9],[40.63,-103.2],[40.25,-103.8],[39.8,-104.95]]],
  road: [[41.88,-87.63],[41.5,-88.3],[41.52,-90.58],[41.66,-91.53],[41.59,-93.62],[41.26,-95.93],[40.81,-96.70],[40.92,-98.34],
    [40.70,-99.08],[41.12,-100.77],[40.63,-103.21],[40.25,-103.80],[39.8,-104.8]],
  regions: [['Lake Michigan',42.4,-87.1,0,'sea'],['Loess Hills',41.75,-95.95,120,'forest'],['Nebraska Sandhills',42.0,-100.4,260,'desert'],
    ['Rocky Mountains',39.9,-105.7,300,'mtn'],['Shabbona Woods',41.75,-88.85,110,'forest']],
  ships: [[42.2,-87.3]],
  pins: [{ f: .12, off: 95,  icon: '🍕', name: 'Windy City Deep Dish',    reward: 'Free slice in Chicago' },
         { f: .30, off: -100, icon: '🌽', name: 'Prairie Corn Co.',       reward: 'Free bag of kettle corn' },
         { f: .50, off: 90,  icon: '🚲', name: 'Cornhusker Cycles',       reward: 'Free bike rental in Lincoln' },
         { f: .70, off: -95, icon: '🥩', name: 'Platte River Grill',      reward: '$10 off a steak dinner' },
         { f: .88, off: 100, icon: '⛷️', name: 'Front Range Ski Rentals', reward: '20% off ski rentals' }],
  quizzes: [{ lat: 41.26, lng: -95.93, title: '🌉 River below!',
    text: "You're crossing the <b>Missouri River</b> at <b>Omaha</b>, home of the College World Series. Which state is Omaha in?",
    options: ['Iowa', 'Nebraska', 'Kansas'], answer: 'Nebraska' }],
},
{
  id: 'jfk-lax',
  from: { code: 'JFK', city: 'New York',    lat: 40.6413, lng: -73.7781 },
  to:   { code: 'LAX', city: 'Los Angeles', lat: 33.9416, lng: -118.4085 },
  airport: 'LAX · Los Angeles Intl', palette: 'plains', wiggle: { amp: 90, period: 1600, phase: 2.1 },
  cities: [['New York',40.71,-74.01,1],['Philadelphia',39.95,-75.17,1],['Harrisburg',40.27,-76.88],['Pittsburgh',40.44,-80.00,1],
    ['Columbus',39.96,-83.00,1],['Indianapolis',39.77,-86.16,1],['St. Louis',38.63,-90.20,1],['Kansas City',39.10,-94.58,1],
    ['Wichita',37.69,-97.34,1],['Oklahoma City',35.47,-97.52,1],['Amarillo',35.22,-101.83,1],['Santa Fe',35.69,-105.94],
    ['Albuquerque',35.08,-106.65,1],['Flagstaff',35.20,-111.65],['Las Vegas',36.17,-115.14,1],['Palm Springs',33.83,-116.55],
    ['Los Angeles',34.05,-118.24,1]],
  water: [[[41.2,-71.8],[40.75,-73.0],[40.58,-73.9],[40.45,-74.0],[40.1,-74.03],[39.5,-74.3],[38.9,-74.9],[38.0,-74.5],[38.0,-70],[41.2,-70]],
    [[33.0,-117.5],[33.6,-117.9],[33.72,-118.10],[33.70,-118.29],[33.77,-118.41],[33.86,-118.40],[33.97,-118.45],[34.03,-118.52],
     [34.04,-118.80],[34.08,-119.10],[34.1,-120.5],[33.0,-120.5]]],
  rivers: [[[40.0,-91.4],[39.0,-90.5],[38.63,-90.18],[37.8,-89.8],[37.0,-89.2]], [[39.1,-94.6],[38.95,-92.3],[38.8,-90.5]],
    [[40.44,-80.0],[39.4,-81.4],[38.4,-82.6],[39.1,-84.5],[38.25,-85.75],[37.0,-89.2]], [[38.4,-98.8],[37.69,-97.34],[36.9,-97.0]],
    [[37.0,-106.0],[35.69,-106.05],[35.08,-106.65],[34.0,-106.9]], [[36.86,-111.6],[36.1,-112.1],[36.0,-113.8],[35.2,-114.6],[34.0,-114.5]]],
  road: [[40.71,-74.01],[40.27,-76.88],[40.44,-80.0],[39.96,-83.0],[39.77,-86.16],[38.63,-90.2],[37.2,-93.3],[35.47,-97.52],
    [35.22,-101.83],[35.08,-106.65],[35.2,-111.65],[34.9,-117.02],[34.05,-118.24]],
  regions: [['Atlantic Ocean',40.2,-73.3,0,'sea'],['Appalachian Mountains',40.0,-78.6,260,'mtn'],['Ozarks',37.0,-92.5,220,'forest'],
    ['Sangre de Cristo Mountains',35.9,-105.6,180,'mtn'],['Painted Desert',35.1,-109.8,240,'desert'],['Grand Canyon',36.1,-112.1,170,'desert'],
    ['Mojave Desert',34.9,-116.3,260,'desert'],['San Gabriel Mountains',34.3,-117.95,150,'mtn'],['Pacific Ocean',33.8,-118.8,0,'sea']],
  ships: [[40.3,-73.6],[33.7,-118.45]],
  pins: [{ f: .12, off: 95,  icon: '🍕', name: 'Brooklyn Slice Co.',   reward: 'Free slice in Brooklyn' },
         { f: .30, off: -100, icon: '🍖', name: 'Gateway BBQ',         reward: '$5 off ribs in St. Louis' },
         { f: .50, off: 90,  icon: '🥤', name: 'Route 66 Diner',       reward: 'Free milkshake in Amarillo' },
         { f: .70, off: -95, icon: '🎈', name: 'Desert Balloon Rides', reward: '10% off a sunrise balloon flight' },
         { f: .88, off: 100, icon: '🚲', name: 'Venice Beach Bikes',   reward: 'Free 2-hour bike rental' }],
  quizzes: [{ lat: 38.63, lng: -90.20, title: '🏛️ Landmark below!',
      text: "That's the <b>Gateway Arch</b> in St. Louis, 630 feet tall. Which river does it stand beside?",
      options: ['Ohio', 'Mississippi', 'Missouri'], answer: 'Mississippi' },
    { lat: 35.08, lng: -106.65, title: '🎈 City below!',
      text: "This desert city hosts one of the world's biggest <b>hot-air balloon festivals</b> every October. Which city is it?",
      options: ['Santa Fe', 'Amarillo', 'Albuquerque'], answer: 'Albuquerque' }],
},
{
  id: 'atl-mco',
  from: { code: 'ATL', city: 'Atlanta', lat: 33.6407, lng: -84.4277 },
  to:   { code: 'MCO', city: 'Orlando', lat: 28.4312, lng: -81.3081 },
  airport: 'MCO · Orlando Intl', palette: 'coastal', wiggle: { amp: 80, period: 1500, phase: .3 },
  cities: [['Atlanta',33.75,-84.39,1],['Griffin',33.25,-84.26],['Macon',32.84,-83.63,1],['Warner Robins',32.61,-83.62],['Fitzgerald',31.71,-83.25],['Starke',29.94,-82.11],['Tifton',31.45,-83.51],['Valdosta',30.83,-83.28,1],
    ['Lake City',30.19,-82.64],['Jacksonville',30.33,-81.66,1],['Gainesville',29.65,-82.32,1],['Ocala',29.19,-82.14,1],
    ['Daytona Beach',29.21,-81.02],['Orlando',28.54,-81.38,1]],
  water: [[[29.40,-81.62],[29.33,-81.55],[29.22,-81.58],[29.15,-81.62],[29.25,-81.67],[29.35,-81.67]],
    [[28.95,-81.95],[28.86,-81.80],[28.78,-81.82],[28.85,-81.97]],
    [[30.4,-81.40],[29.9,-81.30],[29.2,-81.0],[28.6,-80.6],[28.0,-80.55],[28.0,-79.0],[30.4,-79.0]]],
  rivers: [[[33.6,-83.85],[32.84,-83.63],[32.0,-83.3],[31.6,-82.8]], [[30.9,-82.4],[30.39,-82.95],[29.9,-82.9],[29.3,-83.1]],
    [[30.3,-81.65],[29.6,-81.65],[29.0,-81.35],[28.55,-81.05]]],
  road: [[33.75,-84.39],[33.0,-84.1],[32.84,-83.63],[31.45,-83.51],[30.83,-83.28],[30.19,-82.64],[29.65,-82.32],[29.19,-82.14],[28.8,-81.9],[28.54,-81.38]],
  regions: [['Georgia Piedmont',33.3,-84.1,150,'forest'],['Okefenokee Swamp',30.8,-82.3,220,'wetland'],['Osceola Forest',30.35,-82.45,150,'forest'],
    ['Ocala National Forest',29.2,-81.75,200,'forest'],['Atlantic Ocean',29.6,-80.6,0,'sea']],
  ships: [[29.8,-80.9]],
  pins: [{ f: .12, off: 95,  icon: '🍑', name: 'Peach Grove Market',      reward: 'Free peach cobbler cup' },
         { f: .30, off: -100, icon: '🌸', name: 'Macon Bloom Trolley',    reward: '2-for-1 trolley tour' },
         { f: .50, off: 90,  icon: '🐊', name: 'Swamp Boat Tours',        reward: '15% off an airboat ride' },
         { f: .70, off: -95, icon: '🛶', name: 'Springs Kayak Co.',       reward: 'Free tube rental at the springs' },
         { f: .88, off: 100, icon: '🎢', name: 'Sunshine Park Passes',    reward: '10% off a 2-day park pass' }],
  quizzes: [{ lat: 32.84, lng: -83.63, title: '🌸 City below!',
      text: "You're over <b>Macon, Georgia</b>, which throws a huge festival every spring for its 300,000+ pink-blossomed trees. Which tree is it?",
      options: ['Magnolia', 'Dogwood', 'Cherry'], answer: 'Cherry' },
    { lat: 30.8, lng: -82.3, title: '🐊 Swamp below!',
      text: "Below you is the <b>Okefenokee Swamp</b>, home to thousands of large reptiles. Which one is it famous for?",
      options: ['Alligators', 'Crocodiles', 'Iguanas'], answer: 'Alligators' }],
},
{
  id: 'hnl-ogg',
  from: { code: 'HNL', city: 'Honolulu', lat: 21.3187, lng: -157.9225 },
  to:   { code: 'OGG', city: 'Maui',     lat: 20.8986, lng: -156.4305 },
  airport: 'OGG · Kahului, Maui', palette: 'ocean', wx: { ice: false, tornadoLabel: 'WATERSPOUT' }, wiggle: { amp: 80, period: 1300, phase: 1.0 },
  land: [[[21.71,-158.0],[21.58,-158.27],[21.44,-158.23],[21.30,-158.11],[21.29,-157.95],[21.25,-157.81],[21.26,-157.70],[21.31,-157.65],
          [21.45,-157.75],[21.56,-157.86],[21.68,-157.93]],                                                              // Oʻahu
    [[21.21,-157.31],[21.10,-157.30],[21.08,-157.10],[21.05,-156.85],[21.06,-156.71],[21.16,-156.71],[21.20,-156.95],[21.22,-157.15]], // Molokaʻi
    [[20.93,-157.0],[20.80,-157.03],[20.73,-156.93],[20.76,-156.82],[20.87,-156.80],[20.92,-156.88]],                    // Lānaʻi
    [[20.60,-156.69],[20.51,-156.66],[20.52,-156.55],[20.58,-156.54]],                                                   // Kahoʻolawe
    [[21.03,-156.62],[20.94,-156.69],[20.80,-156.62],[20.79,-156.47],[20.70,-156.45],[20.59,-156.40],[20.58,-156.13],[20.70,-155.98],
     [20.85,-155.98],[20.94,-156.10],[20.92,-156.33],[20.89,-156.47],[21.0,-156.55]]],                                   // Maui
  cities: [['Honolulu',21.31,-157.86,1],['Waikīkī',21.28,-157.83],['Kāhala',21.27,-157.78],['Hawaiʻi Kai',21.29,-157.70],['Maunaloa',21.14,-157.22],['Kaunakakai',21.09,-157.02],['Lānaʻi City',20.83,-156.92],
    ['Lahaina',20.88,-156.68],['Kahului',20.89,-156.47,1],['Kīhei',20.76,-156.45]],
  water: [], rivers: [],
  road: [[[21.33,-158.08],[21.31,-157.86],[21.28,-157.71]], [[20.89,-156.47],[20.76,-156.45]], [[20.89,-156.47],[20.88,-156.68]]],
  regions: [['Diamond Head',21.262,-157.806,45,'mtn'],['Koʻolau Range',21.45,-157.85,110,'mtn'],['Kaʻiwi Channel',21.2,-157.45,0,'sea'],
    ['Molokaʻi forest',21.13,-156.95,90,'forest'],['Pailolo Channel',21.05,-156.78,0,'sea'],['West Maui Mountains',20.88,-156.6,90,'mtn'],
    ['Haleakalā',20.71,-156.25,190,'mtn']],
  ships: [[21.25,-157.55],[21.15,-157.42],[21.1,-156.6]],
  pins: [{ f: .12, off: 95,  icon: '🍧', name: 'Aloha Shave Ice',       reward: 'Free shave ice in Waikīkī' },
         { f: .32, off: -100, icon: '🤿', name: 'Molokaʻi Snorkel Co.', reward: '20% off a reef tour' },
         { f: .52, off: 90,  icon: '🐋', name: 'Pailolo Whale Watch',   reward: '2-for-1 whale-watch cruise' },
         { f: .70, off: -95, icon: '🌺', name: 'Maui Lei Stand',        reward: 'Free fresh flower lei' },
         { f: .88, off: 100, icon: '🌋', name: 'Haleakalā Sunrise Tours', reward: '15% off a sunrise tour' }],
  quizzes: [{ lat: 21.262, lng: -157.806, title: '💎 Landmark below!',
      text: "That crater is <b>Diamond Head</b>. In the 1800s, sailors spotted sparkling crystals on its slopes and gave it its name. What did they think the crystals were?",
      options: ['Gold', 'Diamonds', 'Silver'], answer: 'Diamonds',
      explain: "💎 They thought they'd found <b>diamonds</b>. The crystals were really calcite, a common mineral, but the name stuck." }],
},
{
  id: 'cdg-waw', region: 'eu',
  from: { code: 'CDG', city: 'Paris',  lat: 49.0097, lng: 2.5479 },
  to:   { code: 'WAW', city: 'Warsaw', lat: 52.1657, lng: 20.9671 },
  airport: 'WAW · Warsaw Chopin', palette: 'europe', wiggle: { amp: 85, period: 1600, phase: 2.6 },
  cities: [['Paris',48.8566,2.3522,1],['Reims',49.2583,4.0317,1],['Charleville-Mézières',49.7731,4.7201],['Sedan',49.7019,4.9403],
    ['Luxembourg',49.6116,6.1319,1],['Trier',49.7499,6.6371,1],['Koblenz',50.3569,7.5890],['Mainz',49.9929,8.2473],['Frankfurt',50.1109,8.6821,1],
    ['Fulda',50.5558,9.6808],['Erfurt',50.9848,11.0299,1],['Chemnitz',50.8278,12.9214],['Dresden',51.0504,13.7373,1],['Görlitz',51.1528,14.9874],
    ['Wrocław',51.1079,17.0385,1],['Łódź',51.7592,19.4560,1],['Warsaw',52.2297,21.0122,1]],
  water: [],
  rivers: [[[48.40,3.0],[48.80,2.45],[48.856,2.35],[48.90,2.25],[49.0,2.05],[49.1,1.8]],                      // Seine
    [[48.95,4.36],[49.04,3.95],[49.05,3.40],[48.96,2.88],[48.82,2.42]],                                     // Marne
    [[49.16,5.38],[49.50,5.05],[49.70,4.94],[49.77,4.72],[49.95,4.73],[50.10,4.83],[50.47,4.87],[50.63,5.57]], // Meuse
    [[48.69,6.18],[49.12,6.18],[49.47,6.37],[49.75,6.64],[50.0,7.0],[50.36,7.60]],                          // Moselle
    [[49.0,8.4],[49.5,8.45],[49.99,8.27],[50.0,7.9],[50.36,7.6],[50.7,7.15],[50.94,6.96]],                  // Rhine
    [[50.0,9.3],[50.10,8.95],[50.11,8.68],[50.04,8.45],[50.0,8.25]],                                        // Main
    [[50.65,14.0],[50.87,13.9],[51.05,13.74],[51.16,13.47],[51.56,13.0]],                                   // Elbe
    [[50.67,17.93],[51.11,17.03],[51.66,16.08],[52.35,14.55]],                                              // Oder
    [[50.68,21.75],[51.56,21.85],[52.23,21.03],[52.55,19.70]]],                                             // Vistula
  road: [[48.86,2.35],[49.26,4.03],[49.77,4.72],[49.61,6.13],[49.75,6.64],[50.11,8.68],[50.56,9.68],[50.98,11.03],[50.83,12.92],
    [51.05,13.74],[51.15,14.99],[51.11,17.04],[51.76,19.46],[52.23,21.01]],
  regions: [['Champagne vineyards',49.12,4.05,150,'heath'],['Ardennes Forest',49.8,5.2,300,'forest','secret'],['Hunsrück',49.85,7.2,150,'forest'],
    ['Taunus',50.25,8.4,150,'forest'],['Vogelsberg',50.52,9.2,140,'mtn'],['Thuringian Forest',50.65,10.8,200,'forest'],
    ['Ore Mountains',50.6,13.0,200,'mtn'],['Lower Silesian Forest',51.4,15.3,180,'forest']],
  ships: [],
  pins: [{ f: .12, off: 95,  icon: '🍫', name: 'Meuse Valley Chocolatier',  reward: 'Free box of pralines' },
         { f: .30, off: -100, icon: '🚢', name: 'Rhine River Cruises',      reward: '2-for-1 river cruise' },
         { f: .50, off: 90,  icon: '🌭', name: 'Thüringer Bratwurst Stand', reward: 'Free bratwurst in Erfurt' },
         { f: .70, off: -95, icon: '🏰', name: 'Silesian Castle Tours',    reward: '15% off a castle tour' },
         { f: .88, off: 100, icon: '🥟', name: 'Warsaw Pierogi House',     reward: 'Free plate of pierogi' }],
  quizzes: [{ lat: 49.8, lng: 5.2, title: '🌲 Forest below!', art: 'photo', photo: 'ardennes.jpg', photoAlt: 'A forest road lined with stacked logs',
      photoCredit: 'Photo: forest near Montmeillant in the French Ardennes · Havang(nl), CC0',
      text: "You're flying over a huge, hilly forest that spreads across the borders of France, Belgium and Luxembourg. Which forest is it?",
      options: ['Harz Forest', 'Ardennes Forest', 'Ural Forest'], answer: 'Ardennes Forest',
      explain: "🌲 It's the <b>Ardennes</b>: rolling hills, deep river valleys and thick forest across France, Belgium and Luxembourg. The Harz is in central Germany, and the Urals are far to the east in Russia." }],
}];

// Flyover bonuses (fictional demo brands, real CC0 photos). Fly right over a badge to score.
// Five Skyline Suites hotels per route give plenty of chances; Mesa Fuel and Birdie Bay Golf sit next to hazards as a risk/reward challenge.
const HOTEL = { key: 'hotel', r: 30, name: 'Skyline Suites', reward: 'Free suite upgrade', pts: 400, stars: true,
  photo: PX['flyover-hotel.jpg'], ring: '#d4af37', glow: 'rgba(212,175,55,.22)', ink: '#7a5a12', sub: '+400' };
const FLYOVER_DEFS = [
  { ...HOTEL, f: .08,  off: -70 },
  { ...HOTEL, f: .24,  off: -108 },
  { ...HOTEL, f: .355, off: 85 },
  { key: 'gas',   f: .425, off: 122,  r: 28, name: 'Mesa Fuel', reward: 'Free car wash', pts: 350,
    photo: PX['flyover-gas.jpg'], ring: '#f97316', glow: 'rgba(249,115,22,.2)', ink: '#9a3412', sub: '+350' },
  { ...HOTEL, f: .52,  off: -85 },
  { key: 'golf',  f: .625, off: -124, r: 30, name: 'Birdie Bay Golf', reward: 'Free bucket of range balls', pts: 300, bull: 10, bullPts: 700,
    photo: PX['flyover-golf.jpg'], ring: '#22c55e', glow: 'rgba(34,197,94,.2)', ink: '#14532d', sub: '+300 · 🎯 +700' },
  { ...HOTEL, f: .735, off: 95 },
];
// Any Skyline Suites whose spot lands on water (ocean, bay, lake) becomes a Azure Wake Cruises ship instead (fictional demo brand)
const CRUISE = { key: 'cruise', name: 'Azure Wake Cruises', reward: 'Free balcony cabin upgrade', pts: 400, stars: false,
  photo: PX['flyover-cruise.jpg'], ring: '#0d9488', glow: 'rgba(13,148,136,.22)', ink: '#115e59', sub: '🚢 +400' };
const FLYOVER_COMBO = 500;   // extra bonus for hitting a hotel or cruise ship, the gas station and the golf course in one flight
// Restaurants (fictional demo brands). Their spots are found automatically on every route:
// Tidepool Lobster House sits on land right at the shoreline, Orbit Grill Burgers sits inland, away from any water.
const LOBSTER = { key: 'lobster', r: 28, name: 'Tidepool Lobster House', reward: 'Free lobster roll', pts: 350,
  photo: PX['flyover-lobster.jpg'], ring: '#dc2626', glow: 'rgba(220,38,38,.2)', ink: '#991b1b', sub: '🦞 +350' };
const BURGER = { key: 'burger', r: 28, name: 'Orbit Grill Burgers', reward: 'Free fries with any burger', pts: 250,
  photo: PX['flyover-burger.jpg'], ring: '#a16207', glow: 'rgba(161,98,7,.2)', ink: '#713f12', sub: '🍔 +250' };
const RESTO_MAX = { lobster: 3, burger: 3, total: 4 };
// Mileway Car Rental (fictional demo brand): rental centers in towns along every route that don't already have a hotel.
// If the route passes too few towns, a spot on dry land beside the airway is used instead. Same spots every flight.
const RENTAL = { key: 'rental', r: 28, name: 'Mileway Car Rental', reward: 'Free upgrade on a weekend rental', pts: 300,
  photo: PX['flyover-rental.jpg'], ring: '#eab308', glow: 'rgba(234,179,8,.24)', ink: '#713f12', sub: '🚗 +300' };
const RENTAL_MAX = 2, RENTAL_F = [.1, .8];
function rentalSpots(taken) {
  const hazards = [...STORM_DEFS, ...((RT.wx && RT.wx.ice === false) ? [] : ICE_DEFS), ...TORNADO_DEFS].map(h => h.f * WORLD);
  const badges = [...taken.map(f => [f.d, corridorL(f.d) + f.off]), ...PINS_NOW.map(q => [q.f * WORLD, corridorL(q.f * WORLD) + q.off])];
  const out = [];
  const free = (d, l) => hazards.every(h => Math.abs(h - d) >= 80) && !overWater(d, l)
    && [...badges, ...out.map(o => [o.d, corridorL(o.d) + o.off])].every(([bd, bl]) => Math.abs(bd - d) >= 140 || Math.abs(bl - l) >= 120)
    && out.every(o => Math.abs(o.d - d) >= 700);
  const towns = CITIES.filter(c => !c.hotel).map(c => ({ c, f: c.d / WORLD, off: c.l - corridorL(c.d) }))
    .filter(x => x.f >= RENTAL_F[0] && x.f <= RENTAL_F[1] && Math.abs(x.off) <= 120).sort((a, b) => Math.abs(a.off) - Math.abs(b.off));
  for (const x of towns) if (out.length < RENTAL_MAX && free(x.c.d, x.c.l)) out.push({ d: x.c.d, off: x.off, city: x.c.name });
  for (const t of [.3, .62]) {                                 // roadside fallback, spread out: search near 30% and 62% of the flight
    if (out.length >= RENTAL_MAX || out.some(o => Math.abs(o.d - t * WORLD) < 700)) continue;
    search: for (let k = 0; k < 24; k++) { const d = Math.round(t * WORLD + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * 70);
      if (d < WORLD * RENTAL_F[0] || d > WORLD * RENTAL_F[1]) continue;
      for (const o of [70, -70, 95, -95, 45, -45, 120, -120]) if (free(d, corridorL(d) + o)) { out.push({ d, off: o }); break search; } }
  }
  return out;
}
const QUIET_MISS = new Set(['hotel', 'cruise', 'lobster', 'burger', 'rental']);   // several of these per flight, so no "missed" toast
// Altitude Lounge by JetCard: beside the runway at every destination airport. Land on the runway to get in.
const LOUNGE_BEFORE = 95;   // px before the runway threshold
const LOUNGE = { name: 'Altitude Lounge by JetCard', reward: 'Free lounge day pass', pts: 300,
  photo: PX['flyover-lounge.jpg'], ring: '#0284c7', glow: 'rgba(2,132,199,.22)', ink: '#075985' };
const PHOTOS = {};
function overWater(d, l) {                    // is this spot on water? (route px coordinates)
  const inside = poly => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [di, li] = poly[i], [dj, lj] = poly[j];
      if ((li > l) !== (lj > l) && d < (dj - di) * (l - li) / (lj - li) + di) c = !c; } return c; };
  if (PAL.noPatches) return !LAND.some(inside);     // ocean routes (Hawaii): water unless on an island
  return WATER.some(inside);
}
// A hotel becomes a cruise ship only when its whole badge is clearly over water (7 of 9 sample points).
// If it is only partly over water, nudge it a little (up to 48 px) to find open water; otherwise it stays a hotel.
const BADGE_SAMPLES = [[0, 0], ...Array.from({ length: 8 }, (_, k) => [Math.cos(k * Math.PI / 4) * 22, Math.sin(k * Math.PI / 4) * 22])];
function seaCheck(g) {
  if (g.key !== 'hotel') return;
  const share = o => { const l0 = corridorL(g.d) + o; let n = 0; for (const [dl, dd] of BADGE_SAMPLES) if (overWater(g.d + dd, l0 + dl)) n++; return n; };
  let off = g.off, n = share(off);
  if (n >= 3 && n < 7) for (let k = 1; k <= 6; k++) { let done = false;
    for (const sgn of [Math.sign(g.off) || 1, -(Math.sign(g.off) || 1)]) { const o = g.off + sgn * 8 * k; if (Math.abs(o) > 145) continue;
      const m = share(o); if (m >= 7) { off = o; n = m; done = true; break; } }
    if (done) break; }
  if (n >= 7) Object.assign(g, CRUISE, { off });
}
function routeFlyovers() {    // route-specific flyovers at real lat/lng, converted to flight position + offset from the airway
  return (RT.flyovers || []).map(f => { if (f.lat === undefined) return { ...f, geo: true }; const [d, l] = toRoute(f.lat, f.lng); return { ...f, f: d / WORLD, off: l - corridorL(d) }; });
}
// Restaurant spots for the current route: Tidepool Lobster House on land right at the shoreline (water within ~46 px,
// none under the badge), Orbit Grill Burgers inland (no water within ~72 px). They keep clear of the other badges,
// pins and weather, and the same route always gets the same spots.
const RESTO_CACHE = {};
function restaurantSpots(taken) {
  if (RESTO_CACHE[RT.id]) return RESTO_CACHE[RT.id];
  const ring = (n, r) => Array.from({ length: n }, (_, k) => [Math.cos(k * 2 * Math.PI / n) * r, Math.sin(k * 2 * Math.PI / n) * r]);
  const R24 = ring(8, 24), R46 = ring(12, 46), R72 = ring(12, 72);
  const wet = (d, l, pts, stopAt) => { let n = 0; for (const [a, b] of pts) if (overWater(d + b, l + a) && ++n >= stopAt) break; return n; };
  const hazards = [...STORM_DEFS, ...((RT.wx && RT.wx.ice === false) ? [] : ICE_DEFS), ...TORNADO_DEFS].map(h => h.f * WORLD);
  const badges = [...taken.map(f => [f.d, corridorL(f.d) + f.off]), ...PINS_NOW.map(p => [p.f * WORLD, corridorL(p.f * WORLD) + p.off])];
  const free = (d, l) => hazards.every(h => Math.abs(h - d) >= 80) && badges.every(([bd, bl]) => Math.abs(bd - d) >= 140 || Math.abs(bl - l) >= 120);
  const seed = [...RT.id].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7) % 9973, aim = 50 + seed % 4 * 10;   // varies by route
  const coast = [], inland = [];
  for (let d = Math.round(WORLD * .06); d <= WORLD * .76; d += 30) {
    const c = corridorL(d);
    for (let o = -130; o <= 130; o += 10) {
      const l = c + o;
      if (!free(d, l) || overWater(d, l) || wet(d, l, R24, 1)) continue;            // the whole badge must sit on land
      const s = Math.abs(Math.abs(o) - aim) + ((d * 7 + (o + 200) * 13 + seed) % 29); // prefer a short detour off the airway
      if (wet(d, l, R46, 2) >= 2) coast.push({ d, o, s });
      else if (Math.abs(o) <= 110 && !wet(d, l, R72, 1)) inland.push({ d, o, s });
    }
  }
  const out = [];
  const pick = (list, kind, max, gap) => { let n = 0; list.sort((a, b) => a.s - b.s);
    for (const c of list) { if (n >= max || out.length >= RESTO_MAX.total) break;
      if (out.some(p => Math.abs(p.d - c.d) < (p.kind === kind ? gap : 300))) continue;
      out.push({ ...c, kind }); n++; } };
  pick(coast, 'lobster', RESTO_MAX.lobster, 420); pick(inland, 'burger', RESTO_MAX.burger, 850);
  return (RESTO_CACHE[RT.id] = out);
}
// Skyline Suites hotels sit on real cities the airway passes over: big cities first, then smaller towns, up to HOTEL_MAX.
// A city counts if the plane can reach it (within HOTEL_REACH px of the airway).
const HOTEL_MAX = 5, HOTEL_REACH = 150, HOTEL_GAP = 260, HOTEL_F = [.055, .78];
let PINS_NOW = [];                               // this route's pins, nudged aside where a city hotel sits
function cityHotels(fixed) {
  const blocks = fixed.map(f => [f.d, corridorL(f.d) + f.off]);
  const cands = CITIES.map(c => ({ c, f: c.d / WORLD, off: c.l - corridorL(c.d) }))
    .filter(x => x.f >= HOTEL_F[0] && x.f <= HOTEL_F[1] && Math.abs(x.off) <= HOTEL_REACH)
    .sort((a, b) => (b.c.big - a.c.big) || (Math.abs(a.off) - Math.abs(b.off)));
  const out = [];
  for (const x of cands) {
    if (out.length >= HOTEL_MAX) break;
    if (out.some(o => Math.abs(o.d - x.c.d) < HOTEL_GAP)) continue;
    if (blocks.some(([bd, bl]) => Math.abs(bd - x.c.d) < 140 && Math.abs(bl - x.c.l) < 110)) continue;
    x.c.hotel = true;
    out.push({ ...HOTEL, city: x.c.name, toastName: 'Skyline Suites ' + x.c.name, labelAbove: true, f: x.f, d: x.c.d, off: x.off, got: false, missed: false });
  }
  return out;
}
function buildFlyovers() {
  CITIES.forEach(c => { c.hotel = false; });
  const base = [...FLYOVER_DEFS, ...routeFlyovers()].map(f => { const g = { ...f, d: f.f * WORLD, got: false, missed: false }; seaCheck(g); return g; });
  const geo = base.filter(f => f.lat !== undefined || f.geo);                                 // tied to a real place (the hospital)
  const generic = base.filter(f => f.key === 'gas' || f.key === 'golf');
  const hotels = cityHotels(geo);
  const clash = (d, l, list) => list.some(h => Math.abs(h.d - d) < 150 && Math.abs(corridorL(h.d) + h.off - l) < 120);
  const shifts = [.03, -.03, .05, -.05, .07, -.07, .09, -.09, .12, -.12];
  PINS_NOW = RT.pins.map(q0 => { const q = { ...q0 }, ok = f => !clash(f * WORLD, corridorL(f * WORLD) + q.off, [...hotels, ...geo]);   // pins step aside for city hotels
    if (!ok(q.f)) for (const df of shifts) if (q.f + df > .05 && q.f + df < .93 && ok(q.f + df)) { q.f = Math.round((q.f + df) * 1000) / 1000; break; }
    return q; });
  const pinSpots = PINS_NOW.map(q => ({ d: q.f * WORLD, off: q.off }));
  for (const g of generic) {                                                        // so do the gas station and golf course
    const ok = f => !clash(f * WORLD, corridorL(f * WORLD) + g.off, [...hotels, ...geo, ...pinSpots, ...generic.filter(x => x !== g)]);
    if (!ok(g.f)) for (const df of shifts) if (g.f + df > .06 && g.f + df < .76 && ok(g.f + df)) { g.f += df; g.d = g.f * WORLD; break; } }
  const ships = base.filter(f => f.key === 'cruise' &&                              // old hotel spots out at sea stay cruise ships
    !hotels.some(h => Math.abs(h.d - f.d) < 220 && Math.abs((corridorL(h.d) + h.off) - (corridorL(f.d) + f.off)) < 140));
  const list = [...geo, ...generic, ...ships, ...hotels];
  for (const s of restaurantSpots(list)) list.push({ ...(s.kind === 'lobster' ? LOBSTER : BURGER), f: s.d / WORLD, d: s.d, off: s.o, got: false, missed: false });
  for (const r of rentalSpots(list)) list.push({ ...RENTAL, f: r.d / WORLD, d: r.d, off: r.off, city: r.city,
    toastName: r.city ? 'Mileway Car Rental ' + r.city : RENTAL.name, labelAbove: true, got: false, missed: false });
  return list;
}
// City photos for the score card come from cities.js (inline image data, so the card can be saved even from a local file)
// Ice storms: hitting one ices the wings, so steering goes sluggish for a few seconds
const ICE_DEFS = [ { f: .33, off: -20, r: 56, sway: 50 }, { f: .69, off: 30, r: 52, sway: 60 } ];
// Tornadoes: zigzag across the airway and pull the plane in when it gets close
const TORNADO_DEFS = [ { f: .45, off: 10, sway: 95, pull: 150 }, { f: .585, off: -20, sway: 110, pull: 160 } ];
// Crossing traffic: f = when it appears (fraction of flight), side = enters from right (+1) or left (-1),
// k = its forward speed vs yours (negative = oncoming), vl = sideways speed px/s, aim = px offset from you
// Drones: each one comes in ahead on one side and drifts toward you. Steer around it.
const DRONE_DEFS = [ { f: .10, side: -1 }, { f: .19, side: 1 }, { f: .31, side: -1 }, { f: .44, side: 1 }, { f: .56, side: -1 }, { f: .66, side: 1 }, { f: .74, side: -1 } ];
const DRONE = { hit: -250, closeCall: 50 };
// Levels: every route starts easy and adds weather / traffic as your best rank on that route goes up
const NO_QUIZZES = true;
// Rank targets are lower than the quiz edition because there are no quiz points (up to ~2,100 per flight there)
const RANK_AT = NO_QUIZZES ? { expert: 4800, captain: 3300, first: 2400, second: 1600 } : { expert: 6300, captain: 4500, first: 3300, second: 2200 };
const LEVELS = { 1: { storms: 3, ices: 0, tornados: 0, traffic: 3, drones: 3, tSpeed: .5, tWarn: 1.1, tLead: 0 },
                 2: { storms: 5, ices: 1, tornados: 1, traffic: 5, drones: 5, tSpeed: .65, tWarn: 1, tLead: .3 },
                 3: { tSpeed: .85, tWarn: 1, tLead: .65 } };   // tSpeed: crossing speed, tWarn: warning time, tLead: how much traffic aims ahead of where you're steering
const CRASH_DIST = 24;   // mid-air collision: centers closer than this ends the flight
const LEVEL_UNLOCK = { 2: 'ice storms, a tornado and more traffic & drones', 3: 'all the weather, traffic and drones' };
const thin = (arr, n) => { if (n == null || n >= arr.length) return arr; if (n <= 0) return [];   // keep n items spread out
  const keep = new Set(Array.from({ length: n }, (_, k) => n === 1 ? Math.floor(arr.length / 2) : Math.round(k * (arr.length - 1) / (n - 1)))); return arr.filter((_, i) => keep.has(i)); };
const TRAFFIC_DEFS = [ { f: .15, side:  1, k: .35,  vl: 205, aim: 0 },   { f: .27, side: -1, k: -.25, vl: 215, aim: 20 },
                       { f: .37, side:  1, k: .50,  vl: 225, aim: -25 }, { f: .53, side: -1, k: -.35, vl: 235, aim: 0 },
                       { f: .65, side:  1, k: .15,  vl: 240, aim: 25 },  { f: .73, side: -1, k: .0,   vl: 250, aim: -15 } ];

// ---- Crossing traffic flight labels -------------------------------------------------------------
// Each crossing plane gets a real departure → arrival pair whose great-circle path passes near the
// spot where it crosses you AND points the way the plane moves on screen. A random pick from the best
// matches each flight keeps them varied. [IATA, city, lat, lng]
const AIRPORTS = [   // [IATA, city, lat, lng, region]  NA = US mainland/Alaska/Canada, HI = Hawaii, EU = Europe, X = rest of world
  ['ATL','Atlanta',33.64,-84.43,'NA'],['BOS','Boston',42.36,-71.01,'NA'],['BWI','Baltimore',39.18,-76.67,'NA'],['CLT','Charlotte',35.21,-80.94,'NA'],
  ['ORD','Chicago',41.97,-87.91,'NA'],['DFW','Dallas',32.90,-97.04,'NA'],['DEN','Denver',39.86,-104.67,'NA'],['DTW','Detroit',42.21,-83.35,'NA'],
  ['IAH','Houston',29.99,-95.34,'NA'],['LAS','Las Vegas',36.08,-115.15,'NA'],['LAX','Los Angeles',33.94,-118.41,'NA'],['MIA','Miami',25.80,-80.29,'NA'],
  ['MSP','Minneapolis',44.88,-93.22,'NA'],['JFK','New York',40.64,-73.78,'NA'],['EWR','Newark',40.69,-74.17,'NA'],['MCO','Orlando',28.43,-81.31,'NA'],
  ['PHL','Philadelphia',39.87,-75.24,'NA'],['PHX','Phoenix',33.43,-112.01,'NA'],['PDX','Portland',45.59,-122.60,'NA'],['SLC','Salt Lake City',40.79,-111.98,'NA'],
  ['SAN','San Diego',32.73,-117.19,'NA'],['SFO','San Francisco',37.62,-122.38,'NA'],['SEA','Seattle',47.45,-122.31,'NA'],['STL','St. Louis',38.75,-90.37,'NA'],
  ['TPA','Tampa',27.98,-82.53,'NA'],['IAD','Washington',38.95,-77.46,'NA'],['BNA','Nashville',36.12,-86.68,'NA'],['AUS','Austin',30.19,-97.67,'NA'],
  ['MSY','New Orleans',29.99,-90.26,'NA'],['RDU','Raleigh',35.88,-78.79,'NA'],['PIT','Pittsburgh',40.49,-80.23,'NA'],['MCI','Kansas City',39.30,-94.71,'NA'],
  ['SAT','San Antonio',29.53,-98.47,'NA'],['CLE','Cleveland',41.41,-81.85,'NA'],['ANC','Anchorage',61.17,-149.99,'NA'],['OMA','Omaha',41.30,-95.89,'NA'],
  ['DSM','Des Moines',41.53,-93.66,'NA'],['ICT','Wichita',37.65,-97.43,'NA'],['OKC','Oklahoma City',35.39,-97.60,'NA'],['TUL','Tulsa',36.20,-95.89,'NA'],
  ['ABQ','Albuquerque',35.04,-106.61,'NA'],['ELP','El Paso',31.81,-106.38,'NA'],['TUS','Tucson',32.12,-110.94,'NA'],['ONT','Ontario',34.06,-117.60,'NA'],
  ['BUR','Burbank',34.20,-118.36,'NA'],['SNA','Orange County',33.68,-117.87,'NA'],['SJC','San Jose',37.36,-121.93,'NA'],['OAK','Oakland',37.72,-122.22,'NA'],
  ['SMF','Sacramento',38.70,-121.59,'NA'],['RNO','Reno',39.50,-119.77,'NA'],['BOI','Boise',43.56,-116.22,'NA'],['IND','Indianapolis',39.72,-86.29,'NA'],
  ['CMH','Columbus',40.00,-82.89,'NA'],['CVG','Cincinnati',39.05,-84.67,'NA'],['MKE','Milwaukee',42.95,-87.90,'NA'],['MEM','Memphis',35.04,-89.98,'NA'],
  ['JAX','Jacksonville',30.49,-81.69,'NA'],['SAV','Savannah',32.13,-81.20,'NA'],['CHS','Charleston',32.90,-80.04,'NA'],['ORF','Norfolk',36.89,-76.20,'NA'],
  ['RIC','Richmond',37.51,-77.32,'NA'],['FLL','Fort Lauderdale',26.07,-80.15,'NA'],['PBI','West Palm Beach',26.68,-80.10,'NA'],['RSW','Fort Myers',26.54,-81.76,'NA'],
  ['BDL','Hartford',41.94,-72.68,'NA'],['BUF','Buffalo',42.94,-78.73,'NA'],['GSP','Greenville',34.90,-82.22,'NA'],['MYR','Myrtle Beach',33.68,-78.93,'NA'],
  ['YYZ','Toronto',43.68,-79.63,'NA'],['YUL','Montreal',45.47,-73.74,'NA'],['YVR','Vancouver',49.19,-123.18,'NA'],['YYC','Calgary',51.13,-114.01,'NA'],
  ['HNL','Honolulu',21.32,-157.92,'HI'],['OGG','Maui',20.90,-156.43,'HI'],['KOA','Kona',19.74,-156.05,'HI'],['LIH','Lihue',21.98,-159.34,'HI'],['ITO','Hilo',19.72,-155.05,'HI'],
  ['MEX','Mexico City',19.44,-99.07,'X'],['CUN','Cancún',21.04,-86.87,'X'],['SJU','San Juan',18.44,-66.00,'X'],['NAS','Nassau',25.04,-77.47,'X'],
  ['MBJ','Montego Bay',18.50,-77.91,'X'],['PUJ','Punta Cana',18.57,-68.36,'X'],['BDA','Bermuda',32.36,-64.68,'X'],['PTY','Panama City',9.07,-79.38,'X'],
  ['BOG','Bogotá',4.70,-74.15,'X'],['LIM','Lima',-12.02,-77.11,'X'],['GRU','São Paulo',-23.43,-46.47,'X'],['EZE','Buenos Aires',-34.82,-58.54,'X'],
  ['SCL','Santiago',-33.39,-70.79,'X'],['DXB','Dubai',25.25,55.36,'X'],['DOH','Doha',25.27,51.61,'X'],['TLV','Tel Aviv',32.01,34.89,'X'],
  ['CAI','Cairo',30.12,31.41,'X'],['JNB','Johannesburg',-26.14,28.25,'X'],['ADD','Addis Ababa',8.98,38.80,'X'],['CMN','Casablanca',33.37,-7.59,'X'],
  ['LOS','Lagos',6.58,3.32,'X'],['NBO','Nairobi',-1.32,36.93,'X'],['DEL','Delhi',28.57,77.10,'X'],['BOM','Mumbai',19.09,72.87,'X'],
  ['SIN','Singapore',1.36,103.99,'X'],['BKK','Bangkok',13.69,100.75,'X'],['HKG','Hong Kong',22.31,113.91,'X'],['PVG','Shanghai',31.14,121.81,'X'],
  ['PEK','Beijing',40.08,116.58,'X'],['ICN','Seoul',37.46,126.44,'X'],['NRT','Tokyo',35.77,140.39,'X'],['KIX','Osaka',34.43,135.24,'X'],
  ['TPE','Taipei',25.08,121.23,'X'],['MNL','Manila',14.51,121.02,'X'],['SYD','Sydney',-33.94,151.18,'X'],['MEL','Melbourne',-37.67,144.84,'X'],
  ['AKL','Auckland',-37.01,174.79,'X'],['PPT','Papeete',-17.55,-149.61,'X'],['NAN','Nadi',-17.76,177.44,'X'],['GUM','Guam',13.48,144.80,'X'],
  ['LHR','London',51.47,-0.45,'EU'],['CDG','Paris',49.01,2.55,'EU'],['ORY','Paris Orly',48.72,2.38,'EU'],['AMS','Amsterdam',52.31,4.76,'EU'],
  ['FRA','Frankfurt',50.04,8.56,'EU'],['MUC','Munich',48.35,11.79,'EU'],['ZRH','Zurich',47.46,8.55,'EU'],['VIE','Vienna',48.11,16.57,'EU'],
  ['BRU','Brussels',50.90,4.48,'EU'],['MAD','Madrid',40.47,-3.56,'EU'],['BCN','Barcelona',41.30,2.08,'EU'],['LIS','Lisbon',38.77,-9.13,'EU'],
  ['FCO','Rome',41.80,12.25,'EU'],['MXP','Milan',45.63,8.72,'EU'],['DUB','Dublin',53.42,-6.27,'EU'],['CPH','Copenhagen',55.62,12.65,'EU'],
  ['ARN','Stockholm',59.65,17.92,'EU'],['OSL','Oslo',60.19,11.10,'EU'],['HEL','Helsinki',60.32,24.96,'EU'],['WAW','Warsaw',52.17,20.97,'EU'],
  ['PRG','Prague',50.10,14.26,'EU'],['BUD','Budapest',47.44,19.26,'EU'],['ATH','Athens',37.94,23.94,'EU'],['IST','Istanbul',41.28,28.75,'EU'],
  ['BER','Berlin',52.37,13.50,'EU'],['HAM','Hamburg',53.63,10.00,'EU'],['DUS','Düsseldorf',51.29,6.77,'EU'],['GVA','Geneva',46.24,6.11,'EU'],
  ['NCE','Nice',43.66,7.22,'EU'],['KEF','Reykjavík',63.99,-22.62,'EU'],['OTP','Bucharest',44.57,26.08,'EU'],['RIX','Riga',56.92,23.97,'EU'],
  ['VNO','Vilnius',54.63,25.29,'EU'],['TLL','Tallinn',59.41,24.83,'EU'],['SOF','Sofia',42.70,23.41,'EU'],['ZAG','Zagreb',45.74,16.07,'EU'],
  ['BEG','Belgrade',44.82,20.29,'EU'],['MAN','Manchester',53.35,-2.27,'EU'],['EDI','Edinburgh',55.95,-3.37,'EU'],['STR','Stuttgart',48.69,9.22,'EU'],
  ['LUX','Luxembourg',49.63,6.21,'EU'],['KRK','Kraków',50.08,19.78,'EU'],['GDN','Gdańsk',54.38,18.47,'EU'],['CGN','Cologne',50.87,7.14,'EU'],
  ['NUE','Nuremberg',49.50,11.08,'EU'],['LEJ','Leipzig',51.42,12.24,'EU'],['DRS','Dresden',51.13,13.77,'EU'],['WRO','Wrocław',51.10,16.89,'EU'],
  ['POZ','Poznań',52.42,16.83,'EU'],['KTW','Katowice',50.47,19.08,'EU'],['BSL','Basel',47.60,7.53,'EU'],['LYS','Lyon',45.73,5.08,'EU'],
  ['MRS','Marseille',43.44,5.22,'EU'],['HAJ','Hannover',52.46,9.69,'EU'],['BLL','Billund',55.74,9.15,'EU'],['GOT','Gothenburg',57.67,12.29,'EU']
];
// Which pairs are realistic flights:
//  - US/Canada domestic: one end must be an airline hub;  - inside Europe: one end must be a major airport;
//  - everything else (international, islands, Hawaii): only routes airlines actually fly, listed below (both directions).
const NA_HUB = new Set('ATL ORD DFW DEN IAH CLT PHX LAX SFO SEA EWR JFK IAD DTW MSP SLC MIA PHL BOS LAS MCO BWI BNA AUS STL YYZ YUL YVR YYC'.split(' '));
const EU_MAJOR = new Set('LHR CDG ORY AMS FRA MUC ZRH VIE CPH ARN OSL HEL MAD BCN FCO MXP IST BRU DUS BER LIS DUB WAW PRG BUD ATH MAN HAM GVA'.split(' '));
const ROUTE_NET = {
  ATL: 'LHR CDG AMS FRA MUC ZRH BRU MAD BCN LIS FCO DUB ATH IST EDI MAN TLV DOH JNB LOS ADD ICN NRT PVG MEX CUN SJU NAS MBJ PUJ BDA PTY BOG LIM GRU EZE SCL HNL',
  JFK: 'LHR CDG AMS FRA MUC ZRH BRU MAD BCN LIS FCO MXP DUB CPH ARN OSL HEL ATH IST EDI MAN KEF GVA NCE WAW PRG BUD VIE BER KRK TLV DXB DOH CAI JNB LOS ADD CMN NBO DEL BOM SIN HKG PVG PEK ICN NRT TPE MNL AKL MEX CUN SJU NAS MBJ PUJ BDA PTY BOG LIM GRU EZE SCL HNL',
  EWR: 'LHR CDG AMS FRA MUC ZRH BRU MAD BCN LIS FCO MXP DUB CPH ARN OSL ATH IST EDI MAN KEF GVA NCE BER WAW KRK TLV DXB DOH JNB ADD DEL BOM SIN HKG ICN NRT TPE MEX CUN SJU NAS MBJ PUJ BDA PTY BOG LIM GRU EZE SCL HNL',
  BOS: 'LHR CDG AMS FRA MUC ZRH MAD BCN LIS FCO DUB CPH ARN ATH IST EDI MAN KEF GVA TLV DXB DOH CMN ICN NRT HKG CUN SJU NAS MBJ PUJ BDA PTY BOG HNL',
  IAD: 'LHR CDG AMS FRA MUC ZRH BRU MAD BCN LIS FCO DUB CPH ATH IST EDI MAN KEF GVA VIE TLV DXB DOH CAI ADD LOS CMN JNB DEL ICN NRT PEK MEX CUN SJU PUJ PTY BOG LIM GRU EZE SCL',
  PHL: 'LHR CDG AMS FRA MUC ZRH MAD BCN LIS FCO DUB ATH EDI MAN KEF DOH CUN SJU NAS MBJ PUJ BDA',
  CLT: 'LHR CDG FRA MUC ZRH MAD BCN LIS FCO DUB ATH EDI MAN CUN SJU NAS MBJ PUJ BDA PTY BOG GRU MEX',
  MIA: 'LHR CDG AMS FRA MUC ZRH MAD BCN LIS FCO MXP DUB IST CMN TLV DOH DXB MEX CUN SJU NAS MBJ PUJ BDA PTY BOG LIM GRU EZE SCL',
  MCO: 'LHR MAN EDI DUB FRA MUC LIS GRU BOG PTY MEX CUN SJU PUJ NAS MBJ',
  TPA: 'LHR FRA ZRH DUB CUN SJU PUJ PTY',  FLL: 'SJU NAS MBJ PUJ BOG LIM CUN',
  ORD: 'LHR CDG AMS FRA MUC ZRH BRU MAD BCN LIS FCO MXP DUB CPH ARN ATH IST EDI MAN KEF VIE WAW KRK TLV DXB DOH ADD DEL HKG ICN NRT TPE PVG PEK AKL MEX CUN SJU NAS MBJ PUJ PTY BOG GRU HNL',
  DTW: 'LHR CDG AMS FRA MUC DUB ICN NRT PVG MEX CUN SJU PUJ NAS MBJ',
  MSP: 'LHR CDG AMS KEF ICN NRT MEX CUN SJU PUJ NAS MBJ HNL',
  DFW: 'LHR CDG AMS FRA MUC MAD BCN LIS FCO DUB ATH IST DXB DOH ICN NRT HKG PVG SYD MEL NAN MEX CUN SJU NAS MBJ PUJ PTY BOG LIM GRU EZE SCL HNL OGG KOA',
  IAH: 'LHR CDG AMS FRA MUC ZRH IST DXB DOH LOS ADD ICN NRT TPE SYD AKL MEX CUN SJU PUJ MBJ PTY BOG LIM GRU EZE SCL HNL',
  DEN: 'LHR CDG AMS FRA MUC ZRH DUB KEF ICN NRT MEX CUN PUJ PTY HNL OGG KOA LIH',
  PHX: 'LHR MEX CUN HNL OGG KOA LIH',  SLC: 'LHR CDG AMS ICN MEX CUN HNL OGG KOA LIH',  LAS: 'LHR FRA MAN ICN MEX CUN PTY HNL OGG KOA LIH',
  LAX: 'LHR CDG AMS FRA MUC ZRH MAD BCN FCO DUB IST CPH ARN TLV DXB DOH ICN NRT KIX HKG TPE PVG PEK MNL SIN SYD MEL AKL NAN PPT MEX CUN PTY BOG LIM SCL GRU HNL OGG KOA LIH ITO',
  SFO: 'LHR CDG AMS FRA MUC ZRH MAD DUB CPH ARN IST DXB DOH TLV DEL ICN NRT KIX HKG TPE PVG PEK MNL SIN SYD MEL AKL NAN PPT MEX CUN PTY HNL OGG KOA LIH ITO',
  SEA: 'LHR CDG AMS FRA DUB CPH ARN KEF IST DXB DOH ICN NRT HKG TPE SIN MNL PPT MEX CUN HNL OGG KOA LIH',
  PDX: 'LHR AMS FRA KEF CUN MEX HNL OGG KOA LIH',  SAN: 'LHR FRA NRT CUN MEX HNL OGG KOA LIH',
  SJC: 'MEX CUN HNL OGG KOA LIH',  OAK: 'MEX CUN HNL OGG KOA LIH',  SMF: 'MEX CUN HNL OGG KOA LIH',  ONT: 'MEX TPE',  ANC: 'KEF FRA HNL OGG KOA',
  AUS: 'LHR FRA AMS DUB MEX CUN',  BNA: 'LHR CUN',  RDU: 'LHR CDG CUN',  PIT: 'KEF CUN',  BWI: 'LHR CUN SJU PUJ',  MSY: 'LHR CUN',  STL: 'FRA CUN',
  MCI: 'CUN',  CLE: 'CUN',  IND: 'CUN',  CMH: 'CUN',  MKE: 'CUN',  OMA: 'CUN',  DSM: 'CUN',
  YYZ: 'LHR CDG AMS FRA MUC ZRH BRU MAD BCN LIS FCO MXP DUB CPH ATH IST EDI MAN KEF GVA VIE WAW KRK BUD PRG TLV DXB DOH CAI ADD DEL BOM HKG PVG PEK ICN NRT TPE MNL CUN NAS MBJ PUJ SJU BDA PTY BOG LIM GRU EZE SCL MEX HNL',
  YUL: 'LHR CDG AMS FRA MUC ZRH BRU MAD BCN LIS FCO ATH IST DUB GVA NCE CMN TLV DOH PVG NRT CUN PUJ NAS MBJ PTY MEX',
  YVR: 'LHR CDG AMS FRA MUC ZRH DUB KEF IST DXB DEL ICN NRT KIX HKG TPE PVG PEK MNL SIN SYD MEL AKL NAN MEX CUN PTY HNL OGG KOA LIH',
  YYC: 'LHR AMS FRA DUB KEF NRT HNL OGG KOA LIH CUN MEX PUJ',
  MEX: 'LHR CDG AMS FRA MUC MAD BCN FCO IST DOH ICN NRT BOG LIM GRU EZE SCL PTY CUN',
  PTY: 'MAD AMS BOG LIM GRU EZE SCL MEX CUN SJU PUJ NAS MBJ',
  BOG: 'LIM GRU EZE SCL MAD LHR CDG FRA AMS IST',  LIM: 'GRU EZE SCL MAD AMS',
  GRU: 'EZE SCL LIM LHR CDG AMS FRA MUC ZRH MAD BCN LIS FCO MXP IST DXB DOH JNB ADD',  EZE: 'SCL MAD BCN FCO LIS LHR CDG FRA AMS IST DXB DOH',  SCL: 'MAD LHR CDG FRA SYD MEL AKL',
  SJU: 'MAD FRA',  PUJ: 'MAD CDG FRA AMS LHR BRU',  CUN: 'LHR MAN CDG FRA MAD AMS BRU',  NAS: 'LHR',  MBJ: 'LHR MAN',  BDA: 'LHR',
  HNL: 'NRT KIX ICN TPE MNL PVG SYD MEL AKL NAN PPT GUM OGG KOA LIH ITO',  OGG: 'KOA LIH',  KOA: 'LIH',
  LHR: 'DXB DOH TLV CAI JNB ADD LOS NBO CMN DEL BOM SIN BKK HKG PVG PEK ICN NRT KIX TPE MNL',
  CDG: 'DXB DOH TLV CAI JNB ADD LOS NBO CMN DEL BOM SIN BKK HKG PVG PEK ICN NRT KIX TPE',
  AMS: 'DXB DOH TLV CAI JNB ADD LOS NBO CMN DEL BOM SIN BKK HKG PVG PEK ICN NRT KIX TPE MNL',
  FRA: 'DXB DOH TLV CAI JNB ADD LOS NBO CMN DEL BOM SIN BKK HKG PVG PEK ICN NRT KIX TPE MNL',
  MUC: 'DXB DOH TLV CAI JNB ADD DEL BOM SIN BKK HKG PVG PEK ICN NRT KIX',  ZRH: 'DXB DOH TLV CAI JNB NBO DEL BOM SIN BKK HKG PVG PEK ICN NRT',
  IST: 'DXB DOH TLV CAI JNB ADD LOS NBO CMN DEL BOM SIN BKK HKG PVG PEK ICN NRT KIX TPE MNL SYD',
  MAD: 'DOH DXB TLV CAI JNB CMN LOS PEK PVG NRT',  LIS: 'CMN LOS JNB',  FCO: 'DXB DOH TLV CAI ADD NBO DEL BOM SIN BKK HKG PVG PEK ICN NRT',
  MXP: 'DXB DOH TLV CAI ADD DEL BOM SIN BKK HKG PVG PEK ICN NRT',  HEL: 'DOH DEL SIN BKK HKG PVG PEK ICN NRT KIX',
  CPH: 'DXB DOH BKK PVG PEK ICN NRT',  VIE: 'DXB DOH TLV CAI ADD BKK PVG PEK ICN NRT',  BRU: 'DXB DOH TLV CAI ADD CMN DEL',
  DUB: 'DXB DOH',  ATH: 'DXB DOH TLV CAI ADD',  WAW: 'DXB DOH TLV DEL SIN ICN NRT PEK',  MAN: 'DXB DOH TLV DEL SIN HKG',
  ARN: 'DXB DOH TLV BKK',  OSL: 'DXB DOH TLV BKK',  BER: 'DXB DOH TLV',  DUS: 'DXB DOH',  HAM: 'DXB',  GVA: 'DXB DOH TLV',  NCE: 'DXB DOH TLV',
  BCN: 'DXB DOH TLV CAI CMN PVG',  PRG: 'DXB DOH TLV ICN',  BUD: 'DXB DOH TLV'
};
let NET_PAIRS = null;
function realRoute(A, B, km) {
  if (!NET_PAIRS) { NET_PAIRS = new Set(); for (const [a, list] of Object.entries(ROUTE_NET)) for (const b of list.split(' ')) { NET_PAIRS.add(a + '-' + b); NET_PAIRS.add(b + '-' + a); } }
  if (NET_PAIRS.has(A[0] + '-' + B[0])) return true;
  if (A[4] === 'NA' && B[4] === 'NA') {          // hub-to-hub up to coast-to-coast; hub-to-smaller-city only up to ~2,800 km
    const h = NA_HUB.has(A[0]) + NA_HUB.has(B[0]); return km >= 300 && (h === 2 ? km <= 6000 : h === 1 && km <= 2800); }
  if (A[4] === 'EU' && B[4] === 'EU') return km >= 300 && km <= 4000 && (EU_MAJOR.has(A[0]) || EU_MAJOR.has(B[0]));
  return false;
}
const RADN = Math.PI / 180;
function gcDist(a1, o1, a2, o2) {            // angular distance in radians
  const p1 = a1 * RADN, p2 = a2 * RADN, dp = p2 - p1, dl = (o2 - o1) * RADN;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2; return 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}
function gcBrg(a1, o1, a2, o2) {             // initial bearing in degrees (0 = north)
  const p1 = a1 * RADN, p2 = a2 * RADN, dl = (o2 - o1) * RADN;
  return (Math.atan2(Math.sin(dl) * Math.cos(p2), Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl)) / RADN + 360) % 360;
}
function gcPoint(a1, o1, a2, o2, fr) {       // point a fraction of the way along the great circle
  const p1 = a1 * RADN, l1 = o1 * RADN, p2 = a2 * RADN, l2 = o2 * RADN, d = gcDist(a1, o1, a2, o2); if (d < 1e-9) return [a1, o1];
  const A = Math.sin((1 - fr) * d) / Math.sin(d), B = Math.sin(fr * d) / Math.sin(d);
  const x = A * Math.cos(p1) * Math.cos(l1) + B * Math.cos(p2) * Math.cos(l2), y = A * Math.cos(p1) * Math.sin(l1) + B * Math.cos(p2) * Math.sin(l2), z = A * Math.sin(p1) + B * Math.sin(p2);
  return [Math.atan2(z, Math.hypot(x, y)) / RADN, Math.atan2(y, x) / RADN];
}
let AIR_PAIRS = null;
function airPairs() {                         // every realistic airline route between the airports above (computed once)
  if (AIR_PAIRS) return AIR_PAIRS; AIR_PAIRS = [];
  for (let a = 0; a < AIRPORTS.length; a++) for (let b = 0; b < AIRPORTS.length; b++) { if (a === b) continue;
    const A = AIRPORTS[a], B = AIRPORTS[b], d12 = gcDist(A[2], A[3], B[2], B[3]);
    if (d12 > .047 && d12 < 2.4 && realRoute(A, B, d12 * 6371)) AIR_PAIRS.push({ a, b, d12, th12: gcBrg(A[2], A[3], B[2], B[3]) }); }
  return AIR_PAIRS;
}
const TRAFFIC_CANDS = {};
function trafficCandidates(i) {
  const key = RT.id + ':' + i; if (TRAFFIC_CANDS[key]) return TRAFFIC_CANDS[key];
  const t = TRAFFIC_DEFS[i], vlx = -t.side * t.vl, vd = CRUISE_SPEED * t.k;
  const dC = Math.min(WORLD * .95, t.f * WORLD + 200), lC = corridorL(dC);                 // where the crossing happens
  const kx = (dC * F[0] + lC * R[0]) / S, ky = (dC * F[1] + lC * R[1]) / S, latP = LAT0 + ky / KY, lngP = LNG0 + kx / KX;
  const latMean = (RT.from.lat + RT.to.lat) / 2;
  const ve = (vd * F[0] + vlx * R[0]) * Math.cos(latP * RADN) / Math.cos(latMean * RADN), vn = vd * F[1] + vlx * R[1];
  const brgMove = (Math.atan2(ve, vn) / RADN + 360) % 360;                                  // compass direction it flies on screen
  const own = new Set([RT.from.code, RT.to.code]);
  const d13 = AIRPORTS.map(A => gcDist(A[2], A[3], latP, lngP)), th13 = AIRPORTS.map(A => gcBrg(A[2], A[3], latP, lngP));
  const scan = (maxXt, maxDiff) => {
    const out = [];
    for (const p of airPairs()) {
      const A = AIRPORTS[p.a], B = AIRPORTS[p.b]; if (own.has(A[0]) || own.has(B[0])) continue;
      const dth = (th13[p.a] - p.th12) * RADN; if (Math.cos(dth) <= 0) continue;
      const xt = Math.asin(Math.sin(d13[p.a]) * Math.sin(dth)), xtKm = Math.abs(xt) * 6371; if (xtKm > maxXt) continue;
      const at = Math.acos(Math.max(-1, Math.min(1, Math.cos(d13[p.a]) / Math.cos(xt)))); if (at < .08 * p.d12 || at > .92 * p.d12) continue;
      const C = gcPoint(A[2], A[3], B[2], B[3], at / p.d12), brg = gcBrg(C[0], C[1], B[2], B[3]);
      let diff = Math.abs(brg - brgMove) % 360; if (diff > 180) diff = 360 - diff; if (diff > maxDiff) continue;
      out.push({ from: A[0], to: B[0], fromCity: A[1], toCity: B[1], tag: A[0] + ' → ' + B[0], pen: xtKm / 150 + diff / 40 });
    }
    return out.sort((u, v) => u.pen - v.pen).slice(0, 14);
  };
  let list = scan(400, 60); if (list.length < 3) list = scan(900, 100); if (!list.length) list = scan(2500, 180);
  return (TRAFFIC_CANDS[key] = list);
}
function pickTraffic(i) {                     // random plausible flight, avoiding airports already shown this flight
  const list = trafficCandidates(i);
  let pool = list.filter(c => !G.usedAirports.has(c.from) && !G.usedAirports.has(c.to)).slice(0, 6);
  if (!pool.length) pool = list.filter(c => !G.usedTags.has(c.tag)).slice(0, 6);
  if (!pool.length) pool = list.slice(0, 6);
  const c = pool[Math.floor(Math.random() * pool.length)] || { tag: 'CARGO', fromCity: 'Cargo', toCity: 'flight' };
  if (c.from) { G.usedAirports.add(c.from); G.usedAirports.add(c.to); G.usedTags.add(c.tag); }
  return c;
}
const STORM_DEFS = [ { f: .20, off: 0, r: 46, sway: 60 }, { f: .40, off: -30, r: 52, sway: 70 }, { f: .60, off: 40, r: 50, sway: 55 },
                     { f: .78, off: -10, r: 56, sway: 80 }, { f: .84, off: 70, r: 40, sway: 40 } ];
const PALETTES = {
  coastal: { base: '#9cc97a', patches: ['#8fbf6a', '#a9c97a', '#c9cf86', '#79a95a'], grid: false, city: ['rgba(215,200,185,.9)', 'rgba(190,170,150,.95)'] },
  europe:  { base: '#9cc47a', patches: ['#8fbf6a', '#a9c97a', '#dccf5e', '#79a95a', '#b9c98a'], grid: false, city: ['rgba(222,205,190,.92)', 'rgba(196,172,150,.95)'] },
  desert:  { base: '#dcc79c', patches: ['#d4bb8a', '#e3d1a8', '#cdb07c', '#c9b48e'], grid: false, city: ['rgba(235,225,210,.95)', 'rgba(200,185,165,.95)'] },
  ocean:   { base: '#3f8fd0', patches: [], grid: false, noPatches: true, land: '#86b86a', city: ['rgba(240,232,220,.95)', 'rgba(205,190,170,.95)'] },
  plains:  { base: '#a8c77a', patches: ['#c9cf6a', '#9fc06a', '#d8c878', '#88b05a'], grid: true,  city: ['rgba(215,200,185,.9)', 'rgba(190,170,150,.95)'] },
};

/* ---------------- Route setup (projection + scenery) ---------------- */
const WORLD = 5240;                      // every flight is the same on-screen length (~54 s)
const CRUISE_SPEED = WORLD / 54;
let RT, LAT0, LNG0, KX, F, R, D_KM, S, RUNWAY, CITIES, RIVERS, ROADS, LAND, REGIONS, WATER, SHIPS, PATCHES, TREES, QUIZZES, PAL;
const KY = 111.32;
const km = (lat, lng) => [(lng - LNG0) * KX, (lat - LAT0) * KY];
const toRoute = (lat, lng) => { const p = km(lat, lng); return [(p[0] * F[0] + p[1] * F[1]) * S, (p[0] * R[0] + p[1] * R[1]) * S]; }; // px [d, l]
const ll = arr => arr.map(([la, ln]) => toRoute(la, ln));

function smooth(e0, e1, x) { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); }
function corridorL(d) {
  const w = RT.wiggle;
  const env = smooth(0, 450, d) * (1 - smooth(RUNWAY.d - 1150, RUNWAY.d - 520, d));
  return w.amp * Math.sin(d / w.period * Math.PI * 2 + w.phase) * env;
}

function setupRoute(rt) {
  RT = rt; PAL = PALETTES[rt.palette];
  LAT0 = rt.from.lat; LNG0 = rt.from.lng;
  KX = 111.32 * Math.cos(((rt.from.lat + rt.to.lat) / 2) * Math.PI / 180);
  const T = km(rt.to.lat, rt.to.lng); D_KM = Math.hypot(T[0], T[1]);
  F = [T[0] / D_KM, T[1] / D_KM]; R = [F[1], -F[0]]; S = WORLD / D_KM;
  RUNWAY = { d: WORLD - 150, l: 0, len: 170, w: 26 };
  CITIES = rt.cities.map(c => { const [d, l] = toRoute(c[1], c[2]); return { name: c[0], d, l, big: !!c[3] }; });
  RIVERS = rt.rivers.map(ll); ROADS = (Array.isArray(rt.road[0][0]) ? rt.road : [rt.road]).map(ll); LAND = (rt.land || []).map(ll); WATER = rt.water.map(ll); SHIPS = ll(rt.ships);
  REGIONS = rt.regions.map(([name, la, ln, r, kind, flag]) => { const [d, l] = toRoute(la, ln); return { name, d, l, r, kind, secret: flag === 'secret' }; });
  QUIZZES = rt.quizzes.map(q => { const [d, l] = toRoute(q.lat, q.lng); return { ...q, sd: d, sl: l, d: d - 160 }; }).sort((a, b) => a.d - b.d);
  if (NO_QUIZZES) QUIZZES = []; else addMathQuizzes();
  setupCars();
  // terrain
  let seed = 7 + rt.id.length * 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  PATCHES = [];
  for (let i = 0; i < (PAL.noPatches ? 0 : 1500); i++) {
    const d = -500 + rnd() * (WORLD + 1300), l = corridorL(Math.max(0, d)) + (rnd() - .5) * 1300;
    const sz = PAL.grid ? 40 + rnd() * 50 : 0;
    PATCHES.push({ d, l, w: PAL.grid ? sz : 30 + rnd() * 70, h: PAL.grid ? sz : 24 + rnd() * 60,
      a: PAL.grid ? 0 : (rnd() - .5) * .6, c: PAL.patches[Math.floor(rnd() * PAL.patches.length)] });
  }
  TREES = [];
  for (const g of REGIONS) { if (g.kind === 'sea') continue;
    for (let i = 0; i < Math.round((g.kind === 'mtn' ? 45 : 55) * Math.max(1, (g.r / 180) ** 2)); i++) { const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * g.r;
      TREES.push({ d: g.d + Math.sin(a) * rr, l: g.l + Math.cos(a) * rr, kind: g.kind, s: .7 + rnd() * .6 }); } }
  TREES = TREES.filter(t => !overWater(t.d, t.l));      // forests and mountains stop at the shoreline
}

/* ---------------- Game state ---------------- */
let G;
function newGame(level = 3) {
  const L = LEVELS[level] || {}, FL = buildFlyovers();
  G = { level, tune: L, state: 'ready', d: 0, off: 0, target: 0, vOff: 0, speed: CRUISE_SPEED, t: 0, score: 0, onCourse: 0, onCourseAcc: 0,
    pinsGot: 0, stormHits: 0, quizIdx: 0, quizRes: [], landing: null, camL: 0, shake: 0, turb: 0, hitCd: 0, rolled: 0,
    pins: PINS_NOW.map(p => ({ ...p, d: p.f * WORLD, got: false })),
    storms: thin(STORM_DEFS.map((s, i) => ({ ...s, d: s.f * WORLD, ph: i * 1.7 })), L.storms),
    flyovers: FL, flyGot: 0, flyPts: 0, comboDone: false, revealed: NO_QUIZZES, lounge: { got: false, done: false },
    ices: thin(((RT.wx && RT.wx.ice === false) ? [] : ICE_DEFS).map((s, i) => ({ ...s, d: s.f * WORLD, ph: i * 2.3 })), L.ices),
    tornados: thin(TORNADO_DEFS.map((s, i) => ({ ...s, d: s.f * WORLD, ph: 1 + i * 1.9 })), L.tornados), iceT: 0, spinT: 0, iceHits: 0, tornadoHits: 0, wxToast: {},
    drones: thin(DRONE_DEFS, L.drones).map(t => ({ ...t, d0: t.f * WORLD, state: 'wait' })), dronesDodged: 0, droneHits: 0, droneToast: false, booms: [],
    traffic: thin(TRAFFIC_DEFS.map((t, i) => ({ ...t, i, d0: t.f * WORLD, state: 'wait' })), L.traffic), trafficHits: 0, trafficAvoided: 0, trafficToast: false,
    usedTags: new Set(), usedAirports: new Set(),
    clouds: Array.from({ length: 14 }, () => ({ x: Math.random() * 600 - 300, y: Math.random() * 1400, s: .6 + Math.random() * 1.2, v: .45 + Math.random() * .35 })),
    touchdown: false, finalShown: false, boostT: 0, boostCd: 0, boosts: 0, boostUsed: false, brakeIn: 0, brake: 0 };
}

const BOOST = { time: 2.5, mult: 3, cool: 1.2, tapGap: 500, near: 130, tapMove: 50 };
let lastTap = null;
const BRAKE = { dead: 30, full: 150, min: .35 };   // px of downward drag before it starts, px for full brake, slowest speed vs cruise
function planeScreen() { return { x: W / 2 + (corridorL(G.d) - G.camL) + G.off, y: PLANE_Y() }; }
function onPlaneAt(e) { const r = wrap.getBoundingClientRect(), p = planeScreen(); return Math.hypot(e.clientX - r.left - p.x, e.clientY - r.top - p.y) < BOOST.near; }
function checkDoubleTap(e) {                    // second tap/click on the plane within a short time = boost
  const r = wrap.getBoundingClientRect(), p = planeScreen(), x = e.clientX - r.left, y = e.clientY - r.top, now = performance.now();
  const onPlane = Math.hypot(x - p.x, y - p.y) < BOOST.near;
  if (onPlane && lastTap && now - lastTap.t < BOOST.tapGap && Math.hypot(x - lastTap.x, y - lastTap.y) < BOOST.tapMove) { lastTap = null; boost(); return; }
  lastTap = onPlane ? { t: now, x, y } : null;
}
function boost() {
  if (!G || G.state !== 'fly' || G.crash || G.touchdown) return;
  if (G.finalShown) { toast('Speed boost is off on final approach. Line up for landing!', 'info', 1400); return; }
  if (G.boostT > 0 || G.boostCd > 0) return;
  G.boostT = BOOST.time; G.boosts++; G.boostUsed = true; buzz([15, 30, 15]);
  if (!(G.tut && !G.tut.done)) toast('🚀 <b>Speed boost!</b>', 'good', 900);
  track('boost');
}
const clampOff = v => Math.max(-(W / 2 - 34), Math.min(W / 2 - 34, v));

/* ---------------- Sound (made in code, no files) ---------------- */
let AC = null, eng = null, muted = store.get('muted', false);
function tone(freq, dur, type = 'sine', vol = .08, slide = 0, delay = 0) {
  if (muted || !audio()) return; const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + .03);
}
const SFX = { good: () => { tone(880, .12, 'sine', .07); tone(1320, .2, 'sine', .06, 0, .08); }, pin: () => tone(1046, .12, 'triangle', .07),
  bad: () => tone(170, .35, 'sawtooth', .06, -100),
  tcas: () => { tone(988, .1, 'square', .05); tone(988, .1, 'square', .05, 0, .18); },
  crash: () => { tone(90, .9, 'sawtooth', .1, -50); tone(60, 1.2, 'square', .06, -20, .05); }, land: () => { tone(200, .22, 'triangle', .08, -60); tone(660, .3, 'sine', .05, 0, .22); } };
function sfx(k) { try { SFX[k] && SFX[k](); } catch (e) {} }
function engine(on) {                          // soft engine hum while flying
  try { if (on && !muted && !eng && audio()) { const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain();
      o.type = 'sawtooth'; o.frequency.value = 62; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = .018; o.connect(f); f.connect(g); g.connect(AC.destination); o.start(); eng = { o, g }; }
    else if ((!on || muted) && eng) { eng.g.gain.setTargetAtTime(0, AC.currentTime, .08); eng.o.stop(AC.currentTime + .4); eng = null; } } catch (e) {}
}
/* ---------------- Lo-fi soundtrack (made in code: no music files, nothing to license) ----------------
   Mellow keys, round bass, soft swung drums and vinyl crackle. Plays only while the plane is flying, fades out
   on pop-ups, the exit question, a crash and landing. Each route gets one of three chord progressions. */
const LOFI = { bpm: 74, vol: .6, progs: [
  [[53, 'maj7'], [52, 'm7'], [50, 'm9'], [48, 'maj7']],        // Fmaj7  Em7  Dm9  Cmaj7
  [[50, 'm9'], [43, 'dom9'], [48, 'maj7'], [45, 'm9']],        // Dm9  G9  Cmaj7  Am9
  [[51, 'maj7'], [50, 'm7'], [48, 'm9'], [46, 'dom9']]] };     // Ebmaj7  Dm7  Cm9  Bb9
const CHORD = { maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], dom9: [0, 4, 10, 14] };
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
let musicOn = store.get('music', true), MZ = null;
function mBuild(ctx, out) {
  const master = ctx.createGain(); master.gain.value = 0;
  const warm = ctx.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 4200; master.connect(warm); warm.connect(out);
  const keys = ctx.createBiquadFilter(); keys.type = 'lowpass'; keys.frequency.value = 1500; keys.Q.value = .5; keys.connect(master);
  const delay = ctx.createDelay(1.5), fb = ctx.createGain(), wet = ctx.createGain();
  delay.delayTime.value = 60 / LOFI.bpm * .75; fb.gain.value = .33; wet.gain.value = .45; delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(keys);
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const crk = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), cd = crk.getChannelData(0);   // vinyl: soft hiss + random pops
  for (let i = 0; i < cd.length; i++) cd[i] = (Math.random() * 2 - 1) * .012 + (Math.random() < .0004 ? (Math.random() * 2 - 1) * .7 : 0);
  const cr = ctx.createBufferSource(), cg = ctx.createGain(); cr.buffer = crk; cr.loop = true; cg.gain.value = .2; cr.connect(cg); cg.connect(master); cr.start();
  return { ctx, master, keys, delay, noise, step: 0, next: 0, timer: null, prog: LOFI.progs[0], playing: false };
}
function mVoice(M, freq, t, dur, vol, type, dest, detune = 0) {
  const ctx = M.ctx, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq; o.detune.value = detune + (Math.random() * 2 - 1) * 7;   // a little tape wobble
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .018); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05); return g;
}
function mNoise(M, t, dur, vol, ftype, freq) {
  const ctx = M.ctx, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = M.noise; f.type = ftype; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  src.connect(f); f.connect(g); g.connect(M.master); src.start(t, Math.random() * .5); src.stop(t + dur + .02);
}
function mStep(M, s, t) {                          // one 16th note of the groove
  const sd = 60 / LOFI.bpm / 4, bar = Math.floor(s / 16), k = s % 16, [root, type] = M.prog[bar % M.prog.length], iv = CHORD[type];
  let kr = root; while (kr < 48) kr += 12; while (kr >= 60) kr -= 12;
  const br = kr - 12 < 34 ? kr : kr - 12, sw = k % 4 === 2 ? sd * .3 : 0, tt = t + sw;   // swing the off-beats
  const key = (m, at, dur, v) => { mVoice(M, mf(m), at, dur, v, 'triangle', M.keys, -5); mVoice(M, mf(m), at, dur, v * .7, 'sine', M.keys, 6); };
  if (k === 0) { iv.forEach((x, i) => key(kr + x, t + i * .014, sd * 15, .045)); mVoice(M, mf(br), t, sd * 7, .2, 'sine', M.master); }
  if (k === 10 && bar % 2) iv.forEach((x, i) => key(kr + x, tt + i * .01, sd * 5, .026));
  if (k === 8) mVoice(M, mf(br + 7), t, sd * 5, .15, 'sine', M.master);
  if (k === 14 && bar % 4 === 3) mVoice(M, mf(br + 12), tt, sd * 2, .12, 'sine', M.master);
  if (k === 0 || k === 10 || (k === 7 && bar % 4 === 3)) {                                            // kick
    const o = M.ctx.createOscillator(), g = M.ctx.createGain(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + .14);
    g.gain.setValueAtTime(.42, t); g.gain.exponentialRampToValueAtTime(.0001, t + .36); o.connect(g); g.connect(M.master); o.start(t); o.stop(t + .4); }
  if (k === 4 || k === 12) { mNoise(M, t, .2, .13, 'bandpass', 1700); mVoice(M, 185, t, .09, .05, 'triangle', M.master); }   // snare
  if (k % 2 === 0 && Math.random() > .08) mNoise(M, tt, k % 4 ? .035 : .05, .022 + Math.random() * .014, 'highpass', 7200);  // hats
  if (bar % 8 >= 2 && k % 2 === 0 && Math.random() < .17) {                                           // a few lazy melody notes
    const n = kr + 12 + iv[Math.floor(Math.random() * iv.length)] + (Math.random() < .3 ? 12 : 0);
    const g = mVoice(M, mf(n), tt, sd * 5, .04, 'sine', M.keys); g.connect(M.delay); }
}
function music(on) {
  try {
    if (on && musicOn && !muted) {
      const ctx = audio(); if (!ctx) return;
      if (!MZ) MZ = mBuild(ctx, ctx.destination);
      if (MZ.playing) return;
      MZ.playing = true; MZ.prog = LOFI.progs[Math.max(0, ROUTES.indexOf(RT)) % LOFI.progs.length];
      MZ.next = ctx.currentTime + .08; MZ.master.gain.cancelScheduledValues(ctx.currentTime); MZ.master.gain.setTargetAtTime(LOFI.vol, ctx.currentTime, .5);
      clearInterval(MZ.timer);
      MZ.timer = setInterval(() => { const c = MZ.ctx; if (MZ.next < c.currentTime) MZ.next = c.currentTime + .05;
        while (MZ.next < c.currentTime + .3) { mStep(MZ, MZ.step++, MZ.next); MZ.next += 60 / LOFI.bpm / 4; } }, 50);
    } else if (MZ && MZ.playing) {
      MZ.playing = false; MZ.master.gain.cancelScheduledValues(MZ.ctx.currentTime); MZ.master.gain.setTargetAtTime(0, MZ.ctx.currentTime, .18);
      const m = MZ; setTimeout(() => { if (!m.playing) clearInterval(m.timer); }, 900);
    }
  } catch (e) {}
}
/* ---------------- Analytics (counts on this device; add ANALYTICS_URL to collect from every player) ---------------- */
// Setting this sends player data off the device: update privacy_01.html first.
const SID = Math.random().toString(36).slice(2, 10);
const stats = () => { const s = store.get('stats', null) || {}; s.ev = s.ev || {}; s.sp = s.sp || {}; s.req = s.req || {}; return s; };
function track(ev, data = {}) {
  const s = stats(); s.ev[ev] = (s.ev[ev] || 0) + 1;
  if (ev === 'route_request') { const k = data.from + ' → ' + data.to; s.req[k] = (s.req[k] || 0) + 1; }
  store.set('stats', s); send({ ev, ...data });
}
function spTrack(key, field) {                 // sponsor numbers: seen on screen, flown over, reward claimed, shared
  const s = stats(), o = s.sp[key] || (s.sp[key] = { seen: 0, hit: 0, claim: 0, shared: 0 }); o[field] = (o[field] || 0) + 1;
  store.set('stats', s); send({ ev: 'sponsor_' + field, sponsor: key, route: RT && RT.id });
}
const addScore = n => { G.score = Math.max(0, G.score + n); };
function altitudeFt() {
  const p = G.d / WORLD; if (G.touchdown) return 0;
  if (p < .12) return Math.round(36000 * (p / .12));
  if (p > .78) return Math.max(0, Math.round(36000 * (1 - (p - .78) / (RUNWAY.d / WORLD - .78))));
  return 36000;
}

/* ---------------- Update ---------------- */
function update(dt) {
  G.t += dt;
  if (G.crash) { G.shake = Math.max(0, G.shake - dt); if (G.t - G.crash.t0 > 2) endGame(); return; }
  const kspd = G.iceT > 0 ? 200 : 420;
  if (keys.ArrowLeft || keys.a) G.target = clampOff(G.target - kspd * dt);
  if (keys.ArrowRight || keys.d) G.target = clampOff(G.target + kspd * dt);
  const jitter = G.turb > 0 ? Math.sin(G.t * 40) * 14 * G.turb : 0;
  const prev = G.off; G.off += (G.target - G.off) * Math.min(1, dt * (G.iceT > 0 ? 1.8 : 7)); G.vOff = (G.off - prev) / Math.max(dt, 1e-3);
  G.iceT = Math.max(0, G.iceT - dt); G.spinT = Math.max(0, G.spinT - dt);
  G.turb = Math.max(0, G.turb - dt); G.hitCd = Math.max(0, G.hitCd - dt); G.shake = Math.max(0, G.shake - dt * 2.5);
  if (G.boostT > 0) { G.boostT = Math.max(0, G.boostT - dt); if (!G.boostT) G.boostCd = BOOST.cool; } else G.boostCd = Math.max(0, G.boostCd - dt);
  const bIn = Math.max(G.brakeIn || 0, keys.ArrowDown || keys.s ? 1 : 0); G.brake += (bIn - G.brake) * Math.min(1, dt * 8);
  if (G.brake > .25 && G.boostT > 0) { G.boostT = 0; G.boostCd = BOOST.cool; }       // pulling back cancels a boost
  if (G.finalShown && G.boostT > 0) { G.boostT = 0; G.boostCd = BOOST.cool; }        // no boosting into the runway
  if (!G.touchdown) { const want = (G.tut && !G.tut.done ? CRUISE_SPEED * .45 : CRUISE_SPEED) * (G.boostT > 0 ? BOOST.mult : 1) * (1 - (1 - BRAKE.min) * G.brake);
    G.speed += (want - G.speed) * Math.min(1, dt * (G.boostT > 0 ? 5 : 2.5)); }   // flight school: fly slowly
  if (G.touchdown) G.speed = Math.max(0, G.speed - CRUISE_SPEED * .75 * dt);
  G.d += G.speed * dt;
  const cl = corridorL(G.d); G.camL += (cl - G.camL) * Math.min(1, dt * 3);
  const planeL = cl + G.off + jitter;
  updateTutorial(); updateGuide(dt, planeL); updateCars(dt);

  if (!G.touchdown && G.d > 60) {
    G.onCourseOn = Math.abs(G.off) < 42;
    if (G.onCourseOn) { G.onCourseAcc += dt * 20; const n = Math.floor(G.onCourseAcc); if (n) { G.onCourseAcc -= n; addScore(n); G.onCourse += n; } }
  }
  for (const p of G.pins) {
    if (p.got) continue;
    if (Math.abs(p.d - G.d) < 30 && Math.abs(corridorL(p.d) + p.off - planeL) < 34) {
      p.got = true; p.popT = G.t; G.pinsGot++; addScore(300); buzz(25);
      toast(`${p.icon} <b>+300</b> · ${p.name}<small>Demo reward: ${p.reward}</small>`, 'good', 2200);
    }
  }
  for (const s of G.storms) {
    s.curL = corridorL(s.d) + s.off + Math.sin(G.t * .9 + s.ph) * s.sway;
    if (G.hitCd <= 0 && Math.hypot(s.d - G.d, s.curL - planeL) < s.r * .78 + 14) {
      G.hitCd = 1.6; G.turb = 1.1; G.shake = 1; G.stormHits++; addScore(-200); buzz([40, 30, 40]);
      toast('⛈️ <b>−200</b> · Turbulence! Steer around storm cells', 'bad');
    }
  }
  for (const f of G.flyovers) {                                   // flyover bonuses: must pass right over the badge
    if (!f.seen && f.d - G.d < PLANE_Y()) { f.seen = true; spTrack(f.key, 'seen'); }   // came on screen: a sponsor impression
    if (f.got || f.missed) continue;
    const dd = f.d - G.d, e = Math.abs(corridorL(f.d) + f.off - planeL);
    if (Math.abs(dd) < 14 && e < f.r) {
      f.got = true; f.popT = G.t; G.flyGot++;
      const mult = f.key === G.featured && !G.featDone ? 2 : 1; if (mult > 1) G.featDone = true;   // first flyover of the featured sponsor pays double
      let pts = f.pts * mult, msg = `${f.toastName || f.name} flyover!${mult > 1 ? ' ⭐ ×2 featured' : ''}`;
      if (f.bull && e < f.bull) { pts = f.bullPts * mult; msg = `Bullseye! ${f.name} hole-in-one`; }
      else if (f.bull) msg = `On the green at ${f.name}. Hit the center for +${f.bullPts}`;
      f.won = pts; G.flyPts += pts; addScore(pts); buzz([20, 20, 40]); spTrack(f.key, 'hit'); logFly(f.key, pts);
      toast(`<img class="tphoto" src="${f.photo}" style="border-color:${f.ring}" alt=""><div><b>+${pts}</b> · ${msg}<small>Demo reward: ${f.reward}</small></div>`, 'good has-photo', 2600);
      if (f.popup) openConcert(f, pts);
      const has = k => G.flyovers.some(x => x.key === k && x.got);
      if (!G.comboDone && (has('hotel') || has('cruise')) && has('gas') && has('golf')) { G.comboDone = true; G.flyPts += FLYOVER_COMBO; addScore(FLYOVER_COMBO);
        setTimeout(() => toast(`🏆 <b>+${FLYOVER_COMBO}</b> · Triple flyover bonus! Hotel or cruise, gas &amp; golf`, 'good', 2600), 700); }
    } else if (dd < -18) { f.missed = true; if (!QUIET_MISS.has(f.key)) toast(`Missed the ${f.name} flyover`, 'info', 1100); }
  }
  updateWx(dt, planeL);
  updateTraffic(dt, planeL); updateDrones(dt, planeL);
  if (G.quizIdx < QUIZZES.length && G.d >= QUIZZES[G.quizIdx].d) { openQuiz(QUIZZES[G.quizIdx++]); return; }
  if (!G.lounge.seen && G.d > RUNWAY.d - 600) { G.lounge.seen = true; spTrack('lounge', 'seen'); }
  if (!G.finalShown && G.d > RUNWAY.d - 900) { G.finalShown = true; toast(`🛬 <b>Final approach</b> · Line up with the runway centerline<small>Fly over ${LOUNGE.name} on the centerline, then touch down</small>`, 'info', 2800); }
  if (!G.touchdown && G.d >= RUNWAY.d + 30) {
    G.touchdown = true; const err = Math.abs(planeL - RUNWAY.l); let pts, label;
    if (err < 9) { pts = 1000; label = 'Butter-smooth'; } else if (err < 22) { pts = 600; label = 'Smooth'; }
    else if (err < 36) { pts = 250; label = 'Firm'; } else { pts = 0; label = 'Off centerline'; }
    G.landing = { pts, label }; addScore(pts); sfx('land'); G.target = G.off;
    toast(`🛬 <b>${label} landing</b> · +${pts}`, pts >= 600 ? 'good' : pts ? 'info' : 'bad', 2400);
  }
  if (!G.lounge.done && !G.crash && G.d >= RUNWAY.d - LOUNGE_BEFORE) {   // Altitude Lounge sits on the centerline in front of the runway
    G.lounge.done = true;
    if (Math.abs(planeL - RUNWAY.l) < 30) { G.lounge.got = true; G.lounge.popT = G.t; addScore(LOUNGE.pts); buzz([20, 20, 40]); spTrack('lounge', 'hit'); logFly('lounge', LOUNGE.pts);
      toast(`<img class="tphoto" src="${LOUNGE.photo}" style="border-color:${LOUNGE.ring}" alt=""><div><b>+${LOUNGE.pts}</b> · ${LOUNGE.name} flyover!<small>Demo reward: ${LOUNGE.reward}</small></div>`, 'good has-photo', 2400);
    } else toast(`Missed ${LOUNGE.name} · fly right over it on the centerline`, 'info', 1800);
  }
  if (G.touchdown && G.speed <= .5) { G.rolled += dt; if (G.rolled > 1.2) endGame(); }
  updateHud();
}
function wxWarn(key, html) { if (!G.wxToast[key]) { G.wxToast[key] = true; toast(html, 'info', 2200); } }
function updateWx(dt, planeL) {
  for (const s of G.ices) {
    s.curL = corridorL(s.d) + s.off + Math.sin(G.t * .7 + s.ph) * s.sway;
    if (s.d - G.d < H * .75 && s.d > G.d) wxWarn('ice', '🧊 <b>Ice storm ahead</b> · Flying through it ices your wings');
    if (G.hitCd <= 0 && Math.hypot(s.d - G.d, s.curL - planeL) < s.r * .78 + 14) {
      G.hitCd = 1.6; G.iceT = 3.2; G.shake = .6; G.iceHits++; addScore(-150); buzz([30, 30, 30]);
      toast('🧊 <b>−150</b> · Icing! Controls sluggish', 'bad', 2000);
    }
  }
  const tname = (RT.wx && RT.wx.tornadoLabel) || 'TORNADO';
  for (const s of G.tornados) {
    s.curL = corridorL(s.d) + s.off + (Math.sin(G.t * 1.7 + s.ph) * .6 + Math.sin(G.t * 3.3 + s.ph * 2) * .4) * s.sway;
    if (s.d - G.d < H * .75 && s.d > G.d) wxWarn('tor', `🌪️ <b>${tname === 'TORNADO' ? 'Tornado' : 'Waterspout'} ahead!</b> · It pulls you in. Steer hard away`);
    const dx = s.curL - planeL, dist = Math.hypot(s.d - G.d, dx);
    if (!G.touchdown && dist < s.pull && dist > 4) {                       // suction toward the funnel
      G.target = clampOff(G.target + Math.sign(dx) * (1 - dist / s.pull) * 300 * dt);
      G.off += Math.sign(dx) * (1 - dist / s.pull) * 120 * dt;
    }
    if (G.hitCd <= 0 && dist < 34) {
      G.hitCd = 1.8; G.spinT = .9; G.shake = 1.4; G.turb = 1; G.tornadoHits++; addScore(-300); buzz([80, 40, 80, 40, 80]);
      toast(`🌪️ <b>−300</b> · ${tname === 'TORNADO' ? 'Tornado' : 'Waterspout'}! Hold on!`, 'bad', 2000);
    }
  }
}
function updateDrones(dt, planeL) {
  for (const a of G.drones) {
    if (a.state === 'wait' && G.d >= a.d0 && !G.touchdown) {
      a.state = 'live'; a.d = G.d + PLANE_Y() + 40; a.l = planeL + a.side * (95 + Math.random() * 40); a.ph = Math.random() * 6; a.minDist = 1e9;
      if (!G.droneToast) { G.droneToast = true; toast(`🛸 <b>Drone!</b> · It drifts toward you. Steer around it`, 'info', 2200); }
    }
    if (a.state !== 'live') continue;
    a.d += CRUISE_SPEED * .25 * dt;                                             // hovers forward slowly, so you close in on it
    a.l += Math.sign(planeL - a.l) * Math.min(Math.abs(planeL - a.l), 24 * dt) + Math.sin(G.t * 3 + a.ph) * 18 * dt;   // drifts toward you
    const dist = Math.hypot(a.d - G.d, a.l - planeL); a.minDist = Math.min(a.minDist, dist);
    if (dist < 30) {
      a.state = 'gone'; G.droneHits++; addScore(DRONE.hit); G.shake = 1.1; G.turb = .8; buzz([60, 40, 60]);
      G.booms.push({ d: a.d, l: a.l, t: G.t });
      toast(`🛸 <b>${DRONE.hit}</b> · A drone clipped your wing!`, 'bad', 1600);
    } else if (a.d < G.d - 140) {                                                 // slipped behind you: dodged
      a.state = 'gone'; G.dronesDodged++;
      if (a.minDist < 70) { addScore(DRONE.closeCall); toast(`🛸 <b>+${DRONE.closeCall}</b> · Close call with a drone. Nice dodge!`, 'good', 1200); }
    }
  }
  G.booms = G.booms.filter(b => G.t - b.t < .8);
}
/* ---------------- Flight school + steering hints ---------------- */
// A hint = a fingerprint on the plane for 0.75 s to draw the eye, then green fingertip swipes showing which way to drag.
function hint(dir, urgent = false) {
  if (!dir || G.crash) return;
  if (!urgent && G.hint && G.t - G.hint.t0 < 2.1) return;
  G.hint = { t0: G.t, dir }; G.lastHintT = G.t;
}
function updateGuide(dt, planeL) {        // Level 1 only: point new pilots toward the next badges and back to the airway
  if (G.level !== 1 || (G.tut && !G.tut.done) || G.touchdown) return;
  G.offT = Math.abs(G.off) > 75 ? (G.offT || 0) + dt : 0;
  if (G.hint || G.t - (G.lastHintT ?? -9) < 3.5) return;
  if ((G.guides || 0) < 4) {
    const next = [...G.flyovers.filter(f => !f.got && !f.missed).map(f => ({ o: f, d: f.d, l: corridorL(f.d) + f.off })),
                  ...G.pins.filter(q => !q.got).map(q => ({ o: q, d: q.d, l: corridorL(q.d) + q.off }))]
      .filter(t => t.d - G.d > 230 && t.d - G.d < 420 && !t.o.guided).sort((a, b) => a.d - b.d)[0];
    if (next && Math.abs(next.l - planeL) > 45) { next.o.guided = true; G.guides = (G.guides || 0) + 1; hint(Math.sign(next.l - planeL)); return; }
  }
  if (G.offT > 3) { G.offT = 0; hint(G.off > 0 ? -1 : 1); }
}
function safeDir(a, planeL) {                 // which way to steer so this plane misses you by the most
  let best = 1, bestMiss = -1;
  for (const dir of [-1, 1]) {
    const move = clampOff(G.off + dir * 100) - G.off, tc = (planeL + move - a.l) / a.vlx;
    const miss = tc <= 0 ? 999 : Math.abs((a.d + a.vd * tc) - (G.d + G.speed * tc)) + Math.abs(move) * .01;
    if (miss > bestMiss) { bestMiss = miss; best = dir; }
  }
  return best;
}
function crash(a, planeL) {                    // mid-air collision: the flight is over
  G.crash = { t0: G.t, tag: a.flight.tag, d: G.d, l: planeL, a };
  G.landing = { pts: 0, label: 'Crashed' }; G.shake = 2; buzz([200, 60, 200]); sfx('crash'); engine(false);
  toast(`💥 <b>Mid-air collision</b> with ${a.flight.tag}<small>${a.flight.fromCity} → ${a.flight.toCity} · flight over</small>`, 'bad', 2600);
}
function updateTraffic(dt, planeL) {
  for (const a of G.traffic) {
    if (a.state === 'wait' && G.d >= a.d0 && !G.touchdown) {
      // spawn off-screen on one side, timed so its path crosses where you are now (plus a small offset)
      const T = G.tune || {}, vl = a.vl * (T.tSpeed || 1);
      a.state = 'live'; a.l = G.camL + a.side * (W / 2 + 260 * (T.tWarn || 1)); a.vlx = -a.side * vl; a.vd = CRUISE_SPEED * a.k; a.tcas = false;
      let tCross = Math.abs(a.l - planeL - a.aim) / vl;
      const aimL = planeL + a.aim + Math.max(-90, Math.min(90, G.vOff * tCross * (T.tLead || 0)));   // higher levels aim ahead of where you're heading
      tCross = Math.abs(a.l - aimL) / vl;
      a.d = G.d + (G.speed - a.vd) * tCross; a.minDist = 1e9; a.hit = false; a.t0 = G.t; a.flight = pickTraffic(a.i);
      if (!G.trafficToast) { G.trafficToast = true; toast(`⚠️ <b>Traffic!</b> · ${a.flight.tag} crossing ahead. Steer clear<small>${a.flight.fromCity} → ${a.flight.toCity}</small>`, 'info', 2200); }
    }
    if (a.state !== 'live') continue;
    a.l += a.vlx * dt; a.d += a.vd * dt;
    const dist = Math.hypot(a.d - G.d, a.l - planeL); a.minDist = Math.min(a.minDist, dist);
    const tc = (planeL - a.l) / a.vlx;                                            // seconds until it crosses your track
    a.danger = tc > 0 && tc < 1.8 && Math.abs((a.d + a.vd * tc) - (G.d + G.speed * tc)) < CRASH_DIST + 10;   // on a collision course right now
    if (a.danger && !a.tcas) { a.tcas = true; sfx('tcas'); a.safe = safeDir(a, planeL); if (G.level < 3) hint(a.safe, true); toast(`🚨 <b>TRAFFIC, TRAFFIC</b> · ${a.flight.tag} on a collision course<small>${G.level < 3 ? 'Steer the way the green arrow shows' : 'Steer clear, fast!'}</small>`, 'bad', 1300); }
    if (!a.hit && dist < CRASH_DIST) { a.hit = true; G.trafficHits++; crash(a, planeL); return; }
    const [sx, sy] = scr(a.d, a.l);
    if (sy > H + 90 || sy < -400 || (a.vlx > 0 && sx > W + 220) || (a.vlx < 0 && sx < -220)) {
      a.state = 'gone';
      if (!a.hit) { G.trafficAvoided++; if (a.minDist < 95) { addScore(50); toast(`✈️ <b>+50</b> · Close call with ${a.flight.tag}. Nice avoid!`, 'good', 1300); } }
    }
  }
}
/* ---------------- Drawing ---------------- */
const PLANE_Y = () => H * .70;
const scr = (d, l) => [W / 2 + (l - G.camL), PLANE_Y() - (d - G.d)];
const visible = (y, pad = 120) => y > -pad && y < H + pad;
function path(pts, color, width) {
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.beginPath();
  pts.forEach(([d, l], i) => { const [x, y] = scr(d, l); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
}
function label(t, x, y, size, color, weight = '600', halo = 'rgba(255,255,255,.75)') {
  const a = Math.max(0, Math.min(1, (y - HUD_FADE) / 40)); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  ctx.font = `${weight} ${size}px -apple-system, Segoe UI, Roboto, sans-serif`; ctx.textAlign = 'center';
  ctx.lineWidth = 3; ctx.strokeStyle = halo; ctx.strokeText(t, x, y); ctx.fillStyle = color; ctx.fillText(t, x, y);
  ctx.restore();
}

function drawRegionTints() {
  for (const g of REGIONS) { if (g.kind === 'sea') continue; const [x, y] = scr(g.d, g.l); if (!visible(y, g.r + 40)) continue;
    ctx.fillStyle = { heath: 'rgba(170,120,170,.28)', mtn: 'rgba(90,100,80,.28)', forest: 'rgba(40,100,50,.25)', wetland: 'rgba(60,140,120,.28)', desert: 'rgba(200,150,90,.28)' }[g.kind];
    ctx.beginPath(); ctx.ellipse(x, y, g.r, g.r * .8, 0, 0, Math.PI * 2); ctx.fill(); }
}
function drawGround() {
  ctx.fillStyle = PAL.base; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .75;
  for (const p of PATCHES) { const [x, y] = scr(p.d, p.l); if (!visible(y, 90) || x < -100 || x > W + 100) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
  ctx.globalAlpha = 1;
  if (!PAL.noPatches) drawRegionTints();        // land routes: shade forests/mountains first so water covers any spill-over
  // water bodies
  for (const poly of WATER) {
    ctx.beginPath(); poly.forEach(([d, l], i) => { const [x, y] = scr(d, l); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
    ctx.fillStyle = '#4f97cf'; ctx.fill(); ctx.strokeStyle = '#9fd0f0'; ctx.lineWidth = 3; ctx.stroke();
  }
  // islands (ocean routes)
  for (const poly of LAND) {
    ctx.beginPath(); poly.forEach(([d, l], i) => { const [x, y] = scr(d, l); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
    ctx.fillStyle = '#e9d8a6'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.lineWidth = 14; ctx.strokeStyle = '#e9d8a6'; ctx.fillStyle = PAL.land; ctx.fill(); ctx.restore();
    ctx.beginPath(); poly.forEach(([d, l], i) => { const [x, y] = scr(d, l); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.closePath();
    ctx.strokeStyle = '#e9d8a6'; ctx.lineWidth = 5; ctx.stroke();
  }
  // ships
  for (const [d, l] of SHIPS) { const [x, y] = scr(d, l); if (!visible(y, 40)) continue; drawShip(x, y); }
  // region shading for ocean routes: only on the islands
  if (PAL.noPatches && LAND.length) { ctx.save(); ctx.beginPath();
    for (const poly of LAND) poly.forEach(([d, l], i) => { const [x, y] = scr(d, l); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.clip(); drawRegionTints(); ctx.restore(); }
  for (const t of TREES) { const [x, y] = scr(t.d, t.l); if (!visible(y, 30) || x < -30 || x > W + 30) continue; drawTree(t, x, y); }
  // rivers + highway
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const r of RIVERS) path(r, '#5aa7dc', 6); for (const r of RIVERS) path(r, '#7cc0ec', 2.5);
  for (const rd of ROADS) { path(rd, 'rgba(255,255,255,.75)', 5); path(rd, 'rgba(120,120,120,.55)', 2.5); }
  drawCars();
  for (const g of REGIONS) { const [x, y] = scr(g.d, g.l); if (!visible(y, 20) || (g.secret && !G.revealed)) continue;
    if (g.kind === 'sea') label(g.name, x, y, 15, 'rgba(225,240,255,.85)', 'italic 700', 'rgba(30,80,130,.6)');
    else label(g.name, x, y + 4, 11, 'rgba(30,40,30,.78)', 'italic 600'); }
  for (const c of CITIES) { const [x, y] = scr(c.d, c.l); if (!visible(y, 60) || x < -80 || x > W + 80) continue;
    const r = c.big ? 24 : 13, ly = c.hotel ? y + 44 : y + r + 13;   // a hotel badge sits on the city: name goes below it ctx.fillStyle = PAL.city[0]; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = PAL.city[1]; for (let i = 0; i < (c.big ? 9 : 4); i++) { const a = i * 2.4, rr = r * .55; ctx.fillRect(x + Math.cos(a) * rr - 4, y + Math.sin(a) * rr - 3, 8, 6); }
    label(c.name, x, ly, c.big ? 14 : 12, '#1d2b1d', '700'); }
  for (const q of QUIZZES) { if (q.sprite !== 'snake') continue; const [x, y] = scr(q.sd, corridorL(q.sd) + 70); if (visible(y, 60)) drawSnake(x, y); }
}
function drawSnake(x, y) {
  const t = G.t * 4, n = 16, pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n; pts.push([x - 34 + u * 62, y + Math.sin(u * 7 - t) * 7 * (0.4 + u * .6)]); }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [c, w] of [['#6b4a22', 9], ['#c9a064', 6]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.stroke(); }
  ctx.fillStyle = '#6b4a22'; for (let i = 2; i < n; i += 3) { const [px, py] = pts[i]; ctx.beginPath(); ctx.moveTo(px - 3, py); ctx.lineTo(px, py - 3); ctx.lineTo(px + 3, py); ctx.lineTo(px, py + 3); ctx.fill(); }
  const [hx, hy] = pts[n]; ctx.fillStyle = '#a37a42'; ctx.strokeStyle = '#5e4120'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(hx - 2, hy); ctx.lineTo(hx + 6, hy - 6); ctx.lineTo(hx + 15, hy); ctx.lineTo(hx + 6, hy + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (Math.sin(G.t * 6) > 0) { ctx.strokeStyle = '#d3293a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(hx + 15, hy); ctx.lineTo(hx + 21, hy); ctx.lineTo(hx + 24, hy - 3); ctx.moveTo(hx + 21, hy); ctx.lineTo(hx + 24, hy + 3); ctx.stroke(); }
  ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(hx + 8, hy - 2, 1.4, 0, 7); ctx.fill();
}
function drawShip(x, y) {
  ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 3, y + 14); ctx.lineTo(x - 12, y + 46); ctx.moveTo(x + 3, y + 14); ctx.lineTo(x + 12, y + 46); ctx.stroke();
  ctx.fillStyle = '#7a2e2e'; ctx.beginPath(); ctx.moveTo(x, y - 20); ctx.lineTo(x + 6, y - 12); ctx.lineTo(x + 6, y + 14); ctx.lineTo(x - 6, y + 14); ctx.lineTo(x - 6, y - 12); ctx.closePath(); ctx.fill();
  const cols = ['#e8a33d', '#3d7fe8', '#e85d3d', '#5fbf6a']; for (let i = 0; i < 5; i++) { ctx.fillStyle = cols[i % 4]; ctx.fillRect(x - 4.5, y - 10 + i * 4.4, 9, 3.6); }
  ctx.fillStyle = '#f2f2f2'; ctx.fillRect(x - 4.5, y + 9, 9, 4);
}
function drawTree(t, x, y) {
  const s = t.s;
  if (t.kind === 'mtn') { ctx.fillStyle = '#7d8c6a'; ctx.beginPath(); ctx.moveTo(x, y - 14 * s); ctx.lineTo(x + 12 * s, y + 8 * s); ctx.lineTo(x - 12 * s, y + 8 * s); ctx.fill();
    ctx.fillStyle = '#eef2e6'; ctx.beginPath(); ctx.moveTo(x, y - 14 * s); ctx.lineTo(x + 4 * s, y - 7 * s); ctx.lineTo(x - 4 * s, y - 7 * s); ctx.fill(); }
  else if (t.kind === 'heath') { ctx.fillStyle = '#b48cc0'; ctx.beginPath(); ctx.arc(x, y, 5 * s, 0, 7); ctx.fill(); }
  else if (t.kind === 'wetland') { ctx.strokeStyle = '#3f8f6f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 4 * s, y); ctx.lineTo(x - 2 * s, y - 8 * s); ctx.moveTo(x, y); ctx.lineTo(x, y - 10 * s); ctx.moveTo(x + 4 * s, y); ctx.lineTo(x + 2 * s, y - 8 * s); ctx.stroke(); }
  else if (t.kind === 'desert') { if (s > 1.1) { ctx.strokeStyle = '#5f8a4a'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y - 9);
      ctx.moveTo(x, y - 1); ctx.lineTo(x - 5, y - 1); ctx.lineTo(x - 5, y - 6); ctx.moveTo(x, y - 3); ctx.lineTo(x + 5, y - 3); ctx.lineTo(x + 5, y - 8); ctx.stroke(); }
    else { ctx.strokeStyle = 'rgba(160,115,60,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y + 6 * s, 10 * s, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); } }
  else { ctx.fillStyle = '#3f7d44'; ctx.beginPath(); ctx.arc(x, y, 7 * s, 0, 7); ctx.fill(); }
}
function drawRunway() {
  const [x, y] = scr(RUNWAY.d, RUNWAY.l); if (!visible(y, 400)) return;
  ctx.fillStyle = '#b9bcb5'; ctx.fillRect(x - 70, y - RUNWAY.len - 30, 140, RUNWAY.len + 60);
  ctx.fillStyle = '#d0d2cc'; ctx.fillRect(x + 32, y - RUNWAY.len + 20, 34, RUNWAY.len - 50);
  ctx.fillStyle = '#3b3f44'; ctx.fillRect(x - RUNWAY.w / 2, y - RUNWAY.len, RUNWAY.w, RUNWAY.len);
  ctx.fillStyle = '#fff'; for (let i = 0; i < 6; i++) ctx.fillRect(x - RUNWAY.w / 2 + 3 + i * 3.6, y - 12, 2, 10);
  for (let yy = y - 22; yy > y - RUNWAY.len + 10; yy -= 16) ctx.fillRect(x - 1, yy - 7, 2, 8);
  ctx.fillRect(x - 9, y - 40, 4, 12); ctx.fillRect(x + 5, y - 40, 4, 12);
  ctx.strokeStyle = 'rgba(255,230,120,.9)'; ctx.setLineDash([4, 8]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x, y + 520); ctx.stroke(); ctx.setLineDash([]);
  label(RT.airport, x, y - RUNWAY.len - 40, 13, '#10243b', '800');
  drawLounge(x, y + LOUNGE_BEFORE);                              // on the centerline just before the runway: fly over it as you land
}
function drawLounge(x, y) {
  const L = G.lounge || {}, pulse = 1 + Math.sin(G.t * 4) * .07;
  if (L.got) { const k = G.t - (L.popT || 0); if (k < .9) { ctx.globalAlpha = 1 - k / .9; ctx.strokeStyle = LOUNGE.ring; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 24 + k * 90, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; } }
  else if (!L.done) { ctx.fillStyle = LOUNGE.glow; ctx.beginPath(); ctx.arc(x, y, 32 * pulse, 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x + 4, y + 26, 17, 4.5, 0, 0, 7); ctx.fill();
  if (L.done && !L.got) ctx.globalAlpha = .55;
  drawPhotoBadge(photo(LOUNGE.photo), x, y, 22, LOUNGE.ring);
  ctx.globalAlpha = 1;
  if (L.got) { ctx.fillStyle = '#16a34a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 16, y - 16, 9, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x + 11.5, y - 16); ctx.lineTo(x + 15, y - 12.5); ctx.lineTo(x + 20.5, y - 19.5); ctx.stroke(); }
  label('Altitude Lounge', x, y + 37, 12, LOUNGE.ink, '800', 'rgba(255,250,235,.92)');
  label('by JetCard · +' + LOUNGE.pts, x, y + 50, 10, '#1f2937', '700', 'rgba(255,255,255,.85)');
}
function drawCorridor() {
  const pts = []; for (let dy = -60; dy <= H + 60; dy += 12) { const d = G.d + (PLANE_Y() - dy); if (d > RUNWAY.d) continue; pts.push(scr(d, corridorL(d))); }
  if (pts.length < 2) return; ctx.setLineDash([10, 9]);
  for (const [c, w] of [['rgba(255,255,255,.7)', 5], ['rgba(31,111,235,.9)', 3]]) {
    ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
  ctx.setLineDash([]);
}
function drawPins() {
  for (const p of G.pins) {
    const [x, y] = scr(p.d, corridorL(p.d) + p.off); if (!visible(y, 60)) continue;
    if (p.got) { const k = G.t - (p.popT || 0); if (k < .6) { ctx.globalAlpha = 1 - k / .6; ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 18 + k * 60, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; } continue; }
    const bob = Math.sin(G.t * 3 + p.d) * 3;
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, y + 18, 12, 4, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#ff4d6d'; ctx.beginPath(); ctx.arc(x, y - 6 + bob, 19, Math.PI * .85, Math.PI * .15); ctx.lineTo(x, y + 16 + bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 6 + bob, 14, 0, 7); ctx.fill();
    ctx.font = '17px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.icon, x, y - 5 + bob); ctx.textBaseline = 'alphabetic';
    label(p.name, x, y - 32 + bob, 11, '#7a1030', '700');
  }
}
function drawStorms() {
  for (const s of G.storms) {
    const [x, y] = scr(s.d, s.curL ?? (corridorL(s.d) + s.off)); if (!visible(y, s.r + 40)) continue;
    const g = ctx.createRadialGradient(x, y, s.r * .2, x, y, s.r);
    g.addColorStop(0, 'rgba(60,60,85,.92)'); g.addColorStop(.7, 'rgba(85,85,110,.75)'); g.addColorStop(1, 'rgba(110,110,130,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s.r, 0, 7); ctx.fill();
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + G.t * .4; ctx.fillStyle = 'rgba(70,70,95,.55)'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * s.r * .5, y + Math.sin(a) * s.r * .45, s.r * .42, 0, 7); ctx.fill(); }
    if (Math.sin(G.t * 7 + s.ph * 3) > .86) { ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 6, y - 16); ctx.lineTo(x + 4, y - 2); ctx.lineTo(x - 3, y + 2); ctx.lineTo(x + 7, y + 18); ctx.stroke(); }
  }
}
function drawFlyovers() {
  for (const f of G.flyovers) {
    const [x, y] = scr(f.d, corridorL(f.d) + f.off); if (!visible(y, 90)) continue;
    if (f.got) { const k = G.t - (f.popT || 0); if (k < .8) { ctx.globalAlpha = 1 - k / .8; ctx.strokeStyle = f.ring; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, 26 + k * 80, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; } continue; }
    const pulse = 1 + Math.sin(G.t * 4 + f.f * 10) * .07;
    ctx.fillStyle = f.glow; ctx.beginPath(); ctx.arc(x, y, (f.r + 10) * pulse, 0, 7); ctx.fill();        // flyover zone
    ctx.setLineDash([5, 5]); ctx.strokeStyle = f.ring; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, f.r + 4, G.t, G.t + Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.beginPath(); ctx.ellipse(x + 5, y + 30, 19, 5, 0, 0, 7); ctx.fill();
    drawPhotoBadge(photo(f.photo), x, y, 24, f.ring);
    if (f.key === G.featured && !G.featDone) { ctx.fillStyle = '#fbbf24'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x - 18, y - 18, 11, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#78350f'; ctx.font = '900 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('×2', x - 18, y - 17.5); ctx.textBaseline = 'alphabetic'; }
    if (f.bull) { ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, f.bull, 0, 7); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(x, y, 2.4, 0, 7); ctx.fill(); }
    if (f.stars) { ctx.fillStyle = '#d4af37'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★★★★★', x, y - 30); }
    if (f.chip) {                                                // small blue "H" so the hospital reads at a glance
      const cx = x + 17, cy = y + 17; ctx.fillStyle = '#2563eb'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - 9, cy - 9, 18, 18, 4) : ctx.rect(cx - 9, cy - 9, 18, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = '900 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.chip, cx, cy + 1); ctx.textBaseline = 'alphabetic';
    }
    const lx = Math.max(52, Math.min(W - 52, x));                // keep labels on screen near the edges
    const up = f.stars ? 13 : 0, ny = f.labelAbove ? y - 47 - up : y + 41, sy = f.labelAbove ? y - 34 - up : y + 54;   // above the badge when it sits on a city
    label(f.name, lx, ny, 12, f.ink, '800', 'rgba(255,250,235,.92)');
    label(f.sub, lx, sy, 10, '#1f2937', '700', 'rgba(255,255,255,.85)');
  }
}
function drawIce() {
  for (const s of G.ices) {
    const [x, y] = scr(s.d, s.curL ?? (corridorL(s.d) + s.off)); if (!visible(y, s.r + 40)) continue;
    const g = ctx.createRadialGradient(x, y, s.r * .15, x, y, s.r);
    g.addColorStop(0, 'rgba(225,245,255,.95)'); g.addColorStop(.65, 'rgba(170,215,240,.8)'); g.addColorStop(1, 'rgba(170,215,240,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s.r, 0, 7); ctx.fill();
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + G.t * .3; ctx.fillStyle = 'rgba(200,232,250,.6)'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * s.r * .5, y + Math.sin(a) * s.r * .45, s.r * .4, 0, 7); ctx.fill(); }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 7; i++) {                               // spinning ice crystals
      const a = i * .9 + G.t * .8, rr = s.r * (.25 + (i % 3) * .2), cx = x + Math.cos(a) * rr, cy = y + Math.sin(a) * rr, k = 4 + (i % 2) * 2;
      for (let j = 0; j < 3; j++) { const b = j * Math.PI / 3 + G.t * 2; ctx.beginPath(); ctx.moveTo(cx - Math.cos(b) * k, cy - Math.sin(b) * k); ctx.lineTo(cx + Math.cos(b) * k, cy + Math.sin(b) * k); ctx.stroke(); }
    }
    label('ICE', x, y - s.r - 4, 11, '#0c4a6e', '800', 'rgba(235,248,255,.9)');
  }
}
function drawTornados() {
  const tname = (RT.wx && RT.wx.tornadoLabel) || 'TORNADO';
  for (const s of G.tornados) {
    const [x, y] = scr(s.d, s.curL ?? (corridorL(s.d) + s.off)); if (!visible(y, s.pull + 20)) continue;
    ctx.strokeStyle = 'rgba(120,90,60,.35)'; ctx.setLineDash([6, 8]); ctx.lineWidth = 2;    // pull zone
    ctx.beginPath(); ctx.arc(x, y, s.pull, G.t * .8, G.t * .8 + Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    const g = ctx.createRadialGradient(x, y, 4, x, y, 62); g.addColorStop(0, 'rgba(70,60,50,.85)'); g.addColorStop(1, 'rgba(140,120,95,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 62, 0, 7); ctx.fill();
    for (let k = 0; k < 3; k++) {                                // spiral arms
      ctx.strokeStyle = k === 0 ? 'rgba(60,50,40,.9)' : 'rgba(95,80,62,.75)'; ctx.lineWidth = 4 - k; ctx.beginPath();
      for (let r = 3; r < 56; r += 2) { const a = k * 2.09 - G.t * 7 + r * .12, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * .9; r === 3 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); }
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(80,60,40,.8)';                         // flying debris
    for (let i = 0; i < 10; i++) { const a = i * .63 - G.t * 5, rr = 30 + (i * 7) % 34; ctx.fillRect(x + Math.cos(a) * rr - 1.5, y + Math.sin(a) * rr * .9 - 1.5, 3, 3); }
    label(tname, x, y - 70, 11, '#7f1d1d', '800', 'rgba(255,235,220,.9)');
  }
}
function drawDrones() {
  for (const a of G.drones) {
    if (a.state !== 'live') continue;
    const [x, y] = scr(a.d, a.l); if (y < -40 || y > H + 40) continue;
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(x + 14, y + 18, 16, 6, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1f2937'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13); ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13); ctx.stroke();
    for (const [rx, ry] of [[-13, -13], [13, -13], [-13, 13], [13, 13]]) {          // spinning rotors
      ctx.fillStyle = 'rgba(148,163,184,.45)'; ctx.beginPath(); ctx.arc(x + rx, y + ry, 8, 0, 7); ctx.fill();
      const r = G.t * 40 + rx; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x + rx - Math.cos(r) * 8, y + ry - Math.sin(r) * 8); ctx.lineTo(x + rx + Math.cos(r) * 8, y + ry + Math.sin(r) * 8); ctx.stroke(); }
    ctx.fillStyle = '#374151'; ctx.fillRect(x - 7, y - 6, 14, 12);
    ctx.fillStyle = Math.sin(G.t * 10 + a.ph) > 0 ? '#ef4444' : '#7f1d1d'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
    label('DRONE', x, y - 26, 10, '#7f1d1d', '800', 'rgba(255,240,240,.88)');
  }
  for (const b of G.booms) {                                          // bump flash when a drone clips you
    const [x, y] = scr(b.d, b.l), k = (G.t - b.t) / .8, r = 24 * (.4 + k);
    ctx.globalAlpha = 1 - k; ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(x, y, r * .6, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
}
function drawTraffic() {
  const px = W / 2 + (corridorL(G.d) - G.camL) + G.off, py = PLANE_Y();
  for (const a of G.traffic) {
    if (a.state !== 'live' || (G.crash && G.crash.a === a)) continue;
    const [x, y] = scr(a.d, a.l);
    if (x < -10 || x > W + 10) {                       // off-screen: amber TCAS-style edge warning
      if (y < -40 || y > H + 40) continue;
      const ex = x < 0 ? 14 : W - 14, dir = x < 0 ? 1 : -1, blink = Math.sin(G.t * 14) > -.2;
      if (!blink) continue;
      ctx.fillStyle = a.danger ? '#ef4444' : '#fbbf24'; ctx.beginPath(); ctx.moveTo(ex - dir * 8, y - 12); ctx.lineTo(ex + dir * 6, y); ctx.lineTo(ex - dir * 8, y + 12); ctx.closePath(); ctx.fill();
      label(a.danger ? 'COLLISION!' : 'TRAFFIC', ex + dir * (a.danger ? 42 : 34), y - 2, 11, a.danger ? '#7f1d1d' : '#7c4a03', '800', a.danger ? 'rgba(255,225,225,.95)' : 'rgba(255,240,200,.9)');
      if (a.flight) label(a.flight.tag, ex + dir * 40, y + 12, 10, '#7c4a03', '800', 'rgba(255,240,200,.9)');
      continue;
    }
    const heading = Math.atan2(a.vlx, a.vd);           // nose direction (screen up = forward)
    ctx.save(); ctx.translate(x + 26, y + 30); ctx.rotate(heading); ctx.scale(.72, .72); ctx.fillStyle = 'rgba(0,0,0,.2)'; planePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(x, y); ctx.rotate(heading); ctx.scale(.8, .8);
    ctx.fillStyle = '#d7dbe1'; ctx.strokeStyle = '#3a3f47'; ctx.lineWidth = 1.4; planePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f97316'; ctx.fillRect(-2.2, -20, 4.4, 34);
    ctx.beginPath(); ctx.moveTo(-5, 24); ctx.lineTo(0, 15); ctx.lineTo(5, 24); ctx.closePath(); ctx.fill();
    ctx.restore();
    // TCAS symbol: amber circle = traffic advisory, red square = resolution advisory (too close)
    const dist = Math.hypot(x - px, y - py), sx = x + 30, sy = y - 26;
    if (dist < 80) { ctx.fillStyle = '#ef4444'; ctx.fillRect(sx - 7, sy - 7, 14, 14); }
    else if (dist < 190) { ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(sx, sy, 7, 0, 7); ctx.fill(); }
    else { ctx.strokeStyle = '#e5e7eb'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx, sy - 8); ctx.lineTo(sx + 7, sy); ctx.lineTo(sx, sy + 8); ctx.lineTo(sx - 7, sy); ctx.closePath(); ctx.stroke(); }
    if (a.flight) {                                              // flight tag: departure → arrival, like a radar data block
      ctx.font = '800 11px -apple-system, Segoe UI, Roboto, sans-serif'; const tw = ctx.measureText(a.flight.tag).width + 14;
      const tx = Math.max(tw / 2 + 4, Math.min(W - tw / 2 - 4, x)), ty = y + 34;
      ctx.fillStyle = 'rgba(15,23,42,.84)'; ctx.strokeStyle = 'rgba(251,191,36,.75)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(tx - tw / 2, ty - 9, tw, 18, 6) : ctx.rect(tx - tw / 2, ty - 9, tw, 18); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(a.flight.tag, tx, ty + .5); ctx.textBaseline = 'alphabetic';
    }
  }
}
function drawClouds(layer) {
  for (const c of G.clouds) { if ((c.s > 1.1) !== (layer === 'top')) continue;
    const y = ((c.y + G.d * c.v) % (H + 300)) - 150, x = W / 2 + c.x - (G.camL * c.v * .15) % 400;
    ctx.fillStyle = layer === 'top' ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.35)';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + (i - 1.5) * 18 * c.s, y + (i % 2) * 8 * c.s, 20 * c.s, 0, 7); ctx.fill(); } }
}
function planePath() {
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(5, -26, 5, -16); ctx.lineTo(5, -6); ctx.lineTo(34, 6); ctx.lineTo(34, 11); ctx.lineTo(5, 6); ctx.lineTo(4, 20);
  ctx.lineTo(13, 27); ctx.lineTo(13, 30); ctx.lineTo(0, 27); ctx.lineTo(-13, 30); ctx.lineTo(-13, 27); ctx.lineTo(-4, 20); ctx.lineTo(-5, 6); ctx.lineTo(-34, 11);
  ctx.lineTo(-34, 6); ctx.lineTo(-5, -6); ctx.lineTo(-5, -16); ctx.quadraticCurveTo(-5, -26, 0, -30); ctx.closePath();
}
function heroPath() {                         // the player's plane: a futuristic blended-wing airliner, nose up
  ctx.beginPath(); ctx.moveTo(0, -33);
  ctx.bezierCurveTo(6, -32, 9, -24, 10.5, -14); ctx.lineTo(35, 6); ctx.quadraticCurveTo(38.5, 8.5, 36.5, 11.5); ctx.lineTo(14, 11.5);
  ctx.quadraticCurveTo(12.5, 22, 7, 27.5); ctx.lineTo(0, 25); ctx.lineTo(-7, 27.5); ctx.quadraticCurveTo(-12.5, 22, -14, 11.5);
  ctx.lineTo(-36.5, 11.5); ctx.quadraticCurveTo(-38.5, 8.5, -35, 6); ctx.lineTo(-10.5, -14); ctx.bezierCurveTo(-9, -24, -6, -32, 0, -33); ctx.closePath();
}
function drawAfterburner(f) {                  // magma-colored flames out of both engines while boosting
  ctx.save();
  for (const sx of [-7, 7]) {
    const len = (58 + Math.random() * 22) * f, w = 8.5;
    const layers = [[len, w, ['rgba(140,10,0,0)', 'rgba(190,25,0,.9)', 'rgba(235,60,0,1)']],
                    [len * .72, w * .72, ['rgba(255,80,0,0)', 'rgba(255,120,10,.95)', 'rgba(255,175,30,1)']],
                    [len * .4, w * .42, ['rgba(255,220,90,0)', 'rgba(255,235,140,.95)', 'rgba(255,250,215,1)']]];
    for (const [L, Wd, c] of layers) {
      const g = ctx.createLinearGradient(0, 26 + L, 0, 25); g.addColorStop(0, c[0]); g.addColorStop(.55, c[1]); g.addColorStop(1, c[2]);
      const wob = (Math.random() - .5) * 2.2;
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(sx - Wd, 25);
      ctx.quadraticCurveTo(sx - Wd * 1.05, 25 + L * .45, sx + wob, 25 + L);
      ctx.quadraticCurveTo(sx + Wd * 1.05, 25 + L * .45, sx + Wd, 25); ctx.closePath(); ctx.fill();
    }
    for (let i = 0; i < 3; i++) { const t = Math.random(); ctx.fillStyle = `rgba(255,${150 + Math.random() * 80 | 0},40,${.8 * (1 - t)})`;   // sparks
      ctx.beginPath(); ctx.arc(sx + (Math.random() - .5) * 8, 30 + t * len * 1.2, 1.2 + Math.random() * 1.3, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}
function drawHero() {
  const body = ctx.createLinearGradient(-37, 0, 37, 0);
  body.addColorStop(0, '#c3cfdc'); body.addColorStop(.3, '#f3f7fc'); body.addColorStop(.5, '#ffffff'); body.addColorStop(.7, '#f3f7fc'); body.addColorStop(1, '#c3cfdc');
  ctx.fillStyle = body; ctx.strokeStyle = 'rgba(30,41,59,.55)'; ctx.lineWidth = 1; heroPath(); ctx.fill(); ctx.stroke();
  const lv = ctx.createLinearGradient(0, -14, 0, 10); lv.addColorStop(0, '#22d3ee'); lv.addColorStop(1, '#6366f1');   // leading-edge livery
  ctx.strokeStyle = lv; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(11.5, -11.5); ctx.lineTo(33.5, 7); ctx.moveTo(-11.5, -11.5); ctx.lineTo(-33.5, 7); ctx.stroke();
  ctx.fillStyle = 'rgba(99,102,241,.16)'; ctx.beginPath(); ctx.moveTo(14, 11.5); ctx.lineTo(31, 11.8); ctx.lineTo(28, 9); ctx.lineTo(15, 8.5); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, 11.5); ctx.lineTo(-31, 11.8); ctx.lineTo(-28, 9); ctx.lineTo(-15, 8.5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(0, -2, 1.8, 16, 0, 0, 7); ctx.fill();            // glossy spine
  ctx.fillStyle = 'rgba(30,58,138,.55)'; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * (4.4 + i * .35), -14 + i * 3.4, .75, 0, 7); ctx.fill(); }   // cabin windows
  const vz = ctx.createLinearGradient(0, -30, 0, -18); vz.addColorStop(0, '#0f172a'); vz.addColorStop(.55, '#1e3a8a'); vz.addColorStop(1, '#38bdf8');
  ctx.fillStyle = vz; ctx.beginPath(); ctx.moveTo(0, -30); ctx.bezierCurveTo(4.5, -29, 6, -24, 6, -20); ctx.quadraticCurveTo(0, -17.5, -6, -20);
  ctx.bezierCurveTo(-6, -24, -4.5, -29, 0, -30); ctx.fill();                                                                // wraparound visor
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-2.2, -26, 1.1, 2.4, -.4, 0, 7); ctx.fill();
  ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = 'rgba(30,41,59,.5)'; ctx.lineWidth = .9;
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 8, 14); ctx.lineTo(s * 12.5, 24); ctx.lineTo(s * 11, 26.5); ctx.lineTo(s * 7, 20); ctx.closePath(); ctx.fill(); ctx.stroke(); }   // twin canted fins
  for (const s of [-1, 1]) { const ex = s * 4.6, fl = 7 + Math.sin(G.t * 31 + s) * 1.6 + (G.state === 'fly' && !G.touchdown ? 3 : 0);    // rear engines + exhaust glow
    const gl = ctx.createLinearGradient(0, 22, 0, 22 + fl); gl.addColorStop(0, 'rgba(224,242,254,.95)'); gl.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(ex - 2.1, 22); ctx.lineTo(ex, 22 + fl); ctx.lineTo(ex + 2.1, 22); ctx.fill();
    ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.ellipse(ex, 15.5, 2.5, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.ellipse(ex, 9.4, 1.7, 1.1, 0, 0, 7); ctx.fill(); }
  ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(-36.6, 9.6, 1.7, 0, 7); ctx.fill();                                 // nav lights
  ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.arc(36.6, 9.6, 1.7, 0, 7); ctx.fill();
  if (Math.sin(G.t * 9) > .8) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 25.5, 2.4, 0, 7); ctx.fill(); }      // tail strobe
}
function drawPlane() {
  if (G.crash) {                                                  // fireball and smoke where the two planes met
    const k = Math.min(1, (G.t - G.crash.t0) / 2), [x, y] = scr(G.crash.d, G.crash.l);
    for (let i = 0; i < 9; i++) { const a = i * .7 + k * 2, r = (14 + i * 3) * (.5 + k);
      ctx.globalAlpha = .75 * (1 - k * .6); ctx.fillStyle = i % 3 ? 'rgba(60,60,66,.75)' : '#f97316';
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * .8, y + Math.sin(a) * r * .8 - k * 40, r * .7, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1 - k; ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(x, y, 30 * (1 - k * .5), 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    return;
  }
  const alt = altitudeFt() / 36000, turb = G.turb > 0 ? Math.sin(G.t * 40) * 14 * G.turb : 0;
  const x = W / 2 + (corridorL(G.d) - G.camL) + G.off + turb, y = PLANE_Y();
  const bank = Math.max(-.45, Math.min(.45, G.vOff / 700)), sc = .82 + alt * .28;
  if (G.onCourseOn && !G.touchdown && G.state === 'fly') { const oc = ctx.createRadialGradient(x, y, 18, x, y, 46);   // soft glow while on the airway
    oc.addColorStop(0, 'rgba(52,211,153,0)'); oc.addColorStop(.65, 'rgba(52,211,153,.22)'); oc.addColorStop(1, 'rgba(52,211,153,0)'); ctx.fillStyle = oc; ctx.beginPath(); ctx.arc(x, y, 46, 0, 7); ctx.fill(); }
  if (G.boostT > 0 && !G.touchdown) {                             // speed streaks and exhaust glow while boosting
    const f = Math.min(1, G.boostT / .4); ctx.save(); ctx.globalAlpha = f;
    const eg = ctx.createRadialGradient(x, y + 26, 2, x, y + 26, 30); eg.addColorStop(0, 'rgba(255,120,30,.7)'); eg.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(x, y + 26, 30, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(8,47,73,.9)'; ctx.shadowBlur = 4;
    for (let i = 0; i < 6; i++) { const ox = (i - 2.5) * 15, ph = (G.t * 3.4 + i * .37) % 1, y0 = y + 18 + ph * 72;
      ctx.globalAlpha = f * (1 - ph * .8); ctx.beginPath(); ctx.moveTo(x + ox, y0); ctx.lineTo(x + ox, y0 + 28); ctx.stroke(); }
    ctx.restore(); }
  ctx.save(); ctx.translate(x + 10 + alt * 34, y + 14 + alt * 40); ctx.rotate(bank * .3); ctx.scale(sc * .9, sc * .9); ctx.fillStyle = 'rgba(0,0,0,.22)'; heroPath(); ctx.fill(); ctx.restore();
  const spin = G.spinT > 0 ? (1 - G.spinT / .9) * Math.PI * 2 : 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(bank * .3 + spin); ctx.scale(sc * (1 - Math.abs(bank) * .25), sc);
  if (G.boostT > 0 && !G.touchdown) drawAfterburner(Math.min(1, G.boostT / .4));
  drawHero();
  if (G.iceT > 0) {                                              // frosted wings while iced
    ctx.globalAlpha = Math.min(1, G.iceT / 1.2) * .7; ctx.fillStyle = '#bfe6ff'; heroPath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; for (const [fx, fy] of [[-26, 7], [-18, 4], [20, 4], [27, 7], [-8, 22], [8, 22]]) { ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  if (G.iceT > 0) label('ICED · steering sluggish', x, y + 52, 11, '#0c4a6e', '800', 'rgba(235,248,255,.9)');
  else if (G.brake > .2 && !G.touchdown && G.state === 'fly') label('◀◀ SLOWING', x, y + 52, 11, '#7c2d12', '800', 'rgba(255,237,213,.92)');
}
function drawCompass() {
  const cx = W - 30, cy = H - 34; ctx.fillStyle = 'rgba(8,20,36,.75)'; ctx.beginPath(); ctx.arc(cx, cy, 19, 0, 7); ctx.fill();
  const nx = R[1], ny = -F[1], len = Math.hypot(nx, ny), ux = nx / len, uy = ny / len;
  ctx.lineWidth = 3; ctx.strokeStyle = '#ff6b6b'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + ux * 7, cy + uy * 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - ux * 9, cy - uy * 9); ctx.stroke();
  ctx.font = '700 10px sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('N', cx + ux * 13, cy + uy * 13); ctx.textBaseline = 'alphabetic';
}
function render() {
  ctx.save(); if (G.shake > 0) ctx.translate((Math.random() - .5) * 10 * G.shake, (Math.random() - .5) * 10 * G.shake);
  drawGround(); drawRunway(); drawCorridor(); drawClouds('low'); drawPins(); drawFlyovers(); drawStorms(); drawIce(); drawTornados(); drawTraffic(); drawDrones(); drawPlane(); drawClouds('top'); drawHint(); ctx.restore();
  const a = altitudeFt() / 36000; if (a > .05) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(180,215,245,${.35 * a})`); g.addColorStop(.25, 'rgba(180,215,245,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (G.iceT > 0) { const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .7);
    v.addColorStop(0, 'rgba(200,235,255,0)'); v.addColorStop(1, `rgba(200,235,255,${.45 * Math.min(1, G.iceT / 1.2)})`); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H); }
  drawCompass();
}

let DAY = Math.floor(Date.now() / 86400000), todayIdx = DAY % ROUTES.length, DAILY_BONUS = 500;
const streakNow = () => store.get('dailyDone', -9) >= DAY - 1 ? store.get('streak', 0) : 0;
const rankFor = s => s >= RANK_AT.expert ? 'Expert Test Pilot' : s >= RANK_AT.captain ? 'Captain' : s >= RANK_AT.first ? 'First Officer' : s >= RANK_AT.second ? 'Second Officer' : 'Cadet';
const routeLevel = r => { const b = store.get('best_' + r.id, 0); return b >= RANK_AT.captain ? 3 : b >= RANK_AT.second ? 2 : 1; };
const LOG_MAX = 300;
function wallet() { const w = store.get('wallet', null) || {}; w.bal = w.bal || {}; w.earned = w.earned || {}; w.fav = w.fav || {}; w.log = w.log || []; return w; }
function logFly(key, pts) {
  const w = wallet(); w.bal[key] = (w.bal[key] || 0) + pts; w.earned[key] = (w.earned[key] || 0) + pts;
  w.log.unshift({ t: Date.now(), k: key, p: pts, r: RT ? RT.from.code + '→' + RT.to.code : '' }); w.log = w.log.slice(0, LOG_MAX);
  store.set('wallet', w); send({ ev: 'points_earned', sponsor: key, pts, route: RT && RT.id });
}
/* ---------------- Cars on the roads ---------------- */
const CAR_COLORS = ['#ef4444', '#f8fafc', '#1f2937', '#2563eb', '#f59e0b', '#94a3b8', '#16a34a', '#b91c1c'];
let CARS = [];
function setupCars() {                          // a few cars per road, spread along it, some each direction
  CARS = [];
  ROADS.forEach((rd, ri) => {
    const seg = [], cum = [0];
    for (let i = 1; i < rd.length; i++) { const len = Math.hypot(rd[i][0] - rd[i - 1][0], rd[i][1] - rd[i - 1][1]); seg.push(len); cum.push(cum[i - 1] + len); }
    const total = cum[cum.length - 1]; if (total < 50) return;
    const n = Math.min(140, Math.max(4, Math.round(total / 85)));
    for (let k = 0; k < n; k++) CARS.push({ rd, cum, total, s: (k + Math.random() * .6) * total / n, dir: k % 2 ? 1 : -1,
      v: 26 + Math.random() * 22, lane: k % 2 ? 2.2 : -2.2, color: CAR_COLORS[(k * 3 + ri) % CAR_COLORS.length] });
  });
}
function carPos(c) {
  const { rd, cum } = c; let i = 1; while (i < cum.length - 1 && cum[i] < c.s) i++;
  const a = rd[i - 1], b = rd[i], t = (c.s - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1])];
}
function updateCars(dt) { for (const c of CARS) { c.s += c.v * c.dir * dt; if (c.s > c.total) c.s -= c.total; if (c.s < 0) c.s += c.total; } }
function drawCars() {
  for (const c of CARS) {
    const [d, l, ang] = carPos(c), [x0, y0] = scr(d, l); if (y0 < -20 || y0 > H + 20 || x0 < -20 || x0 > W + 20) continue;
    const sa = Math.atan2(-Math.sin(ang), Math.cos(ang)) + (c.dir < 0 ? Math.PI : 0);   // screen heading along the road
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(sa + Math.PI / 2); ctx.translate(c.lane, 0); ctx.scale(1.45, 1.45);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(-2.2, -4.4, 5.6, 10);
    ctx.fillStyle = c.color; ctx.strokeStyle = 'rgba(15,23,42,.6)'; ctx.lineWidth = .6; ctx.fillRect(-2.8, -5.2, 5.6, 10.4); ctx.strokeRect(-2.8, -5.2, 5.6, 10.4);
    ctx.fillStyle = 'rgba(30,58,138,.75)'; ctx.fillRect(-2.1, -3.4, 4.2, 2.4);            // windshield
    ctx.fillStyle = '#fef9c3'; ctx.fillRect(-2.4, -5.4, 1.2, .9); ctx.fillRect(1.2, -5.4, 1.2, .9);   // headlights
    ctx.restore();
  }
}
/* ---------------- Math questions ---------------- */
// NON-STOP EDITION: no questions pop up on any route, so the flight never stops for a quiz.
// Set NO_QUIZZES = false to bring the landmark and math questions back.
const MATH_SPOTS = [.27, .57, .44, .7];          // two of these per route, kept well away from the landmark question
function addMathQuizzes() {
  const land = QUIZZES.map(q => q.d), picked = [];
  for (const f of MATH_SPOTS) { const d = f * WORLD; if (picked.length < 2 && land.every(x => Math.abs(x - d) > 650) && picked.every(x => Math.abs(x - d) > 650)) picked.push(d); }
  for (const d of picked) QUIZZES.push({ math: true, d, sd: d + 160, sl: 0 });
  QUIZZES.sort((a, b) => a.d - b.d);
}
function mathQuestion() {                        // simple multiplication, new numbers every time
  const a = 3 + Math.floor(Math.random() * 10), b = 3 + Math.floor(Math.random() * 10), ans = a * b;
  const wrong = new Set(); for (const w of [a * (b + 1), (a + 1) * b, a * (b - 1), ans + 10, ans - 2]) if (w !== ans && w > 0 && wrong.size < 2) wrong.add(w);
  const options = [ans, ...wrong].map(String).sort(() => Math.random() - .5);
  return { title: '🧮 Math check!', text: `Quick, pilot! What is <b>${a} × ${b}</b>?`, options, answer: String(ans), explain: `<b>${a} × ${b} = ${ans}</b>`, art: null };
}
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
/* ---------------- TikTok interface: everything the web game does with HTML, drawn on the canvas ---------------- */
const FONT = '-apple-system, Segoe UI, Roboto, sans-serif';
const HUD_H = 62, HUD_FADE = BAR.y + HUD_H + 8;   // map labels fade out under the score bar
const INK = '#0f172a', MUTED = '#64748b', BLUE = '#1f6feb', TONE = { good: '#15803d', info: '#1e3a8a', bad: '#b91c1c' };
let screen = 'menu', routeIdx = todayIdx, last = null;
let buttons = [], pressed = null, drag = null, concert = null, result = null;
const keys = tt.keys || {};                       // the shared flight code also reads a keyboard; only the itch.io page (itch/) has one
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
  cls = cls.split(' ')[0];                        // 'good has-photo' is a web style; only the color matters here
  const item = { cls, ms: ms / 1000, title: plain(html.replace(/<small>[\s\S]*?<\/small>/, '')), sub: small ? plain(small[1]) : '', img: img && { src: img[1], ring: img[2] } };
  if (cls === 'bad') { TQ.queue = TQ.queue.filter(q => q.cls !== 'bad'); TQ.queue.unshift(item); TQ.cur = null; return; }
  TQ.queue.push(item);
  while (TQ.queue.length > 3) { const i = TQ.queue.findIndex(q => q.cls === 'info'); TQ.queue.splice(i < 0 ? 0 : i, 1); }
}
function drawToast(dt) {
  if (!TQ.cur && TQ.queue.length) { TQ.cur = TQ.queue.shift(); TQ.cur.t = 0; }
  const c = TQ.cur; if (!c) return;
  c.t += dt; const life = TQ.queue.length ? Math.min(c.ms, 1.3) : c.ms;
  if (c.t > life + .2) { TQ.cur = null; return; }
  const w = Math.min(W - 24, 350), tx = c.img ? 58 : 14, a = wrapText(c.title, w - tx - 14, 14, '700'), b = c.sub ? wrapText(c.sub, w - tx - 14, 11.5) : [];
  const h = Math.max(c.img ? 52 : 0, 18 + a.length * 18 + b.length * 15), x = (W - w) / 2, y = Math.max(BAR.y + HUD_H + 8, SAFE.top);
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
  const { x, y, w } = BAR;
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
  drawChestChip(12, yy - 56);
  if (G.t < 6) drawControls(SAFE.bottom - 128);
}
function soundButton(x, y, w, h) { textButton('sound', muted ? 'Sound: off' : 'Sound: on', x, y, w, h, () => { muted = !muted; store.set('muted', muted); if (!muted) sfx('pin'); }); }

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
  const small = SAFE.bottom - SAFE.top < 565, top = small ? SAFE.top + 8 : Math.max(SAFE.top + 20, (SAFE.top + SAFE.bottom) / 2 - 270);
  text('Aerostart', cx, top + 30, 46, '#fff', '900');
  if (!small) text('Collect pins, dodge storms, nail the landing', cx, top + 66, 14, '#e2e8f0', '600', 'center', w);
  const y = top + (small ? 66 : 96), h = small ? 346 : 372;
  box(x, y, w, h, 22, '#fff');
  text(today ? (done ? "TODAY'S FLIGHT · DONE" : `TODAY'S FLIGHT · +${DAILY_BONUS}`) : `ROUTE ${routeIdx + 1} OF ${ROUTES.length}`, cx, y + 24, 11.5, today ? '#b45309' : MUTED, '800');
  text(`${r.from.code} → ${r.to.code}`, cx, y + 62, 34, INK, '900'); text(`${r.from.city} → ${r.to.city}`, cx, y + 94, 14, MUTED, '600', 'center', w - 100);
  arrow('prev', x + 28, y + 68, -1); arrow('next', x + w - 28, y + 68, 1);
  text(`Level ${routeLevel(r)}   ·   Best ${num(store.get('best_' + r.id, 0))}`, cx, y + 124, 14, INK, '700');
  button('fly', x + 20, y + 146, w - 40, 56, () => store.get('lessonSeen', 0) >= LESSON_VERSION ? tryFly() : startLesson(), () => {
    box(x + 20, y + 146, w - 40, 56, 14, BLUE); text(freeLeft() ? 'Fly' : 'Get more flights', cx, y + 166, 19, '#fff', '900'); text(flightsLabel(), cx, y + 187, 12.5, '#dbeafe', '700', 'center', w - 56); });
  textButton('school', 'How to fly', x + 20, y + 214, (w - 50) / 2, 44, startLesson);
  soundButton(x + 30 + (w - 50) / 2, y + 214, (w - 50) / 2, 44);
  chestRow(x + 14, y + 270, w - 28);
  const st = streakNow(), n = store.get('flights', 0);
  if (!small) text(n ? `${bank ? `${num(bank)} points to spend` : `${n} flight${n === 1 ? '' : 's'} flown`}${st ? ` · ${st}-day streak` : ''}` : 'Your first flight starts with a short lesson', cx, y + 353, 12.5, MUTED);
  [tt.openLink ? 'Sponsors and rewards are fictional.' : 'Game demo. Sponsors and rewards are fictional.', 'Contains flashing lights.'].forEach((l, i) => text(l, cx, y + h + 24 + i * 17, 11.5, '#e2e8f0'));
  if (tt.openLink) {                              // only in the Android app and on itch.io: developer name and legal links
    const ly = y + h + 24 + 34; text('Developed by BridgeWatch Studios LC', cx, ly, 11.5, '#e2e8f0');
    [['privacy_01.html', 'Privacy Policy', -58], ['terms_01.html', 'Terms of Service', 58]].forEach(([page, s, dx]) => button(page, cx + dx - 56, ly + 8, 112, 32, () => tt.openLink(page), () => text(s, cx + dx, ly + 23, 12.5, '#7dd3fc', '700')));
  }
}

/* ---- Flight ---- */
function startFlight() {
  const r = ROUTES[routeIdx]; toastClear(); concert = null; result = null; drag = null;
  setupRoute(r); newGame(routeLevel(r)); G.state = 'fly'; screen = 'fly';
  const kinds = [...new Set(G.flyovers.map(f => f.key))]; G.featured = kinds[(store.get('flights', 0) + routeIdx) % kinds.length];   // one featured sponsor per flight
  const fs = G.flyovers.find(f => f.key === G.featured);
  engine(true); track('flight_start', { route: r.id, level: G.level });
  toast(`Cleared for takeoff · ${r.from.code} → ${r.to.code} · Level ${G.level}`, 'info', 1800);
  G.featToast = () => toast(`<img src="${fs.photo}" style="border-color:${fs.ring}">⭐ Featured sponsor: ${fs.name}<small>Double points on your first flyover (look for ×2)</small>`, 'good', 2400);
  G.featToast();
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
    ['Sponsor flyovers', `${G.flyGot} (+${num(G.flyPts)})`], ['Into your chest', `+${num(flownOver().pts)}`], ['Storms hit', String(G.stormHits + G.iceHits + G.tornadoHits)], ['Best on this route', num(result.best)]];
  const gap = Math.max(20, Math.min(27, (SAFE.bottom - SAFE.top - 328 - notes.length * 17) / rows.length));   // closer rows on small phones
  const h = 176 + rows.length * gap + notes.length * 17 + 144, y = Math.max(SAFE.top + 4, (SAFE.top + SAFE.bottom - h) / 2);
  box(x, y, w, h, 22, '#fff');
  text(`${RT.from.code} → ${RT.to.code}`, cx, y + 26, 14, MUTED, '800');
  text(G.crash ? 'Mid-air collision' : 'Flight complete', cx, y + 54, 22, G.crash ? TONE.bad : INK, '900');
  text(num(G.score), cx, y + 98, 48, BLUE, '900');
  text(result.isBest ? `${result.rank} · New best!` : result.rank, cx, y + 136, 15, INK, '800');
  let ty = y + 172;
  for (const [k, v] of rows) { text(k, x + 20, ty, 14, MUTED, '600', 'left'); text(v, x + w - 20, ty, 14, INK, '800', 'right'); ty += gap; }
  for (const l of notes) { text(l, cx, ty, 12.5, '#b45309', '700'); ty += 17; }
  text(flightsLabel(), cx, y + h - 132, 12.5, MUTED, '700');
  textButton('again', freeLeft() ? 'Fly again' : 'Get more flights', x + 20, y + h - 118, w - 40, 54, tryFly, true);
  textButton('routes', 'Choose a route', x + 20, y + h - 56, w - 40, 44, showMenu);
}

/* ---- Touch ---- */
const inside = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
const hit = (x, y) => buttons.find(b => inside(b, x, y));
tt.onTouchStart(e => {
  for (const t of e.changedTouches || e.touches) {
    const b = hit(t.clientX, t.clientY); if (b) { pressed = b.name; continue; }
    if ((screen !== 'fly' && screen !== 'lesson') || G.state !== 'fly') continue;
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
  if (screen !== 'fly' && screen !== 'pause' && DAY !== dayNow()) newDay();
  if ((screen === 'fly' || screen === 'lesson') && G.state === 'fly') { const flying = screen === 'fly'; update(dt); if (flying) fillChest(); }
  else if (screen === 'menu') { G.t += dt; G.d = (G.d + dt * 25) % 900; G.camL = corridorL(G.d); }   // gentle drift behind the menu
  buttons = [];
  render();
  if (screen === 'menu') drawMenu();
  else if (screen === 'end') drawEnd();
  else if (screen === 'lesson') drawLesson(dt);
  else if (screen === 'ready') drawReady();
  else if (screen === 'chest') drawChest(dt);
  else if (screen === 'out') drawOut();
  else { drawHud(); drawToast(screen === 'fly' ? dt : 0);
    if (screen === 'pause') { buttons = []; drawPause(); } else if (concert) { buttons = []; drawConcert(dt); } }
  music(!hidden && screen === 'fly' && G.state === 'fly' && !G.crash);
  requestAnimationFrame(frame);
}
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
  if (skipped) tryFly(); else { screen = 'ready'; drag = null; engine(false); }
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
  textButton('start', 'Start flying', x + 20, y + h - 70, w - 40, 56, () => { if (tryFly()) G.coach = true; }, true);
}
/* ---------------- Start ---------------- */
showMenu();
requestAnimationFrame(now => { frame(now); try { tt.reportScene({ sceneId: 9999 }); } catch (e) {} });   // tells TikTok the game is ready to play
})();
