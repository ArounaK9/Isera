import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// ── Palette (modifiable ici, s'applique à tout l'admin) ─────────
export const T = {
  bg: 'linear-gradient(135deg, #6bbcd1 0%, #3f78a6 42%, #1d3a5f 100%)',
  glass: 'rgba(255,255,255,0.13)',
  glassStrong: 'rgba(255,255,255,0.2)',
  border: 'rgba(255,255,255,0.24)',
  text: '#ffffff',
  sub: 'rgba(255,255,255,0.64)',
  accent: '#7ee0c3',
  warn: '#ffb86b',
  danger: '#ff8f8f',
};
export const fmt = n => Math.round(Number(n) || 0).toLocaleString('fr-FR');

const ICONS = {
  home: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10',
  box: 'M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z',
  tag: 'M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z M7 7h.01',
  bag: 'M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z M3 6h18 M16 10a4 4 0 01-8 0',
  users: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M9 11a4 4 0 100-8 4 4 0 000 8z M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75',
  sliders: 'M4 21v-7 M4 10V3 M12 21v-9 M12 8V3 M20 21v-5 M20 12V3 M1 14h6 M9 8h6 M17 16h6',
  trend: 'M23 6l-9.5 9.5-5-5L1 18 M17 6h6v6',
  alert: 'M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z M12 9v4 M12 17h.01',
  clock: 'M12 22a10 10 0 100-20 10 10 0 000 20z M12 6v6l4 2',
  logout: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9',
  menu: 'M3 12h18 M3 6h18 M3 18h18',
  out: 'M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6 M15 3h6v6 M10 14L21 3',
  plus: 'M12 5v14 M5 12h14',
  back: 'M19 12H5 M12 19l-7-7 7-7',
  close: 'M18 6L6 18 M6 6l12 12',
};
export const Icon = ({ name, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICONS[name]} /></svg>
);

