# PROJECT_CONTEXT.md

Technical map of the portfolio as of 2026-12-12 (commit `2126166`). Verify against the source before relying on details.

## 1. Architecture at a glance
```
app/layout.jsx (server, metadata, Inter font, globals.css)
└─ ThemeProvider (next-themes, class)          components/theme-provider.jsx
   └─ CursorProvider (cursor type context)      components/animations/cursor-context.jsx
      └─ Layout (overflow-x guard)              components/layout.jsx
         ├─ Navbar                              components/navbar.jsx
         ├─ {children}  ← route page
         ├─ Toaster                             components/ui/toaster.jsx
         ├─ SmoothScroll (global #anchor click) components/smooth-scroll.jsx
         └─ SplashCursor (WebGL fluid canvas)   components/animations/splash-cursor.jsx

app/page.jsx  ("use client", fades in <motion.main>)
├─ Hero (static import)
└─ next/dynamic: About, Projects, Experience, Skills, [Testimonials – commented out], Blog, Contact, Footer
```
Routes: `/`, `/blog`, `/blog/[slug]`, `/resume`. API: `GET /api/blog`, `GET /api/projects`, `POST /api/contact`.

## 2. Folder structure (source only)
```
app/
  layout.jsx, page.jsx, globals.css
  api/{blog,projects,contact}/route.js
  blog/page.jsx                      server list page (own 6-post array)
  blog/[slug]/page.jsx               server: generateMetadata + renders client
  blog/[slug]/BlogPostPageClient.jsx client: finds post, notFound(), renders HTML
  (blog data lives in lib/blog-data.js: 6 posts, single source)
  resume/page.jsx, ResumePageClient.jsx
components/
  navbar.jsx, theme-toggle.jsx, theme-provider.jsx, smooth-scroll.jsx, layout.jsx
  sections/ hero, about, projects, experience, skills, testimonials (unused), blog, contact, footer
  animations/ scroll-reveal, staggered-children, hover-card, gradient-text, typing-effect,
              parallax-section, splash-cursor (mounted), cursor-context (mounted),
              custom-cursor, cursor-trail, cursor-splash (NOT mounted)
  ui/        50 shadcn primitives (about 18 imported anywhere)
hooks/ use-toast.js (used), use-mobile.jsx (only used by ui/sidebar)
lib/   utils.js (cn), api.js (stubs, unused)
styles/globals.css   unused duplicate of base styles
public/projects/     images and PDFs
```

