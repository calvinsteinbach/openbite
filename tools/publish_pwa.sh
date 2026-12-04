#!/usr/bin/env bash
# Veröffentlicht die iPhone-Variante (PWA) auf GitHub Pages: baut dist/pwa und schiebt es auf den Branch gh-pages.
# Aufruf: tools/publish_pwa.sh   (vorher Änderungen in main committen und pushen)
set -euo pipefail
cd "$(dirname "$0")/.."
G='233550370+calvinsteinbach@users.noreply.github.com'
python3 -I tools/build_pwa.py
SRC=$(git rev-parse --short HEAD); V=$(grep -o 'style.css?v=[0-9]*' dist/pwa/index.html | head -1 | cut -d= -f2)
T=$(mktemp -d); git clone -q --depth 1 -b gh-pages https://github.com/calvinsteinbach/openbite.git "$T"
find "$T" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +; cp -a dist/pwa/. "$T"/
cd "$T"; git add -A
if git diff --cached --quiet; then echo "Keine Änderung"; exit 0; fi
git -c user.name="Calvin Steinbach" -c user.email="$G" commit -qm "iPhone-Variante (PWA) Version $V aus main $SRC

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -q origin gh-pages && echo "Veröffentlicht: https://calvinsteinbach.github.io/openbite/ (Version $V)"
rm -rf "$T"
