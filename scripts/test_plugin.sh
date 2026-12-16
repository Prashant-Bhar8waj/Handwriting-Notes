#!/bin/bash
# Runs every drawing, slider, button and review block of the Obsidian plug-in against a stand-in page (no Obsidian needed).
# Use after every change to main.js, before restarting Obsidian. Prints one line per drawing; exits 1 if anything failed.
here="$(cd "$(dirname "$0")" && pwd)"
out=$(PLUGIN_MAIN_JS="$here/../app/main.js" osascript -l JavaScript "$here/test_plugin.js" 2>&1)
echo "$out"
if echo "$out" | grep -q "ERROR"; then echo "PLUG-IN TEST FAILED"; exit 1; fi
echo "plug-in test passed: $(echo "$out" | grep -c ' ok') checks"
