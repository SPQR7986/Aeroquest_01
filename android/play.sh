#!/bin/bash
# Plays the debug app on a connected emulator (1080x2400) and keeps pictures and errors in screens/.
set -u
mkdir -p screens; APP=com.bridgewatchstudios.aerostart; APK=$(find "$1" -name app-debug.apk)
shot() { adb exec-out screencap -p > "screens/$1.png"; }
adb install -r "$APK" || exit 1
adb logcat -c
adb shell am start -W -n $APP/.MainActivity; sleep 8
# spot <button> <picture>: takes pictures until the button is there (a simulated phone can be slow) and prints where it is.
spot() {
  for i in 1 2 3 4 5 6 7 8 9 10; do
    adb get-state >/dev/null || { echo 'The emulator itself stopped'; exit 1; }
    shot "$2"; python3 android/spot.py "$1" "screens/$2.png" 2>/dev/null >spot.txt && { cat spot.txt; return; }; sleep 3
  done
  echo "No $1 button in $2"; cat spot.txt; adb shell dumpsys window | grep mCurrentFocus; adb logcat -d | grep -i 'CONSOLE\|AndroidRuntime\|ANR in' | tail -20; exit 1
}
FLY=$(spot fly 1-menu) || { echo "$FLY"; exit 1; }; PRIV=$(spot privacy 1-menu) || { echo "$PRIV"; exit 1; }; echo "Fly at $FLY, privacy at $PRIV"
adb shell input tap $FLY; sleep 2
SKIP=$(spot skip 2-lesson) || { echo "$SKIP"; exit 1; }; echo "Lesson opened, skip at $SKIP"; adb shell input tap $SKIP; sleep 5; shot 3-flight
adb shell input swipe 540 1500 800 1500 700; sleep 1; shot 4-steer
adb shell input keyevent KEYCODE_BACK; sleep 1; R=$(spot fly 5-back-pauses) || { echo "$R"; exit 1; }; echo "Back paused the flight, Keep flying at $R"
adb shell input keyevent KEYCODE_HOME; sleep 2; adb shell am start -W -n $APP/.MainActivity; sleep 2; shot 6-returned
adb shell am force-stop $APP; adb shell am start -W -n $APP/.MainActivity; sleep 3; R=$(spot fly 7-restarted) || { echo "$R"; exit 1; }; echo "Menu again after a restart"
adb shell input tap $PRIV; sleep 4; shot 8-legal-link
adb shell dumpsys activity activities | grep -m1 -i 'topResumedActivity\|mResumedActivity' | tee screens/top.txt
adb logcat -d > screens/log.txt
if grep -E "FATAL EXCEPTION|chromium.*Uncaught|ANR in $APP" screens/log.txt | grep -v 'com.google'; then echo 'Errors in the log'; exit 1; fi
