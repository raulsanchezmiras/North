# Plan: Yearly Goals — v2

A full architectural upgrade plus a complete visual redesign. The existing components (`CategoryCard`, `ProgressBar`, `AppShell`, `useData`, etc.) will be rewritten. Local seed/storage code is removed in favor of Lovable Cloud.

---

## 1. Backend (Lovable Cloud / Supabase)

Enable Lovable Cloud, then create these tables (all with RLS scoped to `auth.uid()`):

- `profiles` — `id (uuid → auth.users)`, `display_name`, `avatar_url`, `onboarded (bool)`, `active_year (int)`.
- `user_categories` — `user_id`, `category_key` (enum of the 10 fixed keys), `enabled (bool)`, `year (int)`, `target (int)`. Unique on `(user_id, year, category_key)`.
- `lists` — `id`, `user_id`, `year`, `category_key`, `title`, `target (int)`, `position`, `created_at`.
- `items` — `id`, `user_id`, `list_id`, `title`, `completed (bool)`, `completed_at (date)`, `position`, `created_at`.

Grants + RLS policies per platform rules. All reads/writes go through the browser Supabase client using RLS (no server functions needed for MVP).

The 10 category keys are fixed in code (`music`, `books`, `cinema`, `tv`, `gastronomy`, `creative`, `arts`, `travel`, `fitness`, `personal`) with their titles and medal PNG imports.

## 2. Assets

Copy the 10 uploaded PNGs into `src/assets/medals/` and import them statically. A single `MEDALS` registry maps `category_key → { title, medal }`. `<Medal />` component handles active/inactive state (grayscale + 35% opacity when incomplete; full color when 100%, with fade transition).

## 3. Auth

- `/auth` route — email/password sign in + sign up (Supabase). On sign up, insert a `profiles` row with `onboarded=false`, `active_year = currentYear`.
- `_authenticated/` layout gate (integration-managed) protects everything else.
- Root auth state listener redirects to `/auth` on sign out.
- If `profiles.onboarded === false`, redirect to `/onboarding`.

## 4. Onboarding (`/onboarding`)

Four steps in a single route with local step state:
1. Welcome screen.
2. Toggle each of the 10 categories on/off.
3. For each enabled category, enter a numeric target.
4. Finish → writes `user_categories` rows for the active year, sets `profiles.onboarded=true`, navigates home.

## 5. Multi-year

- Year selector (◀ 2026 ▶) in the Home header updates `profiles.active_year`.
- All queries key on `(user_id, year)`. Switching year refetches.
- First time a year is visited with no `user_categories` rows, seed from the previous year's enabled categories + targets (or the onboarding defaults) so users can just roll forward.

## 6. Data layer

Replace `useData` / `storage.ts` / `seed.ts` with TanStack Query hooks:

- `useProfile()`, `useActiveYear()`
- `useCategories(year)` → merges fixed metadata with `user_categories` rows
- `useLists(year, categoryKey)`, `useItems(listId)`
- Mutations for toggle item, add/edit/delete item, add/edit/delete list, update targets.

Progress math (`calc.ts`) is kept but adapted to the new shape: category progress = sum of completed items across its lists / sum of list targets (falling back to the category-level target when no lists exist yet).

## 7. Navigation

Two-tab bottom nav: **Home**, **Categories**. Delete `/search`, `/stats`, and the old `/settings` route (settings become a small sheet from the profile avatar: sign out, edit display name, edit targets). Sitemap route is removed.

## 8. Screens

**Home (`/`)**
- Header: avatar (opens settings sheet) · ◀ Year ▶.
- Big rounded bento card: thick (28px) progress bar with centered % label, animated fill.
- 2×2 stat grid: Completed, Remaining, Days Left, Projected.
- Medals grid (5 cols desktop, 3–4 mobile), grayscale until 100%.
- Needs Attention card — picks the category with the worst `diff / target` ratio, tie-broken by longest days since last completion.

**Categories (`/categories`)**
- Two-column responsive grid of category cards: medal, name, `completed / target`, progress bar, %, pace label.

**Category detail (`/category/$key`)**
- Header with medal, title, category-level progress.
- Lists section: each list = a bento card with title, `n/target`, progress bar, pace, and the "To stay on track you need to complete X items per remaining month." line. Items shown as a compact checkable list beneath. Inline add/edit/delete for lists and items; date picker for completion date.

**Auth (`/auth`)** and **Onboarding (`/onboarding`)** as described above.

## 9. Visual system

Update `src/styles.css`:
- Pure black background (`#000`), layered surfaces with subtle aurora radial gradients.
- Card radius 28px, hairline borders using `color-mix`.
- Subtle dotted-grid background via `radial-gradient` utility.
- Typography: Inter (already system-adjacent) with tight tracking for large numerals; light weights for secondary text.
- Motion: framer-style CSS transitions on progress bars, medal color fade, page fade-up.

## 10. Cleanup

Delete: `src/lib/goals/seed.ts`, `src/lib/goals/storage.ts`, `src/components/goals/Confetti.tsx` (or keep only if trivially reusable), `src/routes/search.tsx`, `src/routes/stats.tsx`, `src/routes/sitemap[.]xml.ts`, old `src/routes/settings.tsx`. Rewrite `useData` into query hooks. Rewrite `index.tsx`, `category.$id.tsx` → `category.$key.tsx`.

---

## Technical notes
- Cloud must be enabled first (blocks everything else).
- Medal PNGs are imported directly (`import musicMedal from '@/assets/medals/music.png'`), never regenerated.
- Home's protected route lives under `_authenticated/` and uses the integration-managed gate; `/auth` and `/onboarding` are outside it (onboarding is gated in-app by checking `profiles.onboarded`).
- Pure client-side data via RLS — no `createServerFn` needed unless we later add server work.

Ready to build once you approve.