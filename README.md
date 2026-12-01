# Kommercial Kings Mobile App (iOS & Android)

Native Expo (React Native) app for **Kommercial Kings Ad Agency, LLC** (`kommercialkingsmedia.com`), configured for **Apple App Store** (`com.kommercialkingsmedia.app`) and **Google Play** (`com.kommercialkingsmedia.app`) via Expo EAS Cloud Build.

## 1. Install & Preview on Your Phone (Expo Go)
```bash
cd ~/Documents/Codex/kommercial-kings-app
npm install
npx expo start
```
Scan the QR code with the **Expo Go** app on iPhone or Android to test all four tabs (*Home*, *Demos*, *Promos*, *Book*) and native MP3 playback live.

## 2. Build for Apple App Store & Google Play (Cloud Builds — No Xcode Needed)
```bash
npm install -g eas-cli
eas login
eas build --platform all --profile production
```
- **iOS:** Produces a signed `.ipa` ready for TestFlight / App Store Connect (`eas submit --platform ios`).
- **Android:** Produces a signed `.aab` App Bundle ready for Google Play Console (`eas submit --platform android`).
