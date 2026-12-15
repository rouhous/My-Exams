# Android app workspace — جاهز للاختبارات

This directory is reserved for the Android application build and app-only fixes.

## Scope
- Apply the mobile safe-area / status-bar spacing corrections across the Android app pages.
- Correct bottom navigation and footer/privacy-bar overlap in the app container.
- Leave the chat bubble unchanged.
- Do not modify the hosted website as part of this work.

## Current state
- The available artifact is the APK: `Jahez-Exams-1.3.12-statusbar-c4a93b68.apk`.
- The original Android Studio project and signing keystore have not yet been supplied.
- An APK alone is not a safe substitute for the original source project and cannot guarantee a compatible signed update.

## Next required inputs
1. Original Android Studio project ZIP or the exact Android source repository.
2. Original signing keystore and its alias/passwords, supplied securely (do not commit credentials here).

No rebuilt APK or source-code patch has been committed yet.