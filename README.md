# Aerostart Non-Stop edition

This is the **no-questions** version of Aerostart. It's the same game (all 7 routes, hotels, sponsors, concerts, car rentals, traffic, drones, lo-fi music, accounts), but **no landmark or math questions pop up on any route**, so the flight never stops for a quiz.

- One switch controls it: `NO_QUIZZES = true` near the top of index.html. Set it to `false` to bring the questions back.
- **Rank targets are lower** than the quiz edition (Expert test pilot 4,800 · Captain 3,300 · First Officer 2,400 · Second Officer 1,600), because quiz points are gone.
- **Scores are saved separately** from the quiz edition (storage prefix `aqns_`), so the two versions can live on the same website without mixing scores.
- Deploy it as its **own GitHub repo / Vercel project** (e.g. `Aeroquest_nonstop`) so you can compare the two versions side by side.

---

# Aerostart: put it online for free

This folder is the whole web app. There's no server, no database and nothing to install.

| File | What it does |
|---|---|
| `index.html` | The game (all routes, graphics and logic) |
| `manifest.webmanifest` | Lets phones "Add to Home Screen" like a real app |
| `sw.js` | Makes the game open even with no signal |
| `icon-192.png`, `icon-512.png` | Home-screen icons |
| `copperhead.jpg` | Real snake photo for the LAX → LAS pop-up (CDC photo, public domain, free to use) |
| `cities.js` | City photos for the end-of-flight score card |
| `flyover-*.jpg` | Photos used as flyover icons (credits below) |

## Option A: Netlify Drop (easiest, about 2 minutes, free)
1. Unzip `aeroquest-usa.zip` on your computer.
2. Go to **app.netlify.com/drop** and drag the **unzipped folder** onto the page.
3. You get a link like `https://something.netlify.app`. Open it on your phone.
4. Make a free Netlify account to keep the site and rename the link (Site settings → Change site name), e.g. `aeroquest-usa.netlify.app`.

## Option B: Vercel (where your other prototype lives)
1. Make a free GitHub account, create a new repository, and upload these files (Add file → Upload files).
2. On vercel.com → Add New → Project → import that repository → Deploy. Use the default settings, with no framework.
3. Every time you upload a changed `index.html` to GitHub, Vercel updates the site automatically.

## Install it on a phone
- **iPhone:** open the link in Safari → Share → *Add to Home Screen*.
- **Android:** open the link in Chrome → ⋮ menu → *Install app* / *Add to Home screen*.

## Easy edits (no coding knowledge needed)
Open `index.html` in any text editor and find `const ROUTES = [`. Each route is one block:
- **Sponsors:** change `name`, `icon` (any emoji) and `reward` in the `pins:` list.
- **Quizzes:** each route has a `quizzes:` list. Change `text`, `options` and `answer` (the answer must match one option exactly). `explain` (optional) shows a fact after the player answers. `art: 'photo'` with `photo: 'file.jpg'` shows a picture; put the image file in this folder. Only use photos you're allowed to use (your own, public domain, or licensed), and credit them in `photoCredit`.
- **New route:** copy a whole route block, then change the airport codes, coordinates (from Google Maps: right-click → copy coordinates), cities, quiz and sponsors.

The sponsors in this version are invented demos. Replace them with real businesses only once they have agreed to it.

## Testing with players
Each phone remembers its own flight count and best scores. When you test with 50–100 people, ask them two things: how many times did you fly, and would you send it to a friend?

