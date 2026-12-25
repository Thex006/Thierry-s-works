#!/bin/bash
# Cloudflare Pages runs this for every branch. The branch name is the demo's folder: belle-epoque goes online at belle-epoque.by-kitebright.pages.dev.
# Settings there: build command "bash pitches/cloudflare.sh", output folder "pitches/dist".
# Taking a demo down: add its folder name to offline.txt and push that to its branch.
set -e
cd "$(dirname "$0")"
name=$CF_PAGES_BRANCH
rm -rf dist && mkdir dist
if [ -f "$name/package.json" ] && ! grep -qx "$name" offline.txt; then
  cd "$name"
  sed -i -E "s#https://[a-z0-9-]+\.vercel\.app#https://$name.by-kitebright.pages.dev#g" app/layout.tsx
  npm ci && npm run build
  cp -r out/. ../dist/
else
  echo '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Kitebright Studio</title><body style="font:20px/1.5 system-ui;padding:12vh 8vw"><p>This demo is no longer online. Would you like to see it again? Write to <a href="mailto:kitebright.hq@gmail.com">kitebright.hq@gmail.com</a>.' > dist/index.html
fi