// NB : adaptez les chemins ici si vos routes admin sont différentes
const NAV = [
  { title: 'Tableau de bord', items: [
    { label: "Vue d'ensemble", icon: 'home', path: '/admin' },
    { label: 'Produits', icon: 'box', path: '/admin/products' },
    { label: 'Catégories', icon: 'tag', path: '/admin/categories' },
  ]},
  { title: 'Ventes', items: [
    { label: 'Commandes', icon: 'bag', path: '/admin/orders' },
    { label: 'Clients', icon: 'users', path: '/admin/customers' },
  ]},
  { title: 'Boutique', items: [
    { label: 'Paramètres', icon: 'sliders', path: '/admin/settings' },
  ]},
];

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500&display=swap');
.mk-dash{min-height:100vh;display:flex;font-family:'Jost',system-ui,sans-serif;color:${T.text};background:${T.bg};background-attachment:fixed;font-size:14px}
.mk-dash *{box-sizing:border-box}
.mk-glass{background:${T.glass};border:1px solid ${T.border};border-radius:22px;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 10px 40px rgba(8,25,48,.18)}
.mk-lift{transition:transform .25s ease,background .25s ease}
.mk-lift:hover{transform:translateY(-5px);background:${T.glassStrong}}
.mk-side{width:248px;flex-shrink:0;margin:16px 0 16px 16px;padding:22px 14px;display:flex;flex-direction:column;position:sticky;top:16px;height:calc(100vh - 32px)}
.mk-nav-btn{display:flex;align-items:center;gap:12px;width:100%;padding:11px 14px;border:none;border-radius:13px;background:transparent;color:${T.sub};font:inherit;font-size:14px;cursor:pointer;text-align:left;transition:all .2s}
.mk-nav-btn:hover{background:rgba(255,255,255,.1);color:${T.text}}
.mk-nav-btn.on{background:${T.glassStrong};color:${T.text};box-shadow:inset 0 0 0 1px ${T.border}}
.mk-dash button:focus-visible,.mk-dash a:focus-visible{outline:2px solid ${T.accent};outline-offset:2px}
.mk-main{flex:1;min-width:0;padding:16px}
.mk-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin-bottom:14px}
.mk-two{display:grid;grid-template-columns:1.5fr 1fr;gap:14px;margin-bottom:14px}
.mk-form-grid{display:grid;grid-template-columns:1fr 340px;gap:14px;align-items:start}
.mk-2col{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
.mk-burger{display:none}.mk-scrim{display:none}
.mk-dash .form-input,.mk-dash .form-select,.mk-dash .form-textarea{width:100%;background:rgba(255,255,255,.12);border:1px solid ${T.border};border-radius:12px;padding:11px 14px;color:#fff;font:inherit;font-size:14px;outline:none;color-scheme:dark}
.mk-dash .form-textarea{resize:vertical}
.mk-dash .form-input::placeholder,.mk-dash .form-textarea::placeholder{color:rgba(255,255,255,.45)}
.mk-dash .form-input:focus,.mk-dash .form-select:focus,.mk-dash .form-textarea:focus{border-color:${T.accent}}
.mk-dash select option{color:#1d3a5f;background:#fff}
.mk-dash .btn-primary,.mk-dash .btn-ghost,.mk-dash .btn-danger{display:inline-flex;align-items:center;gap:8px;border-radius:12px;padding:11px 18px;font:inherit;font-size:14px;cursor:pointer;white-space:nowrap;transition:all .2s}
.mk-dash .btn-primary{background:#fff;color:#1d3a5f;border:1px solid #fff;font-weight:500}
.mk-dash .btn-primary:hover{background:rgba(255,255,255,.88)}
.mk-dash .btn-ghost{background:rgba(255,255,255,.12);color:#fff;border:1px solid ${T.border}}
.mk-dash .btn-ghost:hover{background:${T.glassStrong}}
.mk-dash .btn-danger{background:rgba(255,143,143,.16);color:#ffc0c0;border:1px solid rgba(255,143,143,.4)}
.mk-dash .btn-danger:hover{background:rgba(255,143,143,.28)}
.mk-dash .btn-sm{padding:8px 14px;font-size:13px}
.mk-dash button:disabled{opacity:.45;cursor:not-allowed}
.mk-dash .table-wrap{background:${T.glass};border:1px solid ${T.border};border-radius:22px;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);overflow-x:auto;box-shadow:0 10px 40px rgba(8,25,48,.18)}
.mk-dash table{width:100%;border-collapse:collapse;min-width:680px}
.mk-dash th{text-align:left;font-size:12px;font-weight:400;color:${T.sub};padding:14px 18px;border-bottom:1px solid ${T.border};white-space:nowrap}
.mk-dash td{padding:14px 18px;border-bottom:1px solid rgba(255,255,255,.1);vertical-align:middle}
.mk-dash tbody tr:hover{background:rgba(255,255,255,.06)}
.mk-dash tbody tr:last-child td{border-bottom:none}
.mk-dash .badge{display:inline-block;padding:4px 12px;border-radius:999px;font-size:12px}
.mk-dash .badge-active{background:rgba(126,224,195,.18);color:${T.accent}}
.mk-dash .badge-draft{background:rgba(255,255,255,.14);color:${T.sub}}
.mk-dash .toggle{position:relative;width:40px;height:22px;border-radius:999px;background:rgba(255,255,255,.22);cursor:pointer;flex-shrink:0;transition:background .2s}
.mk-dash .toggle::after{content:'';position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:transform .2s}
.mk-dash .toggle.on{background:${T.accent}}
.mk-dash .toggle.on::after{transform:translateX(18px)}
.mk-dash .upload-zone{position:relative;border:1.5px dashed rgba(255,255,255,.38);border-radius:16px;padding:26px;text-align:center;color:${T.sub};transition:background .2s}
.mk-dash .upload-zone:hover{background:rgba(255,255,255,.08)}
.mk-dash .upload-zone input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.mk-dash .loader-ring{width:30px;height:30px;border:2px solid rgba(255,255,255,.25);border-top-color:#fff;border-radius:50%;animation:mkspin .8s linear infinite}
@keyframes mkspin{to{transform:rotate(360deg)}}
.mk-chip{padding:8px 16px;border-radius:999px;border:1px solid ${T.border};background:transparent;color:${T.sub};cursor:pointer;font:inherit;font-size:13px;transition:all .2s}
.mk-chip:hover{color:#fff}.mk-chip.on{background:${T.glassStrong};color:#fff}
.mk-modal-back{position:fixed;inset:0;background:rgba(8,25,48,.62);z-index:100;display:flex;align-items:center;justify-content:center;padding:16px}
.mk-modal{width:100%;max-height:88vh;overflow:auto;background:rgba(24,48,80,.95)!important}
@media (max-width:1000px){.mk-two,.mk-form-grid{grid-template-columns:1fr}}
@media (max-width:560px){.mk-2col{grid-template-columns:1fr}}
@media (max-width:860px){
.mk-side{position:fixed;left:0;top:0;bottom:0;margin:12px;height:auto;z-index:60;transform:translateX(-115%);transition:transform .3s ease;background:rgba(29,58,95,.95)}
.mk-side.open{transform:none}
.mk-burger{display:grid}
.mk-scrim.open{display:block;position:fixed;inset:0;background:rgba(8,25,48,.5);z-index:55}
}
@media (prefers-reduced-motion:reduce){.mk-lift,.mk-side{transition:none}.mk-lift:hover{transform:none}}
`;

export function Panel({ title, hint, children, style }) {
  return (
    <section className="mk-glass" style={{ padding: 22, marginBottom: 14, ...style }}>
      {title && (
        <div style={{ marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 400 }}>{title}</h2>
          {hint && <div style={{ fontSize: 13, color: T.sub, marginTop: 4 }}>{hint}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, hint, span2, children }) {
  return (
    <div style={{ marginBottom: 16, gridColumn: span2 ? 'span 2' : 'span 1' }}>
      <label style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13, color: T.sub, marginBottom: 7 }}>
        <span>{label}</span>{hint && <span style={{ opacity: 0.7, fontSize: 12 }}>{hint}</span>}
      </label>
      {children}
    </div>
  );
}

export function Toggle({ label, checked, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
      <div className={'toggle' + (checked ? ' on' : '')} role="switch" aria-checked={!!checked} aria-label={label} tabIndex={0}
        onClick={() => onChange(!checked)} onKeyDown={e => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), onChange(!checked))} />
      <span style={{ fontSize: 14 }}>{label}</span>
    </div>
  );
}

export function Modal({ title, onClose, children, footer, width = 520 }) {
  return (
    <div className="mk-modal-back" onClick={onClose}>
      <div className="mk-modal mk-glass" style={{ maxWidth: width }} onClick={e => e.stopPropagation()} role="dialog" aria-label={title}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '18px 22px', borderBottom: `1px solid ${T.border}` }}>
          <div style={{ fontSize: 17 }}>{title}</div>
          <button onClick={onClose} aria-label="Fermer" style={{ background: 'none', border: 'none', color: T.sub, cursor: 'pointer', display: 'grid', placeItems: 'center' }}><Icon name="close" /></button>
        </div>
        <div style={{ padding: 22 }}>{children}</div>
        {footer && <div style={{ padding: '16px 22px', borderTop: `1px solid ${T.border}`, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>{footer}</div>}
      </div>
    </div>
  );
}

export default function AdminShell({ title, subtitle, actions, children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const go = p => { navigate(p); setOpen(false); };
  const logout = () => { localStorage.removeItem('maisonkay_admin_token'); navigate('/admin/login'); };
  const isActive = p => (p === '/admin' ? pathname === '/admin' || pathname === '/admin/' : pathname.startsWith(p));

  return (
    <div className="mk-dash">
      <style>{CSS}</style>
      <div className={'mk-scrim' + (open ? ' open' : '')} onClick={() => setOpen(false)} />

      <aside className={'mk-glass mk-side' + (open ? ' open' : '')}>
        <div style={{ padding: '4px 14px 22px' }}>
          <div style={{ fontSize: 17, letterSpacing: '0.22em' }}>MAISON <span style={{ color: '#d9bd86' }}>KAY</span></div>
          <div style={{ fontSize: 12, color: T.sub, marginTop: 4 }}>Espace administration</div>
        </div>
        <nav style={{ flex: 1, overflowY: 'auto' }}>
          {NAV.map(g => (
            <div key={g.title} style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: T.sub, padding: '0 14px 8px', opacity: 0.8 }}>{g.title}</div>
              {g.items.map(i => (
                <button key={i.path} className={'mk-nav-btn' + (isActive(i.path) ? ' on' : '')} onClick={() => go(i.path)}>
                  <Icon name={i.icon} /> {i.label}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <button className="mk-nav-btn" onClick={() => window.open('/', '_blank')}><Icon name="out" /> Voir la boutique</button>
        <button className="mk-nav-btn" onClick={logout}><Icon name="logout" /> Se déconnecter</button>
      </aside>

      <main className="mk-main">
        <header className="mk-glass" style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 20px', marginBottom: 14, flexWrap: 'wrap' }}>
          <button className="mk-burger mk-glass" aria-label="Ouvrir le menu" onClick={() => setOpen(true)}
            style={{ width: 40, height: 40, borderRadius: 12, placeItems: 'center', color: T.text, cursor: 'pointer', padding: 0 }}>
            <Icon name="menu" />
          </button>
          <div style={{ flex: 1, minWidth: 160 }}>
            <h1 style={{ margin: 0, fontSize: 'clamp(20px,3.4vw,28px)', fontWeight: 400 }}>{title}</h1>
            {subtitle && <div style={{ fontSize: 13, color: T.sub, marginTop: 2 }}>{subtitle}</div>}
          </div>
          {actions && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{actions}</div>}
        </header>
        {children}
      </main>
    </div>
  );
}