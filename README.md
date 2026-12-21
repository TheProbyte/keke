# Keke’s Origin

[Download the Android v1.8 APK](https://github.com/TheProbyte/keke/raw/refs/heads/main/downloads/Keke-Origin.apk)

A portrait pixel-art coffee cart game. Made for Android 8+ with an up-to-date Android System WebView. The app uses local HTML, JavaScript and canvas and works offline. The Android updater connects to GitHub only on request. The APK is signed with a local test key.

<img src="downloads/cart.png" width="300" alt="A customer paying for coffee at the starting stand">

<img src="downloads/night.png" width="300" alt="Moonlight plaza during a double-pay rush">

## Inside Origin · 1.8

Finish all 12 renovations, five cart stars, staff training, machines and recipes to move into Origin automatically. Guests order on the right and pick up on the left. Your balances, equipment, room and tray carry over. Each of six new shop upgrades adds 25% of the shop’s opening sales rate and one Dream Point.

<img src="downloads/origin.png" width="300" alt="Origin Coffee with pickup on the left and register on the right">

## In-app updates · 1.2

Install the linked APK over your existing GitHub download once. **Do not uninstall**, since this removes your save. Open **Menu → Settings** and tap **Check for updates**. If there's a newer version, read the notes, tap Download, and confirm the Android installer. Android may ask you to allow installs from Keke’s Origin first. Return to the game and tap Install after granting access.

The app checks the published version in `downloads/update.json` on the main branch. It checks the downloaded APK's SHA-256, package, signing certificate and newer version before sharing the file with Android's installer. No GitHub account or storage permission is required.

## Automatic service · 1.7

A fresh game begins with Keke, one drip machine and a wooden stand. Customers walk up on their own, take a ready drink and leave with it. A coin and chime signal each payment. The tray saves payments, tips and offline earnings until you tap **Collect all** to move them to your cash balance. Collecting never changes the queue. More stations and renovations bring more customers.

**Upgrade** includes twelve visible renovations, from the sidewalk sign to flower baskets and festival bunting. Each adds 15% of base production value. The next renovation appears after each purchase.

Install the linked APK over the original GitHub download to keep your save. Both builds use the same signing certificate.

- Hold to pour and release in green for 25 seconds of double cash. A short or late pour gives 8 seconds. Quick taps and overflows give no bonus.
- Hire a barista for $120 to double all automatic income. Train them to reach 5×. The optional pour bonus stacks with this.
- Tips go into the tray automatically. Two completed orders unlock moonlight in Settings. Each Night Market order gives a Dream Point.
- Tap the gift above Mochi the cat after 10 cups, then every 24 cups after collection.
- With Full Breville, buy up to five cart ranks in Upgrade for new canopies and permanent sale bonuses.

## Play

Coffee brews automatically while you play. Upgrade cards show the expected increase in dollars per minute before tips and temporary bonuses. Open **Menu → How to play** for a short guide. Buy machines and hire staff in **Upgrade**. Scroll to **Recipes** in the same panel to unlock Milk and Ice after buying the Full Breville.

Main machine upgrades and your first 50 cups earn Dream Points. Use **Menu → Home → Furnish** to spend them. Tap the room to walk. Settings includes sound, a confirmed reset, and Secret Dev Settings for testing. Progress saves locally. Clearing app data or uninstalling erases progress.

## Development

- Serve with `python3 -m http.server 4173 --directory web`. Run the scripts in `tests/` with Python Playwright and Chromium installed.
- Build with JDK 17+, Python 3, zip and Android SDK platform 35 and build tools 35.0.0. Set ANDROID_HOME and run `bash android/build.sh`. Output is Keke-Origin.apk.
- The GitHub Actions workflow produces separate test artifacts with temporary keys. For updates, retain the original signing key outside Git, set KEYSTORE and KS_PASS, and increment versionCode. Builds signed with different keys require uninstalling first.
- For a new release, increase versionCode and versionName, build with the original key, then run `python3 android/release.py --notes "What changed"`. Commit both files in downloads together. Run `python3 android/release.py` to validate the checked-in pair. The CI test artifacts use different keys and cannot be distributed as upgrades.
- Run `python3 tests/update.py` to test the Settings button with a simulated Android interface.
- Fonts are Pixelify Sans and Nunito from Fontsource. Their licenses are included in web/.
