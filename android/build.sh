#!/usr/bin/env bash
# Build the one-file game into a network-free Android WebView package.
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
: "${ANDROID_HOME:?Set ANDROID_HOME to an Android SDK installation}"
platform=${ANDROID_JAR:-"$ANDROID_HOME/platforms/android-35/android.jar"}
export PATH="${ANDROID_BUILD_TOOLS:-$ANDROID_HOME/build-tools/35.0.0}:$PATH"
temp=$(mktemp -d)
trap 'rm -rf -- "$temp"' EXIT
node build.mjs
mkdir -p "$temp"/{assets,classes,dex} dist
cp 极夜对决-十三斗士.html "$temp/assets/index.html"
aapt2 compile --dir android/res -o "$temp/icons.zip"
aapt2 link -o "$temp/raw.apk" -I "$platform" --manifest android/AndroidManifest.xml -A "$temp/assets" "$temp/icons.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -encoding UTF-8 -source 8 -target 8 -bootclasspath "$platform" -d "$temp/classes" android/Arena.java
d8 --lib "$platform" --min-api 26 --release --output "$temp/dex" "$temp"/classes/studio/nightbreak/forge/*.class
(cd "$temp/dex" && zip -q -0 ../raw.apk classes.dex)
out=dist/极夜对决-十三斗士.apk
zipalign -f 4 "$temp/raw.apk" "$temp/aligned.apk"
if [[ -n ${NIGHTBREAK_KEYSTORE:-} ]]; then
  : "${NIGHTBREAK_PASSWORD_FILE:?Supply the path to your keystore password file}"
  apksigner sign --ks "$NIGHTBREAK_KEYSTORE" --ks-pass "file:$NIGHTBREAK_PASSWORD_FILE" \
    --ks-key-alias "${NIGHTBREAK_KEY_ALIAS:-nightbreak}" --v4-signing-enabled false --out "$out" "$temp/aligned.apk"
  apksigner verify --verbose "$out"
else
  out=dist/极夜对决-十三斗士-unsigned.apk
  cp "$temp/aligned.apk" "$out"
  printf '%s\n' '生成未签名 APK，请用自己的密钥签名后再安装。'
fi
zipalign -c 4 "$out"
unzip -p "$out" assets/index.html | cmp 极夜对决-十三斗士.html -
echo "$out"
