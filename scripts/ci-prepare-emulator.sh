#!/usr/bin/env bash
# Keeps Android's own "… isn't responding" pop-ups from covering the app under test.
# On slow CI machines the home screen (Pixel Launcher) can freeze during boot; its dialog then hides every
# element from the tests. A crash of the app under test still fails its test: the app is gone from the screen.
set -euo pipefail

adb shell settings put global hide_error_dialogs 1
# Android re-reads that setting only when its configuration changes, so change the font scale and put it back.
adb shell settings put system font_scale 1.05
sleep 2
adb shell settings put system font_scale 1.0
sleep 2
# Close a dialog that is already open: it goes away with the app it is about. Android restarts the launcher.
home=$(adb shell cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.HOME | tail -1 | cut -d/ -f1 | tr -d '\r')
adb shell am force-stop "$home"
echo "Error dialogs off, restarted $home"
