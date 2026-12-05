# Job Portal Mobile (React Native + Expo)

React Native (TypeScript) mobile app for the [Spring Boot + MongoDB Job Portal backend](https://github.com/RishikeshPalkar/JobPortal-Backend-SpringBoot-MongoDB/tree/master/backend).

## Backend Endpoints Used

- `GET /allPosts` — Fetch all `JobPost` records (`{ profile, desc, exp, techs }`)
- `GET /posts/{text}` — MongoDB Atlas full-text search across `techs`, `desc`, and `profile`
- `POST /addPost` — Publish a new `JobPost` document

Default backend port is `8013` (per `backend/src/main/resources/application.properties`).

## Features

- **Explore Jobs**: Search via Atlas Search (`GET /posts/{text}`), quick-search tech chips, filter by experience level (`0-1`, `2-4`, `5+` yrs) & tech stack, sort, and pull-to-refresh.
- **Job Details**: Slide-up detail modal with role summary, native OS **Share**, bookmarking, and one-tap similar tech search.
- **Post Job**: Mobile form with experience stepper, tech stack tag composer, quick-add skill pills, and live validation posting to `POST /addPost`.
- **Saved Jobs**: Offline bookmarking persisted with `AsyncStorage`.
- **Settings & Demo Mode**: Configurable Backend URL (`http://10.0.2.2:8013` default on Android Emulator, `http://localhost:8013` on iOS/Web, or custom LAN IP for physical phones), **Test Connection** probe, and an in-memory **Demo Mode** when offline.

## Quick Start

```bash
cd Appfrontend
npm install
npx expo start
```

- Press `a` for Android Emulator (`10.0.2.2:8013` works out of the box against your host's port `8013`).
- Press `i` for iOS Simulator (`localhost:8013`).
- On a physical phone with **Expo Go**, open the **Settings** tab in the app and set the Backend URL to `http://<your-computer-lan-ip>:8013` (or set `EXPO_PUBLIC_API_BASE_URL` before starting Expo).
