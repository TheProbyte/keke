#!/bin/bash
# Runs every suite side by side. Needs Python Playwright, Chromium and Node.
cd "$(dirname "$0")"
PORT=${PORT:-4187}
python3 -m http.server "$PORT" --directory ../web >/dev/null 2>&1 &
server=$!
trap 'kill $server' EXIT
sleep 1
export GAME_URL=http://localhost:$PORT
logs=$(mktemp -d)
names=(play journey saves update days friends life alive light places luck beans maps bakery road parties hold pace balance towns)
for name in "${names[@]}"; do
 if [ -f "$name.js" ]; then node "$name.js" >"$logs/$name" 2>&1 &
 else timeout 120 "${PYTHON:-python3}" "$name.py" >"$logs/$name" 2>&1 & fi
 jobs+=($!)
done
bad=0
for i in "${!names[@]}"; do
 if wait "${jobs[$i]}"; then echo "ok   ${names[$i]}: $(tail -n1 "$logs/${names[$i]}")"
 else bad=1; echo "FAIL ${names[$i]}"; tail -n 25 "$logs/${names[$i]}"; fi
done
exit $bad
