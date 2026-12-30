import { useEffect, useState } from 'react';
import { loadState, saveState, resetState, seedState } from './lib/store.js';
import { SECTORS } from './config/sectors.js';
import { waLink, fillTemplate } from './lib/whatsapp.js';
import { HomeView, BookingView, CatalogView, ReviewsView } from './components/Public.jsx';
import { AdminGate, AdminView } from './components/Admin.jsx';

// Hash routing (#/reservar, #/carta, #/resenas, #/panel) so QR deep links
// work on any static host (GitHub Pages included) without rewrites.
const ROUTES = ['', 'reservar', 'carta', 'resenas', 'panel'];
const routeFromHash = () => {
  const r = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTES.includes(r) ? r : '';
};

export default function App() {
  const [state, setState] = useState(loadState);
  const [route, setRoute] = useState(routeFromHash);
  const [toast, setToast] = useState('');
  const [unlocked, setUnlocked] = useState(
    () => sessionStorage.getItem('openlocal-demo-unlocked') === '1');

  useEffect(() => { saveState(state); }, [state]);

  useEffect(() => {
    const onHash = () => { setRoute(routeFromHash()); window.scrollTo({ top: 0 }); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.title = `${state.settings.name} · OpenLocal`;
    document.documentElement.style.setProperty('--brand', state.settings.color);
  }, [state.settings]);

  const go = (r) => { window.location.hash = r ? `#/${r}` : '#/'; };
  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };
  const sector = SECTORS[state.settings.sector] || SECTORS.generico;

  function switchSector(key) {
    if (key === state.settings.sector) return;
    setState(seedState(key));
    showToast(`Demo cambiada a: ${SECTORS[key].label}`);
  }

  const nav = [
    ['', '🏠 Inicio'], ['reservar', '📅 Reservar'], ['carta', '🍽️ Carta'],
    ['resenas', '⭐ Reseñas'], ['panel', '🔒 Panel'],
  ];

  return (
    <div className="app">
      <header className="topbar">
        <button type="button" className="brand" onClick={() => go('')}>
          <span className="brand-badge">{sector.emoji}</span>
          <span className="brand-text">
            <strong>{state.settings.name}</strong>
            <small>con OpenLocal</small>
          </span>
        </button>
        <nav className="main-nav" aria-label="Navegación principal">
          {nav.map(([r, label]) => (
            <button key={r} type="button" className={route === r ? 'on' : ''} onClick={() => go(r)}>
              {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="wrap">
        {route === '' && <HomeView state={state} go={go} onSector={switchSector} />}
        {route === 'reservar' && <BookingView state={state} setState={setState} showToast={showToast} />}
        {route === 'carta' && <CatalogView state={state} go={go} />}
        {route === 'resenas' && <ReviewsView state={state} setState={setState} showToast={showToast} />}
        {route === 'panel' && (unlocked
          ? <AdminView state={state} setState={setState} showToast={showToast}
              onSector={switchSector}
              onLogout={() => {
                sessionStorage.removeItem('openlocal-demo-unlocked');
                setUnlocked(false); go('');
              }} />
          : <AdminGate showToast={showToast} onUnlock={() => {
              sessionStorage.setItem('openlocal-demo-unlocked', '1');
              setUnlocked(true);
            }} />)}
      </main>

      <footer className="footer">
        <span>
          <strong>OpenLocal</strong> · open source (MIT) · demo con datos ficticios en tu navegador.
        </span>
        <span className="footer-actions">
          <button type="button" className="link"
            onClick={() => { setState(resetState(state.settings.sector)); showToast('Datos de ejemplo restablecidos'); }}>
            Restablecer demo
          </button>
          <a href="https://github.com/developez-ai/openlocal" target="_blank" rel="noreferrer">GitHub ↗</a>
        </span>
      </footer>

      {route !== 'panel' && (
        <a className="wa-float" target="_blank" rel="noreferrer" aria-label="Escribir por WhatsApp"
          href={waLink(state.settings.whatsapp, fillTemplate(state.settings.templates.reservar,
            { negocio: state.settings.name, servicio: 'una cita', fecha: '', hora: '', cliente: '' }))}>
          💬
        </a>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}