## Photos used (all free to use)
| File | What it is | Source / license |
|---|---|---|
| `flyover-hotel.jpg` | Hotel bed, Skyline Suites flyover | "Bed in hotel room 2" by Kurt Kaiser, Wikimedia Commons, CC0 |
| `flyover-gas.jpg` | Fuel nozzles, Mesa Fuel flyover | "Gas pump in Lannion" by Syced, Wikimedia Commons, CC0 |
| `flyover-golf.jpg` | Golf ball on tee, Birdie Bay Golf flyover | "Golf ball on tee" by Stefanschenkon, Wikimedia Commons, CC0 |
| `ardennes.jpg` | Ardennes forest, Paris → Warsaw quiz | "Montmeillant (Ardennes) en Grande forêt" by Havang(nl), Wikimedia Commons, CC0 |
| `flyover-hospital.jpg` | Hospital from the air, Lumen Ridge Medical Center flyover | "Skånes universitetssjukhus i Lund – flygbild" by David Castor, Wikimedia Commons, CC0 |
| `flyover-cruise.jpg` | Modern cruise ship, Azure Wake Cruises flyover | "Koper" by MAILAI (via Pixabay), Wikimedia Commons, CC0 (cruise line logos retouched out) |
| `flyover-lobster.jpg` | Cooked Maine lobster, Tidepool Lobster House flyover | "Lobster, boiled - Massachusetts" by Daderot, Wikimedia Commons, CC0 |
| `flyover-burger.jpg` | Burger, Orbit Grill Burgers flyover | "Hamburger (black bg)", photo by Len Rizzi for the U.S. National Cancer Institute, Wikimedia Commons, public domain |
| `flyover-lounge.jpg` | Red lounge seating, Altitude Lounge by JetCard | "Seating, Sunken Lounge, TWA Flight Center" by w_lemay, Wikimedia Commons, CC0 |
| `flyover-concert.jpg` | Concert stage badge (LAX → LAS) | Drawn for this project (no photo, no real people) |
| `flyover-rental.jpg` | Mileway Car Rental badge | Drawn for this project |
| `copperhead.jpg` | Copperhead, LAX → LAS quiz | CDC Public Health Image Library, public domain |

### City photos on the score card (stored inside `cities.js`)
| Airport | City photo | Source / license (all Wikimedia Commons) |
|---|---|---|
| JFK | New York, Lower Manhattan from the harbor | "New York and Jersey City Skyline Panorama" by Pierre Blaché, CC0 |
| MIA | Miami skyline and Biscayne Bay | "Miami Skyline 09" by eismannhans (via Pixabay), CC0 |
| LAX | Downtown Los Angeles | "Downtown Los Angeles Financial District skyline from a rooftop" by Z3lvs, CC0 |
| LAS | Welcome to Fabulous Las Vegas sign | "2012.10.05.175945 Welcome sign Las Vegas Nevada" by Hermann Luyken, CC0 |
| ORD | Chicago skyline from Lake Michigan | "Chicago skyline (215488049)" by Christian Stankevitz, CC0 |
| DEN | Denver skyline and the Rockies | "Denver Downtown Aerial, December 2025" by Spicypepper999, CC0 |
| ATL | Downtown Atlanta | "Atlanta Downtown July 2010" by Arashboz, CC0 |
| MCO | Lake Eola fountain, Orlando | "High-rises in Orlando from Lake Eola Park (May 2023) - 2" by Benoît Prieur, CC0 |
| HNL | Waikiki from Diamond Head | "View of Waikiki from Diamond Head" by Jokazoo, CC0 |
| OGG | Keanae coast on the Road to Hana, Maui | "Keanae Road to Hana. Maui." by Bernard Spragg. NZ, CC0 |
| CDG | Eiffel Tower over Paris (daytime) | "Paris skyline quality image Tour Eiffel" by falconp4 (via Pixabay), CC0 |
| WAW | Royal Castle and Sigismund's Column, Warsaw | "Poland. Warsaw. Old Town 010" by Albert Jankowski, CC0 |

CC0 and public domain mean no permission or credit is legally required. The credits are listed here as good practice.

## Flyover bonuses
The sponsor photos are also built into `index.html` (the `PX` list near the top of the script, 160 px each), so every flyover circle shows its picture even when `index.html` is opened on its own. The `flyover-*.jpg` files stay in the folder for the offline cache and for editing.

