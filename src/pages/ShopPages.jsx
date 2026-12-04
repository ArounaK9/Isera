import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams, useParams, useLocation } from 'react-router-dom';
import { productsApi, categoriesApi, settingsApi } from '../api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import BlackFridayBar from '../components/BlackFridayBar';



// ─── PALETTE ─────────────────────────────────────────────────────
// --black:      #0a0908   textes principaux, fonds sombres
// --ivory:      #f5f0e8   fond global
// --offwhite:   #faf8f4   fond cartes
// --champagne:  #b8985a   logo, séparateurs fins, icônes, hovers
// --grey:       #6b6560   textes secondaires
// --border:     rgba(184,152,90,0.12) séparateurs

const WA = '22373722272';

function msgRenseignement(p, variants = {}) {
  const varStr = Object.entries(variants).filter(([, v]) => v).map(([k, v]) => '  ' + k + ' : ' + v).join('\n');
  return ['Demande de renseignement — Maison Kay', '', '* ' + p.name, '  Marque : ' + p.brand, p.reference ? '  Ref. : ' + p.reference : null, varStr || null, '  Prix : ' + (p.price || 0).toLocaleString('fr-FR') + ' XOF', '  Voir le produit : https://maison-kay.com/product/' + p.id, '', 'Je souhaite obtenir des informations sur cet article.'].filter(l => l !== null).join('\n');
}

function msgCommande(p, variants = {}) {
  const varStr = Object.entries(variants).filter(([, v]) => v).map(([k, v]) => '  ' + k + ' : ' + v).join('\n');
  return ['Commande — Maison Kay', '', '* ' + p.name, '  Marque : ' + p.brand, p.reference ? '  Ref. : ' + p.reference : null, varStr || null, '  Prix : ' + (p.price || 0).toLocaleString('fr-FR') + ' XOF', '  Voir le produit : https://maison-kay.com/product/' + p.id, '', 'Je souhaite passer commande pour cet article.'].filter(l => l !== null).join('\n');
}

function msgPanier(items, total, name, phone, note) {
  const articleLines = items.map(i => {
    const vars = Object.entries(i.variant || {}).filter(([, v]) => v).map(([k, v]) => '  ' + k + ' : ' + v);
    return ['* ' + i.product.name + (i.qty > 1 ? ' x' + i.qty : ''), ...vars, '  Prix : ' + (i.product.price * i.qty).toLocaleString('fr-FR') + ' XOF', '  Voir : https://maison-kay.com/product/' + i.product.id].join('\n');
  });
  return ['Commande — Maison Kay', '', name ? 'Nom : ' + name : null, phone ? 'WhatsApp : ' + phone : null, '', 'Articles :', '', articleLines.join('\n\n'), '', 'Total : ' + total.toLocaleString('fr-FR') + ' XOF', note ? '\nNote : ' + note : null].filter(l => l !== null).join('\n').trim();
}

const openWa = (msg) => window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg), '_blank');

// ─── HERO SLIDESHOW ──────────────────────────────────────────────
const HERO_IMAGES = ['/montre.JPG', '/parfum.JPG', '/casquette.JPG', '/lunette.JPG', '/bague.JPG', '/montre1.JPG', '/lunette1.JPG', '/bague1.JPG'];

function HeroSlideshow() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setCurrent(i => (i + 1) % HERO_IMAGES.length);
    }, 4500);

    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      overflow: 'hidden'
    }}>
      {HERO_IMAGES.map((src, i) => (
        <img
          key={src}
          src={src}
          alt=""
          style={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            objectFit: 'contain',
            opacity: i === current ? 1 : 0,
            transition: 'opacity 1.8s ease-in-out'
          }}
        />
      ))}
    </div>
  );
}


// ─── ICONES ──────────────────────────────────────────────────────
const WaIcon = () => <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" /><path d="M12 0C5.373 0 0 5.373 0 12c0 2.123.554 4.118 1.522 5.851L.044 23.25a.75.75 0 00.916.916l5.4-1.478A11.95 11.95 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.716 9.716 0 01-4.964-1.364l-.357-.212-3.703 1.013 1.013-3.702-.213-.358A9.716 9.716 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z" /></svg>;
const HeartIcon = ({ filled }) => <svg width="16" height="16" viewBox="0 0 24 24" fill={filled ? '#8b1c1c' : 'none'} stroke={filled ? '#8b1c1c' : 'currentColor'} strokeWidth="1.2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>;
const ChevLeft = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><polyline points="15 18 9 12 15 6" /></svg>;
const ChevRight = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><polyline points="9 18 15 12 9 6" /></svg>;

