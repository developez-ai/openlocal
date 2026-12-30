// Date / time / formatting helpers shared across OpenLocal.

export const pad = (n) => String(n).padStart(2, '0');
export const toISODate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISODate(new Date());
export const addDaysISO = (iso, days) => {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return toISODate(d);
};
export const minutesOf = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const hhmmOf = (mins) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;
export const fmtDateLong = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-ES', {
    weekday: 'long', day: 'numeric', month: 'long',
  });
export const fmtDateShort = (iso) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-ES', {
    weekday: 'short', day: 'numeric', month: 'short',
  });
export const fmtPrice = (n) =>
  `${Number(n).toLocaleString('es-ES', { minimumFractionDigits: Number(n) % 1 ? 2 : 0 })} €`;
export const uid = () =>
  (crypto.randomUUID ? crypto.randomUUID()
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`);
export const digits = (s) => String(s || '').replace(/\D/g, '');
export const initials = (name) =>
  String(name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

export const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const DAY_NAMES_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export const STATUSES = {
  pendiente: { label: 'Pendiente', cls: 'st-pendiente' },
  confirmada: { label: 'Confirmada', cls: 'st-confirmada' },
  completada: { label: 'Completada', cls: 'st-completada' },
  cancelada: { label: 'Cancelada', cls: 'st-cancelada' },
  no_presentado: { label: 'No presentado', cls: 'st-no' },
};

// Statuses that keep the slot occupied in the agenda.
export const BLOCKING_STATUSES = ['pendiente', 'confirmada', 'completada'];

export const SLOT_STEP_MIN = 30;
export const BOOKING_DAYS_AHEAD = 21;
