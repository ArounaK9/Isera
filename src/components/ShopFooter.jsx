import { useNavigate } from 'react-router-dom';

export default function ShopFooter() {
  const navigate = useNavigate();
  const year = new Date().getFullYear();

  return (
    <footer style={{ background: '#0a0908', color: 'rgba(250,248,244,0.5)', fontFamily: 'Jost, sans-serif' }}>

      {/* Trust — fond ivoire, 5 items en ligne */}
      <div style={{ background: '#faf8f4', borderTop: '1px solid rgba(184,152,90,0.15)', borderBottom: '1px solid rgba(184,152,90,0.15)', padding: '40px 60px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 1100, margin: '0 auto' }}>
          {[
            'Authenticité vérifiée',
            'Paiement sécurisé',
            'Livraison au Mali',
            'Service client WhatsApp',
            'Retours simplifiés',
          ].map((t, i) => (
            <div key={t} style={{ textAlign: 'center', flex: 1, borderRight: i < 4 ? '1px solid rgba(184,152,90,0.12)' : 'none', padding: '0 20px' }}>
              <div style={{ fontSize: 12, color: '#b8985a', marginBottom: 10, opacity: 0.7 }}>✓</div>
              <div style={{ fontSize: 8, letterSpacing: '0.22em', color: '#6b6560', textTransform: 'uppercase' }}>{t}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Main footer */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 60px 48px', display: 'grid', gridTemplateColumns: '1.8fr 1fr 1fr 1fr', gap: 60 }}>

        {/* Brand */}
        <div>
          <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 28, fontWeight: 300, letterSpacing: '0.2em', color: 'rgba(250,248,244,0.85)', marginBottom: 6 }}>
            MAISON <span style={{ color: '#b8985a' }}>KAY</span>
          </div>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: 14, color: 'rgba(250,248,244,0.3)', marginBottom: 32, lineHeight: 1.6 }}>
            L'excellence à chaque instant.
          </p>
          <a href="https://wa.me/22373722272" target="_blank" rel="noreferrer"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 11, color: '#25d366', textDecoration: 'none', letterSpacing: '0.05em' }}>
            📱 +223 73 72 22 72
          </a>
        </div>

        {/* Collections */}
        <div>
          <div style={{ fontSize: 8, letterSpacing: '0.4em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 24 }}>Collections</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[['Montres','/catalogue?category=montres'],['Parfums','/catalogue?category=parfums'],['Casquettes','/catalogue?category=casquettes'],['Lunettes','/catalogue?category=lunettes'],['Bijoux','/catalogue?category=bijoux'],['Accessoires','/catalogue?category=accessoires'],['Vêtements','/catalogue?category=vetements']].map(([label, path]) => (
              <span key={label} onClick={() => navigate(path)}
                style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 15, color: 'rgba(250,248,244,0.4)', cursor: 'pointer', transition: 'color 0.2s', letterSpacing: '0.02em' }}
                onMouseOver={e => e.target.style.color = 'rgba(250,248,244,0.85)'}
                onMouseOut={e => e.target.style.color = 'rgba(250,248,244,0.4)'}>
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Maison */}
        <div>
          <div style={{ fontSize: 8, letterSpacing: '0.4em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 24 }}>Maison</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[["L'art de choisir",'/catalogue'],['Authenticité','/catalogue'],['Nouveautés','/catalogue?sort=newest'],['Promotions','/catalogue?badge=sale'],['Nous contacter','https://wa.me/22373722272']].map(([label, path]) => (
              <span key={label}
                onClick={() => path.startsWith('http') ? window.open(path, '_blank') : navigate(path)}
                style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 15, color: 'rgba(250,248,244,0.4)', cursor: 'pointer', transition: 'color 0.2s', letterSpacing: '0.02em' }}
                onMouseOver={e => e.target.style.color = 'rgba(250,248,244,0.85)'}
                onMouseOut={e => e.target.style.color = 'rgba(250,248,244,0.4)'}>
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Bamako */}
        <div>
          <div style={{ fontSize: 8, letterSpacing: '0.4em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 24 }}>Bamako</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {['Hamdallaye ACI 2000','Bamako, Mali','WhatsApp — sur demande'].map(t => (
              <span key={t} style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 15, color: 'rgba(250,248,244,0.4)', letterSpacing: '0.02em' }}>{t}</span>
            ))}
          </div>
          <div style={{ marginTop: 32, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ fontSize: 8, letterSpacing: '0.4em', color: '#b8985a', textTransform: 'uppercase', marginBottom: 4 }}>Suivez-nous</div>
            {[['Instagram','https://www.instagram.com/maisonkay.bko/'],['TikTok','https://www.tiktok.com/@maisonkay.bko'],['Snapchat','https://www.snapchat.com/add/maisonkaybko']].map(([label, href]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer"
                style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 15, color: 'rgba(250,248,244,0.4)', textDecoration: 'none', transition: 'color 0.2s', letterSpacing: '0.02em' }}
                onMouseOver={e => e.target.style.color = 'rgba(250,248,244,0.85)'}
                onMouseOut={e => e.target.style.color = 'rgba(250,248,244,0.4)'}>
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 60px', borderTop: '1px solid rgba(250,248,244,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: 9, letterSpacing: '0.15em', color: 'rgba(250,248,244,0.15)', textTransform: 'uppercase' }}>© {year} Maison Kay</div>
        <div style={{ fontSize: 9, letterSpacing: '0.15em', color: 'rgba(250,248,244,0.15)', textTransform: 'uppercase' }}>Une maison née à Bamako, pensée pour le monde</div>
        <span onClick={() => navigate('/admin/login')}
          style={{ fontSize: 12, color: 'rgba(250,248,244,0.08)', cursor: 'pointer', userSelect: 'none', transition: 'color 0.2s' }}
          onMouseOver={e => e.target.style.color = '#b8985a'}
          onMouseOut={e => e.target.style.color = 'rgba(250,248,244,0.08)'}>⚙</span>
      </div>
    </footer>
  );
}