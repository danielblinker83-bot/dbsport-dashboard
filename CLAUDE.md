# DB Sport Content Management Dashboard

## Tech Stack

- **Framework:** Express + Vite + React (TypeScript)
- **Styling:** Tailwind CSS v3 + shadcn/ui components
- **Charts:** Recharts (bar, line, area charts)
- **Database:** SQLite via better-sqlite3 + Drizzle ORM
- **Routing:** Wouter with hash-based routing
- **State Management:** TanStack React Query for server state
- **Font:** Satoshi (Fontshare) + Inter fallback

## Folder Structure

```
dbsport-dashboard/
├── client/
│   ├── index.html              # Entry HTML with font loading
│   └── src/
│       ├── App.tsx             # Root with sidebar + routing
│       ├── index.css           # Dark theme CSS variables
│       ├── main.tsx            # React entry point
│       ├── components/
│       │   ├── app-sidebar.tsx # Navigation sidebar
│       │   ├── PerplexityAttribution.tsx
│       │   └── ui/            # shadcn/ui components
│       ├── pages/
│       │   ├── instagram.tsx   # Instagram Manager
│       │   ├── analytics.tsx   # Analytics Dashboard
│       │   ├── calendar.tsx    # Content Calendar
│       │   ├── competitors.tsx # Competitor Tracker
│       │   ├── news.tsx        # News Consolidator
│       │   └── not-found.tsx   # 404 page
│       ├── hooks/
│       └── lib/
│           ├── queryClient.ts  # API client config
│           └── utils.ts        # cn() utility
├── server/
│   ├── index.ts               # Express server setup
│   ├── routes.ts              # API routes + seed endpoint
│   ├── storage.ts             # Database operations
│   ├── vite.ts                # Vite dev middleware
│   └── static.ts              # Static file serving
├── shared/
│   └── schema.ts              # Drizzle schema (all models)
├── tailwind.config.ts
├── drizzle.config.ts
├── tsconfig.json
├── vite.config.ts
└── package.json
```

## Component Conventions

- All interactive elements have `data-testid` attributes
- Forms use react-hook-form with zod validation
- API calls go through `apiRequest()` from `@/lib/queryClient`
- Cache invalidation via `queryClient.invalidateQueries()`
- Icons from `lucide-react`
- Dark mode is the default; toggle in header

## Color System

Based on DB Sport branding with green accent:
- **Primary:** HSL 138 70% 45% (bright green, accent)
- **Sidebar:** HSL 152 22% 10% (deep forest green)
- **Background:** HSL 150 8% 7% (near-black with green tint)
- **Cards:** HSL 150 6% 10% (subtle elevation)
- **Chart colors:** Green, Blue, Purple, Amber, Red

## Data Models

- `instagramPosts` — caption, postType, status, scheduledDate, hashtags
- `competitors` — name, platform, handle, followers, engagement, growth
- `newsItems` — title, source, url, summary, topic, isRead
- `calendarEvents` — title, platform, date, status, color, postType

## API Endpoints

All prefixed with `/api/`:
- `GET/POST /instagram` — List/create posts
- `PATCH/DELETE /instagram/:id` — Update/delete post
- `GET/POST /competitors` — List/create competitors
- `DELETE /competitors/:id` — Delete competitor
- `GET/POST /news` — List/create news items
- `PATCH /news/:id/read` — Mark as read
- `GET/POST /calendar` — List/create events
- `DELETE /calendar/:id` — Delete event
- `POST /seed` — Populate demo data

## Important Decisions

1. **Dark-first theme** — Dashboard designed for dark mode as primary, light as secondary
2. **Hash-based routing** — Required for iframe deployment compatibility
3. **Demo data via seed endpoint** — POST to `/api/seed` populates all tables
4. **Inline analytics data** — Analytics page uses hardcoded demo data (Metricool integration TBD)
5. **No localStorage** — Sandboxed iframe restriction; using React state + SQLite for persistence
6. **Dutch + English mix** — UI labels in English, content in Dutch to match DB Sport's brand