**Skyline Suites hotels (+400 each) sit on real cities** the airway passes over: big cities first (Omaha, St. Louis, Frankfurt, Atlantic City...), then smaller real towns, up to 5 per route. The hotel's name shows above the badge and the city's name below it. A city only counts if the plane can reach it from the airway, so cities far off the route (Washington, Charleston) don't get one. Where a hotel lands on a pin, the gas station or the golf course, those step aside. Change the limits in `HOTEL_MAX`, `HOTEL_REACH` and `HOTEL_GAP`, or add towns to a route's `cities` list.
Each route also has one Mesa Fuel (+350) and one Birdie Bay Golf (+300, or +700 for a bullseye), plus +500 for hitting a hotel, the gas station and the golf course in one flight.
The New York → Miami route also has the **Lumen Ridge Medical Center** hospital flyover (+500), pinned to West Palm Beach on the final approach. Route-only flyovers live in that route's `flyovers:` list and use real map coordinates (`lat`, `lng`).
Edit `FLYOVER_DEFS` in `index.html` to change names, points, rewards or positions (`f` = how far into the flight, `off` = how far left/right of the airway). To add or remove a hotel, add or delete a `{ ...HOTEL, f: .., off: .. }` line.
Out at sea, the old hotel spots that fall on water are **Azure Wake Cruises** cruise ships (+400) instead.
**Restaurants.** The game finds restaurant spots on every route by itself. **Tidepool Lobster House** (+350, cooked Maine lobster icon) sits on land right at the shoreline, so it shows up on the coastal routes (New York → Miami and Honolulu → Maui). **Orbit Grill Burgers** (+250) sits inland, away from any water, so the inland routes get three of them. A route has up to 4 restaurants, they keep clear of the other badges, and the same route always gets the same spots. Change names, points or rewards in `LOBSTER` and `BURGER` in `index.html`; `RESTO_MAX` sets how many appear.
**Altitude Lounge by JetCard** (+300) sits on the extended centerline just in front of the runway at every destination airport, so the plane flies right over it while landing. Stay lined up with the centerline to collect it. Edit it in `LOUNGE`; `LOUNGE_BEFORE` sets how far before the runway it sits.

**Start page:** night sky with twinkling stars, a city skyline with lit windows and a small plane crossing overhead; three tiles (✈️ Steer · 🎁 Collect · 🛬 Land); a scrolling ticker of all routes; and, for returning players, a "Welcome back! Best flight …" badge. Short phones get a compact layout, and the stars continue past the game on wide screens.

**Email page timing:** the "Get your pilot wings" email page no longer appears before the first flight. It shows about 1.7 seconds after a flight ends (titled "Nice flight! N points") until the player gives an email or skips twice. The "Add email" note on the score card is still there.

**Back / Forward buttons:** a ‹ Back / Forward › bar sits at the bottom of every page before and after a flight (start page, email page, route menu, score card, rewards, scoreboard, trips, sponsor view, disclaimer). It works like a browser's back and forward buttons, greys out when there's nowhere to go, and hides during a flight (the Exit button is there instead). On a computer, Alt + ← / → do the same. A score card stays reachable until you go back to the route menu, which starts a fresh game. Code: `NAV`, `navGo()`, `navShow()`.

**Menu title plane:** on the route menu, a small plane flies in from the left along the "Aerostart" title line and stops just after the word, inside the blue card. It replays each time the menu appears (`flyMenuPlane()`; motion is skipped for players who turn on reduced motion).

**Lo-fi soundtrack:** made in code with the Web Audio API (no music files, so nothing to license and nothing extra to download). Mellow keys, bass, swung drums and vinyl crackle at 74 BPM; each route gets one of three chord progressions. It plays only while flying and fades out for pop-ups, the exit question, crashes and landing. Players can switch it with the **🎵 Lo-fi on/off** button next to Exit (remembered on the device); the 🔊 mute button silences it too. Tune it in `LOFI` (tempo, volume, chords).

**Pilot account (log in / register):** the **👤 Log in / Register** button sits next to **← Back to score card** (rewards panel) and **← Back to routes / score card** (scoreboard). Players can register (email, optional callsign, password of 8+ characters), log in, log out, and see their flight totals. Once signed in, the button shows their callsign.
- **Right now it runs in demo mode:** accounts live on that one device, and passwords are stored only as a salted PBKDF2 hash, never as plain text. "Forgot password" says reset emails need the server.
- **To make accounts work across phones,** set `AUTH_URL` near the bottom of index.html to a sign-in endpoint (Supabase Auth or Firebase Auth are the easy choices). It receives POSTed JSON `{ action: 'register' | 'login' | 'reset', email, password, callsign, optin }` and should answer `{ ok: true, callsign, token }` or `{ ok: false, error: 'message' }`. Passwords must only ever travel over https to your server.
- New registrations are also sent to `EMAIL_URL` if you've set it, so they land in the same sign-up list as the email page.

