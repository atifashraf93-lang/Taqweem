mkdir -p out; P=pk.smaa.taqweem; exec > >(tee out/log.txt) 2>&1
Q='JSON.stringify({b:window.SMAA_BUILD,url:location.href,ready:document.readyState,splash:!!document.querySelector("#splash"),home:(document.querySelector("#tab-home")||{}).innerText?.length||0,err:window.__e||0,sw:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),ota:localStorage["smaa.upd.otaready"],try_:localStorage["smaa.upd.otatry"],ua:navigator.userAgent.match(/Chrome.\d+/)[0],up:(document.querySelector("#smaaupd")||{}).innerText})'
open(){ # name wait
 adb logcat -c; adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity | grep -E "TotalTime|Status|Error"
 sleep 2; adb exec-out screencap -p > out/$1-a.png; sleep $2; adb exec-out screencap -p > out/$1-b.png
 echo "== $1 pid=$(adb shell pidof $P)"; node cdp.mjs "$Q"
 adb logcat -d > out/$1.log; grep -E "FATAL|AndroidRuntime|ANR in|Capacitor/Console.*(rror|xception)|IllegalState|Unable to open asset|renderer.*(gone|crash)" out/$1.log | head -12
}
adb shell settings put global hidden_api_policy 1; adb shell dumpsys package com.google.android.webview | grep versionName | head -1
adb install t62.apk; for x in POST_NOTIFICATIONS ACCESS_FINE_LOCATION ACCESS_COARSE_LOCATION; do adb shell pm grant $P android.permission.$x 2>/dev/null; done
open 1-old-first 5
node cdp.mjs 'localStorage["taqweem.rem"]="true";localStorage["taqweem.chk"]="true";localStorage["taqweem.fastrem"]="true";localStorage["taqweem.prem"]="10";localStorage["taqweem.azan"]="true";1'
open 2-old-reminders 45
for i in 3 4 5 6; do open $i-after-ota 9; adb shell "run-as $P sh -c 'ls files/ota; cat shared_prefs/CapWebViewSettings.xml shared_prefs/smaa.ota.xml'"; done
adb install -r t64.apk; open 7-over64 9; open 8-again 9
adb shell cmd connectivity airplane-mode enable; adb shell svc wifi disable; adb shell svc data disable
open 9-offline 9
adb shell input keyevent 4; sleep 2; adb shell am start -W -n $P/.MainActivity | grep Total; sleep 4; adb exec-out screencap -p > out/10-back.png; node cdp.mjs "$Q"
adb uninstall $P; adb install t64.apk; open 11-fresh-offline 9
adb shell svc wifi enable; adb shell svc data enable; adb shell cmd connectivity airplane-mode disable
exit 0
