#!/bin/bash
# Plays the debug app on a connected emulator (1080x2400) and keeps pictures and errors in screens/.
set -u
mkdir -p screens; APP=com.bridgewatchstudios.aerostart; APK=$(find "$1" -name app-debug.apk)
shot() { adb exec-out screencap -p > "screens/$1.png"; }
adb install -r "$APK" || exit 1
adb logcat -c
adb shell am start -W -n $APP/.MainActivity; sleep 12; shot 1-menu
FLY=$(python3 android/spot.py fly screens/1-menu.png); PRIV=$(python3 android/spot.py privacy screens/1-menu.png); echo "Fly at $FLY, privacy at $PRIV"
adb shell input tap $FLY; sleep 2; shot 2-lesson
adb shell input tap $(python3 android/spot.py skip screens/2-lesson.png); sleep 5; shot 3-flight
adb shell input swipe 540 1500 800 1500 700; sleep 1; shot 4-steer
adb shell input keyevent KEYCODE_BACK; sleep 1; shot 5-back-pauses
adb shell input keyevent KEYCODE_HOME; sleep 2; adb shell am start -W -n $APP/.MainActivity; sleep 2; shot 6-returned
adb shell am force-stop $APP; adb shell am start -W -n $APP/.MainActivity; sleep 8; shot 7-restarted
adb shell input tap $PRIV; sleep 4; shot 8-legal-link
adb shell dumpsys activity activities | grep -m1 -i 'topResumedActivity\|mResumedActivity' | tee screens/top.txt
adb logcat -d > screens/log.txt
if grep -E "FATAL EXCEPTION|Uncaught|ANR in $APP" screens/log.txt | grep -v 'com.google'; then echo 'Errors in the log'; exit 1; fi
