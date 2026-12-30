// Demo data layer: everything lives in localStorage with fictional seed data
// relative to today, so the demo always looks alive. For production, see
// supabase/schema.sql (multi-business schema with RLS) and the README guide.

import { SECTORS } from '../config/sectors.js';
import { todayISO, addDaysISO, uid, minutesOf, hhmmOf, BLOCKING_STATUSES, SLOT_STEP_MIN } from './utils.js';

export const DEFAULT_TEMPLATES = {
  reservar: 'Hola {negocio}, quiero reservar {servicio} el {fecha} a las {hora}. Soy {cliente}.',
  confirmar: 'Hola {cliente}, te confirmamos tu cita en {negocio}: {servicio} el {fecha} a las {hora}. ¡Te esperamos!',
  recordatorio: 'Hola {cliente}, te recordamos tu cita en {negocio} mañana {fecha} a las {hora} ({servicio}). Si no puedes venir, avísanos por aquí.',
  resena: 'Hola {cliente}, gracias por tu visita a {negocio}. ¿Nos dejas una reseña? Te lleva 30 segundos: {enlace}',
};

const CLIENT_POOL = [
  ['Carmen Ortiz', '612345678'], ['Ana Belén Ruiz', '623456789'], ['Javier Molina', '634567890'],
  ['Rocío Peña', '645678901'], ['Elena Torres', '656789012'], ['Marta Gil', '667890123'],
  ['Diego Fuentes', '678901234'], ['Pilar Cano', '689012345'], ['Hugo Serrano', '690123456'],
  ['Nuria Vega', '601234567'], ['Alba Marín', '612987654'], ['Óscar León', '623987654'],
  ['Irene Soler', '634987654'], ['Raúl Navarro', '645987654'],
];
const PRO_COLORS = ['#0f766e', '#b45309', '#be185d', '#0369a1', '#7c3aed'];

export function seedState(sectorKey = 'peluqueria') {
  const preset = SECTORS[sectorKey] || SECTORS.generico;
  const t = todayISO();
  const services = preset.services.map(([name, duration, price, desc], i) => ({
    id: `s${i + 1}`, name, duration, price, desc, active: true,
  }));
  const professionals = preset.team.map(([name, role], i) => ({
    id: `p${i + 1}`, name, role, color: PRO_COLORS[i % PRO_COLORS.length], active: true,
  }));
  const catalog = preset.catalog.map(([name, category, price, desc], i) => ({
    id: `c${i + 1}`, name, category, price, desc, active: true,
  }));

  // Deterministic-ish fictional appointments around today.
  const plan = [
    [0, '09:30', 0, 0, 0, 'confirmada'], [0, '10:30', 2, 2, 1, 'confirmada'],
    [0, '11:00', 1, 1, 2, 'pendiente'], [0, '12:30', 4, 2, 3, 'confirmada'],
    [0, '17:00', 0, 0, 4, 'pendiente'], [1, '09:00', 3, 2, 5, 'confirmada'],
    [1, '10:00', 1, 1, 6, 'confirmada'], [1, '18:30', 5, 0, 7, 'pendiente'],
    [2, '11:30', 0, 1, 8, 'confirmada'], [3, '10:00', 2, 0, 9, 'pendiente'],
    [-1, '10:00', 0, 0, 9, 'completada'], [-1, '12:00', 4, 2, 10, 'no_presentado'],
    [-2, '17:30', 1, 1, 11, 'completada'], [-3, '09:30', 2, 2, 12, 'cancelada'],
    [-5, '11:00', 0, 0, 0, 'completada'], [-7, '10:30', 1, 1, 2, 'completada'],
    [-9, '12:00', 3, 2, 5, 'completada'], [-12, '09:30', 0, 0, 13, 'completada'],
  ];
  const appointments = plan.map(([offset, time, si, pi, ci, status]) => {
    const svc = services[si % services.length];
    const pro = professionals[pi % professionals.length];
    const [client, phone] = CLIENT_POOL[ci % CLIENT_POOL.length];
    // Keep seeded appointments inside opening hours: if the preset opens
    // later (bar/gym), shift the time into the first range of that day.
    const date = addDaysISO(t, offset);
    const dow = new Date(`${date}T12:00:00`).getDay();
    const ranges = preset.openingHours[dow];
    let finalTime = time;
    if (!ranges) {
      finalTime = time; // closed day: keep as history only if in the past
    } else {
      const inside = ranges.some(([o, c]) => minutesOf(time) >= minutesOf(o)
        && minutesOf(time) + svc.duration <= minutesOf(c));
      if (!inside) finalTime = hhmmOf(minutesOf(ranges[0][0]) + 30);
    }
    return {
      id: uid(), date, time: finalTime, duration: svc.duration,
      serviceId: svc.id, professionalId: pro.id, client, phone,
      note: '', status, createdAt: new Date().toISOString(),
    };
  }).filter((a) => {
    // Drop future appointments that fall on closed days of this sector.
    const dow = new Date(`${a.date}T12:00:00`).getDay();
    return a.date < t || preset.openingHours[dow];
  });

  const blocks = [
    { id: uid(), date: addDaysISO(t, 1), from: '13:00', to: '14:00', professionalId: 'all', reason: 'Formación del equipo' },
    { id: uid(), date: addDaysISO(t, 2), from: '16:00', to: '20:00', professionalId: professionals[1]?.id || 'all', reason: 'Tarde libre' },
  ].filter((b) => preset.openingHours[new Date(`${b.date}T12:00:00`).getDay()]);

  const ratings = [5, 5, 4, 5, 5, 4];
  const reviews = preset.reviewTexts.map((text, i) => ({
    id: uid(), name: CLIENT_POOL[(i * 3 + 1) % CLIENT_POOL.length][0],
    rating: ratings[i % ratings.length], text,
    serviceId: services[i % services.length].id,
    date: addDaysISO(t, -(i * 4 + 2)), visible: true,
  }));

  return {
    version: 1,
    settings: {
      name: preset.business.name,
      slogan: preset.business.slogan,
      sector: sectorKey,
      color: preset.color,
      phone: preset.business.phone,
      whatsapp: preset.business.phone,
      address: preset.business.address,
      googleReviewsUrl: '',
      templates: { ...DEFAULT_TEMPLATES },
    },
    openingHours: preset.openingHours,
    services, professionals, catalog, appointments, blocks, reviews,
    clientMeta: {
      [CLIENT_POOL[0][1]]: { notes: 'Prefiere primera hora. Cliente desde 2023.', tags: ['frecuente', 'VIP'] },
      [CLIENT_POOL[5][1]]: { notes: 'Viene cada 6 semanas aprox.', tags: ['frecuente'] },
    },
    myAppointmentIds: [],
  };
}

