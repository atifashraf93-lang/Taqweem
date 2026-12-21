mkdir -p out; P=pk.smaa.taqweem; exec > >(tee out/log.txt) 2>&1
Q='JSON.stringify({b:window.SMAA_BUILD,ready:!!window.TQ_READY,fix:!!document.getElementById("tqfix"),home:(document.querySelector("#tab-home")||{innerText:""}).innerText.length,pad:getComputedStyle(document.querySelector("#tab-prayer")).paddingLeft,rel:(localStorage["smaa.upd.rel"]||"").slice(0,30),rd:localStorage["smaa.upd.otaready"],err:localStorage["smaa.upd.err"],card:(document.getElementById("smaaupd")||{innerText:""}).innerText.slice(0,200)})'
sudo apt-get install -y -qq imagemagick >/dev/null 2>&1
shot(){ adb exec-out screencap -p > out/tmp.png; convert out/tmp.png -resize 270x -quality 70 out/$1.jpg; rm -f out/tmp.png; }
grant(){ for x in POST_NOTIFICATIONS ACCESS_FINE_LOCATION ACCESS_COARSE_LOCATION; do adb shell pm grant $P android.permission.$x 2>/dev/null; done; }
open(){ adb logcat -b all -c; adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity | grep -E "TotalTime|Error"; }
state(){ echo "== $1 pid=$(adb shell pidof $P)"; node emu/cdp.mjs "$Q"; adb logcat -b all -d > out/x.log
 grep -iE "died|am_kill|am_crash|am_anr|lowmemory|Fatal signal|FATAL EXC|ANR in|Killing" out/x.log | grep -E "taqweem|webview|FATAL|signal|WebView" | cut -c1-260 | head -8; grep -E "Capacitor/Console.*rror|net::|OTA|Unable to resolve" out/x.log | cut -c1-260 | head -5
 [ -z "$(adb shell pidof $P)" ] && cp out/x.log out/dead-$1.log; rm -f out/x.log; }
many(){ for i in $(seq 1 $2); do open; sleep 7; state $1-$i; done; }
sleep 25; until adb shell pm list packages | grep -q gms; do sleep 3; done; adb root; sleep 4
G=com.google.android.gms.persistent
kgms(){ d=0; for w in 0.3 0.8 1.3 2 3 4.5 6 8; do open >/dev/null; sleep $w; a=$(adb shell pidof $P); adb shell "kill -9 \$(pidof $G)"; sleep 2; b=$(adb shell pidof $P); echo "$1 after ${w}s: app before=$a after=$b $([ -n "$a" ] && [ "$a" = "$b" ] && echo ALIVE || echo CLOSED)"; adb logcat -b all -d | grep -E "Killing.*taqweem.*depends" | cut -c20-230 | head -2; sleep 5; done; }
adb install t64.apk; grant; open; sleep 8
adb install -r new.apk
echo "emoji in new apk: $($ANDROID_HOME/build-tools/$(ls $ANDROID_HOME/build-tools | tail -1)/aapt2 dump xmltree new.apk --file AndroidManifest.xml | grep -c EmojiCompat)  old: $($ANDROID_HOME/build-tools/$(ls $ANDROID_HOME/build-tools | tail -1)/aapt2 dump xmltree t64.apk --file AndroidManifest.xml | grep -c EmojiCompat)"
sleep 5; many new 4; shot home
node emu/cdp.mjs 'document.querySelector("[data-tab=prayer]").click();1'; sleep 2; shot prayer
node emu/cdp.mjs 'document.querySelector("[data-tab=cal]").click();1'; sleep 2; shot cal
node emu/cdp.mjs 'document.querySelector("[data-tab=more]").click();1'; sleep 2; shot more
node emu/cdp.mjs 'TaqweemUmrah.open();1'; sleep 2; shot umrah
exit 0
