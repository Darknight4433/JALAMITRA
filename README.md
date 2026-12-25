# JalaMitra — Smart Agriculture Intelligence Platform

JalaMitra is a real-time IoT smart irrigation web platform built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS**, **Framer Motion**, **Recharts**, and **Firebase Realtime Database**. It connects directly to an ESP32-based smart irrigation controller for live telemetry, remote pump control, automation, alerts, and historical analytics.

> **No fabricated data:** JalaMitra never generates fake live sensor values or hardcoded connection statuses. All metrics and charts reflect actual Firebase Realtime Database records under `/farm`.

## Routes

- `/dashboard` — Overview Dashboard with live KPIs, circular gauges, system health, and recent soil moisture trend.
- `/sensors` — Detailed live probe telemetry, ADC calibration readout, and diagnostics table.
- `/irrigation` — Automatic/manual mode switch, confirmed manual pump control, Water Now, Emergency Stop safety latch, and automation sliders.
- `/analytics` — Recharts historical graphs (`24 Hours`, `7 Days`, `30 Days`) and daily watering cycles derived from `/farm/logs`.
- `/alerts` — Live fault detection (`Critical`, `Warning`, `Info`) with acknowledgement controls.
- `/logs` — Searchable audit trail with source filter and CSV export.
- `/settings` — Full configuration of thresholds, pump timings, and ADC calibration values.

## Firebase Realtime Database Schema

```json
{
  "farm": {
    "sensors": {
      "soilMoisture": 48.5,
      "soilRaw": 2140,
      "temperature": 29.4,
      "humidity": 64.0,
      "lastUpdated": 1735139000000
    },
    "status": {
      "online": true,
      "pumpState": false,
      "autoMode": true,
      "lastWatered": 1735135400000,
      "wateringCount": 12
    },
    "control": {
      "pumpCommand": false,
      "autoMode": true,
      "waterNow": false,
      "emergencyStop": false
    },
    "settings": {
      "drynessThreshold": 35,
      "pumpDuration": 15,
      "waitDuration": 300,
      "dryCalibration": 3200,
      "wetCalibration": 1200,
      "highTempThreshold": 38
    },
    "history": {},
    "logs": {}
  }
}
```

## Local Development

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env` if you want to override Firebase settings via Vite environment variables.

## Production Build & Render Deployment

- **Build command:** `npm install && npm run build`
- **Publish directory:** `dist`
- **SPA Fallback Routing:** Included via `public/_redirects` and `render.yaml` (`/* -> /index.html` with 200 rewrite) so refreshing nested routes never produces a 404.

## Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial commit: JalaMitra smart irrigation platform"
git branch -M main
git remote add origin https://github.com/Darknight4433/JALAMITRA-.git
git push -u origin main
```
