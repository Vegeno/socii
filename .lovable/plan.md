# Socii — Final Phase 1+ Upgrade Plan

This is a large, multi-area change. I'll group it into clean workstreams and ship them in one pass. Backend schema gets two small additions (partners table + admin application/password-reset workflows). Everything else is frontend, branding, and admin UX.

Before I start, two quick clarifications below — I'll proceed as described unless you push back.

---

## 1. PWA (installable app)

- Add `public/manifest.webmanifest` with Socii name, warm-purple `theme_color` (#3a1f57), `background_color`, `display: standalone`, and icon set generated from the existing Socii logo (192, 512, maskable).
- Add a **guarded service worker** (`public/sw.js`) using `vite-plugin-pwa` (generateSW, NetworkFirst for HTML, CacheFirst for hashed assets). Registered ONLY in production, never in Lovable preview/iframe/dev. Supports `?sw=off` kill switch.
- Add manifest + theme-color + apple-touch-icon links in `__root.tsx` head.
- Add a footer **"Get Socii App (Android)"** button that:
  - Captures `beforeinstallprompt`, triggers native prompt when available.
  - Otherwise opens a modal with Add-to-Home-Screen instructions (Android Chrome / iOS Safari).

## 2. Splash screen (once per session)

- New `<SplashScreen />` mounted in `SiteLayout`, gated by `sessionStorage["socii-splash-shown"]`.
- Full-screen warm-purple backdrop, centered Socii logo, ~30 floating "Socii" text ovals (warm-white in light, white in dark).
- Fade-in → hold ~4s → bounce-up exit. Respects `prefers-reduced-motion` (instant dismiss).

## 3. Offline + skeletons

- Replace ad-hoc "Loading…" text with shadcn `Skeleton` blocks for listing grids and detail pages.
- New `/offline` fallback route + `<OfflineBoundary />` listening to `navigator.onLine`. Branded warm-purple screen, Socii logo, retry button, no infinite skeleton loops when offline.
- Service worker serves the offline fallback for failed navigations.

## 4. Global motion system

- Already have `<Reveal />`. Extend usage to remaining public routes (category/$slug, location/$slug, product/$slug, service/$slug, search, legal pages).
- Add a shared page-transition wrapper (fade+slide) at the route outlet. Respects reduced motion.

## 5. Hero refinement

- Remove any backdrop-blur from the hero overlay; keep only warm-purple gradient for readability.
- Confirm `hero-title` glow + Bricolage Grotesque is applied consistently. Remove the tagline "Built for Nigeria, Designed for the World" anywhere it still appears (footer copy will be reworded).

## 6. Search bar

- Fix controlled-input bug: ensure `value`/`onChange` render input immediately and never redirect on keypress.
- Replace text "Search" button with an icon-only round button (lucide `Search`).
- Glass container: `bg-white/60 dark:bg-white/5 backdrop-blur`, rounded-full, white glow on `:focus-within`.
- Rotating placeholder: cycles every 2.5s through "Look up products / Discover services / Search places / Explore businesses". Pauses while user is typing.

## 7. Ambient "Socii" background

- New `<AmbientBranding />` fixed layer behind content: ~12 large "Socii" words at low opacity, soft purple (light) / soft white (dark), `pointer-events-none`, hidden on print and at very small viewports if it harms readability.

## 8. Partner/supporter marquee

- New `partners` table (id, name, logo_url, link_url, sort_order, active, timestamps) with RLS (public SELECT where active, admin write).
- New `<PartnerMarquee />` on homepage below hero: light-purple strip, CSS keyframe infinite scroll, duplicated track for seamless loop.
- New `/admin/partners` page: list / add / edit / reorder / toggle active / delete.

## 9. Admin overhaul — remove security question, invite-based admins

- Remove any "Who owns Socii?" gate / browser lockout. (If none exists in code today, confirm and skip.)
- New tables:
  - `admin_invites` (email, token, invited_by, expires_at, accepted_at)
  - `admin_applications` (user_id, name, email, status `pending|approved|rejected`, decided_by, decided_at)
  - `admin_password_reset_requests` (user_id, requested_at, status, approved_by, approved_at, completed_at)
- Flow:
  1. Existing admin sends invite from `/admin/admin-applications` → token email link.
  2. Applicant registers via `/auth?invite=…` → row inserted in `admin_applications` with status `pending`.
  3. Existing admins approve/reject → on approve, insert `user_roles (role=admin)`.
- `has_role` stays the source of truth — no public security question.

## 10. Admin application management UI

- `/admin/admin-applications`: table (name, email, submitted, status, approve/reject actions) + invite form.
- `/admin/password-resets`: separate table for reset requests (request, approve, then user can change password). Kept distinct from applications.

## 11. Admin navigation

- Sidebar links: Dashboard, Products, Services, Categories, Locations, Promotions, Affiliate Links, Partners, Media, Analytics, Newsletter, Contact Messages, Admin Applications, Password Resets.
- Verify every link routes to a real page; remove any orphan.
- Add a small "Admin" link in the public footer (visible to everyone — gated by `/auth` if not logged in).

## 12. Admin UI polish

- Warm purple panel surfaces, rounded-2xl cards, gold-tinted hover shadow (`shadow-[0_10px_30px_-12px_oklch(0.78_0.14_85/0.45)]`), smooth transitions, breadcrumbs already in place — extend to new pages. Mobile drawer already implemented; verify new routes work inside it.

## 13. Performance

- Add `loading="lazy"` + `decoding="async"` to non-hero images.
- Preload LCP hero image via route `head().links`.
- Keep JS lean — no heavy animation libs (CSS + IntersectionObserver only).

## 14. PWA-first principle

- Standalone display, splash, offline, ambient motion, install button, app icon — all delivered by sections 1-4.

---

## Technical notes

- New deps: `vite-plugin-pwa` (only one). All animations remain pure CSS + existing `Reveal`.
- New migrations: `partners`, `admin_invites`, `admin_applications`, `admin_password_reset_requests` — each with GRANTs + RLS using `has_role(auth.uid(), 'admin')`.
- New server functions in `src/lib/admin.functions.ts` and a new `src/lib/partners.functions.ts`.
- Service worker registration wrapper lives in `src/lib/pwa.ts`, called from `RootComponent` with the standard Lovable-preview guards.
- No changes to existing schema, auth structure, analytics, role system, or existing RLS policies — only additions.

---

## Two quick questions before I build

1. **Admin invites delivery** — do you want invite emails sent via a transactional email provider now, or should the invite link be generated in-app for you to copy/paste manually (faster, no email setup needed)?
2. **Partner logos storage** — OK to use a simple `logo_url` text field (you paste an image URL, matching the current Media workflow), or do you want a Supabase Storage bucket with uploads in this pass?

If you don't reply, I'll default to: **(1) copy/paste invite links** and **(2) `logo_url` text field**, and ship everything else as described.
