#!/bin/bash
# new.sh <folder> <port>: starts a new demo from this kit. Packages are linked from the newest demo, so nothing is downloaded.
set -e
cd "$(dirname "$0")/.."; d=$1; [ -e "$d" ] && { echo "$d is there already"; exit 1; }
cp -r _kit "$d"; rm "$d/new.sh"
sed -i "s/belle-epoque-concept/$d-concept/; s/3044/$2/g" "$d/package.json" "$d/serve.mjs"; sed -i "s/Belle Epoque demo/$d demo/" "$d/serve.mjs"
sed -i "s/NAME-kitebright/$d-kitebright/" "$d/app/layout.tsx"
[ -d belle-epoque/node_modules ] && cp -al belle-epoque/node_modules "$d/node_modules"
cp belle-epoque/package-lock.json "$d/"; sed -i "s/belle-epoque-concept/$d-concept/" "$d/package-lock.json"
