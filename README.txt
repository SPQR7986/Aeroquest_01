AeroQuest update: double-tap speed boost (version 3)

WHAT CHANGED (index.html only)
- Phone: double-tap the plane to get a 2.5 second speed boost (1.7x speed, short cooldown).
- Computer: double-click the plane with a mouse or a Mac trackpad (tap-to-click works too).
  The game also listens for the computer's own double-click, so it follows your Mac's double-click speed setting.
- The space bar no longer does anything. Double-tap / double-click is the only way to boost.
- Flight school step 4 of 4: "Double-tap the plane to speed up" on phones,
  "Double-click the plane to speed up" on computers, with a green fingertip tapping the plane twice.
- White speed streaks and a blue glow show behind the plane while boosting.
- The boost is switched off on final approach so landings stay fair.

HOW TO UPDATE
Replace ONLY index.html in your Aeroquest_01 GitHub repo with this one
(Add file > Upload files > drag in index.html > Commit changes).
Do not delete any other files. Images, cities.js and everything else stay as they are.
Wait about a minute for Vercel, then reload the game (Cmd+Shift+R on a Mac).
This version replaces the earlier boost zips.

NOTE: Opening index.html straight from your Downloads folder will not work, because the game also needs
cities.js and the pictures that live in your GitHub repo. Test it on aeroquest01.vercel.app after uploading.
