# PROJECT_AUDIT.md

Read-only audit, 2026-12-12, commit `2126166`.

## Fix status (updated 2026-12-12)
| Item | Status |
|---|---|
| H1, H2 navbar active state and routing | Fixed (`components/navbar.jsx`) |
| Sticky navbar not sticking (found later: `overflow-x: hidden` on html, body and the Layout wrapper) | Fixed (changed to `overflow-x: clip`) |
| H3 blog 404s, M6 blog duplication | Fixed. All 6 posts live in `lib/blog-data.js`, the single source for the home section, `/blog`, `/blog/[slug]` and `/api/blog`. Code samples are escaped (they used to render as real HTML) |
| H4 resume buttons | Code points at `/resume.pdf`. **Still 404 until the user adds `public/resume.pdf`** |
| H5 `/resume` page | Fixed. Embeds `/resume.pdf`, and Download uses the same file. The mobile text summary is still the old BCA-era text |
| H6 contact form | **Open.** The user chose to skip it for now |
| M1 metadata name | Fixed. The other person's URL was removed and no real domain is set yet (no `metadataBase`) |
| M2 placeholders | Footer links and copy fixed. **"Schedule a Call" still goes to calendly.com** (needs the user's link) |
| M3 blog `"use client"` and params | Fixed. `await params`, `generateStaticParams` (posts are pre-rendered) |
| M4 SplashCursor | Fixed. Single rAF loop, cleanup on unmount, stable deps. Skipped only for reduced-motion users. The user wants it on phones and tablets too |
| M5 CursorProvider | Removed from the layout. `cursor-context.jsx` kept for `custom-cursor.jsx` |
| L1, L2 | Fixed (duplicate import removed, `styles/globals.css` deleted, `hsl(var(--primary) / a)`) |
| L4 | Partly fixed: mobile menu `aria-expanded`/`aria-controls` |
| Favicon | Added `public/icon.svg`. `app/icon.svg` breaks the build because of the apostrophe in the project path |
| Lighthouse performance | Fixed. The page-level and hero opacity-0 fades blocked LCP. SplashCursor now starts on the first pointer or touch. Heavy images have WebP copies (originals kept in `public/projects/`). The global `* { backface-visibility }` and `.motion-safe` will-change rules were removed |
| Lighthouse accessibility | Fixed. Skill bars labelled (`role="progressbar"`), Experience `h4` → `h3` |
| L3, L5, L6, L7, L8 | Open (improvements) |

**Lighthouse, production build (`next start`), home page:**
| | Perf | A11y | Best Practices | SEO | LCP | TBT |
|---|---|---|---|---|---|---|
| Mobile before | 46 | 95 | 100 | 100 | 18.4s | 2,090ms |
| Mobile after (3 runs) | 89–90 | 100 | 100 | 100 | 3.4s | 130–180ms |
| Desktop before | 79 | 95 | 100 | 100 | 3.5s | 80ms |
| Desktop after | 100 | 100 | 100 | 100 | 0.8s | 0ms |
| `components/sections/testimonials.jsx` | Not rendered. Contains sample quotes about "Rishabh". Don't enable without real testimonials |

---
Labels: **[BUG]** confirmed by reading the code · **[RISK]** likely, needs a build or runtime check · **[IMPROVE]** suggestion.
Not verified at runtime: `node_modules` is not installed, so no build or dev run was done.

---

## High

### H1 [BUG] Navbar active-section highlight never updates
- **File:** `components/navbar.jsx:51-52, 75, 118, 120, 196`
- **Problem:** `activeSection` is set to `"#about"`, but it is compared with `item.path.split("#")[1]`, which is `"about"`.
- **Why / impact:** After the first scroll no nav item is ever highlighted, and the underline indicator disappears.
- **Fix:** Compare against the same format (e.g. `activeSection === "#" + id`) or store ids without `#`.

### H2 [BUG] Navbar links do nothing outside the home page, and "Home" never works
- **File:** `components/navbar.jsx:63-82`, `components/sections/hero.jsx:274`
- **Problem:** `handleNavClick` always calls `e.preventDefault()`, then scrolls only if `getElementById` finds the target. On `/blog` and `/resume` the sections don't exist. For "Home" (`/#`) the id is `""`, and Hero has no `id`.
- **Impact:** Visitors on the blog or resume pages can't navigate back through the header except by the logo/browser. The Home link is dead everywhere.
- **Fix:** Only call `preventDefault` when the target element exists (otherwise let `Link` navigate to `/#id`). Give Hero `id="home"` or scroll to the top for `/#`.

### H3 [BUG] 4 of 6 blog posts return 404
- **Files:** `app/blog/page.jsx` (6 posts), `components/sections/blog.jsx` (3), `app/blog/[slug]/blogData.js` (2), `app/api/blog/route.js` (2)
- **Problem:** The detail page looks posts up in `blogData.js`, which only has 2 slugs. "MongoDB Best Practices…" is linked from the home page and also 404s.
- **Impact:** Broken links on the home page and the blog index.
- **Fix:** One shared data module (e.g. `lib/data/blog.js`) used by all four. Either write the missing bodies or remove the posts.

### H4 [BUG] Resume buttons in About give a 404
- **File:** `components/sections/about.jsx:471, 491`
- **Problem:** They link to `/resume.pdf`, which isn't in `public/`.
- **Impact:** A recruiter clicking "View/Download Resume" gets a 404.
- **Fix:** Add `public/resume.pdf` (user to supply the file) or point at an existing file.

### H5 [BUG] `/resume` page is broken
- **File:** `app/resume/ResumePageClient.jsx:795, 872`
- **Problem:** `<Image src="">` (Next throws or warns on an empty src). Download links to the missing `/resume-image.png` while naming the file `.pdf`. The page also shows the phone number and the BCA-era summary, which is out of date compared with the home page.
- **Impact:** Runtime error or empty box, broken download. The page isn't linked from anywhere, so its impact is limited.
- **Fix:** Point at the real resume file (or embed the PDF), or delete the route if it isn't wanted. Confirm with the user.

### H6 [BUG] Contact form pretends to send
- **File:** `components/sections/contact.jsx:856-867`, `app/api/contact/route.js`
- **Problem:** `onSubmit` waits 1s and shows "Message sent!". It never calls `/api/contact`, and the API itself doesn't send email.
- **Impact:** Messages from potential clients are silently lost. **This is the most damaging issue for a portfolio.**
- **Fix:** POST to `/api/contact`. In the route, validate with zod (share the schema), send through an email provider (Resend/SendGrid/Nodemailer, with keys in `.env`), add basic rate limiting or a honeypot, and show an error toast on failure.

## Medium

### M1 [BUG] Wrong person in SEO metadata
- **Files:** `app/layout.jsx` (openGraph url `rishabluthra.dev`, siteName and twitter title "Rishabh Luthra"), `app/blog/page.jsx` (title), `app/blog/[slug]/page.jsx` (title, authors)
- **Impact:** Search and social previews show another developer's name and domain.
- **Fix:** Replace with Devendra Selokar and the real domain (user to supply it). Set `metadataBase`.

### M2 [BUG] Placeholder links and copy
- **Files:** `components/sections/footer.jsx:408, 412` (bare linkedin.com/github.com), `components/sections/contact.jsx:883` (`https://calendly.com`), `footer.jsx:570` ("Built with … TypeScript" while the project is JS)
- **Fix:** Use the real profile URLs (Contact already has them) and a real Calendly link, or remove the item. Fix the copy.

### M3 [RISK] Blog detail page: `"use client"` data module and Next 15 `params`
- **Files:** `app/blog/[slug]/blogData.js:1`, `app/blog/[slug]/page.jsx`, `BlogPostPageClient.jsx`
- **Problem:** The server `generateMetadata` imports a module marked `"use client"`. Exports become client references, so `blogData.find` may throw on the server. In Next 15, `params` is a Promise. It is accessed synchronously and passed to a client component.
- **Impact:** Possible build or runtime error, or "Post Not Found" metadata on every post.
- **Fix:** Remove `"use client"` from the data file. `await params` in the server page and pass `slug` down (the page could become a pure server component). Verify with `npm run build`.

### M4 [RISK] SplashCursor: leaks and performance cost
- **File:** `components/animations/splash-cursor.jsx:27-955`
- **Problem:** The effect adds 6+ window/body listeners and an endless `requestAnimationFrame` loop with no cleanup. The `BACK_COLOR` object default is in the deps array, so it is a new object on every render and re-runs the effect, stacking loops. A full-screen WebGL simulation (DYE_RESOLUTION 1440) runs on every page, including mobile, with no `prefers-reduced-motion` check.
- **Impact:** Battery and CPU drain, jank on low-end phones, duplicate loops under React Strict Mode or remounts, and an accessibility problem for motion-sensitive users.
- **Fix:** Return a cleanup that cancels the rAF id and removes named listeners. Hoist the `BACK_COLOR` default to a constant. Skip on touch devices or reduced motion, and consider lowering the resolution.

### M5 [RISK] CursorProvider re-renders the whole app on every mouse move over elements
- **File:** `components/animations/cursor-context.jsx:24-41`
- **Problem:** It sets state on every `mouseover`/`mouseout`, and the context value is a new object each render. No component consumes `cursorType` (CustomCursor isn't mounted).
- **Impact:** Pointless re-render of the provider subtree, which is the whole site.
- **Fix:** Remove the provider from the layout until a cursor uses it, or memoize the value and limit updates.

### M6 [IMPROVE] Content duplicated, no single source of truth
- Blog data in 4 places, projects in `projects.jsx` and `api/projects` (which differ), `lib/api.js` stubs unused.
- **Fix:** `lib/data/*.js` modules imported by the sections, pages and API routes. Delete or implement the `lib/api.js` stubs.

## Low

### L1 [BUG] Duplicate global CSS import
- `app/layout.jsx` last line `import './globals.css'` repeats line 2. Remove it. `styles/globals.css` is unused, so delete it after confirming.

### L2 [BUG] Invalid box-shadow colors
- `components/sections/hero.jsx:374` and `app/globals.css` (`pulse-border`) use `rgba(var(--primary), …)`, but `--primary` is an HSL triple. Use `hsl(var(--primary) / 0.2)`.

### L3 [IMPROVE] Overlapping smooth-scroll mechanisms
- Navbar `handleNavClick`, the global `SmoothScroll` listener, and CSS `html { scroll-behavior: smooth }` all do the same job. Keep one, e.g. CSS plus `scroll-mt-16` already on the sections.

### L4 [IMPROVE] Accessibility
- The mobile menu button lacks `aria-expanded`/`aria-controls` (`navbar.jsx:135`).
- Blog cards have `cursor-pointer` but only the "Read More" text is a link.
- Certification `<object>` PDFs have no `title`.
- Heavy infinite animations (GradientText, Hero pulse/wave) ignore `prefers-reduced-motion`. Consider framer `MotionConfig reducedMotion="user"` in the layout.

### L5 [IMPROVE] Hotlinked remote images
- `projects.jsx:587, 607` load from Google Play CDN and Netlify. They can break or change at any time (a fallback exists). Download them into `public/projects/`, as the inline comment already suggests.

### L6 [IMPROVE] Index keys and minor React hygiene
- `StaggeredChildren` wraps children with `key={index}`, and Experience responsibilities use `key={i}`. This is fine for static lists, but only for static lists.
- `app/page.jsx` makes the whole home page a client component just for a fade-in. The sections are client components anyway, so the gain is small.
- `TypingEffect` schedules a new `initialDelay` timeout on every character tick. It works but is wasteful.

### L7 [IMPROVE] Tooling and dependency hygiene
- No ESLint (`next lint` will fail) while `eslint.ignoreDuringBuilds` is set. No tests.
- Two lockfiles (`package-lock.json`, `pnpm-lock.yaml`). Pick one.
- Several deps pinned to `latest` (framer-motion, next-themes, zod, react-hook-form, …), so builds aren't reproducible. Pin them.
- About 15 unused packages and about 30 unused shadcn ui files (see PROJECT_CONTEXT §10).
- `next.config.mjs` v0 merge shim and the `experimental` build flags are probably unnecessary.
- `package.json` name is `my-v0-project`.
- `.playwright-mcp/` logs are committed. Add the folder to `.gitignore`.

### L8 [IMPROVE] SEO completeness
- No `sitemap`, `robots`, OG image, canonical URL or `metadataBase`. Home has no structured data (Person schema). Add `app/sitemap.js`, `app/robots.js` and `app/opengraph-image`.

---

## Suggested fix order
1. H6 contact form (lost leads) → 2. H4/H5 resume → 3. H1/H2 navbar → 4. H3 + M6 blog data → 5. M1/M2 metadata and links → 6. M3 (verify with build) → 7. M4/M5 performance → 8. Low items.

Security summary: no secrets in the repo and no auth surface. The only server input is `/api/contact`, which is presence-checked only. Add zod validation and rate limiting before wiring it to email. `dangerouslySetInnerHTML` is safe while blog content stays static.
