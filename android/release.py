"""Check and stage a signed Keke update. Run after android/build.sh.

Version 1 (com.theprobyte.keke) is frozen at 1.8: its signing key is not
available, so version 2 ships as a separate app with its own key and feed.
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess

tools = Path(os.getenv("TOOLS", os.getenv("ANDROID_HOME", "") + "/build-tools/35.0.0"))
dest = Path("downloads/Keke-Origin-2.apk")
feed = Path("downloads/update-2.json")
package = "com.theprobyte.keke2"
signer = "73f4602e699c440d1a76f8e7d0d5298a67ee2017d479b28bc07c0cc51c21fe15"


def inspect(apk):
    cert = subprocess.check_output([tools / "apksigner", "verify", "--print-certs", apk], text=True)
    if re.findall(r"certificate SHA-256 digest: (\w+)", cert) != [signer]:
        raise SystemExit("APK does not use the Keke 2 signing certificate")
    info = subprocess.check_output([tools / "aapt", "dump", "badging", apk], text=True)
    match = re.match(rf"package: name='{re.escape(package)}' versionCode='(\d+)' versionName='([^']+)'", info)
    if not match or apk.stat().st_size > 32 * 1024 * 1024:
        raise SystemExit("Unexpected package or size")
    return dict(versionCode=int(match[1]), versionName=match[2],
                sha256=hashlib.sha256(apk.read_bytes()).hexdigest())


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--notes", help="Stage a new build with these release notes")
    args = parser.parse_args()
    current = inspect(dest) if dest.exists() else dict(versionCode=0)
    if args.notes:
        candidate = Path("Keke-Origin-2.apk")
        new = inspect(candidate)
        if new["versionCode"] <= current["versionCode"]:
            raise SystemExit("Increment versionCode before staging an update")
        text = json.dumps(dict(**new, notes=args.notes), indent=2) + "\n"
        if len(text.encode()) > 16384:
            raise SystemExit("Shorten release notes")
        shutil.copyfile(candidate, dest)
        feed.write_text(text)
        current = new
    data = json.loads(feed.read_text())
    if not data.pop("notes") or data != current:
        raise SystemExit("Update manifest does not match published APK")
    print("Verified", current)