**Mileway Car Rental (+300, every route):** up to two rental centers per flight. They go on towns the airway passes that don't already have a Skyline Suites hotel; if there aren't enough clear towns, they sit on dry land beside the airway around 30% and 62% of the flight (`rentalSpots()`, `RENTAL`, `RENTAL_MAX`). Island and coastal routes may get only one.

**Exit button:** bottom-left during a flight. It pauses the plane and asks "Exit this flight?" (Keep flying / Exit game). Exiting returns to the route menu, doesn't save the score, and logs a `quit` event with route, progress and score.

**Concerts (LAX → LAS only, +500 each):** two stage badges, *Nova Rae* (about 21% of the way) and *Rio Blaze* (about 61%). Fly over one and a mid-size concert poster pops up; the flight pauses until the player taps **Keep flying**, the X, or 3.6 seconds pass. They live in the `flyovers:` list of the `lax-las` route (placed by `f` = share of the flight and `off` = pixels left/right of the airway). Change the act, colors, venue or reward in each `popup` entry. Both acts are fictional; use a real artist's name or image only with a signed license from the artist's team.
The names "Skyline Suites", "86", "Birdie Bay Golf", "Lumen Ridge Medical Center", "Azure Wake Cruises", "Tidepool Lobster House", "Orbit Grill Burgers", "Altitude Lounge by JetCard", "Mileway Car Rental", "Nova Rae" and "Rio Blaze" are placeholders. Replace them with your own names or real sponsors who have signed on.

## Drones
Drones come in ahead of you on the left or right and drift toward your plane. Steer around them: −250 if one clips you, +50 for a close dodge. Change them in `DRONE` and `DRONE_DEFS` in `index.html`.

## Start page
The game opens on a start page: a blue sky banner with the airplane flying a JFK → MIA route, the Aerostart name, one line about the game and a big blue **Start** button that leads to the route list. In the investor demo it appears after "Choose a route & play". The banner's plane is drawn in the page (an SVG) to match the in-game plane.

## Cars, math questions and disclaimer
- **Cars** drive both ways along the highways on every map (`setupCars()`); there are more of them on longer roads.
- **Math questions:** besides the landmark question, every flight asks two quick multiplication questions ("What is 7 × 7?") with new numbers each time. They pay the same as other questions (+500, +200 for a fast answer). Positions are in `MATH_SPOTS`.
- **Disclaimer & terms** opens from the start page, the pilot sign-up page and the route menu. It covers: demo status, not for real navigation, fictional brands, rewards with no value, quiz accuracy, a flashing-lights health warning, data/privacy, photo credits, no warranty and contact. Set `CONTACT_EMAIL` in `index.html` before launch.
- **Before a public launch** you still need: a lawyer's review of the disclaimer; a full privacy policy and terms of service (required by app stores, TikTok and Facebook); a real contact email; a trademark check of every sponsor name (or real sponsor contracts); age rules (under-13 handling for COPPA, and GDPR consent if you have European players); a business entity to own the game; and records of email opt-ins.

## Pilot sign-up (email)
Right after Start, players see **Get your pilot wings**: an optional callsign, their email, and an unchecked box for daily-flight and sponsor emails. It sells three perks (scores kept on any phone, reward codes in one place, streak reminders). "Not now, fly as a guest" is always there, and after two skips the page stops appearing. Guests get a second ask on the end screen after a finished flight ("Save this 4,230 and your rewards to a pilot profile"), when they've just seen what they'd be saving. The callsign shows on the score card ("Pilot Maverick · Level 2"). The sponsor view counts how often the page was shown, sign-ups and skips.
**Where the emails go:** until you set `EMAIL_URL` in `index.html`, sign-ups are kept only on the player's phone. Point it at a form service that accepts JSON (for example a free Formspree form or a Google Apps Script that writes to a Google Sheet) to collect them. Add a privacy policy link before launching publicly.

## Flight school and steering hints
- **Flight school** runs on a player's first flight (and any time from **🎓 Flight school** on the route menu). The plane slows down and a green box walks through three steps: drag right, drag left, then steer back onto the dashed airway. Skip is always there.
- **Steering hints:** a fingerprint pulses on the airplane for 0.75 seconds to draw the eye, then a green fingertip swipes left or right with arrows and "Drag right ▶" / "◀ Drag left".
- Hints appear during flight school, when a plane is on a collision course (Levels 1 and 2, pointing the safest way), and on Level 1 to point new pilots toward the next badge or back to the airway. Level 3 gives no hints, which is part of what makes Expert Test Pilot hard.

