# Velora

<div align="center">

<img src="assets/velora.png" width="180" alt="Velora Logo"/>

# Velora

### 📞 AI-powered voice reminders that actually reach you.

<p align="center">
  Velora transforms forgotten reminders into real conversations through intelligent voice-call based reminders, realtime syncing, and a futuristic mobile experience.
</p>

<br/>

<p align="center">
  <img src="https://img.shields.io/badge/React%20Native-Mobile%20App-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"/>
  <img src="https://img.shields.io/badge/Expo-Framework-000020?style=for-the-badge&logo=expo"/>
  <img src="https://img.shields.io/badge/Supabase-Realtime%20Backend-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white"/>
  <img src="https://img.shields.io/badge/TypeScript-Strict%20Typing-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/>
</p>

<p align="center">
  <a href="#-why-velora">Why Velora</a> •
  <a href="#-features">Features</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-local-setup">Setup</a>
</p>

</div>

---

# 💡 Why Velora?

Most reminder apps fail for one simple reason:

People ignore notifications.

Velora replaces passive notifications with **actual voice calls**, making reminders feel urgent, personal, and difficult to dismiss. Instead of silently vibrating in the background like every other forgotten productivity app, Velora actively reaches the user at the right moment and logs every interaction in a realtime activity timeline.

This project was built with a product-first mindset focused on:

- 📞 Human-centered reminder delivery
- ⚡ Fast reminder creation
- 🔄 Realtime synchronization
- 🎨 Premium mobile experience
- 📊 Clear reminder accountability

---

# ✨ Features

## 📞 Smart Voice Reminder System
- Create reminders with title, notes, urgency, repeat rules, and scheduling
- Designed for future AI voice-call integrations
- Built for fast reminder creation with minimal friction

## 🔄 Realtime Sync
- Supabase realtime subscriptions keep reminders instantly updated
- Activity timeline updates live across sessions and devices

## 📊 Activity Timeline
- Track reminder events and call outcomes
- Clear historical logs for accountability and visibility

## 🔍 Search & Filtering
- Quickly find reminders through filters and search
- Designed for scalability as reminder volume grows

## 🎨 Modern UI System
- Ambient gradients and futuristic mobile aesthetics
- Centralized design system for consistency
- Reusable UI primitives for maintainability

---

# 📱 App Screens

| Home | Reminders | Activity |
|------|------|------|
| ![](assets/home.png) | ![](assets/reminders.png) | ![](assets/activity.png) |

> Replace placeholder screenshots with actual app captures. Humans trust visuals more than paragraphs. Primitive behavior, but extremely effective.

---

# 🏗 Architecture

```mermaid
graph TD

A[React Native App] --> B[Supabase Backend]

B --> C[Authentication]
B --> D[Realtime Database]
B --> E[Reminder Events]
B --> F[Profiles]

A --> G[UI Components]
A --> H[Navigation]
A --> I[Theme System]
```

---

# ⚙️ Tech Stack

| Technology | Purpose |
|---|---|
| React Native | Cross-platform mobile development |
| Expo | Development workflow and tooling |
| TypeScript | Type-safe scalable development |
| Supabase | Auth, database, realtime subscriptions |
| React Navigation | App navigation management |

---

# 🧠 Engineering Decisions

## Why React Native + Expo?
- Faster iteration speed
- Native mobile feel with a shared codebase
- Easier deployment workflow

## Why Supabase?
- Realtime subscriptions out of the box
- Authentication + database in a single backend platform
- Rapid backend development without unnecessary infrastructure overhead

## Why TypeScript?
- Safer scaling
- Better maintainability
- Stronger developer experience for larger codebases

---

# 📂 Project Structure

```bash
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

---

# 📡 Realtime Behavior

Velora uses Supabase realtime subscriptions for live synchronization.

### Realtime Flows
- 🔄 Reminder creation updates instantly
- 📞 Call outcome events appear live in Activity
- 📱 Pull-to-refresh supported for manual sync

---

# 🗄 Database Schema

## `profiles`

| Field | Type |
|---|---|
| id | uuid |
| email | text |
| phone | text |
| timezone | text |

---

## `reminders`

| Field | Type |
|---|---|
| id | uuid |
| user_id | uuid |
| title | text |
| notes | text |
| scheduled_at | timestamptz |
| repeat_rule | none / daily / weekly / monthly |
| status | scheduled / pending / completed / canceled |
| urgency | low / normal / high / critical |
| phone | text |

---

## `reminder_events`

| Field | Type |
|---|---|
| id | uuid |
| user_id | uuid |
| reminder_id | uuid |
| event_type | text |
| detail | text |
| payload | jsonb |
| created_at | timestamptz |

---

# 🎨 Design System

Velora follows a centralized theming architecture.

### Includes:
- 🎨 Shared color palette
- ✍️ Typography system
- 📏 Spacing tokens
- 🌑 Shadow utilities
- 🧩 Reusable UI primitives

### Core Components
- `AppText`
- `PrimaryButton`
- `SegmentedControl`
- `SearchInput`

---

# 🚀 Local Setup

## 1️⃣ Install Dependencies

```bash
npm install
```

## 2️⃣ Start Development Server

```bash
npm run start
```

---

# 🔐 Environment Variables

Create a `.env` file:

```env
EXPO_PUBLIC_SUPABASE_URL=your_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_key
```

---

# 📦 Android APK Build

## Install EAS CLI

```bash
npm install -g eas-cli
```

## Login

```bash
eas login
```

## Configure Build

```bash
eas build:configure
```

## Generate APK

```bash
eas build -p android --profile preview
```

---

# 🚀 Future Roadmap

- [ ] AI-generated reminder summaries
- [ ] Twilio voice call integration
- [ ] Shared reminders
- [ ] Offline-first synchronization
- [ ] Wearable support
- [ ] AI scheduling assistant
- [ ] Smart urgency prediction

---

# 🤝 Contributing

Contributions, ideas, and improvements are welcome.

If you're building systems that merge AI, realtime infrastructure, and strong product design, this project will probably interest you. Humanity occasionally produces useful things between doomscrolling sessions.

---

# 📜 License

MIT License

---

<div align="center">

### Built with product thinking, realtime systems, and unhealthy amounts of debugging.

</div>
