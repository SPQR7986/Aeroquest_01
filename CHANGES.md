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
