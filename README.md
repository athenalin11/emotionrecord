# Emogo - Experience Sampling App

An experience sampling app that collects users' emotional states through a structured survey, short video logs and GPS location.

## 🌐 Web Demo (adapted version)

**Live demo: https://athenalin11.github.io/emotionrecord/**

A web version is available for online viewing. **It is an adapted version of the original mobile app, not the original product.** The mobile app's code and behavior are unchanged; the differences are:

| Feature | Mobile app (original) | Web demo |
|---|---|---|
| Data storage | SQLite (`utils/database.js`) | Browser localStorage (`utils/database.web.js`); data is never uploaded |
| Video recording | 1-second camera recording (file on device) | 1-second webcam clip via the browser (stored in localStorage; needs HTTPS + camera permission) |
| Daily push reminders | 10:00 / 15:00 / 20:00 | Not supported |
| Data export | System share sheet | Direct JSON download |
| Dialogs | Native Alert | Browser alert / confirm (`utils/alert.web.js`) |
| GPS | Device location | Browser geolocation (requires HTTPS and permission) |

On first visit, 3 records labeled "Demo data" are added, plus ~15 older mood entries so the Insights comparison has something to show; you can clear them in Settings.

Run locally: `npm run web`. Build: `npx expo export -p web` (outputs `dist/`, deployable to GitHub Pages / Vercel / Netlify / EAS Hosting).

## App Info

- Version: 1.0.7
- Platform: Android
- Framework: Expo / React Native

## APK Download

v1.0.7 - Release  
https://expo.dev/accounts/athena_11/projects/emogo-frontend-athenalin11/builds/859b4afa-a978-40fc-8d72-94d2a7d20290

## Features

### 1. Mood Survey (PAD model)
- Pleasure (valence): 1-9 scale
- Arousal: 1-9 scale
- Dominance: 1-9 scale
- Optional text notes

### 2. 1-Second Video Recording
- Automatically records a 1-second clip
- If camera permission is denied, the step is skipped and the flow continues
- Videos are stored in the local cache

### 3. GPS Capture
- Multi-level accuracy strategy (high accuracy → balanced)
- Automatically records latitude, longitude and accuracy

### 4. Local Database
- All records are stored in SQLite
- Three tables: sentiment_records, vlog_records, gps_records
- History browsing

### 5. Daily Reminders
- Three fixed reminders per day (10:00, 15:00, 20:00)
- Can be toggled in Settings

### 6. Data Export
- Export as JSON
- Choose where to save via the system share sheet
- Includes all mood, video and GPS records

### 7. Insights (period comparison)
- Home screen card with a **7 / 30 / 90 day** switch
- Averages of valence, arousal and dominance for the selected period
- Compared with the **previous period of the same length** (▲ / ▼ difference, plus a thinner grey bar for the earlier period)
- Mood mix: stacked bar and chips showing how many entries fell into each mood
- A short, gentle one-line takeaway; friendly empty states when there isn't enough data
- Logic lives in `utils/insights.js`, UI in `utils/InsightsCard.js`