## Speed boost and slowing down
- **Double-tap the plane** (double-click on a computer) for a 2.5-second **3× afterburner boost** with magma-colored flames and a short cooldown. Change it in `BOOST` in `index.html` (`mult` is the speed, `time` the length in seconds).
- **Drag back** toward the bottom of the screen to slow down; let go and the plane returns to normal speed.
- The boost switches off when braking and on final approach, so landings stay fair.

## The airplane
The player flies a futuristic blended-wing airliner: glossy white body, cyan-to-indigo leading edges, a wraparound cockpit visor, cabin windows, twin tail fins, two rear engines with a glowing exhaust, and red/green/white navigation lights. A soft green glow under it means you're on the airway. The progress bar at the top uses the same plane. Other airplanes crossing your path stay regular airliners. The drawing is `drawHero()` in `index.html`.

## Crossing traffic and crashes
Hitting another airplane is a mid-air collision: the flight ends right there, with no landing, lounge or daily bonus. Each crossing plane first shows an amber **TRAFFIC** arrow at the screen edge. If it's on a collision course the arrow turns red (**COLLISION!**), a "TRAFFIC, TRAFFIC" alert sounds, and the fix is to steer toward the side it's coming from so it passes in front of you. Passing close without touching still earns +50.
Difficulty grows with the route level (`LEVELS` in `index.html`): Level 1 has 3 slow crossing planes, Level 2 has 5 faster ones, and Level 3 has 6 fast ones that aim ahead of where you're steering, so Expert Test Pilot takes real stick skill. `CRASH_DIST` sets how close counts as a collision.

## Ranks and levels
Ranks by score: Cadet, Second Officer (2,200), First Officer (3,300), Captain (4,500) and **Expert Test Pilot (6,300)**. Change the numbers in `RANK_AT`.
Every route starts at **Level 1** (3 storms, 3 crossing planes, 3 drones, no ice or tornadoes). Reaching Second Officer on that route unlocks Level 2 (ice, a tornado, more traffic and drones), and Captain unlocks Level 3 (everything). Edit `LEVELS`.

## Reasons to come back
- **Today's flight:** one route a day pays +500 the first time you finish it, and finishing it on back-to-back days builds a 🔥 streak.
- **Friend challenge links:** when the game is online, Share score adds a link like `yoursite.com/?r=atl-mco&s=4230`. Opening it shows "A friend scored 4,230 on ATL → MCO. Beat it" and the score card reports whether you did.
- **Featured sponsor:** each flight features one sponsor (marked ×2). The first flyover of that sponsor pays double.
- **Sound:** engine hum, pickup chimes, hit and landing sounds, all made in code. The 🔊 button in the top bar mutes it.

## Rewards, sponsor view and analytics
- **🎁 Claim your rewards** on the end screen lists the rewards earned that flight. Claim gives a demo code to "show at checkout".
- **📊 Sponsor view** (button next to 🎓 Flight school on the route menu, and a button on the investor overview) shows what a sponsor would buy: game opens, flights started and finished, play-again rate, shares, rewards claimed, and for every sponsor how often it was seen, flown over, claimed and shared. It also lists the most-requested trips from "Flying today?".
- These numbers come from play on the device you're holding. To count every player, set `ANALYTICS_URL` near the top of the sound/analytics section in `index.html` to an endpoint that accepts JSON (a free PostHog, Plausible or Supabase setup works). Every event is sent there: open, flight_start, flight_end, flight_quit (with how far they got), play_again, share, reward_claim, route_request, and the sponsor events.
- A shared leaderboard across all players also needs that kind of server. The scoreboard is per device until then.

