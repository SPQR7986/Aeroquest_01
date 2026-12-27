// Builds the TikTok mini game package in tiktok/package/ from two sources:
//   - the flight itself (routes, scoring, weather, traffic, drawing) is copied out of ../index.html,
//     so the web game and the TikTok game always fly the same;
//   - everything TikTok does differently (screen, touch, storage, sound, menus) is in tiktok/src/.
// Run: node tiktok/build.mjs   (needs only Node, no packages to install)
import { readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..'), OUT = join(HERE, 'package');
const CLIENT_KEY = process.env.TIKTOK_CLIENT_KEY || 'mgqzb1lor5vuulwf';   // Aerostart's public app id, not the client secret

const lines = readFileSync(join(ROOT, 'index.html'), 'utf8').split('\n');
const fail = msg => { throw new Error(`tiktok/build.mjs: ${msg}`); };

/* ---- Read sections of index.html ---- */
function section(title) {                       // lines from "/* ------- title" up to the next section heading
  const start = lines.findIndex(l => l.startsWith(`/* ---------------- ${title}`));
  if (start < 0) fail(`section "${title}" is no longer in index.html`);
  let end = start + 1; while (end < lines.length && !/^\/\* -{10,} /.test(lines[end])) end++;
  return lines.slice(start, end);
}
function chunks(src) {                          // split into top-level statements; each one starts in column 0
  const out = [];
  for (const line of src) {
    const m = /^(?:const|let|(?:async )?function) (\w+)/.exec(line), starts = /^[^\s})\]]/.test(line);
    if (starts || !out.length) out.push({ name: m && m[1], text: line }); else out[out.length - 1].text += '\n' + line;
  }
  return out;
}
function omit(src, names) {                     // everything except the named statements (tiktok/src has its own version)
  const all = chunks(src);
  for (const n of names) if (!all.some(c => c.name === n)) fail(`"${n}" is no longer in its section of index.html`);
  return all.filter(c => !names.includes(c.name)).map(c => c.text).join('\n');
}
function pick(src, names) {                     // only the named statements
  const all = chunks(src);
  return names.map(n => (all.find(c => c.name === n) || fail(`"${n}" is no longer in its section of index.html`)).text).join('\n');
}

/* ---- The shared flight code ---- */
const routesAt = lines.findIndex(l => l.includes('ROUTES — everything route-specific lives here'));
const storageAt = lines.findIndex(l => l.startsWith('/* ---------------- Storage'));
if (routesAt < 0 || storageAt < routesAt) fail('the ROUTES block is no longer in index.html');
const data = lines.slice(routesAt - 1, storageAt);

const sound = omit(section('Sound'), ['audio']);
const music = section('Lo-fi soundtrack').filter(l => !l.startsWith('setInterval(() => music('));   // src/ui.js starts and stops it
const shared = [
  omit(data, ['photo', 'CITY_IMG', 'cityPhoto', 'whenCityPhotos']),
  section('Route setup').join('\n'),
  section('Game state').join('\n'),
  pick(section('Input'), ['BOOST', 'lastTap', 'BRAKE', 'planeScreen', 'onPlaneAt', 'checkDoubleTap', 'boost', 'clampOff']),
  sound,
  music.join('\n'),
  omit(section('Analytics'), ['ANALYTICS_URL', 'send']),
  section('Update').join('\n'),
  omit(section('Flight school'), ['TUT_STEPS', 'tutForce', 'showTutStep', 'endTutorial', 'updateTutorial', 'drawFingerprint', 'drawHint', 'drawBoostHint', 'updateHud']),
  omit(section('Drawing'), ['HUD_FADE', 'drawPhotoBadge']),
  pick(section('Menus'), ['DAY', 'streakNow', 'rankFor', 'routeLevel']).replace('const DAY =', 'let DAY ='),   // src/daily.js moves it on at midnight
  pick(section('Flyover Log'), ['LOG_MAX', 'wallet', 'logFly']),
  section('Cars on the roads').join('\n'),
  section('Math questions').join('\n'),
].join('\n');

/* ---- Assemble game.js ---- */
const photos = [...new Set([...shared.matchAll(/PX\['([\w-]+\.jpg)'\]/g)].map(m => m[1]))];
if (!photos.length) fail('no sponsor photos found');
const src = f => readFileSync(join(HERE, 'src', f), 'utf8').trimEnd();
const game = `// Built by tiktok/build.mjs. Do not edit: change index.html or tiktok/src/ and build again.
(() => {
'use strict';
${src('platform.js')}
const PX = ${JSON.stringify(Object.fromEntries(photos.map(p => [p, 'images/' + p])))};
${shared}
${src('daily.js')}
${src('ui.js')}
${src('lesson.js')}
${src('main.js')}
})();
`;
// TikTok's runtime is not a browser: stop here if anything browser-only slipped in from index.html.
const code = game.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const banned = code.match(/\b(?:document|window|navigator|localStorage|sessionStorage|location)\s*[.[]|\beval\(|\bnew (?:Function|Image)\b|\bfetch\(|\$\('/g);
if (banned) fail(`browser-only code in the package: ${[...new Set(banned)].join(', ')}`);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(join(OUT, 'images'), { recursive: true });
writeFileSync(join(OUT, 'game.js'), game);
writeFileSync(join(OUT, 'game.json'), JSON.stringify({ deviceOrientation: 'portrait' }, null, 2) + '\n');
writeFileSync(join(OUT, 'project.config.json'), JSON.stringify({ projectname: 'Aerostart', appid: CLIENT_KEY, setting: { es6: true, minified: false } }, null, 2) + '\n');
for (const p of photos) copyFileSync(join(ROOT, p), join(OUT, 'images', p));
console.log(`Built tiktok/package: game.js ${(Buffer.byteLength(game) / 1024).toFixed(0)} KB, ${photos.length} photos`);
