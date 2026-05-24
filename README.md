# Velora

![Velora](assets/velora.png)

Velora is a call-first reminder experience that feels cinematic but stays practical. Schedule a reminder, get a real call at the right time, and track every outcome in a clean, focused timeline.

## Highlights

- Call-based reminders with a polished mobile UI
- Real-time updates via Supabase
- Fast creation flow with voice preview
- Designed for a premium, futuristic aesthetic

## Tech stack

- Expo + React Native
- Supabase (auth, data, realtime)
- TypeScript

## Local setup

1. Install dependencies: `npm install`
2. Start the dev server: `npm run start`

## Android APK build (EAS)

1. Install EAS CLI: `npm install -g eas-cli`
2. Log in: `eas login`
3. Configure build (first time only): `eas build:configure`
4. Build an APK: `eas build -p android --profile preview`

The build output page provides the APK download link.

## Environment variables

Set these in your environment or an `.env` file:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## Assets

- App icon and splash: `assets/velora.png`