// ─── PRODUCT CARD ─────────────────────────────────────────────────
function ProductCard({ product: p }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [hov, setHov] = useState(false);
  const { add } = useCart();
  const pct = p.price_old ? Math.round((1 - p.price / p.price_old) * 100) : null;

  return (
    <article
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={() => navigate('/product/' + p.id, {
        state: { from: location.pathname + location.search }
      })}
      style={{ background: '#faf8f4', cursor: 'pointer', position: 'relative' }}>

      {/* Image */}
      <div style={{ position: 'relative', overflow: 'hidden', background: '#f0ece4', aspectRatio: '1/1' }}>
        {p.badge === 'new' && <span style={{ position: 'absolute', top: 10, left: 10, background: '#0a0908', color: '#faf8f4', fontSize: 8, letterSpacing: '0.2em', padding: '3px 8px', zIndex: 2, textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>Nouveau</span>}
        {p.badge === 'sale' && <span style={{ position: 'absolute', top: 10, left: 10, background: '#6b1c1c', color: '#faf8f4', fontSize: 8, letterSpacing: '0.2em', padding: '3px 8px', zIndex: 2, textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>Promo</span>}
        {/*p.badge === 'blackfriday' && <span style={{ position: 'absolute', top: 12, left: 12, background: '#0a0908', color: '#d4b88a', border: '1px solid #b8985a', fontSize: 9, letterSpacing: '0.18em', padding: '4px 9px', zIndex: 2 }}>BLACK FRIDAY</span>*/}
        <button onClick={e => { e.stopPropagation(); add(p, {}); toast.success('Ajouté au panier !'); }}
          style={{ position: 'absolute', top: 10, right: 10, zIndex: 3, background: 'rgba(250,248,244,0.9)', border: '1px solid rgba(10,9,8,0.1)', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#0a0908' }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 01-8 0" /></svg>
        </button>

        {p.images?.[0]
          ? <img src={p.images[0]} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'contain', transition: 'transform 0.7s ease', transform: hov ? 'scale(1.05)' : 'scale(1)' }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: 28, color: 'rgba(10,9,8,0.08)' }}>◎</div>}

        {hov && (
          <div style={{ position: 'absolute', bottom: 12, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 2 }}>
            <button onClick={e => { e.stopPropagation(); openWa(msgRenseignement(p)); }}
              style={{ padding: '8px 16px', background: '#25d366', border: 'none', color: '#fff', cursor: 'pointer', fontFamily: 'Jost, sans-serif', fontSize: 9, letterSpacing: '0.2em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', gap: 6 }}>
              <WaIcon /> Conseil
            </button>
          </div>
        )}
      </div>

      {/* Infos */}
      <div style={{ padding: '14px 4px 4px' }}>
        <div style={{ fontSize: 9, letterSpacing: '0.22em', color: '#6b6560', textTransform: 'uppercase', marginBottom: 6, fontFamily: 'Jost, sans-serif' }}>
          {p.category_name || p.brand}
        </div>
        <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 17, color: '#0a0908', marginBottom: 8, lineHeight: 1.25 }}>
          {p.name}
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 9,
          flexWrap: 'wrap',
          marginBottom: 8,
          fontFamily: 'Jost, sans-serif'
        }}>
          <span style={{
            fontSize: 15,
            color: '#0a0908',
            fontWeight: 500
          }}>
            {Number(p.price).toLocaleString('fr-FR')} XOF
          </span>

          {p.price_old > p.price && (
            <>
              <span style={{
                fontSize: 12,
                color: '#8b8580',
                textDecoration: 'line-through'
              }}>
                {Number(p.price_old).toLocaleString('fr-FR')} XOF
              </span>

              <span style={{
                fontSize: 10,
                color: '#8b1c1c',
                fontWeight: 600
              }}>
                -{pct}%
              </span>
            </>
          )}
        </div>
        <div style={{ fontSize: 8, letterSpacing: '0.18em', color: '#b8985a', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', display: 'flex', alignItems: 'center', gap: 5 }}>
          ✓ Authenticité vérifiée
        </div>
      </div>
    </article>
  );
}

// ─── CAROUSEL ────────────────────────────────────────────────────
function Carousel({ products, title, label, onViewAll }) {
  const [idx, setIdx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [cardW, setCardW] = useState(260);
  const [visible, setVisible] = useState(1);
  const trackRef = useRef(null);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      const v = w < 640 ? 1 : w < 900 ? 2 : w < 1200 ? 3 : 4;
      setVisible(v);
      if (trackRef.current) { const tw = trackRef.current.offsetWidth - 40; setCardW(Math.floor((tw - (v - 1) * 16) / v)); }
      setIdx(0);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [products.length]);

  const max = Math.max(0, products.length - visible);
  const prev = useCallback(() => setIdx(i => Math.max(0, i - 1)), []);
  const next = useCallback(() => setIdx(i => Math.min(max, i + 1)), [max]);

  useEffect(() => {
    if (products.length <= visible) return;
    const t = setInterval(() => setIdx(i => i >= max ? 0 : i + 1), 5000);
    return () => clearInterval(t);
  }, [max, visible, products.length]);

  const onDown = e => { setDragging(true); setStartX(e.touches ? e.touches[0].clientX : e.clientX); };
  const onUp = e => {
    if (!dragging) return;
    setDragging(false);
    const x = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
    if (startX - x > 40) next(); else if (x - startX > 40) prev();
  };

  if (!products.length) return null;
  const offset = idx * (cardW + 16);

  return (
    <section style={{ padding: '64px 0', borderTop: '1px solid rgba(184,152,90,0.12)', background: '#f5f0e8' }}>
      <div style={{ padding: '0 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 36 }}>
        <div>
          <div style={{ fontSize: 9, letterSpacing: '0.4em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 10, fontFamily: 'Jost, sans-serif' }}>{label}</div>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(24px,5vw,38px)', fontWeight: 300, color: '#0a0908' }}>{title}</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {onViewAll && (
            <button onClick={onViewAll} style={{ fontSize: 9, letterSpacing: '0.22em', color: '#6b6560', textTransform: 'uppercase', background: 'none', border: 'none', borderBottom: '1px solid rgba(107,101,96,0.3)', paddingBottom: 3, cursor: 'pointer', fontFamily: 'Jost, sans-serif' }}>
              Voir tout
            </button>
          )}
          <div style={{ display: 'flex', gap: 6 }}>
            <button onClick={prev} disabled={idx === 0}
              style={{ width: 32, height: 32, border: '1px solid', borderColor: idx === 0 ? 'rgba(10,9,8,0.1)' : 'rgba(10,9,8,0.2)', background: 'transparent', cursor: idx === 0 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: idx === 0 ? 'rgba(10,9,8,0.2)' : '#0a0908' }}><ChevLeft /></button>
            <button onClick={next} disabled={idx >= max}
              style={{ width: 32, height: 32, border: '1px solid', borderColor: idx >= max ? 'rgba(10,9,8,0.1)' : 'rgba(10,9,8,0.2)', background: 'transparent', cursor: idx >= max ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: idx >= max ? 'rgba(10,9,8,0.2)' : '#0a0908' }}><ChevRight /></button>
          </div>
        </div>
      </div>

      <div ref={trackRef} style={{ padding: '0 20px', overflow: 'hidden', cursor: dragging ? 'grabbing' : 'grab', userSelect: 'none', touchAction: 'pan-y' }}
        onPointerDown={onDown} onPointerUp={onUp} onPointerLeave={onUp} onTouchStart={onDown} onTouchEnd={onUp}>
        <div style={{ display: 'flex', gap: 16, transition: dragging ? 'none' : 'transform 0.45s cubic-bezier(0.25,1,0.5,1)', transform: 'translateX(-' + offset + 'px)' }}>
          {products.map(p => (
            <div key={p.id} style={{ width: cardW, minWidth: cardW, maxWidth: cardW, flexShrink: 0 }}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      </div>

      {products.length > visible && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          {Array.from({ length: max + 1 }).map((_, i) => (
            <button key={i} onClick={() => setIdx(i)}
              style={{ width: i === idx ? 24 : 6, height: 1, border: 'none', background: i === idx ? '#0a0908' : 'rgba(10,9,8,0.2)', cursor: 'pointer', padding: 0, transition: 'all 0.4s' }} />
          ))}
        </div>
      )}
    </section>
  );
}

// ─── HOME ─────────────────────────────────────────────────────────
// ─── HOME — remplace la fonction Home() dans ShopPages.jsx ───────
export function Home() {
  const [featured, setFeatured] = useState([]);
  const [newest, setNewest] = useState([]);
  const [allProds, setAllProds] = useState([]);
  const [settings, setSettings] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    productsApi.list({ featured: true, limit: 12 }).then(r => setFeatured(Array.isArray(r.data) ? r.data : (r.data.products || []))).catch(() => { });
    productsApi.list({ is_new: true, limit: 12 }).then(r => setNewest(Array.isArray(r.data) ? r.data : (r.data.products || []))).catch(() => { });
    productsApi.list({ limit: 20 }).then(r => setAllProds(Array.isArray(r.data) ? r.data : (r.data.products || []))).catch(() => { });
    settingsApi.get().then(r => setSettings(r.data)).catch(() => { });
  }, []);

  const s = settings;

  return (

    <div style={{ background: '#f5f0e8' }}>
     


      {/* ── HERO plein écran ── */}
      <section style={{ position: 'relative', height: '100vh', minHeight: 600, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <HeroSlideshow />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(10,9,8,0.15) 0%, rgba(10,9,8,0.5) 55%, rgba(10,9,8,0.72) 100%)', zIndex: 1 }} />
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 24px', maxWidth: 700 }}>
          <div style={{ fontSize: 8, letterSpacing: '0.5em', color: 'rgba(184,152,90,0.75)', textTransform: 'uppercase', marginBottom: 28, fontFamily: 'Jost, sans-serif' }}>
            Bamako — Depuis toujours l'exigence
          </div>
          <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(60px, 16vw, 110px)', fontWeight: 300, color: '#faf8f4', lineHeight: 0.88, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 0 }}>
            MAISON KAY
          </h1>
          <div style={{ width: 40, height: 1, background: 'rgba(184,152,90,0.4)', margin: '28px auto' }} />
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: 'clamp(17px, 4vw, 22px)', color: 'rgba(250,248,244,0.7)', marginBottom: 44, letterSpacing: '0.03em' }}>
            « {s.hero_subtitle || "L'excellence à chaque instant."} »
          </p>
          <button onClick={() => navigate('/catalogue')}
            style={{ padding: '13px 44px', background: 'transparent', border: '1px solid rgba(250,248,244,0.3)', color: '#faf8f4', fontFamily: 'Jost, sans-serif', fontSize: 9, letterSpacing: '0.3em', textTransform: 'uppercase', cursor: 'pointer', transition: 'all 0.3s' }}
            onMouseOver={e => { e.currentTarget.style.borderColor = '#b8985a'; e.currentTarget.style.color = '#b8985a'; }}
            onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(250,248,244,0.3)'; e.currentTarget.style.color = '#faf8f4'; }}>
            Découvrir la collection
          </button>
        </div>
        <div style={{ position: 'absolute', bottom: 28, left: '50%', transform: 'translateX(-50%)', zIndex: 2, width: 1, height: 40, background: 'linear-gradient(to bottom, rgba(184,152,90,0.5), transparent)' }} />
      </section>

      

      {/* ── STATEMENT ── */}
      <section style={{ padding: '80px 40px', textAlign: 'center', background: '#faf8f4' }}>

        <div style={{ fontSize: 8, letterSpacing: '0.45em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 24, fontFamily: 'Jost, sans-serif' }}>La Maison</div>
        <p style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(20px, 5vw, 30px)', fontWeight: 300, color: '#0a0908', lineHeight: 1.5, maxWidth: 620, margin: '0 auto 32px', fontStyle: 'italic' }}>
          "Maison Kay imagine une nouvelle expression de l'élégance, où chaque pièce devient une signature."
        </p>
        <button onClick={() => navigate('/catalogue')}
          style={{ fontSize: 9, letterSpacing: '0.25em', color: '#0a0908', textTransform: 'uppercase', background: 'none', border: 'none', borderBottom: '1px solid rgba(10,9,8,0.2)', paddingBottom: 3, cursor: 'pointer', fontFamily: 'Jost, sans-serif', transition: 'all 0.2s' }}
          onMouseOver={e => { e.currentTarget.style.color = '#b8985a'; e.currentTarget.style.borderBottomColor = '#b8985a'; }}
          onMouseOut={e => { e.currentTarget.style.color = '#0a0908'; e.currentTarget.style.borderBottomColor = 'rgba(10,9,8,0.2)'; }}>
          Voir la sélection
        </button>
      </section>

      {/* ── COLLECTIONS — grille asymétrique ── */}
      <section style={{ padding: '0 40px 72px', background: '#f5f0e8' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(28px, 5vw, 40px)', fontWeight: 300, color: '#0a0908' }}>Les Collections</h2>
          <div style={{ fontSize: 8, letterSpacing: '0.4em', color: '#b8985a', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>Cinq univers</div>
        </div>

        {/* Rangée 1 : 1 grande (2/3) + 1 (1/3) */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: 4, marginBottom: 4 }}>
          {/* Grande — Montres */}
          <div onClick={() => navigate('/catalogue?category=montres')}
            style={{ position: 'relative', height: 'clamp(260px, 45vw, 480px)', overflow: 'hidden', cursor: 'pointer', background: '#1a1614' }}>
            <img src="/montre.JPG" alt="Montres" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8, transition: 'transform 0.7s ease, opacity 0.3s' }}
              onMouseOver={e => { e.target.style.transform = 'scale(1.04)'; e.target.style.opacity = '0.9'; }}
              onMouseOut={e => { e.target.style.transform = 'scale(1)'; e.target.style.opacity = '0.8'; }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,9,8,0.75) 0%, transparent 55%)' }} />
            <div style={{ position: 'absolute', bottom: 28, left: 28 }}>
              <div style={{ fontSize: 8, letterSpacing: '0.3em', color: 'rgba(184,152,90,0.8)', textTransform: 'uppercase', marginBottom: 8, fontFamily: 'Jost, sans-serif' }}>Montres</div>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: 16, color: 'rgba(250,248,244,0.75)' }}>Le temps devient une signature.</p>
              <div style={{ fontSize: 8, letterSpacing: '0.2em', color: 'rgba(250,248,244,0.4)', textTransform: 'uppercase', marginTop: 14, fontFamily: 'Jost, sans-serif', display: 'flex', alignItems: 'center', gap: 8 }}>
                Explorer <span style={{ display: 'inline-block', width: 20, height: 1, background: 'rgba(250,248,244,0.4)' }} />
              </div>
            </div>
          </div>
          {/* Parfums */}
          <div onClick={() => navigate('/catalogue?category=parfums')}
            style={{ position: 'relative', height: 'clamp(260px, 45vw, 480px)', overflow: 'hidden', cursor: 'pointer', background: '#1a1618' }}>
            <img src="/parfum.JPG" alt="Parfums" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8, transition: 'transform 0.7s ease, opacity 0.3s' }}
              onMouseOver={e => { e.target.style.transform = 'scale(1.04)'; e.target.style.opacity = '0.9'; }}
              onMouseOut={e => { e.target.style.transform = 'scale(1)'; e.target.style.opacity = '0.8'; }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,9,8,0.75) 0%, transparent 55%)' }} />
            <div style={{ position: 'absolute', bottom: 28, left: 24 }}>
              <div style={{ fontSize: 8, letterSpacing: '0.3em', color: 'rgba(184,152,90,0.8)', textTransform: 'uppercase', marginBottom: 8, fontFamily: 'Jost, sans-serif' }}>Parfums</div>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: 15, color: 'rgba(250,248,244,0.75)' }}>Une présence qui reste.</p>
              <div style={{ fontSize: 8, letterSpacing: '0.2em', color: 'rgba(250,248,244,0.4)', textTransform: 'uppercase', marginTop: 12, fontFamily: 'Jost, sans-serif', display: 'flex', alignItems: 'center', gap: 8 }}>
                Explorer <span style={{ display: 'inline-block', width: 16, height: 1, background: 'rgba(250,248,244,0.4)' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Rangée 2 : 3 colonnes égales */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
          {[
            { name: 'Bijoux', slug: 'bijoux', tagline: 'Le détail fait la différence.', photo: '/bague.JPG' },
            { name: 'Lunettes', slug: 'lunettes', tagline: 'Le regard, d\'abord.', photo: '/lunette.JPG' },
            { name: 'Accessoires', slug: 'accessoires', tagline: "L'essentiel, sans compromis.", photo: '/casquette.JPG' },
          ].map(cat => (
            <div key={cat.slug} onClick={() => navigate('/catalogue?category=' + cat.slug)}
              style={{ position: 'relative', height: 'clamp(180px, 30vw, 320px)', overflow: 'hidden', cursor: 'pointer', background: '#141410' }}>
              <img src={cat.photo} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.78, transition: 'transform 0.7s ease, opacity 0.3s' }}
                onMouseOver={e => { e.target.style.transform = 'scale(1.04)'; e.target.style.opacity = '0.9'; }}
                onMouseOut={e => { e.target.style.transform = 'scale(1)'; e.target.style.opacity = '0.78'; }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(10,9,8,0.78) 0%, transparent 55%)' }} />
              <div style={{ position: 'absolute', bottom: 20, left: 20 }}>
                <div style={{ fontSize: 8, letterSpacing: '0.28em', color: 'rgba(184,152,90,0.8)', textTransform: 'uppercase', marginBottom: 6, fontFamily: 'Jost, sans-serif' }}>{cat.name}</div>
                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: 13, color: 'rgba(250,248,244,0.7)', lineHeight: 1.4 }}>{cat.tagline}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── SÉLECTION — Slider existant ── */}
      <div style={{ borderTop: '1px solid rgba(10,9,8,0.06)' }}>
        <Carousel
          products={featured.length ? featured : allProds.slice(0, 8)}
          title="Les pièces du moment"
          label="Sélection Maison Kay"
          onViewAll={() => navigate('/catalogue')}
        />
      </div>

      {/* ── L'ART DE CHOISIR — 2 colonnes desktop ── */}
      <section style={{ background: '#faf8f4', borderTop: '1px solid rgba(10,9,8,0.06)' }}>
        {/* Mobile : empilé / Desktop : côte à côte */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', minHeight: 500 }}>
          {/* Photo gauche */}
          <div style={{ overflow: 'hidden', minHeight: 'clamp(300px, 60vw, 560px)' }}>
            <img src="/montre1.JPG" alt="L'art de choisir" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </div>
          {/* Texte droite */}
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: 'clamp(40px, 6vw, 80px) clamp(32px, 5vw, 72px)' }}>
            <div style={{ fontSize: 8, letterSpacing: '0.45em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 20, fontFamily: 'Jost, sans-serif' }}>La Maison</div>
            <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(34px, 6vw, 54px)', fontWeight: 300, color: '#0a0908', lineHeight: 1.08, letterSpacing: '0.03em', textTransform: 'uppercase', marginBottom: 20 }}>
              L'ART DE<br />CHOISIR
            </h2>
            <div style={{ width: 32, height: 1, background: 'rgba(10,9,8,0.12)', marginBottom: 28 }} />
            <p style={{ fontSize: 14, color: '#6b6560', lineHeight: 1.9, marginBottom: 16, fontWeight: 300, fontFamily: 'Jost, sans-serif' }}>
              Maison Kay ne cherche pas à tout proposer. Chaque montre, chaque flacon, chaque bijou est retenu après un examen patient de sa matière, de sa finition et de sa provenance.
            </p>
            <p style={{ fontSize: 14, color: '#6b6560', lineHeight: 1.9, marginBottom: 40, fontWeight: 300, fontFamily: 'Jost, sans-serif' }}>
              Nous choisissons pour celles et ceux qui savent qu'une pièce juste se reconnaît sans bruit — et se garde longtemps.
            </p>
            <button onClick={() => navigate('/catalogue')}
              style={{ alignSelf: 'flex-start', fontSize: 9, letterSpacing: '0.25em', color: '#0a0908', textTransform: 'uppercase', background: 'none', border: 'none', borderBottom: '1px solid rgba(10,9,8,0.2)', paddingBottom: 4, cursor: 'pointer', fontFamily: 'Jost, sans-serif', transition: 'all 0.2s' }}
              onMouseOver={e => { e.currentTarget.style.color = '#b8985a'; e.currentTarget.style.borderBottomColor = '#b8985a'; }}
              onMouseOut={e => { e.currentTarget.style.color = '#0a0908'; e.currentTarget.style.borderBottomColor = 'rgba(10,9,8,0.2)'; }}>
              Voir la sélection
            </button>
          </div>
        </div>
      </section>

      {/* ── PHOTO "UNE MAISON NÉE À BAMAKO" ── */}
      <section style={{ position: 'relative', height: 'clamp(300px, 60vw, 520px)', overflow: 'hidden' }}>
        <img src="/lunette.JPG" alt="Maison Kay Bamako" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(10,9,8,0.65) 0%, rgba(10,9,8,0.1) 70%)' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, top: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 clamp(32px, 6vw, 80px)', maxWidth: 560 }}>
          <div style={{ fontSize: 8, letterSpacing: '0.4em', color: 'rgba(184,152,90,0.75)', textTransform: 'uppercase', marginBottom: 20, fontFamily: 'Jost, sans-serif' }}>Maison Kay — Bamako</div>
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(24px, 5vw, 44px)', fontWeight: 300, color: '#faf8f4', lineHeight: 1.2, marginBottom: 20 }}>
            Une maison née à Bamako, pensée pour le monde.
          </h2>
          <p style={{ fontSize: 13, color: 'rgba(250,248,244,0.55)', lineHeight: 1.8, maxWidth: 420, fontFamily: 'Jost, sans-serif', fontWeight: 300 }}>
            De l'ACI 2000 aux voyages qui nous inspirent, notre regard reste le même : une élégance chaude, précise, résolument contemporaine.
          </p>
        </div>
      </section>

      {/* ── NOUVEAUTÉS — Slider ── */}
      {newest.length > 0 && (
        <div style={{ borderTop: '1px solid rgba(10,9,8,0.06)' }}>
          <Carousel
            products={newest}
            title="Les nouvelles pièces"
            label="Arrivages"
            onViewAll={() => navigate('/catalogue?sort=newest')}
          />
        </div>
      )}

    </div>
  );
}

