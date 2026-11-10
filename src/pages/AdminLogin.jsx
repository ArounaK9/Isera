import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [showPwd,  setShowPwd]  = useState(false);
  const { login } = useAuth();
  const navigate   = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Veuillez remplir tous les champs'); return; }
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Connexion réussie');
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Identifiants incorrects');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f4f3f0', display: 'flex', flexDirection: 'column' }}>

      {/* Top bar */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e8e5e0', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link to="/" style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 22, fontWeight: 400, letterSpacing: '0.06em', color: '#1c1917', textDecoration: 'none' }}>
          Maison Kay
        </Link>
        <Link to="/" style={{ fontSize: 11, color: '#78716c', letterSpacing: '0.15em', textDecoration: 'none', textTransform: 'uppercase' }}>
          ← Retour à la boutique
        </Link>
      </div>

      {/* Login box */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ width: '100%', maxWidth: 400 }}>

          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(154,123,79,0.1)', border: '1px solid rgba(154,123,79,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 20, color: '#9a7b4f' }}>⚙</div>
            <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 26, fontWeight: 400, marginBottom: 6, color: '#1c1917' }}>Administration</h1>
            <p style={{ fontSize: 13, color: '#78716c' }}>Connectez-vous pour gérer votre boutique</p>
          </div>

          {/* Form */}
          <div style={{ background: '#fff', border: '1px solid #e8e5e0', padding: 32 }}>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 10, letterSpacing: '0.2em', color: '#78716c', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Email</label>
                <input className="form-input" type="email" placeholder="admin@maisonkay.fr" value={email} onChange={e => setEmail(e.target.value)} required autoFocus autoComplete="email" />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 10, letterSpacing: '0.2em', color: '#78716c', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Mot de passe</label>
                <div style={{ position: 'relative' }}>
                  <input className="form-input" type={showPwd ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password" style={{ paddingRight: 44 }} />
                  <button type="button" onClick={() => setShowPwd(s => !s)}
                    style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#a8a29e', cursor: 'pointer', fontSize: 14, padding: 4 }}>
                    {showPwd ? '●' : '○'}
                  </button>
                </div>
              </div>
              <button type="submit" disabled={loading}
                style={{ width: '100%', padding: '14px', background: loading ? '#c4a882' : '#9a7b4f', color: '#fff', border: 'none', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'Inter, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transition: 'background 0.2s' }}>
                {loading
                  ? <><span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} /> Connexion...</>
                  : 'Accéder au panneau →'
                }
              </button>
            </form>
          </div>

          {/* Note */}
          <div style={{ marginTop: 16, padding: '12px 16px', background: '#fff', border: '1px solid #e8e5e0', display: 'flex', gap: 10 }}>
            <span style={{ color: '#9a7b4f', fontSize: 14, flexShrink: 0 }}>✦</span>
            <p style={{ fontSize: 12, color: '#78716c', lineHeight: 1.6 }}>
              Page réservée aux administrateurs Maison Kay.
            </p>
          </div>

          <div style={{ textAlign: 'center', marginTop: 20 }}>
            <Link to="/" style={{ fontSize: 11, color: '#a8a29e', textDecoration: 'none', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              ← Retour à la boutique
            </Link>
          </div>
        </div>
      </div>

      <div style={{ padding: '16px 32px', borderTop: '1px solid #e8e5e0', textAlign: 'center', fontSize: 11, color: '#a8a29e', background: '#fff' }}>
        © {new Date().getFullYear()} Maison Kay
      </div>
    </div>
  );
}
