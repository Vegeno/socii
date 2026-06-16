# Socii — Phase 1 Build Plan

A full vertical slice: premium warm-purple discovery platform with dark/light mode, a real database, public browsing, and a working admin portal. Editorial content, advanced analytics, and anti-abuse come in Phase 2.

---

## 1. Design system (warm purple, dark + light)

- Tailwind v4 tokens defined in `src/styles.css` for both `:root` (light) and `.dark`.
- Palette:
  - Primary: warm purple (deeper in dark mode, vivid in light)
  - Secondary: soft lavender
  - Accent: gold
  - Neutrals: white / off-white / light gray (light), deep purple-black surfaces (dark)
- Theme toggle in the header, persisted to `localStorage`, system-preference default.
- Typography: a modern sans pair (display + body), loaded via `<link>` in `__root.tsx`.
- Shared primitives: `Header`, `Footer` (deep warm-purple), `FloatingWhatsAppButton`, `ThemeToggle`, `SearchBar`, `ListingCard`, `CategoryTile`, `SectionBanner`, `HeroSection`.
- Hero: full-width cinematic background image, warm-purple gradient overlay, subtle blur.
- All category/section banners use blurred medium-opacity background imagery with readable foreground.

## 2. Public site (routes)

```text
/                      Homepage (hero search, trending, featured, categories, deals, nearby, editor's picks, recent, top-rated, newsletter)
/search                Search results (q, filters: type, category, location, price, rating)
/categories            All categories
/category/$slug        Category page (supports nested subcategories)
/products              Browse products
/product/$slug         Product detail (gallery, features, affiliate buttons, similar)
/services              Browse services
/service/$slug         Service detail (photos, hours, contact, WhatsApp, map placeholder)
/locations             Nigerian cities index
/location/$slug        City page (services + products in city)
/about
/contact
/affiliate-disclosure
/editorial-policy
/privacy
/terms
```

Each route owns its own `head()` with title, description, og tags, canonical. Product/service routes inject JSON-LD (Product / LocalBusiness) from loader data and use the listing's hero image as `og:image`.

## 3. Admin portal

```text
/auth                  Sign-in (email/password + Google) and sign-up
/_authenticated/admin                     Dashboard (counts, recent clicks, top listings)
/_authenticated/admin/products            List + create
/_authenticated/admin/products/$id        Edit / delete
/_authenticated/admin/services            List + create
/_authenticated/admin/services/$id        Edit / delete
/_authenticated/admin/categories          Tree manager (nested subcategories)
/_authenticated/admin/locations           CRUD Nigerian cities
/_authenticated/admin/promotions          Schedule promo windows on listings
/_authenticated/admin/affiliate-links     Per-listing affiliate links (Amazon/Jumia/Konga/AliExpress/Local)
/_authenticated/admin/media               Upload images to Lovable Cloud Storage
/_authenticated/admin/analytics           Views, clicks, top categories, top listings
```

The `_authenticated` layout is the integration-managed gate. Admin-only routes additionally check `has_role(auth.uid(), 'admin')` server-side and hide nav links client-side.

## 4. Database schema (Lovable Cloud)

Tables (all with RLS + explicit GRANTs):

- `profiles` — id (FK auth.users), display_name, avatar_url, created_at
- `user_roles` — id, user_id, role (enum: admin, editor, user). Roles enforced via security-definer `has_role()` function (per project rules).
- `locations` — id, name, slug, region, image_url
- `categories` — id, name, slug, parent_id (self-FK for unlimited nesting), type (service|commodity|both), image_url, sort_order
- `products` — id, slug, name, description, price, currency, images (jsonb), features (jsonb), category_id, brand, rating, review_count, is_featured, is_published, created_at
- `services` — id, slug, name, description, category_id, location_id, address, phone, whatsapp, website, social (jsonb), hours (jsonb), images (jsonb), rating, review_count, is_featured, is_published, created_at
- `affiliate_links` — id, listing_type (product|service), listing_id, network (amazon|jumia|konga|aliexpress|local), url, label, sort_order
- `promotions` — id, listing_type, listing_id, title, starts_at, ends_at, is_active
- `click_logs` — id, listing_type, listing_id, affiliate_link_id, session_id, referrer, user_agent, device, os, browser, ip_hash, created_at
- `view_logs` — id, listing_type, listing_id, session_id, created_at
- `newsletter_subscribers` — id, email, created_at
- `contact_messages` — id, name, email, phone, message, created_at
- `reviews` — id, listing_type, listing_id, user_id (nullable), rating, body, created_at