### 9. Gentle Suggestions (with sources)
- Based on your average mood over the last 7 days (or your latest entry), the home screen suggests small lifestyle steps: exercise, diet, sleep, breathing and reaching out
- Mood-to-body explanations (e.g. stress response / cortisol) are kept general and cautious
- Every tip links to a public source:
  - [WHO – Physical activity](https://www.who.int/news-room/fact-sheets/detail/physical-activity)
  - [WHO – Healthy diet](https://www.who.int/news-room/fact-sheets/detail/healthy-diet)
  - [NIMH – Caring for Your Mental Health](https://www.nimh.nih.gov/health/topics/caring-for-your-mental-health)
  - [CDC – About Sleep](https://www.cdc.gov/sleep/about/index.html)
  - [Cochrane – Exercise for depression (Cooney et al., 2013)](https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD004366.pub6/full)
- **Not medical advice**: the app cannot measure hormone levels, and a disclaimer is shown in the card
- Content in `utils/suggestions.js`, UI in `utils/SuggestionsCard.js`

### 8. Mood Colors & Visual Design
- Morandi-style, muted palette (`utils/theme.js`) for a calm, counseling-room feel
- Each entry is classified from valence and arousal (`getMood`) into one of five moods:

| Mood | Color | Rule (valence / arousal) |
|---|---|---|
| 😊 Happy | Goose yellow / warm orange | valence ≥ 6, arousal ≥ 6 |
| 😌 Calm | Sage green / haze blue | valence ≥ 6, arousal < 6 |
| 😔 Low | Deep sea / grey-blue | valence ≤ 4, arousal < 6 |
| 😰 Anxious | Coral / terracotta | valence ≤ 4 (or 5), arousal ≥ 6 (or 7) |
| 😴 Tired | Oat / warm grey | low arousal, neutral valence |

- The record flow shows a live mood preview while you move the sliders
- History cards are tinted by mood (video and GPS entries borrow the color of the nearest mood entry within 10 minutes)
- Home shows "Lately you've felt" with dots for the last 7 entries
- Responsive layout: cards wrap into columns on desktop and stack on phones

## Project Structure

```
app/
├── _layout.js          # Root layout
├── index.js            # Redirects to the tabs
├── record.js           # Recording flow (survey → video → confirm)
├── history.js          # History screen
├── details.js          # Example details screen
└── (tabs)/
    ├── _layout.js      # Tab navigation
    ├── index.js        # Home (statistics)
    └── settings.js     # Settings
utils/
├── database.js         # SQLite operations (native)
├── database.web.js     # localStorage operations (web)
├── alert.js / alert.web.js  # Alert wrapper (native / web)
├── exportData.js       # Data export
├── insights.js         # Period averages & comparison logic
├── InsightsCard.js     # Insights card UI
├── theme.js            # Colors, moods, getMood()
├── notifications.js    # Notification scheduling
└── WebDemoBanner.js    # Banner shown on the web demo
data/
├── sentiment_records.json
├── vlog_records.json
├── gps_records.json
└── emogo_exported_data.json
```

## Testing

### Install
1. Download the APK from the link above
2. Install it on an Android device (you may need to allow unknown sources)
3. Open the app

### Manual Tests

**First launch**
- The app asks for camera, location and notification permissions
- Allowing all of them is recommended for the full experience

**Recording flow**
1. Tap "New Entry" on the home screen
2. Rate the three PAD dimensions (1-9)
3. (Optional) Add a text note
4. Tap "Next"
5. The camera records a 1-second video
6. GPS coordinates are captured automatically
7. A success message is shown when done

**History**
1. Tap "View History" on the home screen
2. Browse the list of records
3. Each record shows time, mood scores and notes

**Data export**
1. Open the "Settings" tab
2. Tap "Export all data"
3. Choose where to save (e.g. Google Drive, Files)
4. Check that the JSON file contains all records

**Notifications**
- Set up daily reminders in Settings
- Reminders are sent at 10:00, 15:00 and 20:00

### Data Validation
- The exported JSON contains three arrays
- `sentiment_records`: mood survey data
- `vlog_records`: video file paths
- `gps_records`: GPS coordinates
- Records from the same entry share the same timestamp

## Tech Stack

| Package | Purpose |
|------|------|
| expo-notifications | Daily reminders |
| expo-sqlite | Local database |
| expo-camera | Video recording |
| expo-file-system | File operations |
| expo-sharing | Export sharing |
| expo-location | GPS location |

## Collected Data

The project has collected 5 real records over about 19 hours; the data files are in the `data/` folder.

## Links

- GitHub Repository: https://github.com/ntu-info/emogo-frontend-athenalin11
- Expo Project: https://expo.dev/accounts/athena_11/projects/emogo-frontend-athenalin11
