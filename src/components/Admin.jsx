import { useMemo, useState } from 'react';
import { SECTORS } from '../config/sectors.js';
import { serviceOf, proOf, deriveClients } from '../lib/store.js';
import {
  todayISO, addDaysISO, fmtDateLong, fmtDateShort, fmtPrice, uid, digits,
  initials, minutesOf, BLOCKING_STATUSES, DAY_NAMES_SHORT,
} from '../lib/utils.js';
import { waLink, fillTemplate, appointmentVars, publicLink } from '../lib/whatsapp.js';
import { AppointmentList, Stars, reviewStats } from './Public.jsx';
import QrCard from './Qr.jsx';

export const DEMO_ADMIN_PIN = '1234';

export function AdminGate({ onUnlock, showToast }) {
  const [pin, setPin] = useState('');
  return (
    <section className="card gate">
      <h2>🔒 Panel del negocio</h2>
      <p className="muted">
        Estás en la <strong>demo</strong>: introduce el PIN de demostración
        (<strong>{DEMO_ADMIN_PIN}</strong>). Es solo una barrera visual,
        <strong> no seguridad real</strong>; en producción el acceso es con
        email y contraseña mediante Supabase Auth + RLS (ver README).
      </p>
      <form className="form" onSubmit={(e) => {
        e.preventDefault();
        if (pin === DEMO_ADMIN_PIN) onUnlock();
        else showToast('PIN incorrecto');
      }}>
        <label>PIN de demostración
          <input value={pin} inputMode="numeric" autoComplete="off"
            onChange={(e) => setPin(e.target.value)} placeholder={DEMO_ADMIN_PIN} />
        </label>
        <button className="btn full" type="submit">Entrar al panel</button>
      </form>
    </section>
  );
}

const TABS = [
  ['resumen', '📊 Resumen'], ['agenda', '📅 Agenda'], ['clientes', '👥 Clientes'],
  ['catalogo', '🛍️ Catálogo'], ['resenas', '⭐ Reseñas'], ['qr', '🔳 QR y enlaces'],
  ['servicios', '✂️ Servicios'], ['equipo', '🧑‍🤝‍🧑 Equipo'], ['bloqueos', '🚫 Bloqueos'],
  ['ajustes', '⚙️ Ajustes'], ['ayuda', '❓ Ayuda'],
];

export function AdminView({ state, setState, showToast, onLogout, onSector }) {
  const [tab, setTab] = useState('resumen');
  const stats = useWeekStats(state);

  return (
    <>
      <section className="stats">
        <div className="stat"><strong>{stats.activeWeek.length}</strong><span>citas esta semana</span></div>
        <div className="stat"><strong>{stats.occupancy}%</strong><span>ocupación semanal</span></div>
        <div className="stat"><strong>{fmtPrice(stats.revenue)}</strong><span>ingresos previstos</span></div>
        <div className="stat"><strong>{stats.reviewAvg ? stats.reviewAvg.toFixed(1) : '—'} ★</strong><span>{stats.reviewCount} reseñas</span></div>
        <div className="stat"><strong>{stats.clients}</strong><span>clientes en CRM</span></div>
        <div className={`stat ${stats.pending ? 'warn' : ''}`}><strong>{stats.pending}</strong><span>pendientes de confirmar</span></div>
      </section>

      <nav className="tabs" aria-label="Secciones del panel">
        {TABS.map(([k, label]) => (
          <button key={k} type="button" className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{label}</button>
        ))}
      </nav>

      {tab === 'resumen' && <SummaryAdmin state={state} stats={stats} goTab={setTab} />}
      {tab === 'agenda' && <AgendaAdmin state={state} setState={setState} showToast={showToast} />}
      {tab === 'clientes' && <ClientsAdmin state={state} setState={setState} showToast={showToast} />}
      {tab === 'catalogo' && <CatalogAdmin state={state} setState={setState} showToast={showToast} />}
      {tab === 'resenas' && <ReviewsAdmin state={state} setState={setState} showToast={showToast} />}
      {tab === 'qr' && <QrAdmin state={state} showToast={showToast} />}
      {tab === 'servicios' && <ServicesAdmin state={state} setState={setState} showToast={showToast} />}
      {tab === 'equipo' && <TeamAdmin state={state} setState={setState} showToast={showToast} />}
      {tab === 'bloqueos' && <BlocksAdmin state={state} setState={setState} showToast={showToast} />}
      {tab === 'ajustes' && <SettingsAdmin state={state} setState={setState} showToast={showToast} onSector={onSector} />}
      {tab === 'ayuda' && <HelpAdmin />}

      <p className="muted small">
        Modo demo: los datos viven solo en este navegador (localStorage).
        {' '}<button type="button" className="link" onClick={onLogout}>Cerrar panel</button>
      </p>
    </>
  );
}

