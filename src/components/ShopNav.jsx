import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { settingsApi } from '../api';
import { useMenuCategories, useBlackFriday } from './useStoreMenu';

const WaIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.118 1.522 5.851L.044 23.25a.75.75 0 00.916.916l5.4-1.478A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.716 9.716 0 01-4.964-1.364l-.357-.212-3.703 1.013 1.013-3.702-.213-.358A9.716 9.716 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"/></svg>;



const MAISON = [
  { label: "L'art de choisir", path: '/catalogue' },
  { label: 'Authenticité',     path: '/catalogue' },
  { label: 'Nouveautés',       path: '/catalogue?sort=newest' },
  { label: 'Promotions',       path: '/catalogue?badge=sale' },
];

export default function ShopNav() {
  const cats = useMenuCategories();
//const bf = useBlackFriday();

const ALL_CATS = [
  /*...(bf.active ? [{ label: 'Black Friday', path: '/catalogue?badge=blackfriday' }] : []),*/
  ...cats,
  { label: 'Nouveautés', path: '/catalogue?sort=newest' },
  { label: 'Promotions', path: '/catalogue?badge=sale' },
];
  const { items, remove, updateQty, total, count } = useCart();
  const [cartOpen,   setCartOpen]   = useState(false);
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search,     setSearch]     = useState('');

 const location = useLocation();
const navigate = useNavigate();

const isHome = location.pathname === '/';

const [heroMode, setHeroMode] = useState(
  window.location.pathname === '/' && window.scrollY < 60
);

