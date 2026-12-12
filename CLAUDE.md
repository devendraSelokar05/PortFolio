# CLAUDE.md — Devendra Selokar Portfolio

Permanent instructions for Claude Code sessions in this repo. Detailed architecture is in `PROJECT_CONTEXT.md`; known issues are in `PROJECT_AUDIT.md`. Those docs can go stale, so **always read the actual source before changing it**.

## Project overview
A single-page personal portfolio (Hero, About, Projects, Experience/Certifications, Skills, Blog, Contact, Footer) plus `/blog`, `/blog/[slug]` and `/resume` pages. It started as a v0.dev scaffold and was converted from TSX to JSX. All content is hardcoded in the components. There is no database, no auth, and no real backend integration.

## Technology stack
| Area | Choice |
|---|---|
| Framework | Next.js 15.5.28, App Router (`next dev --turbopack`) |
| UI runtime | React 19 |
| Language | JavaScript / JSX only (no TypeScript). `jsconfig.json` alias `@/*` points to the repo root |
| Styling | Tailwind CSS 3.4, `tailwindcss-animate`, `@tailwindcss/typography`, HSL CSS variables in `app/globals.css` |
| Components | shadcn/ui (`components.json`, style `default`, `tsx: false`) on Radix primitives in `components/ui/` |
| Animation | framer-motion plus house wrappers in `components/animations/` |
| Icons | lucide-react |
| Theme | next-themes (`class` strategy, system default) |
| Forms | react-hook-form + zod + `@hookform/resolvers` (shadcn `Form`) |
| Notifications | `hooks/use-toast.js` + `components/ui/toaster.jsx` |
| Config | `next.config.mjs`: `eslint.ignoreDuringBuilds`, `images.unoptimized`, optional `v0-user-next.config` merge |

## Important directories
- `app/`: routes. `layout.jsx` (root providers and metadata), `page.jsx` (home), `blog/`, `resume/`, `api/` (sample-data route handlers).
- `components/sections/`: one file per home-page section. Each owns its content data.
- `components/animations/`: reusable motion wrappers (ScrollReveal, StaggeredChildren, HoverCard, GradientText, TypingEffect, ParallaxSection) and cursor effects.
- `components/ui/`: shadcn primitives. Treat them as vendor code and don't restyle them per use.
- `components/` (root): Navbar, ThemeProvider, ThemeToggle, SmoothScroll, Layout.
- `hooks/`, `lib/`: `use-toast`, `use-mobile`, `cn()` in `lib/utils.js`, unused stubs in `lib/api.js`.
- `public/projects/`: all images and PDFs (project shots, blog covers, certificates).

## Coding conventions
- `.jsx` for components and `.js` for data and route handlers. Default-export section and animation components. Use named exports for shadcn primitives.
- Add `"use client"` only when a file uses hooks, browser APIs or framer-motion. Keep `metadata` and `generateMetadata` in server files (see the `page.jsx` + `*Client.jsx` split in `blog/[slug]` and `resume`).
- Always import with `@/…`. Merge classes with `cn()` from `@/lib/utils`.
- Content arrays live at the top of the section file (`projectsData`, `experienceData`, …). Follow that pattern unless the task is to centralize data.
- Formatting is mixed: older files are compact v0 output, newer ones (projects, experience) are Prettier-style. Match the file you are editing and don't reformat untouched code.

## Component and styling guidelines
- Reuse `Button`, `Card`, `Badge`, `Tabs` and the other shadcn pieces, plus the animation wrappers, before writing new markup or motion code.
- Sections use `<section id="…" className="container py-24 scroll-mt-16">` with a centered `h2.text-3xl.font-bold.tracking-tight` and a `text-muted-foreground` subtitle.
- Use theme tokens only (`bg-primary`, `text-muted-foreground`, `border`, …). No hard-coded hex colors. Dark mode must work.
- Responsive pattern: mobile-first grids (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`). Check mobile, tablet and desktop.
- Motion pattern: `whileInView` + `viewport={{ once: true }}`, short durations (0.2–0.5s), and `whileHover`/`whileTap` scale on buttons.
- Images go through `next/image` with files in `public/projects/`. Prefer local files over hotlinked remote images.
- Navbar anchors are `/#<section-id>`. A new section needs an `id` and an entry in `navItems` (navbar) and `navLinks` (footer).

## API guidelines
- Route handlers live at `app/api/<name>/route.js` and use `NextResponse`.
- Validate input on the server even when the client validates (zod is installed, so reuse the client schema). Return `{ error }` with a proper status, and never leak stack traces.
- Secrets go in `.env*` (gitignored) and are read server-side only. Never prefix them with `NEXT_PUBLIC_`.

## Performance guidelines
- Home sections are code-split with `next/dynamic` in `app/page.jsx`. Keep Hero static.
- `SplashCursor` (WebGL) and `CursorProvider` run on every page. Don't add more global listeners or animation loops. Any effect that adds listeners or `requestAnimationFrame` must clean up.
- Avoid unnecessary `useEffect` and state. Prefer derived values.

## Security guidelines
- `dangerouslySetInnerHTML` is used only for static blog HTML. Never feed it user or remote content without sanitizing.
- External links use `target="_blank" rel="noopener noreferrer"`.
- No credentials in the repo. Personal contact details already in the UI are intentional and owned by the user.

## Testing and verification
- No test suite and no ESLint are installed (`next lint` won't work until ESLint is added).
- `node_modules` may be absent. Install with `npm install` (package-lock.json is the primary lock; pnpm-lock.yaml also exists).
- Minimum check after changes: `npm run build`. For UI changes, also run `npm run dev` and check the affected section in the browser, in light and dark mode, at mobile and desktop widths.
- Never claim something works without running it. Say what could not be verified.

## Git safety
- Check `git status` before editing and never overwrite uncommitted work.
- No reset, revert, force-push, or deleting changes without explicit permission.
- Commit or push only when asked. Summarize changed files after every task.

## Mandatory workflow for every requirement
1. **Requirement understanding**: restate the request.
2. **Existing implementation**: read the relevant files and explain how they work today.
3. **Impact analysis**: which files, components, data and APIs are affected, and backward-compatibility concerns.
4. **Implementation plan**: exact steps.
5. **Risks**: possible regressions.
6. **Approval**: wait for approval on non-trivial changes. Small, clearly scoped changes may proceed with a short explanation.
7. **Implementation**: only the approved scope, minimal and targeted, reusing existing components. No unrelated refactors and no new dependencies without reason.
8. **Verification**: build or run and check, then report the results.
9. **Final summary**: files modified, changes, what was preserved, tests run, and remaining limitations.
