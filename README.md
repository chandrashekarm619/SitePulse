
# SitePulse — Website Availability Checker

🚀 **Live Demo:**[ https://render.com/docs/node-version](https://sitepulse-uu3w.onrender.com/)
A simple website availability checker that monitors website status and response time.
<<<<<<< HEAD
# SitePulse — Simple Website Availability Checker

SitePulse is a modern, full-stack website availability monitoring dashboard built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **shadcn/ui-style components**, **Motion**, **Recharts**, and an **Express.js** backend.

It checks website availability server-side, measures response latency in milliseconds, inspects HTTP status codes, logs monitoring history, and includes built-in SSRF protection.

---

## Features

- **Instant Website Availability Checker**: Enter any `http://` or `https://` URL to check whether it is **UP** or **DOWN**, inspect HTTP status codes (including distinguishing reachable `4xx`/`5xx` responses from unreachable `DOWN` errors), view response time (`ms`), and add checked websites directly to your monitor list.
- **Website Monitor Watchlist**: Track multiple websites, check individual sites, check selected sites, or run a **Check All** batch scan.
- **Monitoring History**: Filter recorded checks by **All**, **Online**, or **Offline**, search by URL, and clear history from either History or Settings.
- **Analytics**: View uptime percentage, response-time trend charts, and check outcome breakdowns, with an explicit toggle separating **Demo Baseline Data** from **Live Backend Data**.
- **Light & Dark Themes**: Persisted in `localStorage` with a smooth header/settings toggle.
- **SSRF Protection**: Blocks `localhost`, loopback, private IPv4/IPv6 ranges, and cloud metadata endpoints—including across HTTP redirects.

---

## Project Structure

```text
sitepulse/
├── server/
│   ├── index.js                  # Express server entry point (port 3001)
│   ├── routes/
│   │   ├── healthRoutes.js       # GET /api/health
│   │   ├── checkRoutes.js        # POST /api/check
│   │   ├── monitorRoutes.js      # GET/POST/DELETE /api/monitors & batch check
│   │   └── historyRoutes.js      # GET/DELETE /api/history
│   ├── services/
│   │   ├── checkerService.js     # HTTP/HTTPS probe, redirect & timeout handling
│   │   └── storeService.js       # JSON file persistence (server/data/store.json)
│   └── utils/
│       ├── ssrfGuard.js          # Private/local IP & DNS validation
│       └── urlValidator.js       # URL format and protocol validation
├── src/
│   ├── components/
│   │   ├── ui/                   # Reusable shadcn/ui-style primitives
│   │   ├── AddMonitorDialog.tsx
│   │   ├── EmptyState.tsx
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── StatCard.tsx
│   │   ├── StatusBadge.tsx
│   │   └── WebsiteCheckerCard.tsx
│   ├── hooks/
│   │   ├── useAnimatedNumber.ts
│   │   ├── useSitePulseData.ts
│   │   └── useTheme.ts
│   ├── lib/
│   │   ├── api.ts                # Frontend REST client
│   │   ├── demoAnalytics.ts      # Clearly labeled demo baseline dataset
│   │   └── utils.ts
│   ├── pages/
│   │   ├── AnalyticsPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── HelpPage.tsx
│   │   ├── MonitoringHistoryPage.tsx
│   │   ├── SettingsPage.tsx
│   │   └── WebsiteMonitorPage.tsx
│   ├── types/
│   │   └── monitoring.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Prerequisites

- **Node.js** 18+ (LTS recommended) and **npm**

---

## Installation

1. Navigate to the project folder:

   ```bash
   cd sitepulse
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

---

## Running the Application

### Development (Frontend + Backend together)

```bash
npm run dev
```

- **Frontend (Vite)**: `http://localhost:5173`
- **Backend (Express API)**: `http://localhost:3001` (proxied automatically via `/api`)

### Running Frontend and Backend Separately

Terminal 1 (Backend):

```bash
npm run dev:server
```

Terminal 2 (Frontend):

```bash
npm run dev:client
```

### Type Checking & Production Build

```bash
npm run typecheck
npm run build
npm start
```

---

## REST API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health check |
| `POST` | `/api/check` | Check availability of `{ "url": "https://example.com" }` |
| `GET` | `/api/monitors` | List monitored websites |
| `POST` | `/api/monitors` | Add a website (`{ "name": "...", "url": "..." }`) |
| `POST` | `/api/monitors/:id/check` | Re-check a monitored website |
| `POST` | `/api/monitors/check-all` | Check all or selected monitors (`{ "ids": [...] }`) |
| `DELETE` | `/api/monitors/:id` | Remove a monitored website |
| `GET` | `/api/history` | Retrieve monitoring history (optional `?status=online|offline`) |
| `DELETE` | `/api/history` | Clear monitoring history |
=======
# SitePulse
>>>>>>> 696ea9be191656f72e29877a6ea34a26cf337a7e
