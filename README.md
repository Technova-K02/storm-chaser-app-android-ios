# Storm Chaser App (Speer Technologies Mobile Assessment)

Mobile app for storm chasing hobbyist meteorologists: fetches weather by current location, captures storm photos with metadata, persists reports locally, and visualizes storm locations on a map.

## Tech Stack

- Expo + React Native + TypeScript
- React Navigation (tabs + native stack)
- Open-Meteo API for current weather + forecast
- `expo-camera` + `expo-location`
- `expo-sqlite` for local persistence
- `react-native-maps` for map visualization
- Jest (`jest-expo`) for unit tests

## Features Implemented

- Weather (by device location)
  - Current conditions: temperature, wind speed/direction, precipitation, condition summary
  - 5-day forecast
  - Pull-to-refresh
  - “Not found” state when retrieval fails
  - Local caching of the last successful weather payload for offline-ish viewing
- Storm documentation
  - Capture photo with the device camera
  - Auto-add metadata:
    - Location coordinates
    - Date/time
    - Weather snapshot (from last Weather refresh)
  - Manual metadata fields:
    - Notes/description
    - Storm type/classification
- Data persistence
  - Photo saved to app document storage
  - Metadata saved to SQLite (`storms` table)
- Navigation
  - Bottom tabs: Weather, Capture, Log, Map, Settings
  - Log list + report details screen

## Bonus Features Included

- Forecast integration (Weather tab)
- Map visualization of documented storm locations (Map tab)
- Offline-ish behavior via cached weather + on-device storm storage
- Dark mode support (system + manual override in Settings)
- Skeleton loaders (Weather + Log)
- Pull-to-refresh (Weather + Log)

## Project Structure (High Level)

- `src/core/*`: app root, navigation, theming
- `src/db/*`: SQLite init + db handle
- `src/features/weather/*`: API client, caching, weather UI
- `src/features/storms/*`: storm repo + capture/log UI
- `src/features/map/*`: storm pins map
- `src/features/settings/*`: theme + clear-local-data
- `src/components/*`: small reusable UI building blocks

This app uses a simple “features + repository” architecture:
- UI screens call feature-level services (`weatherApi`, `stormsRepo`)
- SQLite access is centralized and initialized once (`src/db/initDb.ts`)

## Running Locally

1. Install dependencies:
   - `npm install`
2. Start:
   - `npm start`
3. Run on a device:
   - Use Expo Go on Android/iOS, or an emulator/simulator if you have one.

Notes:
- Location and Camera permissions are requested at runtime.
- Map support depends on platform capabilities; it’s intended for device/emulator.

## Tests

Run unit tests:

```bash
npm test
```

## Known Limitations / Tradeoffs

- Storm “weather conditions” metadata is taken from the last successful refresh in the Weather tab (so it can be stale). This keeps the capture flow fast/offline-friendly.
- No cloud sync is included (not required). Everything is stored locally.

## Assessment Deliverables Checklist

- App code (this repo)
- Private GitHub repo + invite `developer@speer.io`
- Screen recording (20–40s) showing app startup + quick walkthrough
- Submission PDF (template suggested in `docs/SUBMISSION_TEMPLATE.md`)
- AI usage disclosure (`docs/AI_USAGE.md`)
- Time log (`docs/TIME_LOG.md`)
