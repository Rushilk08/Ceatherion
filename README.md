# CivicAI – Citizen Mobile Application

A React Native (Expo + TypeScript) mobile application for reporting civic grievances, running explainable AI pre-submission triage, tracking complaint timelines, and managing municipal alerts.

## Tech Stack

- **React Native & Expo** (SDK 58) with **TypeScript**
- **React Navigation** (`@react-navigation/native-stack`, `@react-navigation/bottom-tabs`)
- **React Native Reanimated** (`react-native-reanimated`)
- **Lucide React Native** (`lucide-react-native`)
- **AsyncStorage** (`@react-native-async-storage/async-storage`) for local persistence
- **Expo Image Picker** (`expo-image-picker`) for camera and photo gallery evidence
- **Expo Font** (`Archivo`, `Lato`, `Spline Sans Mono`)

## Implemented Screens

1. **Welcome Screen** (`src/app/welcome/WelcomeScreen.tsx`) — Light cyan (`#CAF0FB`) onboarding screen with CivicAI brand header, 3-step indicator, citizen illustration, and Get Started navigation.
2. **Login, OTP & Registration** (`src/app/login/LoginScreen.tsx`, `OtpLoginScreen.tsx`, `RegisterScreen.tsx`) — Mock authentication with field validation, password visibility toggle, OTP verification (`482910`), and new citizen account creation.
3. **Citizen Home Dashboard** (`src/app/home/HomeScreen.tsx`) — Personalized greeting, dynamic impact card, resolved/pending stats, quick actions, municipal announcement strip, and recent complaints.
4. **Submit Grievance** (`src/app/grievance/SubmitGrievanceScreen.tsx`) — Step progress bar, camera & gallery photo evidence capture, 7 category chips, description validation, and ward/location selector.
5. **AI Complaint Analysis** (`src/app/ai-analysis/AIAnalysisScreen.tsx`) — Explainable triage summary, suggested department with reasoning, duplicate complaint check, completeness checks, routing readiness, manual category override, and local submission confirmation (without priority/urgency/severity scoring).
6. **My Complaints** (`src/app/complaints/MyComplaintsScreen.tsx`) — Search, status filter chips (`All`, `Submitted`, `Under Review`, `In Progress`, `Resolved`, `Rejected`), summary metrics, and full progress timeline & rating modal.
7. **Notifications** (`src/app/notifications/NotificationsScreen.tsx`) — Filter tabs (`All`, `Complaint Updates`, `Official Alerts`), read/unread indicators, mark-all-read, and deep link to linked complaints.
8. **Citizen Profile** (`src/app/profile/ProfileScreen.tsx`) — Editable personal details & avatar, saved addresses, language preferences, accessibility toggles, privacy settings, FAQs, and sign out.

## Setup & Execution

```bash
# 1. Open the Citizen Portal project
cd Citizen_portal

# 2. Install dependencies
npm install

# 3. Typecheck
npx tsc --noEmit

# 4. Start Expo development server
npx expo start
```

Open with **Expo Go** on Android/iOS, or press `a` (Android emulator) / `i` (iOS simulator).

> **Prototype Note:** Authentication, AI triage (`src/services/aiAnalysisService.ts`), and grievance routing operate in local prototype mode using AsyncStorage and do not transmit complaints to a live municipal server.
