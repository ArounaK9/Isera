import { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { section: 'Dashboard', items: [
    { to: '/admin',              label: "Vue d'ensemble", icon: '▤', end: true },
  ]},
  { section: 'Catalogue', items: [
    { to: '/admin/products',     label: 'Produits',       icon: '◻' },
    { to: '/admin/products/new', label: 'Ajouter',        icon: '+' },
    { to: '/admin/categories',   label: 'Categories',     icon: '▥' },
  ]},
  { section: 'Ventes', items: [
    { to: '/admin/orders',       label: 'Commandes',      icon: '◈' },
    { to: '/admin/customers',    label: 'Clients',        icon: '○' },
  ]},
  { section: 'Config', items: [
    { to: '/admin/settings',     label: 'Parametres',     icon: '⚙' },
  ]},
];

function NavLinks({ onClose }) {
  return (
    <>
      {NAV.map(group => (
        <div key={group.section}>
          <div style={{ fontSize: 9, letterSpacing: '0.3em', color: '#a8a29e', textTransform: 'uppercase', padding: '14px 20px 6px', fontWeight: 500 }}>
            {group.section}
          </div>
          {group.items.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end}
              onClick={() => onClose && onClose()}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '11px 20px', fontSize: 14,
                fontFamily: 'Inter, sans-serif', textDecoration: 'none',
                borderLeft: '2px solid ' + (isActive ? '#9a7b4f' : 'transparent'),
                background: isActive ? 'rgba(154,123,79,0.08)' : 'transparent',
                color: isActive ? '#9a7b4f' : '#44403c',
                fontWeight: isActive ? 500 : 400,
                transition: 'all 0.15s',
              })}>
              <span style={{ fontSize: 15, width: 20, textAlign: 'center', opacity: 0.7 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </div>
      ))}
    </>
  );
}

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/admin/login'); setMenuOpen(false); };

  const userFooter = (
    <div style={{ padding: '14px 20px', borderTop: '1px solid #e8e5e0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(154,123,79,0.1)', border: '1px solid rgba(154,123,79,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#9a7b4f', fontWeight: 600, flexShrink: 0 }}>
          {admin?.name?.charAt(0)?.toUpperCase() || 'A'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, color: '#1c1917', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{admin?.name || 'Admin'}</div>
          <div style={{ fontSize: 10, color: '#a8a29e' }}>Administrateur</div>
        </div>
        <button onClick={handleLogout}
          style={{ background: 'none', border: '1px solid #e8e5e0', color: '#78716c', cursor: 'pointer', fontSize: 13, padding: '4px 8px', flexShrink: 0 }}>
          ⏻
        </button>
      </div>
    </div>
  );

  return (
    <>
      <style>{`
        @keyframes mkSlideLeft { from { transform: translateX(-100%); } to { transform: translateX(0); } }
        .mk-sidebar-desk { display: none !important; }
        .mk-topbar-mobile { display: flex !important; }
        @media (min-width: 768px) {
          .mk-sidebar-desk { display: flex !important; flex-direction: column; }
          .mk-topbar-mobile { display: none !important; }
          .mk-admin-wrap { margin-left: 0 !important; }
        }
      `}</style>

      {/* ── TOPBAR MOBILE ── */}
      <div className="mk-topbar-mobile" style={{ position: 'sticky', top: 0, zIndex: 100, background: '#f8f7f5', borderBottom: '1px solid #e8e5e0', padding: '0 16px', height: 52, alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={() => setMenuOpen(true)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ width: 20, height: 1.5, background: '#1c1917', display: 'block' }} />
          <span style={{ width: 20, height: 1.5, background: '#1c1917', display: 'block' }} />
          <span style={{ width: 20, height: 1.5, background: '#1c1917', display: 'block' }} />
        </button>
        <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 18, color: '#1c1917', position: 'absolute', left: '50%', transform: 'translateX(-50%)' }}>
          Maison Kay
        </div>
        <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: '#78716c' }}>⏻</button>
      </div>

      {/* ── MENU MOBILE OVERLAY ── */}
      {menuOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(28,25,23,0.45)' }} onClick={() => setMenuOpen(false)} />
          <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 260, background: '#f8f7f5', display: 'flex', flexDirection: 'column', animation: 'mkSlideLeft 0.25s ease' }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid #e8e5e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 18, color: '#1c1917' }}>Maison Kay</div>
              <button onClick={() => setMenuOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, color: '#a8a29e' }}>✕</button>
            </div>
            <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
              <NavLinks onClose={() => setMenuOpen(false)} />
            </nav>
            {userFooter}
          </div>
        </div>
      )}

      {/* ── LAYOUT PRINCIPAL ── */}
      <div style={{ display: 'flex', minHeight: 'calc(100vh - 52px)' }}>

        {/* Sidebar desktop */}
        <aside className="mk-sidebar-desk" style={{ width: 220, flexShrink: 0, background: '#f8f7f5', borderRight: '1px solid #e8e5e0', height: '100vh', position: 'sticky', top: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid #e8e5e0' }}>
            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 18, color: '#1c1917' }}>Maison Kay</div>
            <div style={{ fontSize: 9, letterSpacing: '0.3em', color: '#9a7b4f', textTransform: 'uppercase', marginTop: 2 }}>Administration</div>
          </div>
          <nav style={{ flex: 1, overflowY: 'auto', padding: '8px 0' }}>
            <NavLinks />
          </nav>
          {userFooter}
        </aside>

        {/* Contenu */}
        <main className="admin-wrap" style={{ flex: 1, background: '#f4f3f0', minHeight: '100%', overflowX: 'hidden', width: 0 }}>
          <Outlet />
        </main>
      </div>
    </>
  );
}