useEffect(() => {
  const onScroll = () => {
    setHeroMode(isHome && window.scrollY < 60);
  };

  onScroll();

  window.addEventListener('scroll', onScroll);

  return () => {
    window.removeEventListener('scroll', onScroll);
  };
}, [isHome]);

  const go = path => { navigate(path); setMenuOpen(false); setSearchOpen(false); };

  const buildCartMsg = () => {
    const lines = items.map(i => {
      const vars = Object.entries(i.variant || {}).filter(([,v]) => v).map(([k,v]) => '  ' + k + ' : ' + v);
      return ['* ' + i.product.name + (i.qty > 1 ? ' x' + i.qty : ''), ...vars, '  Prix : ' + (i.product.price * i.qty).toLocaleString('fr-FR') + ' XOF'].join('\n');
    });
    return encodeURIComponent(['Commande — Maison Kay', '', ...lines, '', 'Total : ' + total.toLocaleString('fr-FR') + ' XOF'].join('\n').trim());
  };

  const buildConseilMsg = () => {
    const lines = items.map(i => {
      const vars = Object.entries(i.variant || {}).filter(([,v]) => v).map(([k,v]) => '  ' + k + ' : ' + v);
      return ['* ' + i.product.name + (i.qty > 1 ? ' x' + i.qty : ''), ...vars, '  Prix : ' + (i.product.price * i.qty).toLocaleString('fr-FR') + ' XOF'].join('\n');
    });
    return encodeURIComponent(['Demande de conseil — Maison Kay', '', ...lines, '', 'Total : ' + total.toLocaleString('fr-FR') + ' XOF', '', 'Je souhaite obtenir des informations sur ces articles.'].join('\n').trim());
  };

  const navBg = heroMode ? 'transparent' : 'rgba(250,248,244,0.97)';
  const logoColor = heroMode ? '#faf8f4' : '#0a0908';
  const iconColor = heroMode ? 'rgba(250,248,244,0.8)' : '#0a0908';
  const catColor  = heroMode ? 'rgba(250,248,244,0.65)' : '#6b6560';
  const catHover  = heroMode ? '#faf8f4' : '#0a0908';

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,300;1,400&family=Jost:wght@300;400;500&display=swap');
        * { box-sizing: border-box; }
        body { background: #f5f0e8; font-family: 'Jost', sans-serif; margin: 0; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .mk-desktop-nav { display: none !important; }
        @media (min-width: 900px) {
          .mk-burger { display: none !important; }
          .mk-desktop-nav { display: flex !important; }
        }
      `}</style>

      {/* Header */}
      <header style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
        background: navBg,
        backdropFilter: heroMode ? 'none' : 'blur(12px)',
        borderBottom: heroMode ? 'none' : '1px solid rgba(10,9,8,0.06)',
        transition: 'all 0.4s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', padding: '0 32px', height: 64, position: 'relative' }}>

          {/* Burger mobile */}
          <button className="mk-burger" onClick={() => setMenuOpen(m => !m)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 8, display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={{ width: 22, height: 1, background: iconColor, display: 'block', transition: 'all 0.3s', transform: menuOpen ? 'rotate(45deg) translate(4px,4px)' : 'none' }} />
            <span style={{ width: 22, height: 1, background: iconColor, display: 'block', opacity: menuOpen ? 0 : 1 }} />
            <span style={{ width: 22, height: 1, background: iconColor, display: 'block', transition: 'all 0.3s', transform: menuOpen ? 'rotate(-45deg) translate(4px,-4px)' : 'none' }} />
          </button>


          {/* Desktop nav — toutes les catégories */}
          <nav className="mk-desktop-nav" style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 28, alignItems: 'center' }}>
            {ALL_CATS.map(item => (
              <button key={item.label} onClick={() => go(item.path)}
                style={{ background: 'none', border: 'none', borderBottom: '1px solid transparent', padding: '4px 0', fontSize: 9, letterSpacing: '0.2em', color: catColor, cursor: 'pointer', textTransform: 'uppercase', transition: 'all 0.2s', fontFamily: 'Jost, sans-serif', fontWeight: 400, whiteSpace: 'nowrap' }}
                onMouseOver={e => { e.currentTarget.style.color = catHover; e.currentTarget.style.borderBottomColor = '#b8985a'; }}
                onMouseOut={e => { e.currentTarget.style.color = catColor; e.currentTarget.style.borderBottomColor = 'transparent'; }}>
                {item.label}
              </button>
            ))}
          </nav>

          {/* Icônes droite */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, marginLeft: 'auto' }}>
            <button
  onClick={() => go('/')}
  aria-label="Retour à l'accueil"
  title="Accueil"
  style={{
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: iconColor,
    padding: 4,
    display: 'flex',
    alignItems: 'center'
  }}
>
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="m3 10 9-7 9 7" />
    <path d="M5 9v12h14V9" />
    <path d="M9 21v-7h6v7" />
  </svg>
</button>
            <button onClick={() => setSearchOpen(s => !s)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: iconColor, padding: 4, display: 'flex', alignItems: 'center', transition: 'color 0.4s' }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </button>
            <button onClick={() => setCartOpen(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative', color: iconColor, padding: 4, display: 'flex', alignItems: 'center', transition: 'color 0.4s' }}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
              {count > 0 && <span style={{ position: 'absolute', top: -2, right: -2, width: 14, height: 14, background: '#b8985a', color: '#faf8f4', borderRadius: '50%', fontSize: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 500 }}>{count}</span>}
            </button>
          </div>
        </div>

        {/* Recherche */}
        {searchOpen && (
          <div style={{ padding: '12px 32px', borderTop: '1px solid rgba(10,9,8,0.06)', background: 'rgba(250,248,244,0.97)', animation: 'fadeIn 0.2s' }}>
            <input autoFocus value={search} onChange={e => setSearch(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && search.trim()) { go('/catalogue?search=' + encodeURIComponent(search.trim())); setSearch(''); } }}
              placeholder="Rechercher une pièce…"
              style={{ width: '100%', border: 'none', borderBottom: '1px solid rgba(10,9,8,0.12)', background: 'transparent', fontSize: 14, color: '#0a0908', outline: 'none', padding: '6px 0', fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic' }} />
          </div>
        )}
      </header>

      {/* Menu mobile — plein écran noir */}
      {menuOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: '#0a0908', animation: 'fadeIn 0.2s', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <div style={{ padding: '0 24px', height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
            <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 16, letterSpacing: '0.3em', color: 'rgba(250,248,244,0.85)' }}>
              MAISON <span style={{ color: '#b8985a' }}>KAY</span>
            </div>
            <button onClick={() => setMenuOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(250,248,244,0.4)', fontSize: 20 }}>✕</button>
          </div>

          <div style={{ padding: '32px 24px', flex: 1 }}>
            <div style={{ fontSize: 8, letterSpacing: '0.4em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 24, fontFamily: 'Jost, sans-serif' }}>Collections</div>
            {ALL_CATS.map(item => (
              <button key={item.label} onClick={() => go(item.path)}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '14px 0', background: 'none', border: 'none', borderBottom: '1px solid rgba(250,248,244,0.05)', fontFamily: 'Cormorant Garamond, serif', fontSize: 28, fontWeight: 300, color: 'rgba(250,248,244,0.8)', cursor: 'pointer', letterSpacing: '0.02em', transition: 'color 0.2s' }}
                onMouseOver={e => e.currentTarget.style.color = '#b8985a'}
                onMouseOut={e => e.currentTarget.style.color = 'rgba(250,248,244,0.8)'}>
                {item.label}
              </button>
            ))}

            <div style={{ fontSize: 8, letterSpacing: '0.4em', color: '#b8985a', textTransform: 'uppercase', marginTop: 40, marginBottom: 20, fontFamily: 'Jost, sans-serif' }}>Maison</div>
            {MAISON.map(item => (
              <button key={item.label} onClick={() => go(item.path)}
                style={{ display: 'block', width: '100%', textAlign: 'left', padding: '10px 0', background: 'none', border: 'none', fontFamily: 'Jost, sans-serif', fontSize: 13, fontWeight: 300, color: 'rgba(250,248,244,0.35)', cursor: 'pointer', letterSpacing: '0.06em', transition: 'color 0.2s' }}
                onMouseOver={e => e.currentTarget.style.color = 'rgba(250,248,244,0.7)'}
                onMouseOut={e => e.currentTarget.style.color = 'rgba(250,248,244,0.35)'}>
                {item.label}
              </button>
            ))}

            <div style={{ marginTop: 48, paddingTop: 32, borderTop: '1px solid rgba(250,248,244,0.05)' }}>
              <div style={{ fontSize: 8, letterSpacing: '0.4em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 16, fontFamily: 'Jost, sans-serif' }}>Bamako</div>
              {['Hamdallaye ACI 2000','Bamako, Mali','WhatsApp — sur demande'].map(t => (
                <div key={t} style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 14, color: 'rgba(250,248,244,0.25)', lineHeight: 2.2, letterSpacing: '0.03em' }}>{t}</div>
              ))}
            </div>

            <div style={{ marginTop: 48, fontSize: 8, letterSpacing: '0.18em', color: 'rgba(250,248,244,0.1)', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>
              © {new Date().getFullYear()} Maison Kay<br />
              <em style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 12, fontStyle: 'italic', letterSpacing: '0.03em' }}>Une maison née à Bamako, pensée pour le monde.</em>
            </div>
          </div>
        </div>
      )}

      {/* Panier */}
      {cartOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(10,9,8,0.5)' }} onClick={() => setCartOpen(false)} />
          <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: '100%', maxWidth: 420, background: '#f5f0e8', display: 'flex', flexDirection: 'column', animation: 'slideInRight 0.28s ease' }}>

            <div style={{ padding: '0 24px', height: 64, borderBottom: '1px solid rgba(10,9,8,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 18, fontWeight: 300, color: '#0a0908' }}>
                Mon panier {count > 0 && <span style={{ fontFamily: 'Jost, sans-serif', fontSize: 11, color: '#b8985a' }}>({count})</span>}
              </div>
              <button onClick={() => setCartOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b6560', fontSize: 18 }}>✕</button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
              {items.length === 0 ? (
                <div style={{ height: 200, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                  <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 36, color: 'rgba(10,9,8,0.08)' }}>◎</div>
                  <div style={{ fontSize: 9, color: '#6b6560', letterSpacing: '0.2em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>Votre panier est vide</div>
                  <button onClick={() => { setCartOpen(false); navigate('/catalogue'); }}
                    style={{ padding: '10px 24px', background: 'transparent', border: '1px solid rgba(10,9,8,0.15)', color: '#0a0908', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'Jost, sans-serif' }}>
                    Voir la collection
                  </button>
                </div>
              ) : items.map(item => (
                <div key={item.key} style={{ display: 'flex', gap: 14, padding: '16px 0', borderBottom: '1px solid rgba(10,9,8,0.06)' }}>
                  <div style={{ width: 72, height: 72, background: '#ede8e0', flexShrink: 0, overflow: 'hidden', cursor: 'pointer' }}
                    onClick={() => { setCartOpen(false); navigate('/product/' + item.product.id); }}>
                    {item.product.images?.[0]
                      ? <img src={item.product.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: 20, color: 'rgba(10,9,8,0.12)' }}>◎</div>}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 8, letterSpacing: '0.2em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 4, fontFamily: 'Jost, sans-serif' }}>{item.product.brand}</div>
                    <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 14, color: '#0a0908', marginBottom: 8, lineHeight: 1.3 }}>{item.product.name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <button onClick={() => updateQty(item.key, item.qty - 1)}
                          style={{ width: 24, height: 24, border: '1px solid rgba(10,9,8,0.12)', background: 'transparent', cursor: 'pointer', color: '#6b6560', fontSize: 14 }}>−</button>
                        <span style={{ fontSize: 12, color: '#0a0908', minWidth: 16, textAlign: 'center' }}>{item.qty}</span>
                        <button onClick={() => updateQty(item.key, item.qty + 1)}
                          style={{ width: 24, height: 24, border: '1px solid rgba(10,9,8,0.12)', background: 'transparent', cursor: 'pointer', color: '#6b6560', fontSize: 14 }}>+</button>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 14, color: '#0a0908' }}>{(item.product.price * item.qty).toLocaleString('fr-FR')} XOF</div>
                        <button onClick={() => remove(item.key)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 8, color: '#6b6560', textTransform: 'uppercase', letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif' }}>Retirer</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {items.length > 0 && (
              <div style={{ padding: '20px 24px', borderTop: '1px solid rgba(10,9,8,0.06)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                  <span style={{ fontSize: 8, letterSpacing: '0.25em', textTransform: 'uppercase', color: '#6b6560', fontFamily: 'Jost, sans-serif' }}>Total</span>
                  <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 20, color: '#0a0908' }}>{total.toLocaleString('fr-FR')} XOF</span>
                </div>
                <button onClick={() => { setCartOpen(false); window.open('https://wa.me/22373722272?text=' + buildCartMsg(), '_blank'); }}
                  style={{ width: '100%', padding: '13px', background: '#0a0908', border: 'none', color: '#faf8f4', cursor: 'pointer', fontFamily: 'Jost, sans-serif', fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
                  <WaIcon /> Commander via WhatsApp
                </button>
                <button onClick={() => { setCartOpen(false); window.open('https://wa.me/22373722272?text=' + buildConseilMsg(), '_blank'); }}
                  style={{ width: '100%', padding: '12px', background: 'transparent', border: '1px solid rgba(10,9,8,0.12)', color: '#0a0908', cursor: 'pointer', fontFamily: 'Jost, sans-serif', fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 8 }}>
                  <WaIcon /> Demander conseil
                </button>
                <button onClick={() => { setCartOpen(false); navigate('/checkout'); }}
                  style={{ width: '100%', padding: '11px', background: 'transparent', border: '1px solid rgba(10,9,8,0.08)', color: '#6b6560', cursor: 'pointer', fontFamily: 'Jost, sans-serif', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase' }}>
                  Voir le récapitulatif
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}