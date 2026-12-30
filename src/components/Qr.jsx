import { useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';

// Real, scannable QR rendered locally as SVG (tiny qrcode-generator lib,
// no external service ever sees the link). Includes copy + SVG download.
export function qrSvgString(text, cell = 6) {
  const qr = qrcode(0, 'M'); // 0 = auto type number
  qr.addData(text);
  qr.make();
  const count = qr.getModuleCount();
  const margin = 2;
  const size = (count + margin * 2) * cell;
  let rects = '';
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (qr.isDark(r, c)) {
        rects += `<rect x="${(c + margin) * cell}" y="${(r + margin) * cell}" width="${cell}" height="${cell}"/>`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><rect width="${size}" height="${size}" fill="#ffffff"/><g fill="#111827">${rects}</g></svg>`;
}

export default function QrCard({ title, hint, url, showToast }) {
  const [copied, setCopied] = useState(false);
  const svg = useMemo(() => {
    try { return qrSvgString(url); } catch { return ''; }
  }, [url]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast?.('Copia el enlace manualmente');
    }
  }

  function download() {
    const blob = new Blob([qrSvgString(url, 10)], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `openlocal-qr-${title.toLowerCase().replace(/[^a-z0-9]+/gi, '-')}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="qr-card">
      <h3>{title}</h3>
      <p className="muted small">{hint}</p>
      {svg
        ? <div className="qr-box" dangerouslySetInnerHTML={{ __html: svg }} aria-label={`Código QR: ${title}`} />
        : <p className="muted">No se pudo generar el QR.</p>}
      <code className="qr-url">{url}</code>
      <div className="row-actions">
        <button type="button" className="btn ghost" onClick={copy}>{copied ? '✓ Copiado' : 'Copiar enlace'}</button>
        <button type="button" className="btn ghost" onClick={download}>Descargar QR (SVG)</button>
      </div>
    </div>
  );
}