RLS rules:

- Public read (`TO anon, authenticated`) on published listings, categories, locations, affiliate_links, promotions, reviews.
- Writes on listings/categories/locations/affiliate_links/promotions limited to `has_role(auth.uid(), 'admin')`.
- `newsletter_subscribers` and `contact_messages`: anon INSERT allowed, admin SELECT only.
- `click_logs` / `view_logs`: anon INSERT allowed via server function with rate limiting; admin SELECT only.
- `user_roles`: authenticated SELECT (for the user's own rows via policy), no public writes.

## 5. Auth

- Lovable Cloud enabled.
- Email/password sign-in + Google OAuth (via `lovable.auth.signInWithOAuth("google", ...)`, with `supabase--configure_social_auth` called for Google).
- Profile auto-created via trigger on `auth.users` insert.
- First admin granted by a migration to an email you provide (I'll ask for it once we're in build mode).
- `attachSupabaseAuth` appended to the global `functionMiddleware`.

## 6. Server functions (all under `src/lib/*.functions.ts`)

Public (publishable-key client, narrow `TO anon` reads):

- `getHomepageSections` — trending, featured, deals, recent, top-rated bundles
- `getProductBySlug`, `getServiceBySlug`, `getCategoryBySlug`, `getLocationBySlug`
- `searchListings({ q, filters })`
- `submitNewsletter`, `submitContactMessage` (Zod-validated)
- `trackView`, `trackAffiliateClick` — insert into log tables with simple per-session rate limit; return the affiliate URL for the click handler to redirect to

Admin (require `requireSupabaseAuth` + `has_role` check):

- CRUD for products, services, categories, locations, affiliate_links, promotions
- `uploadMedia` (uses Lovable Cloud Storage)
- `getAdminAnalytics`

## 7. Click tracking & light anti-abuse (Phase-1 scope)

- Affiliate buttons call `trackAffiliateClick({ linkId, sessionId })` then redirect to the returned URL.
- Session ID stored in `sessionStorage`.
- Captured: referrer, UA, parsed device/OS/browser, hashed IP (via header on server), timestamp.
- Rate limit: per-session and per-IP-hash caps on insert (server-side), silently dropped if exceeded — never blocks the redirect.
- Deeper fingerprinting + dashboards land in Phase 2.

## 8. Seed data (migration)

A migration inserts ~25 realistic Nigerian sample rows across:

- Cities: Lagos, Abuja, Port Harcourt, Ibadan, Benin City, Uyo, Calabar, Enugu, Kano
- Service categories: Hotels, Restaurants, Salons, Spas, Mechanics, Fitness, Schools, Internet Providers
- Commodity categories: Phones, Laptops, Fashion, Groceries, Appliances, Building Materials
- Sample listings with placeholder image URLs and mock affiliate links to Jumia/Konga/Amazon

Generated cover images for the hero and top categories via the image tool; everything else uses tasteful placeholder URLs that admins can replace.

## 9. SEO + performance baseline

- Per-route `head()` (title, description, og, canonical relative paths).
- JSON-LD: Organization in `__root.tsx`; Product on product pages; LocalBusiness on service pages; BreadcrumbList on category/location pages.
- `public/robots.txt` and `public/sitemap.xml` (placeholder base URL).
- Lazy-loaded images, responsive `<img>`, preloaded hero image on `/`.
- Mobile-first layouts throughout.

## 10. Contact + WhatsApp

- Phone `+234 813 461 9902` displayed in header (desktop), footer, contact page.
- Floating WhatsApp FAB on all public routes, deep-linking to `https://wa.me/2348134619902`.
- Contact form posts to `submitContactMessage`.

---

## What's NOT in Phase 1 (saved for Phase 2)

- Editorial section (reviews, buying guides, comparisons, spotlights, articles CMS)
- Advanced anti-abuse (fingerprinting heuristics, fraud dashboards)
- Recommendation engine ("Recommended for you" uses simple recency/rating heuristic in Phase 1)
- Full analytics dashboard with charts (Phase 1 ships counts + recent activity tables only)
- Comparison tool on product pages
- User-submitted reviews UI (table exists; submission UI is Phase 2)
- Map integration on service pages

---

## Technical notes (for reference)

- Stack: TanStack Start, React 19, Tailwind v4, shadcn, Lovable Cloud (Supabase under the hood).
- Routing: file-based under `src/routes/`, admin under `_authenticated/admin/`.
- All public route loaders call only public server fns (no `requireSupabaseAuth`) to keep SSR/prerender working.
- `supabaseAdmin` is used only inside privileged handlers after a `has_role` check, imported with `await import(...)` inside the handler body.
- Seed data ships as a migration, not a server function.

---

## One thing I'll need from you once we start building

The email address that should be granted the first admin role (so you can log into `/admin` immediately after sign-up).

&nbsp;

&nbsp;

CHANGES TO APPLY TO THE CURRENT PLAN

&nbsp;

REMOVE / REDUCE

&nbsp;

1. Reduce homepage complexity.

&nbsp;

Remove or significantly reduce emphasis on:

&nbsp;

- Trending

- Deals

- Editor's Picks

- Top Rated

- Multiple recommendation sections

&nbsp;

The homepage currently feels overloaded.

&nbsp;

2. Remove public review submissions from Phase 1.

&nbsp;

Keep the reviews table and review-related database fields, but:

&nbsp;

- Remove review forms

- Remove public review submission functionality

- Reserve reviews for admin/editorial use only

&nbsp;

3. Reduce initial category scope.

&nbsp;

Do not seed or prominently display:

&nbsp;

- Spas

- Mechanics

- Fitness Centers

- Schools

- Internet Providers

- Groceries

- Appliances

- Building Materials

&nbsp;

Keep the architecture for future expansion, but simplify the launch experience.

&nbsp;

4. Reduce heavy visual effects.

&nbsp;

Avoid:

&nbsp;

- Excessive CSS blur effects

- Heavy animations

- Large unoptimized images

&nbsp;

Use lightweight optimized assets instead.

&nbsp;

---

&nbsp;

ADD

&nbsp;

1. Improve spacing and layout.

&nbsp;

Increase:

&nbsp;

- Section spacing

- Card spacing

- Typography size

- Padding and margins

&nbsp;

The public website should feel more spacious and premium.

&nbsp;

2. Strengthen platform identity.

&nbsp;

Present Socii as a platform built around two pillars:

&nbsp;

- Services

- Products

&nbsp;

This structure should be reflected throughout:

&nbsp;

- Homepage

- Navigation

- Categories

- Search experience

&nbsp;

3. Add automatic promotion expiry.

&nbsp;

Promotions should:

&nbsp;

- Activate automatically when the start date arrives

- Expire automatically when the end date passes

- Disappear from public listings after expiration

&nbsp;

4. Improve image optimization.

&nbsp;

Use:

&nbsp;

- WebP or AVIF

- Compressed hero images

- Compressed category banners

&nbsp;

Target fast loading on mobile networks.

&nbsp;

5. Adjust seed data.

&nbsp;

Prioritize:

&nbsp;

Locations:

&nbsp;

- Lagos

- Abuja

- Port Harcourt

- Benin City

- Uyo

- Calabar

- Enugu

&nbsp;

Services:

&nbsp;

- Hotels

- Restaurants

- Salons

&nbsp;

Products:

&nbsp;

- Phones

- Laptops

- Fashion

&nbsp;

Focus on fewer, higher-quality listings rather than many categories.

&nbsp;

6. Strengthen performance goals.

&nbsp;

Target:

&nbsp;

- Lighthouse score above 90

- Mobile-first performance

- Lazy loading

- Optimized assets

- Fast loading on average Nigerian mobile networks

&nbsp;

7. Ensure contact information is consistently visible.

&nbsp;

Display:

&nbsp;

Phone:

+234 813 461 9902

&nbsp;

WhatsApp:

+234 813 461 9902

&nbsp;

In:

&nbsp;

- Header

- Footer

- Contact Page

- Floating WhatsApp Button

&nbsp;

8. Keep analytics limited to Phase 1 requirements.

&nbsp;

Track:

&nbsp;

- Clicks

- Views

- Session IDs

- Browser details

- Device details

- Referrer

- Hashed IP

&nbsp;

Leave:

&nbsp;

- Advanced fingerprinting

- Fraud dashboards

- Behavioral profiling

- Recommendation engine analytics

&nbsp;

For Phase 2.

&nbsp;

The emails to be used as preset admins are [vegenoeshiet1217@gmail.com](mailto:vegenoeshiet1217@gmail.com) and [enobongeeshiet@gmail.com](mailto:enobongeeshiet@gmail.com) 