// ─── CATALOGUE ────────────────────────────────────────────────────

export function Catalogue() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [catFilter, setCatFilter] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '');
  const [genre, setGenre] = useState(searchParams.get('genre') || '');
  const [badge, setBadge] = useState(searchParams.get('badge') || '');
  const [filterOpen, setFilterOpen] = useState(false);
  const [sizeFilter, setSizeFilter] = useState(
    (searchParams.get('size') || '').split(',').filter(Boolean)
  );

  // Mettre à jour les filtres dans l'URL
  const updateFilter = (key, value) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);

      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }

      return next;
    }, { replace: true });
  };

  // Charger les catégories
  useEffect(() => {
    categoriesApi.list()
      .then(r => setCategories(
        Array.isArray(r.data) ? r.data : (r.data.categories || [])
      ))
      .catch(() => { });
  }, []);

  // Restaurer les filtres et charger les produits
  useEffect(() => {
    const s = searchParams.get('search') || '';
    const cat = searchParams.get('category') || '';
    const so = searchParams.get('sort') || '';
    const ba = searchParams.get('badge') || '';
    const ge = searchParams.get('genre') || '';
    const sizes = (searchParams.get('size') || '').split(',').filter(Boolean);

    setSearch(s);
    setCatFilter(cat);
    setSort(so);
    setBadge(ba);
    setGenre(ge);
    setSizeFilter(sizes);

    const params = {};
    if (s) params.search = s;
    if (cat) params.category = cat;
    if (so) params.sort = so;
    if (ba) params.badge = ba;
    if (ge) params.genre = ge;

    setLoading(true);

    productsApi.list(params)
      .then(r => setProducts(
        Array.isArray(r.data) ? r.data : (r.data.products || [])
      ))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));

  }, [searchParams]);

  const activeFilters = [
    genre,
    catFilter,
    badge,
    sort,
    search,
    sizeFilter.length
  ].filter(Boolean).length;
  const availableSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