function useWeekStats(state) {
  return useMemo(() => {
    const d = new Date(`${todayISO()}T12:00:00`);
    const weekStart = addDaysISO(todayISO(), -((d.getDay() + 6) % 7));
    const weekDays = Array.from({ length: 7 }, (_, i) => addDaysISO(weekStart, i));
    const weekAppts = state.appointments.filter((a) => weekDays.includes(a.date));
    const activeWeek = weekAppts.filter((a) => BLOCKING_STATUSES.includes(a.status));
    const revenue = activeWeek.reduce((sum, a) => sum + (serviceOf(state, a.serviceId)?.price || 0), 0);
    const openMinutes = weekDays.reduce((sum, day) => {
      const ranges = state.openingHours[new Date(`${day}T12:00:00`).getDay()] || [];
      return sum + ranges.reduce((s, [o, c]) => s + minutesOf(c) - minutesOf(o), 0);
    }, 0) * Math.max(1, state.professionals.filter((p) => p.active).length);
    const bookedMinutes = activeWeek.reduce((sum, a) => sum + a.duration, 0);
    const { avg, count } = reviewStats(state);
    const byService = new Map();
    for (const a of state.appointments.filter((x) => x.status === 'completada' || BLOCKING_STATUSES.includes(x.status))) {
      byService.set(a.serviceId, (byService.get(a.serviceId) || 0) + 1);
    }
    const topServiceId = [...byService.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    return {
      weekDays, weekAppts, activeWeek, revenue,
      occupancy: openMinutes ? Math.min(100, Math.round((bookedMinutes / openMinutes) * 100)) : 0,
      cancellations: weekAppts.filter((a) => ['cancelada', 'no_presentado'].includes(a.status)).length,
      pending: state.appointments.filter((a) => a.status === 'pendiente' && a.date >= todayISO()).length,
      reviewAvg: avg, reviewCount: count,
      clients: deriveClients(state).length,
      topService: serviceOf(state, topServiceId),
      perDay: weekDays.map((day) => ({
        day, n: activeWeek.filter((a) => a.date === day).length,
      })),
    };
  }, [state]);
}

function SummaryAdmin({ state, stats, goTab }) {
  const max = Math.max(1, ...stats.perDay.map((x) => x.n));
  const upcoming = state.appointments
    .filter((a) => a.date >= todayISO() && ['pendiente', 'confirmada'].includes(a.status))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))
    .slice(0, 5);
  return (
    <>
      <section className="card">
        <h2>Semana de un vistazo</h2>
        <div className="week-chart" aria-label="Citas por día esta semana">
          {stats.perDay.map(({ day, n }) => (
            <div key={day} className={`week-bar ${day === todayISO() ? 'today' : ''}`}>
              <strong>{n}</strong>
              <i style={{ height: `${Math.max(6, (n / max) * 90)}px` }} />
              <span>{DAY_NAMES_SHORT[new Date(`${day}T12:00:00`).getDay()]}</span>
            </div>
          ))}
        </div>
        <ul className="simple-list">
          <li><span>Servicio más pedido</span><strong>{stats.topService?.name || '—'}</strong></li>
          <li><span>Cancelaciones / no presentados (semana)</span><strong>{stats.cancellations}</strong></li>
          <li><span>Valoración media</span><strong>{stats.reviewAvg ? `${stats.reviewAvg.toFixed(1)} ★ (${stats.reviewCount})` : 'Sin reseñas'}</strong></li>
        </ul>
        <div className="row-actions">
          <button type="button" className="btn" onClick={() => goTab('agenda')}>Ver agenda</button>
          <button type="button" className="btn ghost" onClick={() => goTab('qr')}>Imprimir QR</button>
          <button type="button" className="btn ghost" onClick={() => goTab('clientes')}>Ver clientes</button>
        </div>
      </section>
      <section className="card">
        <h2>Próximas citas</h2>
        {upcoming.length
          ? <AppointmentList state={state} items={upcoming} />
          : <p className="muted empty">No hay citas próximas. Comparte tu enlace de reserva o el QR.</p>}
      </section>
    </>
  );
}

