# Fader Parameters — Couch to MCG 2.0

## UI_MIX

| Slider      | Value | Rationale |
|-------------|-------|-----------|
| Density     | 55    | Mid-range — show enough data to be useful (stats, schedule, logs) but with breathing room. Not a dense dashboard, not a sparse landing page. |
| Pop         | 40    | Subdued-moderate — soft colour accents (emerald greens, warm ambers), gentle shadows, no neon. Calm and motivating, not flashy. |
| Warmth      | 65    | Warm-cozy leaning — rounded corners (`rounded-xl`/`2xl`), soft shadows, earth-tone accents, friendly typography. A coaching companion, not a clinical tool. |
| Strictness  | 60    | Moderately structured — consistent card layout, aligned grids, but with organic elements (hero sections, tip cards). Professional but approachable. |
| Motion      | 45    | Moderate motion — smooth transitions on tab switches, subtle hover states, animated progress bars. Nothing jarring, but not static. |

## DATA_MIX

| Slider       | Value | Rationale |
|--------------|-------|-----------|
| Persistence  | 75    | Local-first with cloud-ready — IndexedDB/SQLite as primary, Firebase sync infrastructure ready. Data survives offline but can sync when connected. |
| Reactivity   | 30    | Mostly static-fetch — data loads on app open, no real-time subscriptions. Refresh on user action. Firebase sync can be eventual. |
| Privacy      | 50    | Mid-range — optional auth for cloud sync. Local mode requires no login. When syncing, email/Google OAuth. Row-level security when cloud enabled. |
| Complexity   | 35    | Low-moderate — flat-ish data model (profile, schedule days, logs, overrides). Some relational aspects but no complex joins. |
