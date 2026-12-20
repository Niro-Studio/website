# Niro Studio

Interactive single-viewport "stage" site for Niro Studio. Next.js (App Router), TypeScript, Tailwind CSS v4.

## Structure

- `app/page.tsx` renders the `Stage` and detects optional team photos.
- `app/components/stage/` holds the experience: `Stage` (camera + input), `DotField` (halftone canvas), `scenes` (halftone landscapes and the path), `Hud`, `Panels`, `TeamScene`, `HelloScene`, `stops` (all copy), `audio`.
- Five stops: Path, Craft, Work, Team, Say hello. Edit all copy and team data in `stops.ts`.
- Navigate with wheel, swipe, the left index, or the arrow keys. Reduced motion is respected.

## Team photos

Drop square photos in `public/team/` named `emilio-alfaro.jpg`, `sebastian-ceciliano.jpg`, `tamara-ortega.jpg` (`.png` and `.webp` also work). Without a file, a typographic initials avatar is shown.

## Environment

- `NEXT_PUBLIC_SITE_URL` (optional): canonical URL for metadata. Defaults to `https://nirostudio.dev`.

## Develop

```bash
npm install
npm run dev
npm run build
```
