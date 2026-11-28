# AeroQuest USA: put it online for free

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
| `flyover-hotel.jpg` | Hotel bed, Xilton Hotel flyover | "Bed in hotel room 2" by Kurt Kaiser, Wikimedia Commons, CC0 |
| `flyover-gas.jpg` | Fuel nozzles, 86 Gas flyover | "Gas pump in Lannion" by Syced, Wikimedia Commons, CC0 |
| `flyover-golf.jpg` | Golf ball on tee, Xop Golf flyover | "Golf ball on tee" by Stefanschenkon, Wikimedia Commons, CC0 |
| `ardennes.jpg` | Ardennes forest, Paris → Warsaw quiz | "Montmeillant (Ardennes) en Grande forêt" by Havang(nl), Wikimedia Commons, CC0 |
| `flyover-hospital.jpg` | Hospital from the air, Xeders Canini flyover | "Skånes universitetssjukhus i Lund – flygbild" by David Castor, Wikimedia Commons, CC0 |
| `flyover-cruise.jpg` | Modern cruise ship, Xoyal Xarribean flyover | "Koper" by MAILAI (via Pixabay), Wikimedia Commons, CC0 (cruise line logos retouched out) |
| `flyover-lobster.jpg` | Cooked Maine lobster, Xed Lobster flyover | "Lobster, boiled - Massachusetts" by Daderot, Wikimedia Commons, CC0 |
| `flyover-burger.jpg` | Burger, Burger Hut flyover | "Hamburger (black bg)", photo by Len Rizzi for the U.S. National Cancer Institute, Wikimedia Commons, public domain |
| `flyover-lounge.jpg` | Red lounge seating, Lounge Sky by XEspress | "Seating, Sunken Lounge, TWA Flight Center" by w_lemay, Wikimedia Commons, CC0 |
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
**Xilton Hotels (+400 each) sit on real cities** the airway passes over: big cities first (Omaha, St. Louis, Frankfurt, Atlantic City...), then smaller real towns, up to 5 per route. The hotel's name shows above the badge and the city's name below it. A city only counts if the plane can reach it from the airway, so cities far off the route (Washington, Charleston) don't get one. Where a hotel lands on a pin, the gas station or the golf course, those step aside. Change the limits in `HOTEL_MAX`, `HOTEL_REACH` and `HOTEL_GAP`, or add towns to a route's `cities` list.
Each route also has one 86 Gas (+350) and one Xop Golf (+300, or +700 for a bullseye), plus +500 for hitting a hotel, the gas station and the golf course in one flight.
The New York → Miami route also has the **Xeders Canini** hospital flyover (+500), pinned to West Palm Beach on the final approach. Route-only flyovers live in that route's `flyovers:` list and use real map coordinates (`lat`, `lng`).
Edit `FLYOVER_DEFS` in `index.html` to change names, points, rewards or positions (`f` = how far into the flight, `off` = how far left/right of the airway). To add or remove a hotel, add or delete a `{ ...HOTEL, f: .., off: .. }` line.
Out at sea, the old hotel spots that fall on water are **Xoyal Xarribean** cruise ships (+400) instead.
**Restaurants.** The game finds restaurant spots on every route by itself. **Xed Lobster** (+350, cooked Maine lobster icon) sits on land right at the shoreline, so it shows up on the coastal routes (New York → Miami and Honolulu → Maui). **Burger Hut** (+250) sits inland, away from any water, so the inland routes get three of them. A route has up to 4 restaurants, they keep clear of the other badges, and the same route always gets the same spots. Change names, points or rewards in `LOBSTER` and `BURGER` in `index.html`; `RESTO_MAX` sets how many appear.
**Lounge Sky by XEspress** (+300) sits on the extended centerline just in front of the runway at every destination airport, so the plane flies right over it while landing. Stay lined up with the centerline to collect it. Edit it in `LOUNGE`; `LOUNGE_BEFORE` sets how far before the runway it sits.
The names "Xilton", "86", "Xop Golf", "Xeders Canini", "Xoyal Xarribean", "Xed Lobster", "Burger Hut" and "Lounge Sky by XEspress" are placeholders. Replace them with your own names or real sponsors who have signed on.

