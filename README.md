# Velora

<div align="center">
	<img src="assets/velora.png" alt="Velora" width="220" />
	<p><strong>Velora</strong> turns reminders into real conversations. Schedule a moment, get a call at the right time, and track every outcome in a clean activity timeline.</p>
</div>

## Overview

Velora is a call-first reminder app built with Expo + React Native and backed by Supabase. It combines a polished, futuristic UI with realtime data updates and a clear workflow: create a reminder, receive the call, then see the outcome logged in the Activity timeline.

## Product goals

- Replace easily ignored push notifications with phone calls
- Reduce friction to set a reminder in under a minute
- Provide reliable, realtime outcomes across devices

## Core features

- Voice reminder creation with title, notes, time, repeat, and urgency
- Realtime reminders list with filtering and search
- Activity timeline for call outcomes and reminder events
- Secure auth and profile data via Supabase
- Beautiful, immersive UI with ambient gradients and depth

## Screens

- Home: snapshot widgets and quick actions
- Reminders: list, filter, search, and quick create
- Activity: timeline of call outcomes
- Settings: profile and notification metadata
- Create Reminder: full scheduling flow

## Architecture

Velora follows a straightforward screen + component architecture:

- `src/screens` contains screen-level containers and data loading
- `src/components` contains reusable UI primitives
- `src/navigation` holds stacks and tabs
- `src/theme` defines design tokens and styling utilities
- `src/lib` contains service clients (Supabase)
- `src/types` holds TypeScript types shared across features

## Data model (Supabase)

Velora uses Supabase for auth, user profiles, and reminder data.

### `profiles`

- `id` (uuid, PK) — Supabase auth user id
- `email` (text)
- `phone` (text)
- `timezone` (text)

### `reminders`

- `id` (uuid, PK)
- `user_id` (uuid, FK -> profiles.id)
- `title` (text)
- `notes` (text, nullable)
- `scheduled_at` (timestamptz)
- `repeat_rule` (text: none|daily|weekly|monthly)
- `status` (text: scheduled|pending|completed|canceled)
- `urgency` (text: low|normal|high|critical)
- `phone` (text)

### `reminder_events` (activity timeline)

- `id` (uuid, PK)
- `user_id` (uuid, FK -> profiles.id)
- `reminder_id` (uuid, FK -> reminders.id, nullable)
- `event_type` (text)
- `detail` (text)
- `payload` (jsonb)
- `created_at` (timestamptz)

## Realtime behavior

- Reminders screen subscribes to `reminders` changes via Supabase realtime
- Activity screen subscribes to `reminder_events` for live updates
- Pull-to-refresh is supported to force a sync

## Theming and design system

- Centralized color palette, spacing, typography, and shadows under `src/theme`
- Consistent text rendering via `AppText`
- Reusable controls like `SegmentedControl`, `SearchInput`, and `PrimaryButton`

## Local setup

1. Install dependencies: `npm install`
2. Start the dev server: `npm run start`

## Environment variables

Create an `.env` file or set these in your environment:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## Android build (APK)

1. Install EAS CLI: `npm install -g eas-cli`
2. Log in: `eas login`
3. Configure build (first time only): `eas build:configure`
4. Build an APK: `eas build -p android --profile preview`

The build output page provides the APK download link.

## Repository structure

```
.
├── App.tsx
├── app.json
├── assets/
├── src/
│   ├── components/
│   ├── data/
│   ├── lib/
│   ├── navigation/
│   ├── screens/
│   ├── theme/
│   ├── types/
│   └── utils/
└── tsconfig.json
```

## Assets

- App icon and splash: `assets/velora.png`
