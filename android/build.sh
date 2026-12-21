#!/bin/bash
set -eu
cd "$(dirname "$0")/.."
: "${TOOLS:=$ANDROID_HOME/build-tools/35.0.0}"
: "${PLATFORM:=$ANDROID_HOME/platforms/android-35/android.jar}"
: "${KEYSTORE:=$HOME/.keke-debug.p12}"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
mkdir "$out/classes"
python3 android/bundle.py "$out/assets"
"$TOOLS/aapt2" compile --dir android/res -o "$out/res.zip"
"$TOOLS/aapt2" link --manifest android/AndroidManifest.xml -I "$PLATFORM" -A "$out/assets" "$out/res.zip" -o "$out/game.apk"
if [ -n "${ECJ:-}" ]; then
 java -jar "$ECJ" -proc:none -1.8 -classpath "$PLATFORM" -d "$out/classes" android/Cart.java
else
 javac --release 8 -classpath "$PLATFORM" -d "$out/classes" android/Cart.java
fi
"$TOOLS/d8" --min-api 26 --lib "$PLATFORM" --output "$out" "$out"/classes/com/theprobyte/keke/*.class
(cd "$out"; zip -q game.apk classes.dex)
"$TOOLS/zipalign" -f 4 "$out/game.apk" "$out/aligned.apk"
if [ ! -e "$KEYSTORE" ]; then
 keytool -genkeypair -alias keke -keyalg RSA -keysize 2048 -validity 10000 -keystore "$KEYSTORE" -storepass android -dname "CN=Keke Local Test"
fi
export KS_PASS=${KS_PASS:-android}
"$TOOLS/apksigner" sign --ks "$KEYSTORE" --ks-pass env:KS_PASS --out Keke-Origin.apk "$out/aligned.apk"
"$TOOLS/apksigner" verify --verbose Keke-Origin.apk
