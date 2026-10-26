# MedVR Education - Next.js

Marketing site for MedVR Education, built on the Next.js **App Router** with plain CSS (no Tailwind, no CSS-in-JS). This is a port of the original static HTML/CSS build - the design tokens, class names, and visual output are unchanged, so any existing page CSS drops straight in.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build (run `build` first) |
| `npm run lint` | ESLint via `eslint-config-next` |

Requires **Node 18.17+**.

---

## Project structure

```
medvr-education/
├── app/                          # App Router - one folder per route
│   ├── layout.js                 # Root layout: <head>, Navbar, Footer, ScrollReveal
│   ├── page.js                   # Homepage - composes the section components
│   ├── not-found.js              # 404
│   ├── ai-humans/page.js
│   ├── for-hospitals/page.js
│   ├── for-universities/page.js
│   ├── pricing/page.js           # Demonstrates the Accordion component
│   ├── research/page.js
│   └── simulation-library/page.js
│
├── components/
│   ├── layout/
│   │   ├── Navbar.jsx            # Sticky nav, active-link state, mobile drawer
│   │   └── Footer.jsx            # Brand column + link columns from data/site.js
│   ├── home/                     # One component per homepage section
│   │   ├── Hero.jsx              # Video background + platform preview card
│   │   ├── Partners.jsx          # Logo marquee
│   │   ├── Stats.jsx
│   │   ├── Testimonials.jsx
│   │   ├── WhyMedVR.jsx
│   │   ├── AiHumansFeature.jsx
│   │   ├── PlatformFeature.jsx
│   │   ├── XrFeatures.jsx
│   │   ├── NursingCurriculum.jsx
│   │   ├── HrsVideo.jsx
│   │   ├── MixedReality.jsx
│   │   └── Categories.jsx
│   └── ui/                       # Reusable across pages
│       ├── ScrollReveal.jsx      # IntersectionObserver reveal (replaces main.js)
│       ├── Accordion.jsx         # FAQ accordion (replaces main.js)
│       ├── SectionHeader.jsx     # eyebrow + h2 + description
│       ├── PageHero.jsx          # navy inner-page hero + breadcrumb
│       └── CtaBand.jsx           # closing call-to-action band
│
├── data/
│   ├── site.js                   # Nav links, footer columns, partner logos, contact
│   └── home.js                   # All homepage copy, stats, testimonials, media URLs
│
├── styles/
│   ├── global.css                # Tokens, reset, nav, footer, buttons, layout, reveal
│   └── pages/home.css            # Homepage-only styles (hero, marquee, grids…)
│
├── public/                       # Static assets served at /
├── next.config.mjs
├── jsconfig.json                 # `@/` path alias → project root
└── .eslintrc.json
```

---

## How content is managed

**Copy and data live in `data/`, not in components.** To change a headline, add a partner logo, or swap a stat, edit `data/home.js` or `data/site.js` - the components map over those arrays.

Adding a nav item, for example, is a one-line change in `data/site.js`:

```js
export const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Resources', href: '/resources' },   // ← add
];
```

The navbar picks up the active state automatically via `usePathname()`.

---

## How the old `main.js` was replaced

The original site loaded one global script with two behaviours. Both are now React components:

| Original | Replacement |
| --- | --- |
| Scroll reveal (`IntersectionObserver` on `.reveal`) | `components/ui/ScrollReveal.jsx` - mounted once in the root layout, re-scans on route change, and respects `prefers-reduced-motion` |
| FAQ accordion (`.faq-q` click handler) | `components/ui/Accordion.jsx` - state-driven, one item open at a time, with proper `aria-expanded` / `aria-controls` |

The `.reveal`, `.reveal.from-l`, and `.reveal.from-r` classes work exactly as before - add them to any element and the observer handles the rest.

---

## Styling

`styles/global.css` is imported once in `app/layout.js` and applies everywhere. Page-specific CSS is imported by the page that needs it (`app/page.js` imports `styles/pages/home.css`), so it only ships on that route.

To add styles for a new page:

```js
// app/research/page.js
import '@/styles/pages/research.css';
```

All colors come from the CSS custom properties in `:root`. Change `--navy` or `--blue` once and the whole site follows.

### Fonts

Inter and Merriweather load from Google Fonts via `<link>` in the root layout, matching the original build. If you'd prefer self-hosted fonts with zero layout shift, swap in `next/font/google`:

```js
import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'], weight: ['400','500','600','700'], variable: '--font-inter' });
// then: <html className={inter.variable}>  and remove the <link> tags
```

`--font-inter` and `--font-merriweather` are already defined in `global.css`, so nothing else needs to change.

---

## Images

Images currently use plain `<img>` tags pointing at the live `medvr.education` CDN, which keeps the port faithful and avoids remote-loader configuration.

To move to `next/image` for automatic optimization, the remote hosts are already allow-listed in `next.config.mjs`:

```js
import Image from 'next/image';
<Image src={card.img} alt={card.alt} width={640} height={360} />
```

`next/image` requires explicit `width`/`height` (or `fill` with a positioned parent), so budget a little layout work per image.

---

## Adding a new page

1. Create `app/your-page/page.js`
2. Export a `metadata` object for SEO
3. Compose from `PageHero`, `SectionHeader`, and `CtaBand`
4. Add the route to `navLinks` in `data/site.js` if it belongs in the nav

```jsx
import PageHero from '@/components/ui/PageHero';
import CtaBand from '@/components/ui/CtaBand';

export const metadata = { title: 'Your Page', description: '…' };

export default function YourPage() {
  return (
    <>
      <PageHero breadcrumb="Your Page" eyebrow="Section" title="Headline" highlight="Accent." />
      <section className="section">
        <div className="inner">…</div>
      </section>
      <CtaBand />
    </>
  );
}
```

---

## Accessibility baseline

- Skip link to `#main`
- Visible keyboard focus rings on all links and buttons
- Mobile menu button uses `aria-expanded` / `aria-controls`; the drawer closes on navigation
- Decorative images and icons are `aria-hidden` with empty `alt`
- `prefers-reduced-motion` disables the reveal animation and the partner marquee

---

## Deploying

Any Node host works. On Vercel, push the repo and it builds with zero configuration.

Set `NEXT_PUBLIC_SITE_URL` to your production URL so canonical and Open Graph URLs resolve correctly. See `.env.example`.

---

## Known follow-ups

- Inner pages are scaffolded with real heroes and metadata but placeholder body content
- `/login`, `/demo`, `/about`, `/contact`, and `/resources` are linked but not yet built - they'll hit the 404 page until added
- The Vimeo embed on the homepage sets cookies; add it behind a consent gate if you need GDPR compliance
