# Stride — React Native Habit Tracker (Expo Go Ready)

A clean, native-feeling Habit Tracker built with **React Native**, **TypeScript**, and **Expo SDK 58**, designed to run seamlessly in **Expo Go** on both **iOS** and **Android** with zero custom native build setup.

## Features

- **Daily Tracker (`Today`)**:
  - Interactive 7-day date strip with daily completion dots (jump back/forth across the week).
  - Circular SVG progress ring showing live completion percentage and active streak badge.
  - Supports both **Simple Check-in** habits (Yes/No) and **Target Counter** habits (e.g., `5 / 8 glasses`, `20 pages`).
  - Time-of-day filters (`All`, `Morning`, `Afternoon`, `Evening`).
  - Tactile haptic feedback (`expo-haptics`) and spring animations.
- **Analytics (`Stats`)**:
  - 30-day completion rate, best streak, total completions, and active streaks.
  - Last 7 days bar chart & 10-week GitHub-style consistency heatmap.
  - Per-habit 30-day progress breakdown.
- **Habit Creation & Detail Modals**:
  - One-tap starter templates (Drink Water, Morning Walk, Read, Meditate, Workout, Journal).
  - Custom icons, 8 accent colors, weekday frequency scheduler, and counter units.
  - Interactive monthly calendar inside each habit's detail view to toggle past days.
- **Settings & Offline Storage**:
  - Persistent local storage via `@react-native-async-storage/async-storage`.
  - System / Light / Dark theme switcher, haptics toggle, Monday/Sunday week start.
  - Export JSON backup, reload demo data, or reset all data.

## Running on Your Phone with Expo Go (Android & iOS)

1. **Install dependencies** inside the `habit-tracker` folder:
   ```bash
   cd habit-tracker
   npm install
   npx expo install --fix
   ```
   *(Running `npx expo install --fix` automatically pins every package to the exact version expected by your installed Expo Go app.)*

2. **Start the Expo dev server**:
   ```bash
   npx expo start
   ```
   *(If your phone and computer are on different Wi-Fi networks, use `npx expo start --tunnel`.)*

3. **Open in Expo Go**:
   - **iOS**: Install **Expo Go** from the App Store and scan the terminal QR code with the default iOS Camera app.
   - **Android**: Install **Expo Go** from the Google Play Store and scan the QR code inside the Expo Go app.