## Drones
Drones come in ahead of you on the left or right and drift toward your plane. Steer around them: −250 if one clips you, +50 for a close dodge. Change them in `DRONE` and `DRONE_DEFS` in `index.html`.

## Start page
The game opens on a start page: a blue sky banner with the airplane flying a JFK → MIA route, the AeroQuest name, one line about the game and a big blue **Start** button that leads to the route list. In the investor demo it appears after "Choose a route & play". The banner's plane is drawn in the page (an SVG) to match the in-game plane.

## Pilot sign-up (email)
Right after Start, players see **Get your pilot wings**: an optional callsign, their email, and an unchecked box for daily-flight and sponsor emails. It sells three perks (scores kept on any phone, reward codes in one place, streak reminders). "Not now, fly as a guest" is always there, and after two skips the page stops appearing. Guests get a second ask on the end screen after a finished flight ("Save this 4,230 and your rewards to a pilot profile"), when they've just seen what they'd be saving. The callsign shows on the score card ("Pilot Maverick · Level 2"). The sponsor view counts how often the page was shown, sign-ups and skips.
**Where the emails go:** until you set `EMAIL_URL` in `index.html`, sign-ups are kept only on the player's phone. Point it at a form service that accepts JSON (for example a free Formspree form or a Google Apps Script that writes to a Google Sheet) to collect them. Add a privacy policy link before launching publicly.

## Flight school and steering hints
- **Flight school** runs on a player's first flight (and any time from **🎓 How to fly** on the route menu). The plane slows down and a green box walks through three steps: drag right, drag left, then steer back onto the dashed airway. Skip is always there.
- **Steering hints:** a fingerprint pulses on the airplane for 0.75 seconds to draw the eye, then a green fingertip swipes left or right with arrows and "Drag right ▶" / "◀ Drag left".
- Hints appear during flight school, when a plane is on a collision course (Levels 1 and 2, pointing the safest way), and on Level 1 to point new pilots toward the next badge or back to the airway. Level 3 gives no hints, which is part of what makes Expert Test Pilot hard.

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
- **📊 Sponsor view** (link under the Scoreboard button, and a button on the investor overview) shows what a sponsor would buy: game opens, flights started and finished, play-again rate, shares, rewards claimed, and for every sponsor how often it was seen, flown over, claimed and shared. It also lists the most-requested trips from "Flying today?".
- These numbers come from play on the device you're holding. To count every player, set `ANALYTICS_URL` near the top of the sound/analytics section in `index.html` to an endpoint that accepts JSON (a free PostHog, Plausible or Supabase setup works). Every event is sent there: open, flight_start, flight_end, flight_quit (with how far they got), play_again, share, reward_claim, route_request, and the sponsor events.
- A shared leaderboard across all players also needs that kind of server. The scoreboard is per device until then.

## Flying today?
The ✈️ button on the route menu lets players pick their trip. If it exists it starts; if not, the request is saved (it shows up in the sponsor view) and they're offered the other direction or today's route. In the full Aerostart app this is where a live flight lookup (flight number → route) would plug in.

## Score card
At the end of a flight the game draws a 1080 × 1920 score card (9:16, the TikTok / Reels / Stories size) with both airport codes, both city names and a photo of each city, then the score, rank and a line for every bonus. **Share score** sends it as a picture. The **🏆 City progress report** button next to Share score opens the scoreboard; its Back button returns to the score card.
The city photos are stored as text inside `cities.js` so the card can still be saved when the game is opened straight from a file on your computer. Keep `cities.js` next to `index.html`.

## Scoreboard
The 🏆 Scoreboard button at the bottom of the route menu (and the 🏆 City progress report button next to Share score) shows the best score on every route (0 until a route is flown), with its rank, the date it was set and how many times the route was flown. Tap a route on the scoreboard to fly it.
Scores are saved in each phone's browser, so every player sees their own bests. A shared leaderboard across all players would need a small online database.

## Crossing traffic flight labels
Every crossing plane shows a real-world flight, e.g. `ATL → AMS` (Atlanta → Amsterdam). The game picks flights whose real great-circle path passes near the point where the plane crosses you and that head the same way the plane moves on screen, using a list of 173 airports and only realistic airline routes. Picks are random each flight, so labels change from game to game.
To add airports or routes, edit `AIRPORTS` and `ROUTE_NET` in `index.html`.

