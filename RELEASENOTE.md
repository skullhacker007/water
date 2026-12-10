# Release Notes — AquaFlow v1.0.0

**App Name:** AquaFlow — Water & Routine  
**Package ID:** `com.dotphoenixsolutions.aquaflow`  
**Version:** `1.0.0` (`versionCode 1`)  
**Developer:** Dot Phoenix Solutions ([https://www.dotphoenixsolutions.com/](https://www.dotphoenixsolutions.com/))  
**Release Date:** December 11, 2026

---

## What's Included in v1.0.0

- Personalized daily hydration setup and goal calculation
- Synchronized glass counts across **Today**, **Water Calendar**, and **Schedule** tabs
- Automatic missed-schedule rebalancing and daily cycle completion celebration
- Native Android exact-alarm reminders with boot recovery and optional voice announcements (TTS)
- Alert-only Wake-Up and Bedtime routine notifications
- Animated ocean wave & fish footer on mid/large screens (`react-native-svg`)
- Light and dark theme support
- Windows desktop standalone build (`AquaFlow.exe`) and Web production bundle (`dist/`)

---

## Build Output Locations

| Target | Path |
|---|---|
| Google Play Store App Bundle (`.aab`) | `android/app/build/outputs/bundle/release/app-release.aab` |
| Android Release `.apk` | `android/app/build/outputs/apk/release/app-release.apk` |
| Android Debug `.apk` | `android/app/build/outputs/apk/debug/app-debug.apk` |
| Windows Desktop `.exe` | `windows/build/AquaFlow.exe` |
| Web Production Bundle | `dist/index.html` |

---

## Google Play Console Pre-Upload Checklist

When you upload to **Google Play Console**, you only need these items on your side:

1. **Upload Keystore (for signing the `.aab`):**
   - Generate `water-upload-key.keystore` with `keytool`, copy `android/keystore.properties.example` to `android/keystore.properties`, and run:
     ```powershell
     cd android
     .\gradlew.bat clean bundleRelease
     ```
     (See `docs/PLAY_STORE_RELEASE.md` for full `keytool` command and details.)
2. **Visual Store Assets:**
   - **512×512 App Icon:** Ready at `assets/play-store-icon-512.png`
   - **1024×500 Feature Graphic** + **at least 2 Phone Screenshots** (e.g., Today, Water Calendar, Schedule, Onboarding)
3. **Play Console Form Answers (also documented in `docs/PLAY_STORE_RELEASE.md`):**
   - **Privacy Policy URL:** `https://www.dotphoenixsolutions.com/resources/privacy-policy`
   - **Terms & Conditions URL:** `https://www.dotphoenixsolutions.com/resources/terms-and-conditions`
   - **Support Email:** `info@dotphoenixsolutions.com`
   - **Data Safety:** **No** user data collected or shared (100% offline-first)
   - **Exact Alarm (`SCHEDULE_EXACT_ALARM`):** Health & Fitness / hydration reminder scheduling
   - **Ads:** No · **Target Audience:** 13+ · Complete the IARC Content Rating questionnaire
