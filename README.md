# Niro Studio website

Landing page for [Niro Studio](https://nirostudio.dev): Next.js (App Router), TypeScript and Tailwind CSS.

## Develop

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```

## Structure

- `app/page.tsx` composes the four sections: hero, approach, selected work, footer.
- `app/components/` holds one component per section. `Hero` (photo parallax), `Statement` (scroll-lit text), `Header` (scrim on scroll) and `Reveal` are client components; the rest render on the server.
- `app/globals.css` defines the theme tokens (`ink`, `bone`, `stone`, `muted`, `accent`) and the few styles Tailwind utilities do not cover.
- `public/` has the brand assets: wordmark, favicon, hero photograph and the Open Graph image.

## Configuration

- `NEXT_PUBLIC_SITE_URL` (optional) sets the base URL used for metadata and Open Graph. Defaults to `https://nirostudio.dev`.

## Deploy

Import the repository in Vercel. No extra configuration is needed.
