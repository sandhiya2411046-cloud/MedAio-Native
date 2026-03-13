# MedAio – Android Studio Deployment Guide

## Prerequisites
- Android Studio Hedgehog (2023.1.1) or newer
- JDK 17
- Node.js 18+
- Android SDK API 34

---

## Step 1 – Open in Android Studio

1. Clone the project
2. Run `npm install` in root
3. In Android Studio: **File → Open** → select the `android/` folder
4. Wait for Gradle sync to complete

---

## Step 2 – Firebase Setup (Required)

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create project: **MedAio**
3. Add Android app with package: `com.medaio.health`
4. Download `google-services.json`
5. Place at: `android/app/google-services.json`
6. Enable in Firebase Console:
   - ✅ Authentication (Email, Phone, Google)
   - ✅ Cloud Firestore
   - ✅ Cloud Storage
   - ✅ Cloud Messaging

---

## Step 3 – Google Maps API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Enable these APIs:
   - Maps SDK for Android
   - Places API
   - Directions API
   - Geocoding API
3. Create API Key → restrict to `com.medaio.health`
4. Add to `android/local.properties`:
   ```
   GOOGLE_MAPS_API_KEY=AIza...your...key
   ```

---

## Step 4 – Run Debug Build

### From Android Studio:
1. Connect device or start AVD (Android Virtual Device)
2. Select `app` configuration
3. Click ▶ **Run**

### From Terminal:
```bash
# Start Metro bundler
npm start

# In new terminal, run on Android
npm run android
```

---

## Step 5 – Create Release Keystore

```bash
keytool -genkey -v \
  -keystore android/app/medaio-release.keystore \
  -alias medaio \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -dname "CN=MedAio, OU=Healthcare, O=MedAio Inc, L=Coimbatore, ST=Tamil Nadu, C=IN"
```

Add to `android/gradle.properties`:
```properties
RELEASE_STORE_FILE=medaio-release.keystore
RELEASE_STORE_PASSWORD=your_store_password
RELEASE_KEY_ALIAS=medaio
RELEASE_KEY_PASSWORD=your_key_password
```

---

## Step 6 – Build Release APK / AAB

```bash
# Release APK (for direct install / testing)
npm run build:android:apk
# Output: android/app/build/outputs/apk/release/app-release.apk

# Release AAB (for Play Store upload)
npm run build:android:release
# Output: android/app/build/outputs/bundle/release/app-release.aab
```

---

## Step 7 – Verify the Build

```bash
# Install release APK on connected device
adb install android/app/build/outputs/apk/release/app-release.apk

# View logs
adb logcat -s ReactNative:V ReactNativeJS:V MedAio:V
```

---

## Step 8 – Play Store Submission Checklist

- [ ] `google-services.json` placed in `android/app/`
- [ ] `GOOGLE_MAPS_API_KEY` set
- [ ] Release keystore generated and configured
- [ ] AAB built successfully
- [ ] App tested on Android 8.0+ device
- [ ] All permissions working (Location, Camera, Phone)
- [ ] Firebase Auth working (Email, Phone OTP, Google)
- [ ] Push notifications received
- [ ] Emergency calls functional

---

## Common Issues

| Problem | Fix |
|---------|-----|
| `google-services.json` not found | Place in `android/app/` (not root) |
| Gradle sync fails | Update Android Studio to latest |
| Maps shows grey tiles | Check API key restrictions |
| Firebase Auth fails | Verify SHA-1 in Firebase console |
| Build fails: "SDK not found" | Set `ANDROID_HOME` env variable |
| Metro bundler error | `npm start -- --reset-cache` |
| `./gradlew` permission denied | `chmod +x android/gradlew` |

---

## MedAio App Architecture (Android)

```
MainActivity (React Native host)
    └── React Native bridge
            └── AppRegistry("MedAio") → src/App.tsx
                    ├── AppProvider (Context + Reducer)
                    ├── AppNavigator (React Navigation)
                    │       ├── HomeScreen
                    │       ├── DoctorsScreen + Map (Google Maps)
                    │       ├── EmergencyScreen (tel: + GPS)
                    │       ├── RecordsScreen (Firebase Storage)
                    │       └── ProfileScreen
                    └── Firebase SDK
                            ├── Auth (Email / Phone / Google)
                            ├── Firestore (appointments, records)
                            ├── Storage (medical documents)
                            └── FCM (push notifications)
```