## 3. Important files and responsibilities
| File | Responsibility | State / effects | Notes |
|---|---|---|---|
| `app/layout.jsx` | Root providers, SEO metadata | none | Metadata uses another person's name/URL. globals.css imported twice |
| `app/page.jsx` | Composes sections, page fade-in | `useAnimate` | Whole page is a client component |
| `components/navbar.jsx` | Sticky header, desktop/mobile nav, active section, theme toggle | `mobileMenuOpen`, `scrolled`, `activeSection`; scroll listener | Custom `handleNavClick` with `preventDefault` and smooth scroll. Active-state comparison is broken (see audit) |
| `components/smooth-scroll.jsx` | Global click handler for `a[href^="#"]` with 80px offset | document click listener | Overlaps navbar logic and CSS `scroll-behavior` |
| `components/theme-toggle.jsx` | Light/dark toggle | `mounted` guard for hydration | |
| `animations/cursor-context.jsx` | `cursorType` context ("default"/"hover") from mouseover | resize plus mouseover/mouseout listeners | No consumer is mounted |
| `animations/splash-cursor.jsx` | ~970-line WebGL fluid sim following the pointer | effect with window listeners and rAF loop, no cleanup | Fixed full-screen canvas, `pointer-events:none`, z-50 |
| `animations/scroll-reveal.jsx` | Reveal on view with a direction | `useInView` | Used by most sections |
| `animations/staggered-children.jsx` | Wraps each child in a motion div with stagger | `useInView` | Index keys |
| `animations/hover-card.jsx` | Hover scale/shadow wrapper | — | Not the shadcn HoverCard (name clash) |
| `animations/typing-effect.jsx` | Typewriter text | timers | Hero subtitle |
| `animations/parallax-section.jsx` | Scroll-linked Y offset | `useScroll` | Hero image |
| `sections/hero.jsx` | Intro, CTAs (#projects, #contact), avatar `/projects/portfolio.png` | — | No `id` on the section |
| `sections/about.jsx` | Bio, tech stack and expertise chips, resume buttons | — | Links to missing `/resume.pdf`. Right column is empty (image commented out) |
| `sections/projects.jsx` | 4 projects, category filter, cards with website and Play Store links | `activeCategory`; per-card `failed`, `expanded` | `ProjectImage` fallback on error. Two remote hotlinked images |
| `sections/experience.jsx` | Tabs: 3 jobs and 3 certifications (image or embedded PDF `<object>`) | — | |
| `sections/skills.jsx` | 3 categories of skill bars | `useScroll` opacity/scale | Bars are motion divs over `<Progress value={0}>` |
| `sections/blog.jsx` | 3 latest posts linking to `/blog/[slug]` and `/blog` | — | Own copy of the data |
| `sections/contact.jsx` | Social links and zod-validated form | `isSubmitting`, RHF | Submit is simulated, so nothing is sent |
| `sections/footer.jsx` | Bio, socials, quick links, CTA | — | LinkedIn/GitHub are placeholders |
| `sections/testimonials.jsx` | Carousel of testimonials | — | Not rendered (commented out in page.jsx) |
| `app/resume/ResumePageClient.jsx` | Resume viewer, download, print, mobile text summary | — | `<Image src="">`, download path missing. Not linked from the UI |

## 4. Component dependency map
- **Sections → animations:** ScrollReveal (About, Projects, Experience, Skills, Blog, Contact), StaggeredChildren (About, Experience, Blog), HoverCard (Projects, Experience, Skills, Blog, Contact, `/blog`), TypingEffect, GradientText, ParallaxSection (Hero). GradientText is also used by Navbar.
- **Sections → ui:** Button (most), Card, Badge, Tabs (Experience), Progress (Skills), Form/Input/Textarea (Contact), Carousel (Testimonials).
- **Contact → hooks/use-toast → ui/toaster** (mounted in layout).
- **blog/[slug]/page.jsx and BlogPostPageClient → blogData.js.**
- Nothing imports `lib/api.js`, `custom-cursor`, `cursor-trail`, `cursor-splash` or `styles/globals.css`.

## 5. Data flow
- **Content:** static JS arrays inside each component go straight into JSX. No fetching, no props from parents (sections take no props), no global state besides the theme and the cursor context.
- **Navigation:** in-page links use `/#id`. Navbar intercepts clicks and scrolls to `getElementById(id).offsetTop - 80`. SmoothScroll intercepts plain `#id` links (Hero CTAs). Footer uses plain `Link` (full navigation to `/#id`). Blog cards use normal `Link` routes.
- **Theme:** next-themes toggles the `.dark` class on `<html>`, and CSS variables switch.
- **Forms:** Contact uses RHF + zod on the client, then `onSubmit` waits 1s, resets, and shows a success toast. **No network request.**
- **Animations:** mostly `whileInView`/`useInView` (once). Hover and tap via framer. Scroll-linked via `useScroll` (Skills, Parallax). SplashCursor starts its rAF loop on mount.
- **Loading/error states:** none needed (static data), except `ProjectImage` falling back to alt text and blog `notFound()`.

## 6. API documentation
All three are sample implementations that no UI calls.

| Route | Method | Request | Response |
|---|---|---|---|
| `/api/blog` | GET | — | `200` array of `{id,title,excerpt,content,image,date,readTime,tags[],slug}` (2 sample items, `/placeholder.svg` images); `500 {error}` |
| `/api/projects` | GET | — | `200` array of `{id,title,description,image,tags[],demoLink,githubLink,category}` (2 sample items, not the real projects); `500 {error}` |
| `/api/contact` | POST | JSON `{name,email,subject,message}` | `400 {error:"Missing required fields"}` if any are missing; else `200 {success:true,message}` with **no email or storage**; `500 {error}` on bad JSON |

## 7. Existing features
Responsive single-page portfolio, light/dark theme, animated sections, project category filter with "Read more", work experience and certification tabs (embedded PDFs), skill bars, blog list and post pages (2 working posts), client-validated contact form (UI only), mobile nav menu, WebGL splash cursor, resume page (partial).

## 8. Integrations
None live. External links only: project websites, Google Play listings, LinkedIn, GitHub, `mailto:`. Google Fonts (Inter) via `next/font`. Remote images from `play-lh.googleusercontent.com` and `penchadmin.netlify.app`.

## 9. Mock data and placeholders
- `lib/api.js`: all functions are stubs.
- `app/api/*`: sample data, and contact doesn't send.
- `contact.jsx`: simulated submit. "Schedule a Call" goes to `https://calendly.com`.
- `footer.jsx`: LinkedIn `https://linkedin.com` and GitHub `https://github.com`.
- `projects.jsx`: Pench project `githubLink: "https://github.com"` (not rendered).
- Blog posts: generic tutorial content dated 2022–2023. Only 2 of 6 have bodies.
- `about.jsx`: empty right column. `/resume.pdf` is missing.
- `resume`: empty image src, missing `/resume-image.png`.
- Metadata: "Rishabh Luthra" / `rishabluthra.dev` in layout and blog pages.

## 10. Known limitations and technical debt
- Blog data is copied in 4 places (`sections/blog.jsx`, `app/blog/page.jsx`, `blog/[slug]/blogData.js`, `api/blog`) and they disagree.
- Unused dependencies and code: about 30 shadcn ui files, many Radix packages, recharts, cmdk, vaul, embla (used only by the unmounted testimonials), date-fns, input-otp, react-day-picker, resizable-panels, sonner, `@emotion/is-prop-valid`. Several deps pinned to `latest`.
- Two lockfiles (npm and pnpm). No ESLint, no tests, `ignoreDuringBuilds`.
- Two smooth-scroll mechanisms plus CSS `scroll-behavior: smooth`.
- `package.json` name is still `my-v0-project`.
- See `PROJECT_AUDIT.md` for prioritized issues and fixes.

## 11. Potential improvements
Centralize content in `lib/data/*.js` (one source for blog, projects and the API), wire the contact form to a real email service via `/api/contact` with server-side zod, fix navbar routing across pages, add a real resume PDF, add `app/sitemap.js`, `app/robots.js` and an OG image, prune unused deps, add ESLint, respect `prefers-reduced-motion` and disable SplashCursor on touch devices.