// WhatsApp quick actions per appointment (manual, no paid API).
function waActions(state, appt) {
  const t = state.settings.templates;
  const vars = appointmentVars(state, appt, { enlace: publicLink('resenas') });
  const btn = (label, template) => (
    <a key={label} className="btn ghost small wa-ghost" target="_blank" rel="noreferrer"
      href={waLink(appt.phone, fillTemplate(template, vars))}>{label}</a>
  );
  return (
    <>
      {btn('💬 Confirmar', t.confirmar)}
      {btn('⏰ Recordatorio', t.recordatorio)}
      {btn('⭐ Pedir reseña', t.resena)}
    </>
  );
}

function AgendaAdmin({ state, setState }) {
  const [day, setDay] = useState(todayISO());
  const [range, setRange] = useState('dia');
  const weekStart = useMemo(() => {
    const d = new Date(`${todayISO()}T12:00:00`);
    return addDaysISO(todayISO(), -((d.getDay() + 6) % 7));
  }, []);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDaysISO(weekStart, i));
  const visible = state.appointments
    .filter((a) => (range === 'dia' ? a.date === day : weekDays.includes(a.date)))
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const setStatus = (id, status) => setState((s) => ({
    ...s, appointments: s.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
  }));

  return (
    <section className="card">
      <div className="agenda-head">
        <div className="chips">
          <button type="button" className={`chip ${range === 'dia' ? 'on' : ''}`} onClick={() => setRange('dia')}>Día</button>
          <button type="button" className={`chip ${range === 'semana' ? 'on' : ''}`} onClick={() => setRange('semana')}>Semana</button>
        </div>
        {range === 'dia' && (
          <div className="day-nav">
            <button type="button" className="btn ghost" onClick={() => setDay(addDaysISO(day, -1))}>←</button>
            <strong>{fmtDateLong(day)}</strong>
            <button type="button" className="btn ghost" onClick={() => setDay(addDaysISO(day, 1))}>→</button>
            <button type="button" className="btn ghost" onClick={() => setDay(todayISO())}>Hoy</button>
          </div>
        )}
      </div>
      {visible.length === 0
        ? <p className="muted empty">Sin citas en este periodo.</p>
        : <AppointmentList state={state} items={visible} onStatus={setStatus}
            actions={(a) => waActions(state, a)} />}
      <p className="muted small">
        Estados: pendiente → confirmada → completada, o cancelada / no presentado.
        Los botones de WhatsApp abren el chat con el mensaje ya escrito (plantillas en Ajustes).
      </p>
    </section>
  );
}

