# OpenLocal 🏪

**The open-source, self-hostable operating system for local businesses.**

Bookings, a QR menu/catalog, reviews, a light CRM and WhatsApp-first contact —
in one small React app a neighborhood business can run for ~0 €/month, own
completely, and adapt without asking anyone's permission.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646cff.svg)](https://vite.dev)
[![Supabase](https://img.shields.io/badge/Supabase-optional-3ecf8e.svg)](https://supabase.com)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**▶️ Live demo:** https://developez-ai.github.io/openlocal/
(fictional data, stored only in your browser — switch sectors in the demo to
see it as a barber shop, clinic, physio, workshop, gym or bar)

🇪🇸 [Leer en español](README.es.md)

---

## Why OpenLocal?

Local businesses — barber shops, beauty salons, dental clinics, physios,
workshops, gyms, bars — are sold closed SaaS (Booksy, Fresha, Treatwell…)
that rents them their own customers back, charges commissions and keeps
their data hostage. The open-source alternatives don't quite fit them:

| | **OpenLocal** | Cal.diy (Cal.com) | Easy!Appointments | Booksy / Fresha |
|---|---|---|---|---|
| Built for | Local businesses with walk-in customers | Individuals & teams scheduling meetings | Generic appointment booking | Salons & spas (closed SaaS) |
| Public business page (mini-website) | ✅ services, team, hours, reviews | ⚠️ booking page only | ❌ | ✅ |
| Bookings with real free slots | ✅ per professional, blocks, statuses | ✅ | ✅ | ✅ |
| QR menu / catalog with prices | ✅ printable QR included | ❌ | ❌ | ❌ |
| Reviews + review QR + Google link | ✅ | ❌ | ❌ | ⚠️ inside their marketplace |
| Light CRM (history, notes, tags) | ✅ | ❌ | ⚠️ basic customers | ✅ |
| WhatsApp-first contact | ✅ wa.me templates, no paid API | ❌ | ❌ | ⚠️ paid add-ons |
| Sector themes (bar, gym, clinic…) | ✅ 8 presets, Spanish-first UI | ❌ | ❌ | ⚠️ |
| Self-hostable / own your data | ✅ static site + optional Supabase | ✅ (heavier stack) | ✅ (PHP/MySQL) | ❌ |
| License / cost | MIT · ~0 €/month | AGPL / MIT (diy) | GPL | Subscription + commissions |
| Stack | React + Vite, one small app | Next.js monorepo | PHP + MySQL | — |

OpenLocal is deliberately small: one static app, no build-time magic, data in
`localStorage` for the demo and a documented Supabase schema (Postgres + Row
Level Security) for production. A freelancer can deploy it for a local client
in an afternoon; the business keeps its customers, its reviews and its URL.

## Features

### 🏠 Public business page (mini-website)
Hero with rating, services with prices, team, opening hours, location and
one-tap **Call / WhatsApp / Book** buttons. This is the link you put on
Google Maps, Instagram and the shop window.

### 📅 Bookings
Service → professional (or "anyone") → day → **real free slots** (occupied,
blocked and past slots never show) → name + phone → confirmation screen with
a WhatsApp heads-up button. "My appointments" with cancellation, searchable
by phone. 21 days ahead, 30-minute minimum notice, split shifts supported.

### 🍽️ QR menu / catalog
Products, menu items, packs and gift cards with categories, search and
prices. The panel generates **printable QR codes locally** (SVG download, no
external QR service ever sees your links) for the menu, bookings, reviews
and the business page.

### ⭐ Reviews
Public review wall with average and distribution, a review form behind its
own QR/link, optional link to your Google reviews, and moderation (hide /
delete) in the panel. Ask for reviews over WhatsApp after each visit.

### 👥 Light CRM
Every booking creates/updates a client card automatically: visit history,
spend, next appointment, internal notes and tags (VIP, regular, new…),
searchable by name, phone or tag, with one-tap WhatsApp/call.

### 📊 Business panel
Week stats (appointments, occupancy, expected revenue, rating, clients,
pending confirmations), a 7-day chart, day/week agenda with statuses
(pending → confirmed → completed / cancelled / no-show), slot blocking
(holidays, training), editable services/team/catalog, and brand settings
(name, sector, color, phone, WhatsApp, Google reviews URL).

### 💬 WhatsApp-first, no paid API
Editable message templates (`{negocio} {cliente} {servicio} {fecha} {hora}
{enlace}`) for booking, confirmation, manual reminders and review requests.
OpenLocal opens WhatsApp with the message pre-written via `wa.me` links —
you review and press send. Zero API costs, zero per-message fees.

### 🎨 Multi-sector themes
Barber/beauty, aesthetics, clinic, physio, workshop, gym, bar/restaurant
and generic presets — each with its own brand color, services, team,
catalog, hours and sample reviews. The demo lets visitors switch sectors
live; a real deployment just picks one.

## Screenshots

> Screenshots are coming with the first public release. Until then, the
> [live demo](https://developez-ai.github.io/openlocal/) is the screenshot:
> it runs the real app with fictional data. Want to contribute captures?
> See [CONTRIBUTING.md](CONTRIBUTING.md).

## Quick start

Requirements: Node.js 18+.

```bash
git clone https://github.com/developez-ai/openlocal.git
cd openlocal
npm install
npm run dev        # http://localhost:5173
```

The app runs in **demo mode**: fictional data relative to today, persisted
in `localStorage`, panel PIN `1234` (a visual barrier only — not security).
Use "Restablecer demo" in the footer to reset.

Production build (any static host):

```bash
npm run build      # dist/ — relative asset paths, hash routing, no rewrites needed
```

## Deploy

### GitHub Pages (demo / one business)
This repo ships [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml):
push to `main` → build → deploy. Enable it once in
**Settings → Pages → Source: GitHub Actions**. Because the build uses
relative paths (`base: './'`) and hash routes (`#/reservar`, `#/carta`,
`#/resenas`), QR deep links work on Pages, Cloudflare Pages, Netlify,
Vercel or any folder — no server rewrites.

### Production with Supabase (real customers)
The demo is intentionally backend-free. For real multi-device bookings,
[`supabase/schema.sql`](supabase/schema.sql) provides a complete,
multi-business Postgres schema with Row Level Security:

- `negocios`, `servicios`, `profesionales`, `catalogo`, `clientes` (CRM),
  `citas`, `bloqueos`, `resenas`
- Public availability without personal data (`disponibilidad()`),
  booking with overlap + opening-hours validation and CRM upsert
  (`reservar_cita()`), token-based cancellation (`cancelar_cita()`),
  public reviews (`dejar_resena()`)
- Owner-only table access via `owner_id = auth.uid()` policies

Setup: create a free Supabase project → SQL Editor → paste `schema.sql` →
Run → create the owner user in Authentication → run the "create a business"
template at the end of the file. Then deploy the static app (Cloudflare
Pages / Vercel / GitHub Pages) with your business data.

> **Honest status:** the schema is adapted from a sibling project
> (ReservaLocal) and extended for catalog/clients/reviews, but the
> OpenLocal frontend does not yet talk to Supabase — wiring the data layer
> (public load, booking/cancel/review RPCs, owner auth + sync) is the top
> roadmap item. The demo you see today is 100% local. Contributions welcome.

## Architecture

```
src/
  config/sectors.js      sector presets: brand, services, team, catalog, hours
  lib/store.js           demo data layer (localStorage), seed, availability, CRM
  lib/whatsapp.js        wa.me links + message templates
  lib/utils.js           dates, formatting, statuses
  components/Public.jsx  business page, booking, QR menu, reviews
  components/Admin.jsx   panel: stats, agenda, CRM, catalog, QR, settings
  components/Qr.jsx      local QR → SVG (qrcode-generator, ~tiny)
  App.jsx                shell + hash routing
supabase/schema.sql      production schema with RLS
```

Design choices: Spanish-first UI (the target users are Spanish local
businesses; i18n is on the roadmap), mobile-first responsive CSS with no
framework, brand color as a single CSS variable per sector, and exactly one
runtime dependency besides React (`qrcode-generator`).

## Roadmap

- [ ] **Supabase data layer** in the frontend (auth, RPC booking/cancel/review, owner sync)
- [ ] Automatic reminders (WhatsApp Business API / email) with opt-in
- [ ] Deposits & payments (Stripe / Bizum) to cut no-shows
- [ ] Multi-business SaaS mode (one deployment, slug per business, onboarding)
- [ ] PWA / installable app + offline agenda for the owner
- [ ] i18n (English first) and more sector presets
- [ ] Google Calendar sync, staff shifts, service–professional mapping
- [ ] Screenshots, demo video and a "deploy for your client" freelancer guide

## Contributing

Issues and PRs are welcome — new sector presets, translations, the Supabase
data layer and screenshots are great first contributions. See
[CONTRIBUTING.md](CONTRIBUTING.md) and our
[Code of Conduct](CODE_OF_CONDUCT.md).

## License

[MIT](LICENSE) © Antonio Jesus Lopez Hidalgo. Use it, sell deployments of it,
make it yours — just keep the copyright notice.
