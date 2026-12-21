#!/bin/sh
# wraps iopet-id.rules in a whole rules file for the emulator (test.rules, not kept in the repo)
cd "$(dirname "$0")" && { printf "rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n"; cat iopet-id.rules; printf "  }\n}\n"; } > test.rules
