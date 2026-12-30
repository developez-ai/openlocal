import { useMemo, useState } from 'react';
import { SECTORS } from '../config/sectors.js';
import { freeSlots, serviceOf, proOf } from '../lib/store.js';
import {
  todayISO, addDaysISO, fmtDateLong, fmtDateShort, fmtPrice, uid, digits,
  initials, STATUSES, BOOKING_DAYS_AHEAD, DAY_NAMES,
} from '../lib/utils.js';
import { waLink, telLink, fillTemplate, appointmentVars, publicLink } from '../lib/whatsapp.js';

export function Stars({ value, size = '' }) {
  return (
    <span className={`stars ${size}`} aria-label={`${value} de 5 estrellas`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(value) ? 'on' : ''}>★</span>
      ))}
    </span>
  );
}

export function reviewStats(state) {
  const visible = state.reviews.filter((r) => r.visible);
  const avg = visible.length ? visible.reduce((s, r) => s + r.rating, 0) / visible.length : 0;
  return { visible, avg, count: visible.length };
}

// ---------- Mini-web pública del negocio ----------
export function HomeView({ state, go, onSector }) {
  const s = state.settings;
  const sector = SECTORS[s.sector] || SECTORS.generico;
  const { avg, count, visible } = reviewStats(state);
  const services = state.services.filter((x) => x.active);
  const team = state.professionals.filter((x) => x.active);
  const todayDow = new Date().getDay();

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <span className="hero-badge">{sector.emoji} {sector.label}</span>
          <h1>{s.name}</h1>
          <p className="hero-slogan">{s.slogan}</p>
          {count > 0 && (
            <p className="hero-rating"><Stars value={avg} /> <strong>{avg.toFixed(1)}</strong> · {count} reseñas de clientes</p>
          )}
          <div className="hero-actions">
            <button type="button" className="btn big light" onClick={() => go('reservar')}>📅 Reservar cita</button>
            <a className="btn big wa" href={waLink(s.whatsapp, fillTemplate(s.templates.reservar, { negocio: s.name, servicio: 'una cita', fecha: '', hora: '', cliente: '' }))} target="_blank" rel="noreferrer">💬 WhatsApp</a>
            <a className="btn big outline-light" href={telLink(s.phone)}>📞 {s.phone}</a>
          </div>
          <p className="hero-meta">📍 {s.address}</p>
        </div>
      </section>

      <section className="card sector-demo">
        <div>
          <strong>👀 Esto es una demo de OpenLocal.</strong>
          <span className="muted"> Cambia de sector y mira cómo se adapta el mismo negocio:</span>
        </div>
        <div className="chips">
          {Object.entries(SECTORS).map(([k, v]) => (
            <button key={k} type="button" className={`chip ${s.sector === k ? 'on' : ''}`} onClick={() => onSector(k)}>
              {v.emoji} {v.label}
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Servicios</h2>
          <button type="button" className="link" onClick={() => go('reservar')}>Reservar →</button>
        </div>
        <ul className="service-list">
          {services.map((svc) => (
            <li key={svc.id}>
              <div>
                <strong>{svc.name}</strong>
                <span className="muted">{svc.desc}</span>
              </div>
              <div className="service-meta">
                <strong>{svc.price ? fmtPrice(svc.price) : 'Gratis'}</strong>
                <span className="muted">{svc.duration} min</span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <div className="two-col">
        <section className="card">
          <h2>Equipo</h2>
          <ul className="team-list">
            {team.map((p) => (
              <li key={p.id}>
                <span className="avatar" style={{ background: p.color }}>{initials(p.name)}</span>
                <div><strong>{p.name}</strong><span className="muted">{p.role}</span></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h2>Horario</h2>
          <ul className="hours-list">
            {[1, 2, 3, 4, 5, 6, 0].map((dow) => {
              const ranges = state.openingHours[dow];
              return (
                <li key={dow} className={dow === todayDow ? 'today' : ''}>
                  <span>{DAY_NAMES[dow]}{dow === todayDow ? ' · hoy' : ''}</span>
                  <strong>{ranges ? ranges.map(([o, c]) => `${o}–${c}`).join(' · ') : 'Cerrado'}</strong>
                </li>
              );
            })}
          </ul>
          <p className="muted small">📍 {s.address} · 📞 {s.phone}</p>
        </section>
      </div>

      {visible.length > 0 && (
        <section className="card">
          <div className="section-head">
            <h2>Lo que dicen los clientes</h2>
            <button type="button" className="link" onClick={() => go('resenas')}>Todas las reseñas →</button>
          </div>
          <div className="review-grid">
            {visible.slice(0, 3).map((r) => (
              <article key={r.id} className="review-card">
                <Stars value={r.rating} />
                <p>“{r.text}”</p>
                <span className="muted small">{r.name} · {fmtDateShort(r.date)}</span>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

// ---------- Reservas ----------
export function BookingView({ state, setState, showToast }) {
  const services = state.services.filter((x) => x.active);
  const pros = state.professionals.filter((x) => x.active);
  const [serviceId, setServiceId] = useState(services[0]?.id || '');
  const [proId, setProId] = useState('any');
  const [date, setDate] = useState(todayISO());
  const [time, setTime] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [confirmed, setConfirmed] = useState(null);
  const [lookupPhone, setLookupPhone] = useState('');

  const service = serviceOf(state, serviceId) || services[0];
  const days = useMemo(
    () => Array.from({ length: BOOKING_DAYS_AHEAD }, (_, i) => addDaysISO(todayISO(), i)), [],
  );

  const slotOptions = useMemo(() => {
    if (!service) return [];
    if (proId !== 'any') return freeSlots(state, date, service, proId).map((t) => ({ time: t, proId }));
    const byTime = new Map();
    for (const p of pros) {
      for (const t of freeSlots(state, date, service, p.id)) {
        if (!byTime.has(t)) byTime.set(t, { time: t, proId: p.id });
      }
    }
    return [...byTime.values()].sort((a, b) => a.time.localeCompare(b.time));
  }, [state, date, service, proId, pros]);

  const myAppointments = state.appointments
    .filter((a) => state.myAppointmentIds.includes(a.id) && a.status !== 'cancelada' && a.date >= todayISO())
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
  const foundByPhone = digits(lookupPhone).length >= 9
    ? state.appointments.filter((a) => digits(a.phone) === digits(lookupPhone)
        && a.status !== 'cancelada' && a.date >= todayISO()
        && !myAppointments.some((m) => m.id === a.id))
    : [];

  function book(e) {
    e.preventDefault();
    const chosen = slotOptions.find((x) => x.time === time);
    if (!service || !chosen) { showToast('Elige primero un hueco libre'); return; }
    if (name.trim().length < 2) { showToast('Escribe tu nombre'); return; }
    if (digits(phone).length < 9) { showToast('Escribe un teléfono válido de 9 cifras'); return; }
    const appt = {
      id: uid(), date, time, duration: service.duration, serviceId: service.id,
      professionalId: chosen.proId, client: name.trim(), phone: phone.trim(),
      note: note.trim(), status: 'pendiente', createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      appointments: [...prev.appointments, appt],
      myAppointmentIds: [...prev.myAppointmentIds, appt.id],
    }));
    setConfirmed(appt);
    setTime(''); setNote('');
  }

  function cancel(id) {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) => (a.id === id ? { ...a, status: 'cancelada' } : a)),
    }));
    showToast('Cita cancelada. El hueco queda libre.');
  }

  if (confirmed) {
    const svc = serviceOf(state, confirmed.serviceId);
    const pro = proOf(state, confirmed.professionalId);
    const waMsg = fillTemplate(state.settings.templates.reservar,
      appointmentVars(state, confirmed));
    return (
      <section className="card confirm">
        <div className="confirm-icon">✅</div>
        <h2>¡Cita reservada, {confirmed.client.split(' ')[0]}!</h2>
        <p className="confirm-detail">
          <strong>{svc?.name}</strong> con <strong>{pro?.name}</strong><br />
          {fmtDateLong(confirmed.date)} a las {confirmed.time} ({confirmed.duration} min)
          {svc?.price ? <> · {fmtPrice(svc.price)}</> : null}
        </p>
        <p className="muted">
          Queda <strong>pendiente de confirmación</strong> por {state.settings.name}.
          Si quieres, avísales también por WhatsApp con un toque:
        </p>
        <div className="row-actions center">
          <a className="btn wa" href={waLink(state.settings.whatsapp, waMsg)} target="_blank" rel="noreferrer">
            💬 Avisar por WhatsApp
          </a>
          <button type="button" className="btn ghost" onClick={() => setConfirmed(null)}>Hacer otra reserva</button>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="card">
        <h2><span className="step">1</span> Elige servicio</h2>
        <div className="grid services">
          {services.map((svc) => (
            <button key={svc.id} type="button"
              className={`option ${service?.id === svc.id ? 'on' : ''}`}
              onClick={() => { setServiceId(svc.id); setTime(''); }}>
              <strong>{svc.name}</strong>
              <span>{svc.desc}</span>
              <span className="price">{svc.price ? fmtPrice(svc.price) : 'Gratis'} · {svc.duration} min</span>
            </button>
          ))}
        </div>

        <h2><span className="step">2</span> Profesional</h2>
        <div className="chips">
          <button type="button" className={`chip ${proId === 'any' ? 'on' : ''}`}
            onClick={() => { setProId('any'); setTime(''); }}>Cualquiera</button>
          {pros.map((p) => (
            <button key={p.id} type="button" className={`chip ${proId === p.id ? 'on' : ''}`}
              onClick={() => { setProId(p.id); setTime(''); }}>
              <i className="dot" style={{ background: p.color }} />{p.name} · {p.role}
            </button>
          ))}
        </div>

        <h2><span className="step">3</span> Día y hora</h2>
        <div className="days" role="listbox" aria-label="Día de la cita">
          {days.map((d) => {
            const closed = !state.openingHours[new Date(`${d}T12:00:00`).getDay()];
            return (
              <button key={d} type="button" disabled={closed}
                className={`day ${date === d ? 'on' : ''}`}
                onClick={() => { setDate(d); setTime(''); }}>
                <span>{new Date(`${d}T12:00:00`).toLocaleDateString('es-ES', { weekday: 'short' })}</span>
                <strong>{new Date(`${d}T12:00:00`).getDate()}</strong>
                <span>{closed ? 'cerrado' : new Date(`${d}T12:00:00`).toLocaleDateString('es-ES', { month: 'short' })}</span>
              </button>
            );
          })}
        </div>
        {slotOptions.length === 0 ? (
          <p className="muted empty">No quedan huecos este día para ese servicio. Prueba otro día u otro profesional, o escríbenos por WhatsApp.</p>
        ) : (
          <div className="slots">
            {slotOptions.map((x) => (
              <button key={x.time} type="button" className={`slot ${time === x.time ? 'on' : ''}`}
                onClick={() => setTime(x.time)}>{x.time}</button>
            ))}
          </div>
        )}

        <h2><span className="step">4</span> Tus datos</h2>
        <form onSubmit={book} className="form">
          <label>Nombre
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" autoComplete="name" />
          </label>
          <label>Teléfono móvil
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="612 345 678" inputMode="tel" autoComplete="tel" />
          </label>
          <label className="full">Nota para el negocio (opcional)
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ej.: llego puntual, prefiero terraza…" />
          </label>
          <button className="btn big full" type="submit" disabled={!time}>
            {time && service
              ? `Reservar ${service.name} · ${fmtDateShort(date)} ${time}${service.price ? ` · ${fmtPrice(service.price)}` : ''}`
              : 'Elige un hueco para reservar'}
          </button>
        </form>
      </section>

      <section className="card">
        <h2>Mis citas</h2>
        {myAppointments.length === 0 && foundByPhone.length === 0 && (
          <p className="muted">Aún no tienes citas desde este navegador. Si reservaste desde otro, búscalas con tu teléfono:</p>
        )}
        <div className="form inline">
          <label>Buscar por teléfono
            <input value={lookupPhone} onChange={(e) => setLookupPhone(e.target.value)} placeholder="612 345 678" inputMode="tel" />
          </label>
        </div>
        <AppointmentList state={state} items={[...myAppointments, ...foundByPhone]} onCancel={cancel} />
      </section>
    </>
  );
}

export function AppointmentList({ state, items, onCancel, onStatus, actions }) {
  if (!items.length) return null;
  return (
    <ul className="appt-list">
      {items.map((a) => {
        const svc = serviceOf(state, a.serviceId);
        const pro = proOf(state, a.professionalId);
        return (
          <li key={a.id} className="appt">
            <div className="appt-when">
              <strong>{a.time}</strong>
              <span>{fmtDateShort(a.date)}</span>
            </div>
            <div className="appt-main">
              <strong>{svc?.name || 'Servicio'}</strong> · {a.client}
              <span className="muted"> con {pro?.name} · {a.duration} min · {a.phone}{a.note ? ` · “${a.note}”` : ''}</span>
              {actions && <div className="row-actions">{actions(a)}</div>}
            </div>
            <span className={`status ${STATUSES[a.status].cls}`}>{STATUSES[a.status].label}</span>
            {onStatus && (
              <select value={a.status} aria-label="Cambiar estado"
                onChange={(e) => onStatus(a.id, e.target.value)}>
                {Object.entries(STATUSES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            )}
            {onCancel && ['pendiente', 'confirmada'].includes(a.status) && (
              <button type="button" className="btn ghost danger" onClick={() => onCancel(a.id)}>Cancelar</button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// ---------- Carta / catálogo QR ----------
export function CatalogView({ state, go }) {
  const items = state.catalog.filter((c) => c.active);
  const categories = ['Todo', ...new Set(items.map((c) => c.category))];
  const [cat, setCat] = useState('Todo');
  const [query, setQuery] = useState('');
  const visible = items.filter((c) =>
    (cat === 'Todo' || c.category === cat)
    && `${c.name} ${c.desc}`.toLowerCase().includes(query.toLowerCase()));
  const isBar = state.settings.sector === 'bar';

  return (
    <section className="card">
      <div className="section-head">
        <h2>{isBar ? '🍽️ Nuestra carta' : '🛍️ Catálogo y precios'}</h2>
        <button type="button" className="btn" onClick={() => go('reservar')}>Reservar</button>
      </div>
      <p className="muted">
        {state.settings.name} · Precios con IVA incluido.
        Esta página es la que abre el <strong>código QR</strong> de la mesa o el escaparate.
      </p>
      <div className="form inline">
        <label>Buscar
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Busca en la carta…" />
        </label>
      </div>
      <div className="chips">
        {categories.map((c) => (
          <button key={c} type="button" className={`chip ${cat === c ? 'on' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      {categories.filter((c) => c !== 'Todo').map((category) => {
        const group = visible.filter((c) => c.category === category);
        if (!group.length) return null;
        return (
          <div key={category}>
            <h3 className="catalog-cat">{category}</h3>
            <ul className="service-list">
              {group.map((c) => (
                <li key={c.id}>
                  <div><strong>{c.name}</strong><span className="muted">{c.desc}</span></div>
                  <strong className="catalog-price">{fmtPrice(c.price)}</strong>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {visible.length === 0 && <p className="muted empty">Nada por aquí con ese filtro.</p>}
      <p className="muted small">
        ¿Dudas o pedido por WhatsApp?{' '}
        <a href={waLink(state.settings.whatsapp, `Hola ${state.settings.name}, tengo una duda sobre la carta.`)} target="_blank" rel="noreferrer">
          Escríbenos 💬
        </a>
      </p>
    </section>
  );
}

// ---------- Reseñas ----------
export function ReviewsView({ state, setState, showToast }) {
  const { visible, avg, count } = reviewStats(state);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [text, setText] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [sent, setSent] = useState(false);
  const distribution = [5, 4, 3, 2, 1].map((r) => ({
    r, n: visible.filter((x) => x.rating === r).length,
  }));

  function submit(e) {
    e.preventDefault();
    if (name.trim().length < 2) { showToast('Escribe tu nombre'); return; }
    if (text.trim().length < 4) { showToast('Cuéntanos algo más en la reseña'); return; }
    setState((prev) => ({
      ...prev,
      reviews: [{
        id: uid(), name: name.trim(), rating, text: text.trim(),
        serviceId: serviceId || null, date: todayISO(), visible: true,
      }, ...prev.reviews],
    }));
    setSent(true);
    setText(''); setName('');
  }

  return (
    <>
      <section className="card">
        <h2>⭐ Reseñas de {state.settings.name}</h2>
        <div className="review-summary">
          <div className="review-avg">
            <strong>{count ? avg.toFixed(1) : '—'}</strong>
            <Stars value={avg} size="big" />
            <span className="muted">{count} reseñas</span>
          </div>
          <div className="review-bars">
            {distribution.map(({ r, n }) => (
              <div key={r} className="bar-row">
                <span>{r} ★</span>
                <div className="bar"><i style={{ width: count ? `${(n / count) * 100}%` : '0%' }} /></div>
                <span className="muted">{n}</span>
              </div>
            ))}
          </div>
        </div>
        {state.settings.googleReviewsUrl && (
          <p>
            <a className="btn ghost" href={state.settings.googleReviewsUrl} target="_blank" rel="noreferrer">
              Ver / dejar reseña en Google ↗
            </a>
          </p>
        )}
        <div className="review-grid">
          {[...visible].sort((a, b) => b.date.localeCompare(a.date)).map((r) => (
            <article key={r.id} className="review-card">
              <Stars value={r.rating} />
              <p>“{r.text}”</p>
              <span className="muted small">
                {r.name} · {fmtDateShort(r.date)}
                {r.serviceId && serviceOf(state, r.serviceId) ? ` · ${serviceOf(state, r.serviceId).name}` : ''}
              </span>
            </article>
          ))}
        </div>
        {count === 0 && <p className="muted empty">Todavía no hay reseñas. ¡Sé la primera persona en contar tu experiencia!</p>}
      </section>

      <section className="card" id="dejar-resena">
        <h2>Deja tu reseña</h2>
        <p className="muted small">
          Este es el enlace que abre el QR de reseñas del mostrador: <code>{publicLink('resenas')}</code>
        </p>
        {sent ? (
          <div className="confirm">
            <div className="confirm-icon">🙏</div>
            <h3>¡Gracias por tu reseña!</h3>
            <p className="muted">Ya aparece en la lista de arriba y ayuda a que más vecinos nos conozcan.</p>
            <button type="button" className="btn ghost" onClick={() => setSent(false)}>Escribir otra</button>
          </div>
        ) : (
          <form className="form" onSubmit={submit}>
            <div className="full">
              <span className="field-label">Tu valoración</span>
              <div className="star-input" role="radiogroup" aria-label="Valoración">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button key={i} type="button" role="radio" aria-checked={rating === i}
                    className={i <= (hover || rating) ? 'on' : ''}
                    onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(i)}>★</button>
                ))}
              </div>
            </div>
            <label>Tu nombre
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nombre" autoComplete="name" />
            </label>
            <label>Servicio (opcional)
              <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                <option value="">—</option>
                {state.services.filter((x) => x.active).map((svc) => (
                  <option key={svc.id} value={svc.id}>{svc.name}</option>
                ))}
              </select>
            </label>
            <label className="full">Tu experiencia
              <textarea value={text} onChange={(e) => setText(e.target.value)} rows="3"
                placeholder="¿Qué tal te fue? Esto ayuda a otros vecinos a decidir." />
            </label>
            <button className="btn big full" type="submit">Publicar reseña</button>
          </form>
        )}
      </section>
    </>
  );
}
