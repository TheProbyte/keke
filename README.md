# Keke’s Origin

[Download the Android v2.0.1 APK](https://github.com/TheProbyte/keke/raw/refs/heads/main/downloads/Keke-Origin-2.apk)

A portrait pixel-art idle game about a tiny coffee cart that gets out of hand. Made for Android 8+ with an up-to-date Android System WebView. It works offline: the art, sound effects and music are all generated in code. The updater connects to GitHub only when you ask it to.

<img src="downloads/v2-harbor.png" width="250" alt="Coffee Rush at Harbor Pier at sunset"> <img src="downloads/v2-pour.png" width="250" alt="Pouring latte art at the plaza"> <img src="downloads/v2-shop.png" width="250" alt="Inside Origin Coffee on the Moon">

## Playing

- **Tap the cart** to brew by hand. Fast taps build a combo, and the notes climb with it.
- **Guests** walk up, take what’s ready and pay. Collect the money, or let Mochi run the till.
- **Hold to pour** and let go in the green to draw latte art. Perfect pours bank up to two minutes of bonus cash, and a streak raises it from 2× to 4×.
- **Coffee Rush** fills from taps, sales and pours. Set it off for 3× everything.
- **Golden beans** drift past every minute or two. Catch one for a jackpot, a 7× frenzy, a full rush bar or a Dream Point.
- **Ten machines** level up forever, doubling at 10, 25, 50 and every 50 after that. Hold a buy button to buy fast.
- **Twelve renovations** change the cart you see. Finish them to open Origin Coffee, with six more fittings inside.
- **Five towns**: Origin Plaza, Harbor Pier, Blossom Hill, Snowglow Village and Moon Base Mocha. Moving earns Golden Beans for permanent perks.
- **21 regulars** to meet, each with hearts and a short story. Say hello by tapping them in line.
- **40 goals**, repeating orders, daily treats, 12 pieces of furniture, 7 aprons and 5 coats for Mochi.
- The sky moves through day, sunset and night, and sometimes it rains. The lo-fi soundtrack changes with the town.

Origin keeps selling while the app is closed. Progress is saved on the phone. **Settings → Back up save** gives you a code that restores it anywhere.

## Version 2 is a separate app

The key that signed versions 1.0–1.8 isn’t available, and Android refuses updates signed by a different key. Version 2 therefore installs as “Keke’s Origin 2” next to the old app and leaves the old save alone. It can’t read the old app’s progress. `downloads/Keke-Origin.apk` and `update.json` stay at 1.8 for existing installs.

## Development

- Serve with `python3 -m http.server 4173 --directory web`.
- Run all tests with `bash tests/run.sh`. They need Python Playwright, Chromium and Node. Set `CHROMIUM` and `PYTHON` if those aren’t on your path. `node tests/balance.js 0.5` prints how a half-attentive player progresses.
- Build with JDK 17+, Python 3, zip and Android SDK platform 35 and build tools 35.0.0. Set `ANDROID_HOME` and run `bash android/build.sh`. Output is `Keke-Origin-2.apk`.
- Updates must be signed with the version 2 key. Keep it outside Git and pass it with `KEYSTORE` (and `KS_PASS` if you change the password). Without it, the build makes a throwaway key.
- For a release, raise versionCode and versionName in the manifest, build with the real key, then run `python3 android/release.py --notes "What changed"` and commit both files in `downloads`. The app looks for them on the main branch.

| File | What’s in it |
| --- | --- |
| `data.js` | Every price, name, goal, regular and perk |
| `economy.js` | Save format, v1 migration and all formulas |
| `places.js`, `origin.js`, `room.js` | Towns, the shop interior and Keke’s room |
| `cast.js`, `guests.js` | Keke, Mochi, the regulars and the queue |
| `juice.js`, `sound.js` | Particles, numbers, shake, effects and music |
| `pour.js`, `events.js`, `panels.js`, `game.js` | Latte art, surprises, menus, HUD and main loop |

Fonts are Pixelify Sans and Nunito from Fontsource. Their licenses are included in `web/`.
