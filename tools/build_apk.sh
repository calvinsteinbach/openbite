#!/usr/bin/env bash
# Baut die signierte OpenBite-APK auf contabo (Docker, Android-SDK) und legt sie unter dist/OpenBite.apk ab.
# Aufruf vom homelab: tools/build_apk.sh <Build-Nummer>   (Nummer muss bei jedem Build steigen)
# Signaturschlüssel: ~/.config/openbite/release.p12 + keystore-password.txt (gleich lassen, sonst keine Updates!)
set -euo pipefail
cd "$(dirname "$0")/.."
N="${1:?Build-Nummer angeben, z. B. tools/build_apk.sh 1}"
KEY="$HOME/.config/openbite"
IMG="ghcr.io/cirruslabs/android-sdk:35"
GRADLE="8.11.1"

# Syntaxprüfung (verhindert kaputte Builds)
scp -q public/app.js contabo:/tmp/ob-check.js && ssh contabo 'docker run --rm -v /tmp/ob-check.js:/a.js:ro node:24-alpine node --check /a.js' || { echo 'Syntaxfehler in public/app.js – Abbruch'; exit 1; }
# Versionsanzeige in der Web-App (iPhone) auf dieselbe Nummer setzen
sed -i -E "s|<span id=\"appVer\">Version [0-9.]+</span>|<span id=\"appVer\">Version 1.0.$N</span>|" public/index.html
python3 -I tools/build_android_assets.py
tar czf /tmp/ob-android.tgz -C android --exclude=./app/build --exclude=./.gradle --exclude=./build --exclude=./web .

ssh contabo 'rm -rf /root/obbuild && mkdir -p /root/obbuild/src /root/obbuild/key && chmod 700 /root/obbuild/key'
scp -q /tmp/ob-android.tgz contabo:/root/obbuild/
scp -q "$KEY/release.p12" contabo:/root/obbuild/key/release.p12
printf 'KEYSTORE_PASSWORD=%s\nKEYSTORE_FILE=/key/release.p12\nBUILD_NUMBER=%s\n' "$(cat "$KEY/keystore-password.txt")" "$N" \
  | ssh contabo 'umask 077; cat > /root/obbuild/key/build.env'
rm -f /tmp/ob-android.tgz

ssh contabo "cd /root/obbuild && tar xzf ob-android.tgz -C src && rm ob-android.tgz && \
  docker run --rm -v /root/obbuild/src:/w -v /root/obbuild/key:/key:ro -v einh-gradle:/root/.gradle \
    --env-file /root/obbuild/key/build.env -w /w $IMG bash -c '
      set -e
      G=/root/.gradle/gradle-$GRADLE/bin/gradle
      if [ ! -x \$G ]; then curl -sSL -o /tmp/g.zip https://services.gradle.org/distributions/gradle-$GRADLE-bin.zip && unzip -q /tmp/g.zip -d /root/.gradle; fi
      \$G --no-daemon -q assembleRelease
    '; rc=\$?; rm -rf /root/obbuild/key; exit \$rc"

mkdir -p dist
scp -q contabo:/root/obbuild/src/app/build/outputs/apk/release/app-release.apk dist/OpenBite.apk
ssh contabo 'rm -rf /root/obbuild'
ls -la dist/OpenBite.apk