const KEY = 'openlocal-v1';

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.version === 1 && parsed.settings) return parsed;
    }
  } catch { /* corrupt data: reseed */ }
  return seedState();
}

export function saveState(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* no space */ }
}

export function resetState(sectorKey = 'peluqueria') {
  localStorage.removeItem(KEY);
  return seedState(sectorKey);
}

// ---------- Availability (real free slots) ----------
const overlaps = (aStart, aEnd, bStart, bEnd) => aStart < bEnd && bStart < aEnd;

export function freeSlots(state, dateISO, service, professionalId) {
  const dow = new Date(`${dateISO}T12:00:00`).getDay();
  const ranges = state.openingHours[dow];
  if (!ranges || !service) return [];
  const now = new Date();
  const isToday = dateISO === todayISO();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const slots = [];
  for (const [open, close] of ranges) {
    for (let start = minutesOf(open); start + service.duration <= minutesOf(close); start += SLOT_STEP_MIN) {
      const end = start + service.duration;
      if (isToday && start <= nowMin + 30) continue; // 30 min minimum notice
      const busy = state.appointments.some((a) =>
        a.date === dateISO && a.professionalId === professionalId &&
        BLOCKING_STATUSES.includes(a.status) &&
        overlaps(start, end, minutesOf(a.time), minutesOf(a.time) + a.duration));
      const blocked = state.blocks.some((b) =>
        b.date === dateISO && (b.professionalId === 'all' || b.professionalId === professionalId) &&
        overlaps(start, end, minutesOf(b.from), minutesOf(b.to)));
      if (!busy && !blocked) slots.push(hhmmOf(start));
    }
  }
  return slots;
}

export const serviceOf = (state, id) => state.services.find((s) => s.id === id);
export const proOf = (state, id) => state.professionals.find((p) => p.id === id);

// ---------- Light CRM: clients derived from appointments + saved meta ----------
export function deriveClients(state) {
  const byPhone = new Map();
  for (const a of state.appointments) {
    const key = a.phone.replace(/\D/g, '');
    if (!key) continue;
    if (!byPhone.has(key)) {
      byPhone.set(key, { phone: a.phone, key, name: a.client, appointments: [], spent: 0, visits: 0, lastVisit: null, nextVisit: null });
    }
    const c = byPhone.get(key);
    c.name = a.client || c.name;
    c.appointments.push(a);
    if (a.status === 'completada') {
      c.visits += 1;
      c.spent += serviceOf(state, a.serviceId)?.price || 0;
      if (!c.lastVisit || a.date > c.lastVisit) c.lastVisit = a.date;
    }
    if (['pendiente', 'confirmada'].includes(a.status) && a.date >= todayISO()) {
      if (!c.nextVisit || a.date < c.nextVisit) c.nextVisit = a.date;
    }
  }
  return [...byPhone.values()]
    .map((c) => ({
      ...c,
      appointments: c.appointments.sort((x, y) => `${y.date}${y.time}`.localeCompare(`${x.date}${x.time}`)),
      notes: state.clientMeta[c.key]?.notes || '',
      tags: state.clientMeta[c.key]?.tags || [],
    }))
    .sort((a, b) => (b.lastVisit || b.nextVisit || '').localeCompare(a.lastVisit || a.nextVisit || ''));
}