const filteredProducts = products.filter(p => {
  const categoryFilter = searchParams.get('category');
  const badgeFilter = searchParams.get('badge');

  // Filtre Black Friday
  //const isBlackFriday =
   // categoryFilter === 'black-friday' ||
   // badgeFilter === 'blackfriday';

  //if (isBlackFriday && (p.badge || '').toLowerCase() !== 'blackfriday') {
    //return false;
 // }

  // Filtre des tailles
  if (sizeFilter.length > 0) {
  const productSizes = (p.variants || [])
    .filter(v => v.name?.trim().toLowerCase() === 'taille')
    .flatMap(v => Array.isArray(v.options) ? v.options : [])
    .map(size => String(size).trim().toUpperCase());

  if (!sizeFilter.some(size =>
    productSizes.includes(String(size).trim().toUpperCase())
  )) {
    return false;
  }
}

  return true;
});
  return (
    <div style={{ background: '#f5f0e8' }}>
      {/* Header */}
      <div style={{ background: '#faf8f4', borderBottom: '1px solid rgba(10,9,8,0.06)', padding: '48px 24px 32px' }}>
        <div style={{ fontSize: 8, letterSpacing: '0.45em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 12, fontFamily: 'Jost, sans-serif' }}>Collection</div>
        {/*badge === 'blackfriday' ? 'Black Friday' : 'Toutes nos pièces'*/}
      </div>

      {/* Filtres sticky */}
      <div style={{ position: 'sticky', top: 0, zIndex: 10, background: '#faf8f4', borderBottom: '1px solid rgba(10,9,8,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px' }}>
          <div style={{ flex: 1, overflowX: 'auto', display: 'flex', scrollbarWidth: 'none' }}>
            {[{ name: 'Tout', slug: '' }, ...categories].map(c => (
              <button key={c.slug ?? 'all'} onClick={() => updateFilter('category', c.slug || '')}
                style={{ padding: '12px 14px', fontSize: 9, letterSpacing: '0.18em', border: 'none', borderBottom: catFilter === (c.slug || '') ? '1px solid #0a0908' : '1px solid transparent', cursor: 'pointer', fontFamily: 'Jost, sans-serif', transition: 'all 0.2s', textTransform: 'uppercase', whiteSpace: 'nowrap', background: 'transparent', color: catFilter === (c.slug || '') ? '#0a0908' : '#6b6560', fontWeight: catFilter === (c.slug || '') ? 400 : 300 }}>
                {c.name}
              </button>
            ))}
          </div>
          <div style={{ width: 1, height: 20, background: 'rgba(10,9,8,0.1)', flexShrink: 0 }} />
          <button onClick={() => setFilterOpen(f => !f)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px', border: '1px solid', borderRadius: 0, cursor: 'pointer', fontFamily: 'Jost, sans-serif', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', flexShrink: 0, transition: 'all 0.2s', borderColor: filterOpen || activeFilters > 0 ? '#0a0908' : 'rgba(10,9,8,0.15)', background: filterOpen || activeFilters > 0 ? '#0a0908' : 'transparent', color: filterOpen || activeFilters > 0 ? '#faf8f4' : '#6b6560' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><line x1="4" y1="6" x2="20" y2="6" /><line x1="8" y1="12" x2="16" y2="12" /><line x1="11" y1="18" x2="13" y2="18" /></svg>
            Filtres {activeFilters > 0 && `(${activeFilters})`}
          </button>
        </div>

        {filterOpen && (
          <div style={{ padding: '20px 16px', borderTop: '1px solid rgba(10,9,8,0.06)', background: '#f5f0e8', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <input type="text" placeholder="Rechercher une pièce…" value={search} onChange={e => updateFilter('search', e.target.value)}
              style={{ width: '100%', border: 'none', borderBottom: '1px solid rgba(10,9,8,0.15)', background: 'transparent', fontSize: 13, color: '#0a0908', outline: 'none', padding: '8px 0', fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', letterSpacing: '0.03em' }} />
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 8, letterSpacing: '0.25em', color: '#6b6560', textTransform: 'uppercase', marginRight: 4, fontFamily: 'Jost, sans-serif' }}>Genre :</span>
              {[['Tous', ''], ['Homme', 'Homme'], ['Femme', 'Femme']].map(([label, val]) => (
                <button key={val} onClick={() => updateFilter('genre', val)}
                  style={{ padding: '6px 14px', fontSize: 9, letterSpacing: '0.15em', border: '1px solid', cursor: 'pointer', fontFamily: 'Jost, sans-serif', textTransform: 'uppercase', transition: 'all 0.2s', borderColor: genre === val ? '#0a0908' : 'rgba(10,9,8,0.15)', background: genre === val ? '#0a0908' : 'transparent', color: genre === val ? '#faf8f4' : '#6b6560' }}>{label}</button>
              ))}
            </div>
            {/* Filtre par taille */}
{availableSizes.length > 0 && (
  <div style={{
    display: 'flex',
    gap: 8,
    alignItems: 'center',
    flexWrap: 'wrap'
  }}>
    <span style={{
      fontSize: 8,
      letterSpacing: '0.25em',
      color: '#6b6560',
      textTransform: 'uppercase',
      marginRight: 4,
      fontFamily: 'Jost, sans-serif'
    }}>
      Taille :
    </span>

    {availableSizes.map(size => (
      <button
        key={size}
        onClick={() => {
          const nextSizes = sizeFilter.includes(size)
            ? sizeFilter.filter(s => s !== size)
            : [...sizeFilter, size];

          setSizeFilter(nextSizes);
          updateFilter('size', nextSizes.join(','));
        }}
        style={{
          padding: '6px 12px',
          fontSize: 9,
          border: '1px solid',
          borderColor: sizeFilter.includes(size)
            ? '#0a0908'
            : 'rgba(10,9,8,0.15)',
          background: sizeFilter.includes(size)
            ? '#0a0908'
            : 'transparent',
          color: sizeFilter.includes(size)
            ? '#faf8f4'
            : '#6b6560',
          cursor: 'pointer',
          fontFamily: 'Jost, sans-serif'
        }}
      >
        {size}
      </button>
    ))}
  </div>
)}
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <button onClick={() => updateFilter('badge', badge === 'sale' ? '' : 'sale')}
                style={{ padding: '6px 14px', fontSize: 9, letterSpacing: '0.15em', border: '1px solid', cursor: 'pointer', fontFamily: 'Jost, sans-serif', textTransform: 'uppercase', borderColor: badge === 'sale' ? '#6b1c1c' : 'rgba(10,9,8,0.15)', background: badge === 'sale' ? '#6b1c1c' : 'transparent', color: badge === 'sale' ? '#faf8f4' : '#6b6560' }}>
                Promotions
              </button>
              <select value={sort} onChange={e => updateFilter('sort', e.target.value)}
                style={{ flex: 1, minWidth: 140, border: '1px solid rgba(10,9,8,0.15)', background: 'transparent', fontSize: 9, color: '#6b6560', padding: '6px 10px', fontFamily: 'Jost, sans-serif', letterSpacing: '0.1em', outline: 'none' }}>
                <option value="">Trier par</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
                <option value="newest">Nouveautés</option>
                <option value="name">Nom A-Z</option>
              </select>
            </div>
            {activeFilters > 0 && (
              <button
                onClick={() => {
  setSearchParams({});
  setSizeFilter([]);
  setFilterOpen(false);
}}
                style={{
                  alignSelf: 'flex-start',
                  padding: '6px 14px',
                  fontSize: 9,
                  letterSpacing: '0.15em',
                  border: '1px solid rgba(10,9,8,0.15)',
                  background: 'transparent',
                  color: '#6b6560',
                  cursor: 'pointer',
                  fontFamily: 'Jost, sans-serif',
                  textTransform: 'uppercase'
                }}
              >
                ✕ Réinitialiser
              </button>
            )}
          </div>
        )}
      </div>

      {/* Produits */}
      <div style={{ padding: '32px 16px 80px' }}>
        <div style={{ fontSize: 9, color: '#6b6560', marginBottom: 20, letterSpacing: '0.1em', fontFamily: 'Jost, sans-serif' }}>
          {filteredProducts.length} résultat{filteredProducts.length > 1 ? 's' : ''}
        </div>
        {loading
          ? <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}><div className="loader-ring" /></div>
          : filteredProducts.length === 0
            ? <div style={{ textAlign: 'center', padding: '80px 32px' }}>
              <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 32, color: 'rgba(10,9,8,0.15)', marginBottom: 20 }}>◎</div>
              <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, color: '#6b6560', marginBottom: 24 }}>Aucun résultat</div>
              <button
                onClick={() => {
  setSearchParams({});
  setSizeFilter([]);
}}
                style={{
                  padding: '10px 28px',
                  background: 'transparent',
                  border: '1px solid rgba(10,9,8,0.2)',
                  color: '#0a0908',
                  fontSize: 9,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  fontFamily: 'Jost, sans-serif'
                }}
              >
                Réinitialiser
              </button>
            </div>
            : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '32px 16px' }}>
              {filteredProducts.map(p => <ProductCard key={p.id} product={p} />)}
            </div>}
      </div>
    </div>
  );
}