// ---------- CRM ligero ----------
function ClientsAdmin({ state, setState, showToast }) {
  const clients = deriveClients(state);
  const [query, setQuery] = useState('');
  const [openKey, setOpenKey] = useState(null);
  const [tagDraft, setTagDraft] = useState('');
  const visible = clients.filter((c) =>
    `${c.name} ${c.phone} ${c.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase()));

  const setMeta = (key, patch) => setState((s) => ({
    ...s,
    clientMeta: { ...s.clientMeta, [key]: { notes: '', tags: [], ...s.clientMeta[key], ...patch } },
  }));

  return (
    <section className="card">
      <h2>👥 Clientes ({clients.length})</h2>
      <p className="muted">CRM ligero: cada persona que reserva entra sola, con su historial, notas y etiquetas.</p>
      <div className="form inline">
        <label>Buscar por nombre, teléfono o etiqueta
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ej.: Carmen, 612, VIP…" />
        </label>
      </div>
      <ul className="client-list">
        {visible.map((c) => (
          <li key={c.key} className="client">
            <button type="button" className="client-head" onClick={() => setOpenKey(openKey === c.key ? null : c.key)}>
              <span className="avatar brand-avatar">{initials(c.name)}</span>
              <span className="client-main">
                <strong>{c.name}</strong>
                <span className="muted">{c.phone} · {c.visits} visitas · {fmtPrice(c.spent)} gastados
                  {c.nextVisit ? ` · próxima: ${fmtDateShort(c.nextVisit)}` : ''}</span>
                {c.tags.length > 0 && (
                  <span className="tags">{c.tags.map((t) => <em key={t}>{t}</em>)}</span>
                )}
              </span>
              <span aria-hidden="true">{openKey === c.key ? '▾' : '▸'}</span>
            </button>
            {openKey === c.key && (
              <div className="client-detail">
                <div className="row-actions">
                  <a className="btn ghost small wa-ghost" target="_blank" rel="noreferrer"
                    href={waLink(c.phone, fillTemplate(state.settings.templates.resena,
                      { negocio: state.settings.name, cliente: c.name.split(' ')[0], enlace: publicLink('resenas') }))}>
                    💬 WhatsApp: pedir reseña
                  </a>
                  <a className="btn ghost small" href={`tel:+34${digits(c.phone).slice(-9)}`}>📞 Llamar</a>
                </div>
                <label className="field-label">Notas internas
                  <textarea rows="2" value={c.notes} placeholder="Preferencias, alergias, cómo nos conoció…"
                    onChange={(e) => setMeta(c.key, { notes: e.target.value })} />
                </label>
                <div>
                  <span className="field-label">Etiquetas</span>
                  <div className="tags editable">
                    {c.tags.map((t) => (
                      <button key={t} type="button" title="Quitar etiqueta"
                        onClick={() => setMeta(c.key, { tags: c.tags.filter((x) => x !== t) })}>{t} ✕</button>
                    ))}
                    {['VIP', 'frecuente', 'nuevo', 'cumpleaños'].filter((t) => !c.tags.includes(t)).map((t) => (
                      <button key={t} type="button" className="add-tag"
                        onClick={() => setMeta(c.key, { tags: [...c.tags, t] })}>+ {t}</button>
                    ))}
                  </div>
                  <form className="inline-add" onSubmit={(e) => {
                    e.preventDefault();
                    const t = tagDraft.trim();
                    if (t && !c.tags.includes(t)) setMeta(c.key, { tags: [...c.tags, t] });
                    setTagDraft('');
                  }}>
                    <input value={tagDraft} onChange={(e) => setTagDraft(e.target.value)} placeholder="Etiqueta propia…" />
                    <button type="submit" className="btn ghost small">Añadir</button>
                  </form>
                </div>
                <h3>Historial de citas</h3>
                <AppointmentList state={state} items={c.appointments.slice(0, 8)} />
              </div>
            )}
          </li>
        ))}
        {visible.length === 0 && <li className="muted empty">Ningún cliente coincide con la búsqueda.</li>}
      </ul>
      <p className="muted small">Consejo: etiqueta a tus clientes frecuentes y pídeles reseña por WhatsApp tras la visita.</p>
      <button type="button" className="link" onClick={() => showToast('En producción, el CRM vive en Supabase con RLS por negocio')}>
        ¿Dónde se guardan estos datos?
      </button>
    </section>
  );
}

// ---------- Catálogo / carta ----------
function CatalogAdmin({ state, setState, showToast }) {
  const [form, setForm] = useState({ name: '', category: '', price: 10, desc: '' });
  const update = (id, patch) => setState((s) => ({
    ...s, catalog: s.catalog.map((x) => (x.id === id ? { ...x, ...patch } : x)),
  }));
  return (
    <section className="card">
      <h2>🛍️ Catálogo / carta</h2>
      <p className="muted">Esto es lo que ve el cliente al escanear el QR de la carta. Edita precios al instante.</p>
      <ul className="simple-list editable">
        {state.catalog.map((c) => (
          <li key={c.id} className={c.active ? '' : 'inactive'}>
            <input value={c.name} aria-label="Nombre" onChange={(e) => update(c.id, { name: e.target.value })} />
            <input value={c.category} aria-label="Categoría" onChange={(e) => update(c.id, { category: e.target.value })} />
            <label className="mini">€
              <input type="number" min="0" step="0.5" value={c.price}
                onChange={(e) => update(c.id, { price: Number(e.target.value) || 0 })} />
            </label>
            <button type="button" className="btn ghost" onClick={() => update(c.id, { active: !c.active })}>
              {c.active ? 'Ocultar' : 'Mostrar'}
            </button>
            <button type="button" className="btn ghost danger"
              onClick={() => setState((s) => ({ ...s, catalog: s.catalog.filter((x) => x.id !== c.id) }))}>Borrar</button>
          </li>
        ))}
      </ul>
      <form className="form" onSubmit={(e) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        setState((s) => ({ ...s, catalog: [...s.catalog, { id: uid(), ...form, name: form.name.trim(), category: form.category.trim() || 'General', active: true }] }));
        setForm({ name: '', category: '', price: 10, desc: '' });
        showToast('Producto añadido a la carta');
      }}>
        <label>Producto nuevo<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej.: Menú del día" /></label>
        <label>Categoría<input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Ej.: Menús" /></label>
        <label>Precio (€)<input type="number" min="0" step="0.5" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })} /></label>
        <label>Descripción<input value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="Qué incluye" /></label>
        <button className="btn full" type="submit">Añadir a la carta</button>
      </form>
    </section>
  );
}

// ---------- Reseñas (panel) ----------
function ReviewsAdmin({ state, setState, showToast }) {
  const { avg, count } = reviewStats(state);
  const update = (id, patch) => setState((s) => ({
    ...s, reviews: s.reviews.map((r) => (r.id === id ? { ...r, ...patch } : r)),
  }));
  return (
    <section className="card">
      <h2>⭐ Reseñas {count ? `· ${avg.toFixed(1)} de media (${count})` : ''}</h2>
      <p className="muted">
        Comparte el QR de reseñas en el mostrador y pide la valoración por WhatsApp
        tras cada visita (botón en Agenda y en Clientes). Oculta solo spam o insultos.
      </p>
      <div className="review-grid">
        {[...state.reviews].sort((a, b) => b.date.localeCompare(a.date)).map((r) => (
          <article key={r.id} className={`review-card ${r.visible ? '' : 'inactive'}`}>
            <Stars value={r.rating} />
            <p>“{r.text}”</p>
            <span className="muted small">{r.name} · {fmtDateShort(r.date)}</span>
            <div className="row-actions">
              <button type="button" className="btn ghost small" onClick={() => update(r.id, { visible: !r.visible })}>
                {r.visible ? 'Ocultar' : 'Mostrar'}
              </button>
              <button type="button" className="btn ghost small danger"
                onClick={() => { setState((s) => ({ ...s, reviews: s.reviews.filter((x) => x.id !== r.id) })); showToast('Reseña borrada'); }}>
                Borrar
              </button>
            </div>
          </article>
        ))}
      </div>
      {state.reviews.length === 0 && <p className="muted empty">Aún no hay reseñas.</p>}
    </section>
  );
}

// ---------- QR y enlaces ----------
function QrAdmin({ state, showToast }) {
  return (
    <section className="card">
      <h2>🔳 QR y enlaces para imprimir</h2>
      <p className="muted">
        Descarga cada QR en SVG (vector, se imprime nítido a cualquier tamaño) y pégalo
        donde toque: escaparate, mesa, mostrador, ticket. Los QR se generan en tu
        navegador, sin servicios externos.
      </p>
      <div className="qr-grid">
        <QrCard title="Reservar cita" hint="Escaparate, Instagram, ficha de Google."
          url={publicLink('reservar')} showToast={showToast} />
        <QrCard title="Carta / catálogo" hint="Mesas, barra y mostrador."
          url={publicLink('carta')} showToast={showToast} />
        <QrCard title="Dejar una reseña" hint="Mostrador y ticket de caja."
          url={publicLink('resenas')} showToast={showToast} />
        <QrCard title="Página del negocio" hint="Tu mini-web completa."
          url={publicLink('')} showToast={showToast} />
      </div>
    </section>
  );
}

// ---------- Servicios / equipo / bloqueos ----------
function ServicesAdmin({ state, setState, showToast }) {
  const [form, setForm] = useState({ name: '', duration: 30, price: 20, desc: '' });
  const update = (id, patch) => setState((s) => ({
    ...s, services: s.services.map((x) => (x.id === id ? { ...x, ...patch } : x)),
  }));
  return (
    <section className="card">
      <h2>Servicios reservables</h2>
      <ul className="simple-list editable">
        {state.services.map((svc) => (
          <li key={svc.id} className={svc.active ? '' : 'inactive'}>
            <input value={svc.name} aria-label="Nombre del servicio" onChange={(e) => update(svc.id, { name: e.target.value })} />
            <label className="mini">min
              <input type="number" min="5" step="5" value={svc.duration}
                onChange={(e) => update(svc.id, { duration: Number(e.target.value) || 30 })} />
            </label>
            <label className="mini">€
              <input type="number" min="0" value={svc.price}
                onChange={(e) => update(svc.id, { price: Number(e.target.value) || 0 })} />
            </label>
            <button type="button" className="btn ghost" onClick={() => update(svc.id, { active: !svc.active })}>
              {svc.active ? 'Ocultar' : 'Mostrar'}
            </button>
          </li>
        ))}
      </ul>
      <form className="form" onSubmit={(e) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        setState((s) => ({ ...s, services: [...s.services, { id: uid(), ...form, name: form.name.trim(), active: true }] }));
        setForm({ name: '', duration: 30, price: 20, desc: '' });
        showToast('Servicio añadido');
      }}>
        <label>Servicio nuevo<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ej.: Revisión completa" /></label>
        <label>Duración (min)<input type="number" min="5" step="5" value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) || 30 })} /></label>
        <label>Precio (€)<input type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })} /></label>
        <label>Descripción<input value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="Qué incluye" /></label>
        <button className="btn full" type="submit">Añadir servicio</button>
      </form>
    </section>
  );
}

function TeamAdmin({ state, setState, showToast }) {
  const [form, setForm] = useState({ name: '', role: '', color: '#0f766e' });
  const update = (id, patch) => setState((s) => ({
    ...s, professionals: s.professionals.map((x) => (x.id === id ? { ...x, ...patch } : x)),
  }));
  return (
    <section className="card">
      <h2>Equipo</h2>
      <ul className="simple-list editable">
        {state.professionals.map((p) => (
          <li key={p.id} className={p.active ? '' : 'inactive'}>
            <i className="dot big" style={{ background: p.color }} />
            <input value={p.name} aria-label="Nombre" onChange={(e) => update(p.id, { name: e.target.value })} />
            <input value={p.role} aria-label="Puesto" onChange={(e) => update(p.id, { role: e.target.value })} />
            <button type="button" className="btn ghost" onClick={() => update(p.id, { active: !p.active })}>
              {p.active ? 'Ocultar' : 'Mostrar'}
            </button>
          </li>
        ))}
      </ul>
      <form className="form" onSubmit={(e) => {
        e.preventDefault();
        if (!form.name.trim()) return;
        setState((s) => ({ ...s, professionals: [...s.professionals, { id: uid(), ...form, name: form.name.trim(), active: true }] }));
        setForm({ name: '', role: '', color: '#0f766e' });
        showToast('Profesional añadido');
      }}>
        <label>Nombre<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nombre y apellido" /></label>
        <label>Puesto<input value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="Ej.: Fisioterapeuta" /></label>
        <label>Color<input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} /></label>
        <button className="btn full" type="submit">Añadir profesional</button>
      </form>
    </section>
  );
}

function BlocksAdmin({ state, setState, showToast }) {
  const [date, setDate] = useState(todayISO());
  const [from, setFrom] = useState('13:00');
  const [to, setTo] = useState('14:00');
  const [proId, setProId] = useState('all');
  const [reason, setReason] = useState('');
  const upcoming = state.blocks.filter((b) => b.date >= todayISO())
    .sort((a, b) => `${a.date}${a.from}`.localeCompare(`${b.date}${b.from}`));
  return (
    <section className="card">
      <h2>Bloquear huecos</h2>
      <p className="muted">Vacaciones, formación, asuntos propios… El cliente no verá esos huecos como libres.</p>
      <form className="form" onSubmit={(e) => {
        e.preventDefault();
        if (minutesOf(to) <= minutesOf(from)) { showToast('La hora de fin debe ser posterior a la de inicio'); return; }
        setState((s) => ({ ...s, blocks: [...s.blocks, { id: uid(), date, from, to, professionalId: proId, reason: reason.trim() }] }));
        setReason(''); showToast('Hueco bloqueado');
      }}>
        <label>Día<input type="date" value={date} min={todayISO()} onChange={(e) => setDate(e.target.value)} /></label>
        <label>Desde<input type="time" value={from} step="1800" onChange={(e) => setFrom(e.target.value)} /></label>
        <label>Hasta<input type="time" value={to} step="1800" onChange={(e) => setTo(e.target.value)} /></label>
        <label>Profesional
          <select value={proId} onChange={(e) => setProId(e.target.value)}>
            <option value="all">Todo el negocio</option>
            {state.professionals.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </label>
        <label className="full">Motivo (interno)
          <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ej.: vacaciones" />
        </label>
        <button className="btn full" type="submit">Bloquear hueco</button>
      </form>
      <ul className="simple-list">
        {upcoming.map((b) => (
          <li key={b.id}>
            <span><strong>{fmtDateShort(b.date)}</strong> {b.from}–{b.to} · {b.professionalId === 'all' ? 'Todo el negocio' : proOf(state, b.professionalId)?.name}{b.reason ? ` · ${b.reason}` : ''}</span>
            <button type="button" className="btn ghost danger"
              onClick={() => setState((s) => ({ ...s, blocks: s.blocks.filter((x) => x.id !== b.id) }))}>Quitar</button>
          </li>
        ))}
        {upcoming.length === 0 && <li className="muted">Sin bloqueos próximos.</li>}
      </ul>
    </section>
  );
}

// ---------- Ajustes: marca, WhatsApp, plantillas ----------
function SettingsAdmin({ state, setState, showToast, onSector }) {
  const s = state.settings;
  const set = (patch) => setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  const setTemplate = (k, v) => set({ templates: { ...s.templates, [k]: v } });
  return (
    <>
      <section className="card">
        <h2>Ajustes del negocio</h2>
        <p className="muted">Marca, sector y contacto. Los cambios se ven al instante en la página pública.</p>
        <div className="form">
          <label>Nombre del negocio<input value={s.name} onChange={(e) => set({ name: e.target.value })} /></label>
          <label>Sector (recarga la demo de ese sector)
            <select value={s.sector} onChange={(e) => onSector(e.target.value)}>
              {Object.entries(SECTORS).map(([k, v]) => <option key={k} value={k}>{v.emoji} {v.label}</option>)}
            </select>
          </label>
          <label className="full">Eslogan<input value={s.slogan} onChange={(e) => set({ slogan: e.target.value })} /></label>
          <label>Color de marca<input type="color" value={s.color} onChange={(e) => set({ color: e.target.value })} /></label>
          <label>Teléfono<input value={s.phone} onChange={(e) => set({ phone: e.target.value })} /></label>
          <label>WhatsApp del negocio<input value={s.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} /></label>
          <label className="full">Dirección<input value={s.address} onChange={(e) => set({ address: e.target.value })} /></label>
          <label className="full">Enlace a reseñas de Google (opcional)
            <input value={s.googleReviewsUrl} onChange={(e) => set({ googleReviewsUrl: e.target.value })}
              placeholder="https://g.page/r/…/review" />
          </label>
        </div>
        <button type="button" className="btn" onClick={() => showToast('Ajustes guardados en este navegador')}>Guardar ajustes</button>
      </section>

      <section className="card">
        <h2>💬 Plantillas de WhatsApp</h2>
        <p className="muted">
          Sin API de pago: OpenLocal abre WhatsApp con el mensaje escrito y tú pulsas enviar.
          Marcadores disponibles: <code>{'{negocio} {cliente} {servicio} {fecha} {hora} {enlace}'}</code>
        </p>
        <div className="form">
          <label className="full">Reservar (del cliente al negocio)
            <textarea rows="2" value={s.templates.reservar} onChange={(e) => setTemplate('reservar', e.target.value)} />
          </label>
          <label className="full">Confirmar cita
            <textarea rows="2" value={s.templates.confirmar} onChange={(e) => setTemplate('confirmar', e.target.value)} />
          </label>
          <label className="full">Recordatorio manual
            <textarea rows="2" value={s.templates.recordatorio} onChange={(e) => setTemplate('recordatorio', e.target.value)} />
          </label>
          <label className="full">Pedir reseña
            <textarea rows="2" value={s.templates.resena} onChange={(e) => setTemplate('resena', e.target.value)} />
          </label>
        </div>
        <button type="button" className="btn" onClick={() => showToast('Plantillas guardadas')}>Guardar plantillas</button>
      </section>
    </>
  );
}

function HelpAdmin() {
  return (
    <section className="card help">
      <h2>Ayuda rápida</h2>
      <h3>El día a día</h3>
      <p>Las reservas nuevas entran como <strong>pendientes</strong>. En <strong>Agenda</strong>
        confírmalas con un toque de WhatsApp, marca <strong>completada</strong> al terminar
        y pide la reseña desde la misma cita. El contador de pendientes te avisa arriba.</p>
      <h3>QR que trabajan por ti</h3>
      <p>En <strong>QR y enlaces</strong> descargas los códigos para escaparate (reservas),
        mesas (carta) y mostrador (reseñas). Imprímelos una vez y trabajan siempre.</p>
      <h3>Clientes</h3>
      <p>Cada reserva crea o actualiza la ficha del cliente: historial, gasto, notas y
        etiquetas (VIP, frecuente…). Busca por nombre, teléfono o etiqueta.</p>
      <h3>WhatsApp sin coste</h3>
      <p>OpenLocal no usa la API de pago de WhatsApp: abre tu WhatsApp con el mensaje
        ya escrito usando las plantillas de <strong>Ajustes</strong>. Tú revisas y envías.</p>
      <h3>Demo vs producción</h3>
      <p>Esta demo guarda todo en tu navegador. Para un negocio real, despliega con
        Supabase (esquema con RLS incluido en el repo) siguiendo la guía del README:
        citas compartidas entre dispositivos y acceso con contraseña.</p>
    </section>
  );
}
