#!/bin/bash
# APK banane ka ek command (Ubuntu: sudo apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk)
set -e; cd "$(dirname "$0")"; P=/usr/lib/android-sdk/platforms/android-23/android.jar; rm -rf out; mkdir -p out/c out/gen
# Signing key aur password GitHub par nahi hain (.gitignore). Password keypass.txt se aata hai; dono na hon to nayi key banti hai.
[ -f keypass.txt ] || { [ ! -f ludo.keystore ] || { echo 'keypass.txt nahi mili'; exit 1; }; (umask 077; openssl rand -hex 12 > keypass.txt); }
[ -f ludo.keystore ] || keytool -genkeypair -keystore ludo.keystore -storepass:file keypass.txt -alias ludo -keyalg RSA -keysize 2048 -validity 12000 -dname "CN=Kanak Prabhakar"
aapt package -f -m -J out/gen -M app/AndroidManifest.xml -S app/res -A web -I $P -0 arsc -F out/a.apk
javac -nowarn --release 8 -cp $P -d out/c $(find app/src out/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=out/classes.dex out/c
(cd out && aapt add a.apk classes.dex >/dev/null); zipalign -f 4 out/a.apk out/b.apk
apksigner sign --ks ludo.keystore --ks-pass file:keypass.txt --out Aage-Peeche-Ludo-2.1.apk out/b.apk; rm -f *.idsig
