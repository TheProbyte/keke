# Keke’s Origin

[Download the Android v1.1 test APK](https://github.com/TheProbyte/keke/raw/refs/heads/main/downloads/Keke-Origin.apk)

A portrait pixel-art coffee cart game. Made for Android 8+ with an up-to-date Android System WebView. The app uses local HTML, JavaScript and canvas with no network permission. The APK is signed with a local test key.

<img src="downloads/cart.png" width="300" alt="Keke serving coffee under the white canopy">

<img src="downloads/night.png" width="300" alt="Moonlight plaza during a double-pay rush">

## The Lantern Update · 1.1

Install the linked APK over the original GitHub download to keep your save. Both builds use the same signing certificate.

- Tap 12 times for a 10-second double-pay rush. Coins and chimes follow your taps.
- Claim tips from the order at the top. Two claimed orders unlock moonlight in Settings. Each Night Market order gives a Dream Point.
- Tap the gift above Mochi the cat after 10 cups, then every 24 cups after collection.
- With Full Breville, buy up to five cart ranks in Upgrade for new canopies and permanent sale bonuses.

## Play

Coffee sells automatically, even while you're away. Tap the plaza to move Keke along the counter, or use **Brew faster**. Either advances all machines by one second. Buy new machines in **Upgrade**. After the Full Breville, unlock Milk and Ice in **Recipes**.

Main machine upgrades and your first 50 cups earn Dream Points. Use **Home → Furnish** to spend them. Tap the room to walk. Settings includes sound, a confirmed reset, and Secret Dev Settings for testing. Progress saves locally. Clearing app data or uninstalling erases progress.

## Development

- Serve with `python3 -m http.server 4173 --directory web`. Run `python3 tests/smoke.py` and `python3 tests/festival.py` with Python Playwright and Chromium installed.
- Build with JDK 17+, Python 3, zip and Android SDK platform 35 and build tools 35.0.0. Set ANDROID_HOME and run `bash android/build.sh`. Output is Keke-Origin.apk.
- The GitHub Actions workflow produces separate test artifacts with temporary keys. For updates, retain the original signing key outside Git, set KEYSTORE and KS_PASS, and increment versionCode. Builds signed with different keys require uninstalling first.
- Fonts are Pixelify Sans and Nunito from Fontsource. Their licenses are included in web/.
