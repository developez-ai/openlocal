# OpenLocal 🏪

**El sistema operativo open source y autoalojable para negocios locales.**

Reservas, carta/catálogo con QR, reseñas, CRM ligero y contacto
WhatsApp-first — en una app React pequeña que un negocio de barrio puede
funcionar por ~0 €/mes, poseer por completo y adaptar sin pedir permiso.

[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-green.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-61dafb.svg)](https://react.dev)
[![PRs bienvenidas](https://img.shields.io/badge/PRs-bienvenidas-brightgreen.svg)](CONTRIBUTING.md)

**▶️ Demo en vivo:** https://developez-ai.github.io/openlocal/
(datos ficticios, solo en tu navegador — cambia de sector en la demo para
verlo como peluquería, clínica, fisio, taller, gimnasio o bar)

🇬🇧 [Read in English](README.md)

---

## ¿Por qué OpenLocal?

A los negocios locales — peluquerías, estética, clínicas dentales, fisios,
talleres, gimnasios, bares — les venden SaaS cerrados (Booksy, Fresha,
Treatwell…) que les alquilan sus propios clientes, cobran comisiones y
retienen sus datos. Las alternativas open source no encajan del todo:

| | **OpenLocal** | Cal.diy (Cal.com) | Easy!Appointments | Booksy / Fresha |
|---|---|---|---|---|
| Pensado para | Negocios locales con clientes | Personas/equipos que agendan reuniones | Reservas genéricas | Salones (SaaS cerrado) |
| Página pública del negocio | ✅ servicios, equipo, horario, reseñas | ⚠️ solo página de reserva | ❌ | ✅ |
| Reservas con huecos reales | ✅ por profesional, bloqueos, estados | ✅ | ✅ | ✅ |
| Carta/catálogo QR con precios | ✅ QR imprimible incluido | ❌ | ❌ | ❌ |
| Reseñas + QR + enlace a Google | ✅ | ❌ | ❌ | ⚠️ dentro de su marketplace |
| CRM ligero (historial, notas, etiquetas) | ✅ | ❌ | ⚠️ básico | ✅ |
| WhatsApp-first | ✅ plantillas wa.me, sin API de pago | ❌ | ❌ | ⚠️ extras de pago |
| Temas por sector | ✅ 8 presets, UI en español | ❌ | ❌ | ⚠️ |
| Autoalojable / tus datos | ✅ web estática + Supabase opcional | ✅ (stack pesado) | ✅ (PHP/MySQL) | ❌ |
| Licencia / coste | MIT · ~0 €/mes | AGPL / MIT (diy) | GPL | Suscripción + comisiones |

## Qué incluye

- **🏠 Mini-web del negocio**: hero con valoración, servicios y precios,
  equipo, horario, ubicación y botones Llamar / WhatsApp / Reservar.
- **📅 Reservas**: servicio → profesional → día → **hora libre real**
  (ocupados, bloqueados y pasados no aparecen) → confirmación con aviso
  por WhatsApp. «Mis citas» con cancelación y búsqueda por teléfono.
- **🍽️ Carta/catálogo QR**: productos y precios por categorías con
  buscador; el panel genera **QR imprimibles en local** (descarga SVG, sin
  servicios externos) para carta, reservas, reseñas y página del negocio.
- **⭐ Reseñas**: muro público con media y distribución, formulario tras su
  propio QR/enlace, enlace opcional a reseñas de Google y moderación.
- **👥 CRM ligero**: cada reserva crea/actualiza la ficha del cliente —
  historial, gasto, próxima cita, notas y etiquetas (VIP, frecuente…),
  búsqueda y WhatsApp/llamada en un toque.
- **📊 Panel del negocio**: estadísticas de la semana (citas, ocupación,
  ingresos previstos, reseñas, clientes, pendientes), gráfica de 7 días,
  agenda día/semana con estados, bloqueos, servicios/equipo/catálogo
  editables y ajustes de marca/sector/color.
- **💬 WhatsApp-first sin API de pago**: plantillas editables
  (`{negocio} {cliente} {servicio} {fecha} {hora} {enlace}`) para reservar,
  confirmar, recordar y pedir reseña, vía enlaces `wa.me`.
- **🎨 Multi-sector**: peluquería, estética, clínica, fisio, taller,
  gimnasio, bar/restaurante y genérico, cada uno con su marca, servicios,
  equipo, catálogo y horario de ejemplo.

## Capturas

> Llegarán con la primera release pública. Mientras tanto, la
> [demo en vivo](https://developez-ai.github.io/openlocal/) es la captura:
> la app real con datos ficticios.

## Inicio rápido

Requisitos: Node.js 18+.

```bash
git clone https://github.com/developez-ai/openlocal.git
cd openlocal
npm install
npm run dev        # http://localhost:5173
```

Funciona en **modo demo**: datos ficticios relativos a hoy en
`localStorage`, PIN del panel `1234` (solo barrera visual, no seguridad).

```bash
npm run build      # dist/ listo para cualquier hosting estático
```

## Despliegue

### GitHub Pages
El repo incluye [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml):
push a `main` → build → despliegue. Actívalo una vez en
**Settings → Pages → Source: GitHub Actions**. Rutas relativas
(`base: './'`) y rutas hash (`#/reservar`, `#/carta`, `#/resenas`): los
enlaces QR funcionan en Pages, Cloudflare Pages, Netlify o Vercel sin
reescrituras de servidor.

### Producción con Supabase (clientes reales)
[`supabase/schema.sql`](supabase/schema.sql) trae el esquema completo
multi-negocio con Row Level Security: `negocios`, `servicios`,
`profesionales`, `catalogo`, `clientes` (CRM), `citas`, `bloqueos`,
`resenas`; disponibilidad pública sin datos personales, reserva con
validación de solapes/horario y alta automática en el CRM, cancelación con
token y reseñas públicas, todo con funciones RPC seguras.

> **Estado honesto:** el esquema está adaptado de un proyecto hermano
> (ReservaLocal) y ampliado, pero el frontend de OpenLocal aún no habla con
> Supabase: conectar la capa de datos es el primer punto del roadmap. La
> demo de hoy es 100% local.

## Roadmap

- [ ] **Capa de datos Supabase** en el frontend (auth, RPCs, sincronización)
- [ ] Recordatorios automáticos (WhatsApp Business API / email) con opt-in
- [ ] Señal y pagos (Stripe / Bizum) contra no presentados
- [ ] Modo SaaS multi-negocio (un despliegue, slug por negocio)
- [ ] PWA instalable + agenda offline para el dueño
- [ ] i18n (inglés primero) y más sectores
- [ ] Sincronización con Google Calendar, turnos de equipo

## Contribuir y licencia

Issues y PRs bienvenidas: nuevos sectores, traducciones, la capa Supabase
y capturas son buenas primeras contribuciones. Ver
[CONTRIBUTING.md](CONTRIBUTING.md) y el
[Código de Conducta](CODE_OF_CONDUCT.md).

[MIT](LICENSE) © Antonio Jesus Lopez Hidalgo.
