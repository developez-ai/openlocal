// WhatsApp-first contact without any paid API: plain wa.me deep links with
// editable message templates. Placeholders: {negocio} {cliente} {servicio}
// {fecha} {hora} {enlace}.

import { digits, fmtDateLong } from './utils.js';

export function fillTemplate(template, vars = {}) {
  return String(template || '').replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? `{${k}}`);
}

export function waLink(phone, message) {
  let num = digits(phone);
  if (num.length === 9) num = `34${num}`; // default country: Spain
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${num}${text}`;
}

export function telLink(phone) {
  return `tel:+34${digits(phone).slice(-9)}`;
}

export function appointmentVars(state, appt, extra = {}) {
  const svc = state.services.find((s) => s.id === appt?.serviceId);
  return {
    negocio: state.settings.name,
    cliente: appt?.client?.split(' ')[0] || '',
    servicio: svc?.name || 'tu cita',
    fecha: appt ? fmtDateLong(appt.date) : '',
    hora: appt?.time || '',
    enlace: extra.enlace || '',
    ...extra,
  };
}

// Public deep links (hash routes) used by QR codes and WhatsApp messages.
export function publicLink(route) {
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#/${route}`;
}