// ─── PRODUCT DETAIL ───────────────────────────────────────────────
export function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const catalogueUrl = location.state?.from || '/catalogue';
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgIdx, setImgIdx] = useState(0);
  const [variants, setVariants] = useState({});
  const [wish, setWish] = useState(false);
  const [added, setAdded] = useState(false);
  const { add } = useCart();
  const touchStartX = useRef(null);

  useEffect(() => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior: 'instant'
  });
}, []);

  useEffect(() => {
    setImgIdx(0); setVariants({});
    productsApi.get(id).then(r => setProduct(r.data)).catch(() => navigate(catalogueUrl)).finally(() => setLoading(false));
  }, [id, catalogueUrl]);

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '70vh', background: '#f5f0e8' }}><div className="loader-ring" /></div>;
  if (!product) return null;

  const pct = product.price_old ? Math.round((1 - product.price / product.price_old) * 100) : null;
  const saving = product.price_old ? product.price_old - product.price : null;
  const images = product.images || [];

  const handleAddToCart = () => { add(product, variants); setAdded(true); toast.success('Ajouté au panier !'); setTimeout(() => setAdded(false), 2000); };
  const handleCommander = () => openWa(msgCommande(product, variants));
  const handleRenseigner = () => openWa(msgRenseignement(product, variants));
  const handleWishlist = () => { setWish(w => !w); toast(wish ? 'Retiré de la wishlist' : 'Ajouté à la wishlist'); };

  const onTouchStart = e => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd = e => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (diff > 50) setImgIdx(i => Math.min(images.length - 1, i + 1));
    else if (diff < -50) setImgIdx(i => Math.max(0, i - 1));
    touchStartX.current = null;
  };

  return (
    <div style={{ background: '#f5f0e8' }}>
      {/* Fil d'ariane */}
      <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(10,9,8,0.06)', fontSize: 9, color: '#6b6560', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif', background: '#faf8f4' }}>
        <span onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>Maison Kay</span>
        <span style={{ color: '#b8985a' }}>—</span>
        <span onClick={() => navigate(catalogueUrl)} style={{ cursor: 'pointer' }}>{product.category_name || 'Catalogue'}</span>
      </div>

      {/* Galerie */}
      <div style={{ width: '100%', background: '#faf8f4' }}>
        <div style={{ position: 'relative', width: '100%', height: 'clamp(340px, 95vw, 560px)', overflow: 'hidden', background: '#f0ece4' }}
          onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {pct && <div style={{ position: 'absolute', top: 14, left: 14, background: '#0a0908', color: '#faf8f4', fontSize: 9, letterSpacing: '0.15em', padding: '5px 12px', zIndex: 3, fontFamily: 'Jost, sans-serif', textTransform: 'uppercase' }}>−{pct}%</div>}

          {images.map((src, i) => (
            <img key={i} src={src} alt={product.name}
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'contain', transition: 'transform 0.4s ease', transform: `translateX(${(i - imgIdx) * 100}%)` }} />
          ))}
          {!images.length && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: 48, color: 'rgba(10,9,8,0.08)' }}>◎</div>}

          {images.length > 1 && <>
            <button onClick={() => setImgIdx(i => Math.max(0, i - 1))}
              style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', background: 'rgba(250,248,244,0.85)', border: '1px solid rgba(10,9,8,0.08)', width: 36, height: 36, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3, opacity: imgIdx === 0 ? 0.25 : 1 }}><ChevLeft /></button>
            <button onClick={() => setImgIdx(i => Math.min(images.length - 1, i + 1))}
              style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'rgba(250,248,244,0.85)', border: '1px solid rgba(10,9,8,0.08)', width: 36, height: 36, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 3, opacity: imgIdx === images.length - 1 ? 0.25 : 1 }}><ChevRight /></button>
          </>}

          {images.length > 1 && (
            <div style={{ position: 'absolute', bottom: 14, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 8, zIndex: 3 }}>
              {images.map((_, i) => (
                <div key={i} onClick={() => setImgIdx(i)}
                  style={{ width: i === imgIdx ? 20 : 5, height: 1, background: i === imgIdx ? '#0a0908' : 'rgba(10,9,8,0.25)', cursor: 'pointer', transition: 'all 0.3s' }} />
              ))}
            </div>
          )}
        </div>

        {/* Miniatures */}
        {images.length > 1 && (
          <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none', background: '#faf8f4', borderBottom: '1px solid rgba(10,9,8,0.06)' }}>
            <div style={{ display: 'flex', minWidth: 'max-content' }}>
              {images.map((src, i) => (
                <div key={i} onClick={() => setImgIdx(i)}
                  style={{ width: 80, height: 80, flexShrink: 0, cursor: 'pointer', overflow: 'hidden', borderRight: '1px solid rgba(10,9,8,0.05)', borderBottom: imgIdx === i ? '2px solid #0a0908' : '2px solid transparent', transition: 'border-color 0.2s', background: '#f0ece4' }}>
                  <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: imgIdx === i ? 1 : 0.55, transition: 'opacity 0.2s' }} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Infos */}
      <div style={{ maxWidth: 640, margin: '0 auto', padding: '32px 20px 80px', background: '#f5f0e8' }}>
        <div style={{ fontSize: 9, letterSpacing: '0.25em', color: '#6b6560', textTransform: 'uppercase', marginBottom: 10, fontFamily: 'Jost, sans-serif' }}>{product.brand}</div>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 'clamp(26px, 7vw, 40px)', fontWeight: 300, lineHeight: 1.15, marginBottom: 8, color: '#0a0908' }}>{product.name}</h1>
        {product.reference && <div style={{ fontSize: 9, color: '#6b6560', letterSpacing: '0.1em', marginBottom: 20, fontFamily: 'Jost, sans-serif' }}>Réf. {product.reference}</div>}

        <div style={{ width: 32, height: 1, background: 'rgba(10,9,8,0.12)', marginBottom: 20 }} />

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 8 }}>
          <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 28, color: '#0a0908' }}>{product.price?.toLocaleString('fr-FR')} XOF</span>
          {product.price_old && <span style={{ fontSize: 14, color: '#6b6560', textDecoration: 'line-through', fontFamily: 'Jost, sans-serif', fontWeight: 300 }}>{product.price_old.toLocaleString('fr-FR')} XOF</span>}
        </div>
        {saving && <div style={{ fontSize: 12, color: '#6b1c1c', marginBottom: 8, fontFamily: 'Jost, sans-serif', fontWeight: 300 }}>Vous économisez {saving.toLocaleString('fr-FR')} XOF</div>}

        <div style={{ fontSize: 8, letterSpacing: '0.2em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 6, fontFamily: 'Jost, sans-serif' }}>✓ Authenticité vérifiée par la Maison</div>
        <div style={{ fontSize: 9, letterSpacing: '0.18em', color: '#6b6560', textTransform: 'uppercase', marginBottom: 28, fontFamily: 'Jost, sans-serif' }}>Disponible — Bamako</div>

        {product.description && <p style={{ fontSize: 14, color: '#6b6560', lineHeight: 1.9, marginBottom: 16, fontWeight: 300, fontFamily: 'Jost, sans-serif' }}>{product.description}</p>}
        {product.description_long && <p style={{ fontSize: 14, color: '#6b6560', lineHeight: 1.9, marginBottom: 28, fontWeight: 300, fontFamily: 'Jost, sans-serif' }}>{product.description_long}</p>}

        {product.variants?.map(v => (
          <div key={v.name} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 9, letterSpacing: '0.2em', color: '#6b6560', textTransform: 'uppercase', marginBottom: 10, fontFamily: 'Jost, sans-serif' }}>{v.name}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {v.options.map(opt => (
                <button key={opt} onClick={() => setVariants(sv => ({ ...sv, [v.name]: opt }))}
                  style={{ padding: '8px 16px', border: '1px solid', fontSize: 11, cursor: 'pointer', fontFamily: 'Jost, sans-serif', transition: 'all 0.2s', borderColor: variants[v.name] === opt ? '#0a0908' : 'rgba(10,9,8,0.15)', background: variants[v.name] === opt ? '#0a0908' : 'transparent', color: variants[v.name] === opt ? '#faf8f4' : '#6b6560' }}>{opt}</button>
              ))}
            </div>
          </div>
        ))}

        {product.specs?.length > 0 && (
          <div style={{ border: '1px solid rgba(10,9,8,0.08)', marginBottom: 28 }}>
            {product.specs.map((sp, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 16px', borderBottom: i < product.specs.length - 1 ? '1px solid rgba(10,9,8,0.06)' : 'none', background: i % 2 === 0 ? '#faf8f4' : '#f5f0e8' }}>
                <span style={{ fontSize: 11, color: '#6b6560', fontFamily: 'Jost, sans-serif', fontWeight: 400, letterSpacing: '0.05em' }}>{sp.key}</span>
                <span style={{ fontSize: 11, color: '#0a0908', textAlign: 'right', maxWidth: '58%', fontFamily: 'Jost, sans-serif', fontWeight: 300 }}>{sp.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Boutons */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
          <button onClick={handleAddToCart}
            style={{ flex: 1, padding: '15px', background: added ? '#2d6a4f' : '#0a0908', border: 'none', color: '#faf8f4', cursor: 'pointer', fontFamily: 'Jost, sans-serif', fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'background 0.3s' }}>
            {added ? '✓ Ajouté au panier' : `Ajouter au panier — ${product.price?.toLocaleString('fr-FR')} XOF`}
          </button>
          <button onClick={handleWishlist}
            style={{ width: 48, border: '1px solid rgba(10,9,8,0.15)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: wish ? '#8b1c1c' : '#6b6560', transition: 'all 0.2s' }}>
            <HeartIcon filled={wish} />
          </button>
        </div>

        <button onClick={handleCommander}
          style={{ width: '100%', padding: '14px', background: 'transparent', border: '1px solid rgba(10,9,8,0.2)', color: '#0a0908', cursor: 'pointer', fontFamily: 'Jost, sans-serif', fontSize: 9, letterSpacing: '0.22em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 10, transition: 'all 0.2s' }}
          onMouseOver={e => { e.currentTarget.style.background = '#0a0908'; e.currentTarget.style.color = '#faf8f4'; }}
          onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#0a0908'; }}>
          Commander directement
        </button>

        <button onClick={handleRenseigner}
          style={{ width: '100%', padding: '14px', background: '#25d366', border: 'none', color: '#fff', cursor: 'pointer', fontFamily: 'Jost, sans-serif', fontSize: 9, letterSpacing: '0.22em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 32, transition: 'opacity 0.2s' }}
          onMouseOver={e => e.currentTarget.style.opacity = '0.88'}
          onMouseOut={e => e.currentTarget.style.opacity = '1'}>
          <WaIcon /> Demander conseil via WhatsApp
        </button>

        {/* Garanties */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[['Retours 30 jours', 'Sans condition'], ['Authenticité', 'Certificat inclus'], ['Garantie', 'Service agréé'], ['Conseiller dédié', 'Via WhatsApp']].map(([t, sub]) => (
            <div key={t} style={{ padding: '14px', background: '#faf8f4', border: '1px solid rgba(10,9,8,0.06)' }}>
              <div style={{ fontSize: 9, color: '#0a0908', marginBottom: 3, fontFamily: 'Jost, sans-serif', letterSpacing: '0.05em' }}>✓ {t}</div>
              <div style={{ fontSize: 10, color: '#6b6560', fontWeight: 300, fontStyle: 'italic', fontFamily: 'Cormorant Garamond, serif' }}>{sub}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── CHECKOUT ─────────────────────────────────────────────────────
export function Checkout() {
  const { items, total } = useCart();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);

  const handleOrder = () => {
    if (!items.length) { toast.error('Votre panier est vide'); return; }
    setSent(true);
    openWa(msgPanier(items, total, name, phone, note));
  };

  if (!items.length) return (
    <div style={{ padding: '120px 32px', textAlign: 'center', background: '#f5f0e8' }}>
      <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 48, color: 'rgba(10,9,8,0.08)', marginBottom: 20 }}>◎</div>
      <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 24, color: '#0a0908', marginBottom: 24, fontWeight: 300 }}>Votre panier est vide</div>
      <button onClick={() => navigate('/catalogue')}
        style={{ padding: '12px 32px', background: 'transparent', border: '1px solid rgba(10,9,8,0.2)', color: '#0a0908', fontSize: 9, letterSpacing: '0.25em', textTransform: 'uppercase', cursor: 'pointer', fontFamily: 'Jost, sans-serif' }}>
        Voir la collection
      </button>
    </div>
  );

  const LF = ({ label, children }) => (
    <div style={{ marginBottom: 16 }}>
      <label style={{ fontSize: 8, letterSpacing: '0.25em', color: '#6b6560', textTransform: 'uppercase', display: 'block', marginBottom: 8, fontFamily: 'Jost, sans-serif' }}>{label}</label>
      {children}
    </div>
  );

  return (
    <div style={{ background: '#f5f0e8' }}>
      <div style={{ background: '#faf8f4', borderBottom: '1px solid rgba(10,9,8,0.06)', padding: '48px 20px 32px' }}>
        <div style={{ fontSize: 8, letterSpacing: '0.45em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 12, fontFamily: 'Jost, sans-serif' }}>Commande</div>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 36, fontWeight: 300, color: '#0a0908' }}>Récapitulatif</h1>
        <p style={{ fontSize: 13, color: '#6b6560', marginTop: 10, fontFamily: 'Jost, sans-serif', fontWeight: 300 }}>Vérifiez votre commande et envoyez-la via WhatsApp. Notre équipe vous répond sous 2h.</p>
      </div>
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '32px 20px 80px' }}>
        <div style={{ border: '1px solid rgba(10,9,8,0.08)', marginBottom: 24, background: '#faf8f4' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid rgba(10,9,8,0.06)', fontSize: 9, letterSpacing: '0.2em', color: '#6b6560', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>Articles ({items.length})</div>
          {items.map(i => (
            <div key={i.key} style={{ display: 'flex', gap: 16, padding: '16px 20px', borderBottom: '1px solid rgba(10,9,8,0.05)' }}>
              <div style={{ width: 72, height: 72, background: '#f0ece4', flexShrink: 0, overflow: 'hidden' }}>
                {i.product.images?.[0] ? <img src={i.product.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Cormorant Garamond, serif', fontSize: 20, color: 'rgba(10,9,8,0.15)' }}>◎</div>}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 9, color: '#6b6560', letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 4, fontFamily: 'Jost, sans-serif' }}>{i.product.brand}</div>
                <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 15, color: '#0a0908', marginBottom: 4 }}>{i.product.name}</div>
                {Object.entries(i.variant || {}).map(([k, v]) => v ? <span key={k} style={{ fontSize: 10, color: '#6b6560', marginRight: 12, fontFamily: 'Jost, sans-serif' }}>{k} : {v}</span> : null)}
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 16, color: '#0a0908' }}>{(i.product.price * i.qty).toLocaleString('fr-FR')} XOF</div>
                <div style={{ fontSize: 10, color: '#6b6560', marginTop: 3, fontFamily: 'Jost, sans-serif', fontWeight: 300 }}>Qté {i.qty}</div>
              </div>
            </div>
          ))}
          <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 9, color: '#6b6560', letterSpacing: '0.15em', textTransform: 'uppercase', fontFamily: 'Jost, sans-serif' }}>Total</span>
            <span style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, color: '#0a0908' }}>{total.toLocaleString('fr-FR')} XOF</span>
          </div>
        </div>

        <div style={{ border: '1px solid rgba(10,9,8,0.08)', padding: 24, marginBottom: 24, background: '#faf8f4' }}>
          <div style={{ fontSize: 9, letterSpacing: '0.22em', color: '#6b6560', textTransform: 'uppercase', paddingBottom: 16, borderBottom: '1px solid rgba(10,9,8,0.06)', marginBottom: 20, fontFamily: 'Jost, sans-serif' }}>Vos coordonnées (optionnel)</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <LF label="Votre nom"><input placeholder="Jean Dupont" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', border: 'none', borderBottom: '1px solid rgba(10,9,8,0.12)', background: 'transparent', fontSize: 13, color: '#0a0908', outline: 'none', padding: '8px 0', fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic' }} /></LF>
            <LF label="WhatsApp"><input type="tel" placeholder="+223 00 00 00 00" value={phone} onChange={e => setPhone(e.target.value)} style={{ width: '100%', border: 'none', borderBottom: '1px solid rgba(10,9,8,0.12)', background: 'transparent', fontSize: 13, color: '#0a0908', outline: 'none', padding: '8px 0', fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic' }} /></LF>
          </div>
          <LF label="Message (optionnel)">
            <textarea placeholder="Adresse, demande particulière…" value={note} onChange={e => setNote(e.target.value)} style={{ width: '100%', border: 'none', borderBottom: '1px solid rgba(10,9,8,0.12)', background: 'transparent', fontSize: 13, color: '#0a0908', outline: 'none', padding: '8px 0', fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', minHeight: 60, resize: 'none' }} />
          </LF>
        </div>

        <button onClick={handleOrder}
          style={{ width: '100%', padding: '17px', background: sent ? '#2d6a4f' : '#25d366', border: 'none', color: '#fff', cursor: 'pointer', fontFamily: 'Jost, sans-serif', fontSize: 10, letterSpacing: '0.25em', textTransform: 'uppercase', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, transition: 'background 0.3s', marginBottom: 12 }}>
          <WaIcon />{sent ? 'WhatsApp ouvert !' : 'Valider et envoyer sur WhatsApp'}
        </button>
        {sent && <p style={{ fontSize: 11, color: '#6b6560', textAlign: 'center', lineHeight: 1.7, fontFamily: 'Jost, sans-serif', fontWeight: 300 }}>WhatsApp est ouvert avec votre commande. Envoyez le message pour être pris en charge.</p>}
      </div>
    </div>
  );
}