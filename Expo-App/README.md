# Healthcare Organizer

An Expo and React Native app for keeping appointment details, visit notes, and questions together. The home screen also retains the original rainwater collection calculator.

## Features

- Create, edit, search, filter, and delete appointments.
- Set optional local reminders one day or one week before an appointment.
- Keep visit notes linked to appointments.
- Get offline question prompts based on note keywords, or add questions manually.
- Prioritize questions, mark them as asked, and reassign them to appointments.
- Review upcoming appointments and pending questions from the dashboard.
- Share a question list as text.
- Read the privacy and medical disclaimer, or clear app data and scheduled reminders.

The app has no healthcare backend. Appointment, note, and question data is held in app state; the notification preference is stored locally. Question prompts are organizational reminders, not medical advice. Discuss care decisions with a qualified clinician.

## Run locally

Requirements: Node.js compatible with Expo SDK 58.

```powershell
cd Expo-App
npm ci --legacy-peer-deps
npm start
```

Use the Expo CLI prompts to open the app on Android, iOS, or web.

## Checks

```powershell
npm test
npm run lint
npx tsc --noEmit
```

## Android APK

Pushing changes to `main` that touch `Expo-App/` starts the **Build Android APK** GitHub Actions workflow. You can also start it manually from the repository's Actions tab. When the run completes, download the `healthcare-organizer-debug-apk` artifact. It is a debug-signed APK for testing, not a Play Store release.

## Branding assets

The launcher icon, Android adaptive icon layers, splash image, and web favicon use the stethoscope artwork in [`assets/brand/stethoscope.svg`](assets/brand/stethoscope.svg). The Android themed icon uses its single-color variant in [`assets/brand/stethoscope-monochrome.svg`](assets/brand/stethoscope-monochrome.svg). Expo configuration lives in [`app.json`](app.json).
