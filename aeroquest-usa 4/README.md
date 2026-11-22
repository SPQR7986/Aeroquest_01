# AeroQuest USA: put it online for free

This folder is the whole web app. There's no server, no database and nothing to install.

| File | What it does |
|---|---|
| `index.html` | The game (all routes, graphics and logic) |
| `manifest.webmanifest` | Lets phones "Add to Home Screen" like a real app |
| `sw.js` | Makes the game open even with no signal |
| `icon-192.png`, `icon-512.png` | Home-screen icons |
| `copperhead.jpg` | Real snake photo for the LAX → LAS pop-up (CDC photo, public domain, free to use) |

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
