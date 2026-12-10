# Google Play Store Publishing Guide — AquaFlow (Water & Routine)

This guide covers everything required to package, sign, and publish **AquaFlow** (`com.dotphoenixsolutions.aquaflow`) by **Dot Phoenix Solutions** (`https://www.dotphoenixsolutions.com/`) to the Google Play Store.

---

## 1. Pre-Publish Assets Included in This Repo

- **App Icons (Isometric Water-in-Glass):**
  - `assets/icon-isometric-1024.png` (1024×1024 master)
  - `assets/play-store-icon-512.png` (512×512 Play Console Store Listing icon)
  - `android/app/src/main/res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher.png` & `ic_launcher_round.png`
- **Store Listing Metadata (`fastlane/metadata/android/en-US/`):**
  - `title.txt` — App title (≤ 30 chars)
  - `short_description.txt` — Short description (≤ 80 chars)
  - `full_description.txt` — Full store description
  - `changelogs/1.txt` — Release notes for `versionCode 1`
- **Privacy Policy:** `PRIVACY_POLICY.md` (hosted at `https://www.dotphoenixsolutions.com/resources/privacy-policy`)
- **Release Signing & Security:**
  - `android/keystore.properties.example`
  - `android/app/build.gradle` (configured for `keystore.properties`, `usesCleartextTraffic = "false"` in release, `minifyEnabled = true`, `shrinkResources = true`)
  - `android/app/proguard-rules.pro` (keeps `com.water.*` native bridge, alarm, boot, notification, and voice classes)

---

## 2. Generate Your Upload Keystore (One-Time Setup)

Run this command in `android/app/` (keep the `.keystore` file and passwords backed up safely — Play App Signing uses this as your upload key):

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore water-upload-key.keystore -alias water-upload -keyalg RSA -keysize 2048 -validity 10000
```

Then copy the template and fill in your credentials:

```bash
cp android/keystore.properties.example android/keystore.properties
```

Edit `android/keystore.properties`:

```properties
storeFile=water-upload-key.keystore
storePassword=YOUR_STORE_PASSWORD
keyAlias=water-upload
keyPassword=YOUR_KEY_PASSWORD
```

> `android/keystore.properties` and `*.keystore` are gitignored so credentials are never committed.

---

## 3. Build the Signed Android App Bundle (`.aab`)

Google Play requires an **Android App Bundle (`.aab`)** for new app submissions:

```bash
cd android
./gradlew clean bundleRelease
```

On Windows PowerShell:

```powershell
cd android
.\gradlew.bat clean bundleRelease
```

The signed bundle will be generated at:
`android/app/build/outputs/bundle/release/app-release.aab`

To also build a release APK for direct device sideload testing:

```bash
./gradlew assembleRelease
```

---

## 4. Google Play Console Checklist

1. **Create App:**
   - App name: `AquaFlow — Water & Routine`
   - Package ID: `com.dotphoenixsolutions.aquaflow`
   - Default language: `English (United States)`
   - App or game: `App` · Free
2. **Store Listing:**
   - Upload `assets/play-store-icon-512.png` as the App Icon (512×512)
   - Upload a Feature Graphic (1024×500 PNG/JPG)
   - Upload at least 2 Phone screenshots (1080×1920 or 9:16) and optionally Tablet screenshots
   - Copy text from `fastlane/metadata/android/en-US/title.txt`, `short_description.txt`, and `full_description.txt`
3. **App Content → Privacy Policy & Store Contact:**
   - **Privacy Policy URL:** `https://www.dotphoenixsolutions.com/resources/privacy-policy`
   - **Terms & Conditions URL:** `https://www.dotphoenixsolutions.com/resources/terms-and-conditions`
   - **Developer Website:** `https://www.dotphoenixsolutions.com/`
   - **Support Email:** `info@dotphoenixsolutions.com`
4. **App Content → Data Safety:**
   - **Does your app collect or share any of the required user data types?** → **No** (all hydration, profile, and reminder data is stored locally on the device).
5. **App Content → Exact Alarm Permission (`SCHEDULE_EXACT_ALARM`):**
   - Declare **Health & Fitness / Reminder & Alarm** core functionality: exact alarms are required so scheduled hydration reminders fire reliably at user-configured times.
6. **App Content → Advertising ID / Content Rating / Target Audience / Health:**
   - No ads (`Contains ads: No`)
   - Target audience: `13+` (general wellness utility; not directed at children)
   - Complete the IARC Content Rating questionnaire (expected: **Everyone / PEGI 3**)
   - Health & Wellness: General wellness & hydration tracking only (disclaimer included in Store Listing, Privacy Policy, and Settings)
7. **Release → Internal Testing → Production:**
   - Upload `app-release.aab`, paste `fastlane/metadata/android/en-US/changelogs/1.txt` into Release Notes, test on an internal track device, and promote to Production after final approval.
