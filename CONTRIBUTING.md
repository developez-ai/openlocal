# Contributing to OpenLocal

Thanks for helping local businesses own their tools! Issues and pull
requests are welcome in Spanish or English.

## Quick start

```bash
git clone https://github.com/developez-ai/openlocal.git
cd openlocal
npm install
npm run dev
```

The demo runs fully locally (fictional data in `localStorage`, panel PIN
`1234`). No accounts, no backend, no secrets needed to contribute.

## Great first contributions

- **New sector presets** in `src/config/sectors.js` (brand, services, team,
  catalog, hours, sample reviews) — e.g. veterinary, academy, tattoo studio.
- **Screenshots** for the README (mobile + desktop, a couple of sectors).
- **Translations / i18n** groundwork (UI is Spanish-first today).
- **The Supabase data layer**: wire `supabase/schema.sql` into the frontend
  (public load, booking/cancel/review RPCs, owner auth + sync) without
  breaking the local demo mode.
- Accessibility and mobile UX polish.

## Guidelines

- Keep it small: one runtime dependency besides React today
  (`qrcode-generator`). Discuss before adding new ones.
- No external services that receive user/business data (QR codes, fonts,
  analytics…). Everything must work offline-of-third-parties.
- Demo data must stay fictional — no real names, phones or businesses.
- UI text in Spanish (the target users), code comments in English or
  Spanish, both fine.
- Match the existing style: functional components, plain CSS with the
  `--brand` variable, hash routing so static hosting keeps working.
- Verify before opening a PR: `npm run build` passes and the demo still
  books, cancels, reviews and switches sectors.

## Pull requests

1. Fork, branch from `main` (`feat/...`, `fix/...`, `docs/...`).
2. Small, focused changes with a clear description (what + why).
3. Mention how you tested it.

## Reporting bugs / requesting features

Use the issue templates. For bugs, include sector, route (`#/reservar`…)
and steps to reproduce — a screenshot helps a lot.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
