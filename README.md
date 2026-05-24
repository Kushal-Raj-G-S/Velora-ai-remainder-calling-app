# Velora

<img src="assets/velora.png" alt="Velora" width="220" />

Velora turns reminders into real conversations. You schedule a moment, Velora calls at the right time, and the outcome lands in a clean activity timeline so you always know what happened.

## Why Velora

- Calls cut through the noise when notifications get ignored
- A fast, focused creation flow keeps friction low
- Realtime sync means every device stays up to date

## What it does

- Create voice reminders with title, details, and timing
- Track outcomes like call delivered, failed, or completed
- Search and filter reminders by status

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
