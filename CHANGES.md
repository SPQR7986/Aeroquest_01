# Aerostart: business contact address (December 30, 2026)

- The privacy policy and terms give COO@bridgewatchstudios.com as the contact. The offline cache is now `aerostart-v10`.

# Aerostart: Android app for Google Play (December 28, 2026)

- New `android/` folder: an Android app that plays the same game as TikTok, offline and with no permissions. GitHub builds it and plays it on emulators after each change.
- On Android, the menu shows the developer name and links to the privacy policy and terms.
- The privacy policy and terms now cover the Android app and the web version as well as TikTok. The offline cache is now `aerostart-v9`.
- TikTok version 6: messages with a photo (sponsor flyovers) now show their title. It was white on white.

# Aerostart: update 10, developer name (December 27, 2026)

- The start page shows "Developed by BridgeWatch Studios LC" under the title. The same name is in the page title and details, the disclaimer, the app manifest and the titles of the legal pages.
- The offline cache is now `aerostart-v8`.

# Aerostart: TikTok version 5, score bar at the top (December 27, 2026)

- The score bar now sits at the very top, left of TikTok's ••• / ✕ buttons, with messages right under it. On narrow phones it goes just below the buttons.
- It sat a third of the way down on iPhones because TikTok gives the position of its buttons in screen pixels there. The game now converts it, which also moves the lesson card and menus up.
- The preview's "next day" button moved to the left edge.

# Aerostart: TikTok version 4, daily flights and point chests (December 27, 2026)

- Everyone gets 5 free flights a day. They come back at the player's midnight. The lesson is always free.
- Sponsors and pins the player flies over fill a chest. It opens the next day with a short summary, and its points go into a balance.
- 3,000 points buy an extra flight, up to 5 a day.
- Unopened chests add up, and ending a flight early keeps what was collected.
- Everything stays on the player's device. The numbers are at the top of `tiktok/src/daily.js`.
- The browser preview has a "next day" button for trying this without waiting. It isn't in the TikTok package.

# Aerostart: TikTok version 3 (December 27, 2026)

- The tutorial hand now appears only in the lesson and the first 15 seconds of the flight right after it.
- Collision warnings on Levels 1 and 2 point to the safe side with a small green arrow instead of the hand.

# Aerostart: TikTok version 2, new flying lesson (December 27, 2026)

- The lesson now teaches one move at a time with big icons and a large green cartoon hand: swipe right, swipe left, double-tap to speed up, pull down to slow.
- It flies over an empty map, so nothing can hit the player while learning, and the real flight starts fresh afterward.
- A picture card then shows what to fly over and what to avoid.
- During a flight, the same hand gives the steering hints, and shows the double tap once to new pilots who haven't boosted.
- Everyone sees the new lesson once, including people who played version 1.

# Aerostart: TikTok version, first playable flight (December 27, 2026)

- New `tiktok/` folder with a native TikTok version: route menu, flight school, full flights on all 7 routes, pause and score screen.
- The web game is unchanged. See "TikTok version" in README.md.

# Aerostart: update 9 (December 27, 2026)

## What changed since update 8
1. **New name.** The game is now called Aerostart everywhere players see it. Saved scores and accounts carry over (the storage prefix is still `aqns_`).
2. **Legal pages.** `terms_01.html` and `privacy_01.html` link to each other and back to the game, and their text matches what the game does today. The start page, route menu, sign-up pages and disclaimer link to them.
3. **Cache refresh.** The offline cache is now `aerostart-v7` and includes both legal pages.

# AeroQuest Non-Stop: update 8 (December 18, 2026)

## What changed since update 3 (double-tap boost)
1. **3× afterburner boost.** Double-tap the plane for 2.5 seconds at 3× speed, with magma-colored afterburner flames.
2. **Slow down.** Drag back toward the bottom of the screen to brake; the plane returns to normal speed when you let go.
3. **FLYOVER LOG.** A new page that logs every flyover and keeps a separate points balance for every sponsor, with ☆ favorites, progress bars and a Use button that gives a demo reward code once a balance is high enough. Buttons on the first page, the route menu and the score card.
4. **My points.** The gift box on the first page is now a real button that opens one bar per sponsor with the points earned.
5. **Sponsor photos built in.** The flyover circles always show their pictures, even when `index.html` is opened by itself.
6. **Symmetrical buttons.** Every page now has one full-width button per row or two equal buttons side by side. "How to fly" is now "🎓 Flight school" and "City progress report" is now "🏆 City progress".
7. **Cache refresh.** The offline cache version in `sw.js` is now `v6`.

## Files changed
- `index.html`
- `sw.js` (cache version only)
- `README.md`, `README.txt`, `CHANGES.md` (notes)

# AeroQuest Non-Stop: update 1

## What changed
1. **One message at a time during flight.** Pop-up messages (rewards, drones, traffic, weather) used to stack up to three at once and cover the map. They now show one by one. Warnings such as storms, collisions and icing jump the queue and replace whatever is showing. When several messages are waiting, each one stays on screen a little shorter.
2. **Quiet flight school.** While the flight school box is on screen, only warnings appear. Other messages wait until the lesson ends.
3. **Clean top bar.** City, sponsor and region names on the map now fade out as they slide under the score bar, so they no longer overlap the score, the pin counter or the progress bar.
4. **Email page after the 3rd flight.** The email page used to open right after the first flight. It now opens automatically from the 3rd flight on, so new players go straight to "Fly again". The small "Add email" note on the score card is still there from the first flight.
5. **Accurate sign-up wording.** "Keep your scores and rank on any phone" now reads "Keep your scores and rank together in one pilot profile", because profiles are only saved on the device until a backend is connected.
6. **Original sponsor and artist names.** The parody names were replaced with fully original ones, across the game, the score card, the rewards screen, the disclaimer and the README:
   - Hotel: Skyline Suites · Gas: Mesa Fuel · Golf: Birdie Bay Golf · Hospital: Lumen Ridge Medical Center
   - Cruise: Azure Wake Cruises · Seafood: Tidepool Lobster House · Burgers: Orbit Grill Burgers
   - Car rental: Mileway Car Rental · Lounge: Altitude Lounge by JetCard · Singers: Nova Rae and Rio Blaze (new 🌟 / 🔥 icons)
7. **Cache refresh.** The offline cache version is now `v4` in `sw.js`, so phones that already opened the game download the new version.

## Files changed
- `index.html`
- `sw.js` (cache version only)
- `README.md` (new names)

Nothing else was changed. All routes, scoring, assets and settings are the same. Before launch, do a quick online search to make sure no real business near your routes uses one of the new names.