## FLYOVER LOG and sponsor points
- Every flyover adds its points to **that sponsor's own balance**: Skyline Suites points stay Skyline Suites points, Mileway Car Rental points stay Mileway points. Players save up with the brands they actually use.
- **🗂️ FLYOVER LOG** (button on the first page under Start, on the route menu next to Scoreboard, and on the score card) shows the total, a balance and progress bar for every sponsor, ☆ favorites pinned to the top, and the **OFFICIAL LOG** of every flyover (date, route, points) and every redemption.
- **Use:** once a sponsor's balance reaches 5× its flyover value (`REDEEM_X`; for example 2,000 points for the Skyline Suites suite upgrade), the Use button gives a demo code and records the spend in the log.
- **🎁 My points** (the gift box on the first page) shows one bar per sponsor with the points earned, no dates.
- Points are saved on the player's device for now. Sponsors are fictional demos and points have no cash value; real rewards need a signed agreement with each brand and a server that keeps every player's log. Point and redeem events are sent to `ANALYTICS_URL` (`points_earned`, `points_redeem`, `points_view`) when it is set.

## Flying today?
The ✈️ button on the route menu lets players pick their trip. If it exists it starts; if not, the request is saved (it shows up in the sponsor view) and they're offered the other direction or today's route. In the full version this is where a live flight lookup (flight number → route) would plug in.

## Score card
At the end of a flight the game draws a 1080 × 1920 score card (9:16, the TikTok / Reels / Stories size) with both airport codes, both city names and a photo of each city, then the score, rank and a line for every bonus. **Share score** sends it as a picture. The **🏆 City progress** button next to Share score opens the scoreboard; its Back button returns to the score card. Below them, **🗂️ FLYOVER LOG** opens the player's points.
The city photos are stored as text inside `cities.js` so the card can still be saved when the game is opened straight from a file on your computer. Keep `cities.js` next to `index.html`.

## Scoreboard
The 🏆 Scoreboard button at the bottom of the route menu (and the 🏆 City progress button next to Share score) shows the best score on every route (0 until a route is flown), with its rank, the date it was set and how many times the route was flown. Tap a route on the scoreboard to fly it.
Scores are saved in each phone's browser, so every player sees their own bests. A shared leaderboard across all players would need a small online database.

## Crossing traffic flight labels
Every crossing plane shows a real-world flight, e.g. `ATL → AMS` (Atlanta → Amsterdam). The game picks flights whose real great-circle path passes near the point where the plane crosses you and that head the same way the plane moves on screen, using a list of 173 airports and only realistic airline routes. Picks are random each flight, so labels change from game to game.
To add airports or routes, edit `AIRPORTS` and `ROUTE_NET` in `index.html`.

---

# TikTok version

TikTok stopped accepting HTML games in September 2026, so `index.html` can't be uploaded there. The `tiktok/` folder holds a native version.

| Path | What it is |
|---|---|
| `tiktok/package/` | The package to upload to TikTok. Built, so don't edit it by hand |
| `tiktok/src/` | The parts made for TikTok: screen, touch, storage, sound, menus |
| `tiktok/src/daily.js` | Daily flights and the point chest. The numbers to adjust (free flights, extra flight price, daily maximum) are at the top |
| `tiktok/build.mjs` | Builds the package. It copies the flight itself from `index.html`, so both versions fly the same |
| `tiktok/preview.html` | Plays the package in a normal browser, for a quick look |

After changing `index.html` or `tiktok/src/`, run `node tiktok/build.mjs`. The package carries Aerostart's client key, which is public. Never put the client **secret** in this folder.

To check and try it on a phone: `npm install -g @ttmg/cli`, then from `tiktok/package/` run `ttmg check` and `ttmg dev --client-key mgqzb1lor5vuulwf`.

# itch.io page

`itch/` turns the TikTok version into a zip that plays in the browser on https://bridgewatch-studios.itch.io/aerostart3.
After `node tiktok/build.mjs`, run `python3 itch/build.py aerostart-itch.zip` and upload the zip on itch.io (viewport 450 × 800).

# Android app

`android/` holds the app for Google Play. It shows the package from `tiktok/package/`, so both always play the same game.

1. Raise `versionCode` in `android/app/build.gradle` by 1 for every upload.
2. Push. GitHub (Actions, "Android") builds `app-release.aab`, plays the app on emulators and keeps the pictures.
3. Sign the `.aab` with the upload key, then upload it in Play Console. The key is kept outside this repository, which is public. Never commit it.

The app id `com.bridgewatchstudios.aerostart` can't change once the game is on Google Play.
