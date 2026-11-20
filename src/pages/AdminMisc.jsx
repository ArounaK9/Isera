import { useState, useEffect } from 'react';
import { categoriesApi, customersApi, authApi, settingsApi } from '../api';
import toast from 'react-hot-toast';

// ─── CATEGORIES ───
export function AdminCategories() {
  const [cats, setCats] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const [saving, setSaving] = useState(false);

  const fetch = () => categoriesApi.list().then(r => setCats(Array.isArray(r.data) ? r.data : (r.data.categories || [])));
  useEffect(() => { fetch(); }, []);

  const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  const handleCreate = async () => {
    if (!form.name || !form.slug) { toast.error('Nom et slug requis'); return; }
    setSaving(true);
    try {
      await categoriesApi.create(form);
      toast.success('Catégorie créée');
      setModal(false);
      setForm({ name: '', slug: '', description: '' });
      fetch();
    } catch (e) { toast.error(e.response?.data?.error || 'Erreur'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Supprimer cette catégorie ?')) return;
    try {
      await categoriesApi.delete(id);
      toast.success('Catégorie supprimée');
      fetch();
    } catch (e) { toast.error(e.response?.data?.error || 'Erreur'); }
  };

  const toggleActive = async (cat) => {
    try {
      await categoriesApi.update(cat.id, { ...cat, active: !cat.active });
      fetch();
    } catch { toast.error('Erreur'); }
  };

  return (
    <div>
      <div style={{ padding: '16px 32px', borderBottom: '1px solid #e8e5e0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff' }}>
        <div style={{ fontSize: 18, fontWeight: 400, color: '#1c1917' }}>Catégories</div>
        <button className="btn-primary btn-sm" onClick={() => setModal(true)}>+ Nouvelle catégorie</button>
      </div>
      <div style={{ padding: 32, background: '#f4f3f0' }}>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nom</th><th>Slug</th><th>Produits</th><th>Statut</th><th>Actions</th></tr></thead>
            <tbody>
              {cats.map(c => (
                <tr key={c.id}>
                  <td style={{ color: '#1c1917', fontWeight: 400 }}>{c.name}</td>
                  <td style={{ color: '#a8a29e', fontFamily: 'monospace' }}>/{c.slug}</td>
                  <td>{c.product_count || 0}</td>
                  <td>
                    <div className={`toggle ${c.active ? 'on' : ''}`} onClick={() => toggleActive(c)} style={{ width: 36, height: 20 }}>
                      <style>{`.toggle::after{width:14px;height:14px}`}</style>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-danger btn-sm" onClick={() => handleDelete(c.id)} disabled={c.product_count > 0}>Suppr.</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(6,6,8,0.85)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
          <div style={{ background: '#f4f3f0', border: '1px solid #d0cdc6', width: 440 }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e8e5e0', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 15 }}>Nouvelle catégorie</span>
              <button style={{ background: 'none', border: 'none', color: '#a8a29e', cursor: 'pointer', fontSize: 18 }} onClick={() => setModal(false)}>✕</button>
            </div>
            <div style={{ padding: 24 }}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 10, letterSpacing: '0.2em', color: '#a8a29e', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Nom *</label>
                <input className="form-input" placeholder="Ex: Chronographes" value={form.name}
                  onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))} />
              </div>
              <div style={{ marginBottom: 14 }}>
                <label style={{ fontSize: 10, letterSpacing: '0.2em', color: '#a8a29e', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Slug *</label>
                <input className="form-input" placeholder="chronographes" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} />
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 10, letterSpacing: '0.2em', color: '#a8a29e', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Description</label>
                <textarea className="form-textarea" style={{ minHeight: 70 }} placeholder="Description de la catégorie…" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
              </div>
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid #e8e5e0', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn-ghost btn-sm" onClick={() => setModal(false)}>Annuler</button>
              <button className="btn-primary btn-sm" onClick={handleCreate} disabled={saving}>{saving ? 'Création…' : 'Créer'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CUSTOMERS ───
export function AdminCustomers() {
  const [data, setData] = useState({ customers: [], total: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    customersApi.list(search ? { search } : {})
      .then(r => setData(r.data))
      .catch(() => toast.error('Erreur'))
      .finally(() => setLoading(false));
  }, [search]);

  return (
    <div>
      <div style={{ padding: '16px 32px', borderBottom: '1px solid #e8e5e0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff' }}>
        <div style={{ fontSize: 18, fontWeight: 400, color: '#1c1917' }}>Clients</div>
        <div style={{ fontSize: 13, color: '#a8a29e' }}>{data.total} client{data.total > 1 ? 's' : ''}</div>
      </div>
      <div style={{ padding: 32, background: '#f4f3f0' }}>
        <div className="table-wrap">
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #e8e5e0' }}>
            <input className="form-input" style={{ maxWidth: 300 }} type="text" placeholder="Rechercher un client…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          {loading ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#a8a29e' }}>Chargement…</div>
          ) : (
            <table>
              <thead><tr><th>Client</th><th>Email</th><th>Commandes</th><th>Total dépensé</th><th>Membre depuis</th></tr></thead>
              <tbody>
                {data.customers.map(c => (
                  <tr key={c.id}>
                    <td style={{ color: '#1c1917', fontWeight: 400 }}>{c.name}</td>
                    <td style={{ color: '#a8a29e' }}>{c.email}</td>
                    <td>{c.total_orders}</td>
                    <td style={{ color: '#9a7b4f' }}>{c.total_spent?.toLocaleString('fr-FR')} €</td>
                    <td style={{ color: '#a8a29e' }}>{new Date(c.created_at).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}</td>
                  </tr>
                ))}
                {data.customers.length === 0 && (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: 32, color: '#a8a29e' }}>Aucun client</td></tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── SETTINGS ───
export function AdminSettings() {
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [hero, setHero] = useState({
    hero_eyebrow: '',
    hero_title: '',
    hero_subtitle: '',
    hero_desc: '',
    hero_cta: '',
    banner_text: '',
  });
  const [heroSaving, setHeroSaving] = useState(false);
  const [heroLoaded, setHeroLoaded] = useState(false);

  useEffect(() => {
    settingsApi.get().then(r => {
      let localBf = {};
      try { localBf = JSON.parse(localStorage.getItem('maisonkay_blackfriday_config') || '{}'); } catch {}
      setHero(prev => ({ ...prev, ...r.data, ...localBf }));
      setHeroLoaded(true);
    }).catch(() => setHeroLoaded(true));
  }, []);

  const setH = (k, v) => setHero(p => ({ ...p, [k]: v }));

  const saveHero = async () => {
    setHeroSaving(true);
    try {
      await settingsApi.update(hero);
      toast.success("Page d'accueil mise à jour !");
    } catch { toast.error('Erreur lors de la sauvegarde'); }
    finally { setHeroSaving(false); }
  };

  const saveBlackFriday = async () => {
    setHeroSaving(true);
    const config = {
      blackfriday_active: hero.blackfriday_active === '1' ? '1' : '0',
      blackfriday_percent: hero.blackfriday_percent || '',
      blackfriday_message: hero.blackfriday_message || '',
    };
    try {
      localStorage.setItem('maisonkay_blackfriday_config', JSON.stringify(config));
      // On tente aussi l'API déjà existante, sans exiger de nouvelle route backend.
      try { await settingsApi.update(config); } catch {}
      toast.success('Bandeau Black Friday enregistré sur ce navigateur');
    } catch {
      toast.error('Impossible d’enregistrer le bandeau dans ce navigateur');
    } finally {
      setHeroSaving(false);
    }
  };

  const handlePwChange = async () => {
    if (pwForm.newPassword !== pwForm.confirm) { toast.error('Les mots de passe ne correspondent pas'); return; }
    if (pwForm.newPassword.length < 6) { toast.error('Mot de passe trop court (min 6 caractères)'); return; }
    setPwSaving(true);
    try {
      await authApi.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Mot de passe mis à jour');
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (e) { toast.error(e.response?.data?.error || 'Erreur'); }
    finally { setPwSaving(false); }
  };

  const Sec = ({ title, children }) => (
    <div style={{ background: '#fff', border: '1px solid #e8e5e0', padding: 28, marginBottom: 20, maxWidth: 680 }}>
      <div style={{ fontSize: 11, letterSpacing: '0.22em', color: '#78716c', textTransform: 'uppercase', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #e8e5e0', fontWeight: 500 }}>{title}</div>
      {children}
    </div>
  );
  const F = ({ label, hint, children }) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <label style={{ fontSize: 10, letterSpacing: '0.2em', color: '#78716c', textTransform: 'uppercase' }}>{label}</label>
        {hint && <span style={{ fontSize: 10, color: '#a8a29e' }}>{hint}</span>}
      </div>
      {children}
    </div>
  );

  return (
    <div style={{ background: '#f4f3f0', minHeight: '100vh' }}>
      <div style={{ padding: '16px 32px', borderBottom: '1px solid #e8e5e0', background: '#fff' }}>
        <div style={{ fontSize: 18, fontWeight: 400, color: '#1c1917' }}>Paramètres</div>
      </div>
      <div style={{ padding: 32 }}>

        {/* ── PAGE D'ACCUEIL ── */}
        <Sec title="✦ Page d'accueil — Textes modifiables">
          {!heroLoaded ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}><div className="loader-ring" /></div>
          ) : (
            <>
              {/* Preview */}
              <div style={{ background: '#fafaf9', border: '1px solid #e8e5e0', padding: '20px 24px', marginBottom: 24, borderLeft: '3px solid #9a7b4f' }}>
                <div style={{ fontSize: 9, letterSpacing: '0.35em', color: '#9a7b4f', textTransform: 'uppercase', marginBottom: 8 }}>Aperçu du hero</div>
                <div style={{ fontSize: 10, letterSpacing: '0.3em', color: '#9a7b4f', textTransform: 'uppercase', marginBottom: 6 }}>{hero.hero_eyebrow || '—'}</div>
                <div style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: 26, fontWeight: 400, color: '#1c1917', lineHeight: 1.15 }}>
                  {hero.hero_title || '—'}<br /><em>{hero.hero_subtitle || '—'}</em>
                </div>
                <div style={{ fontSize: 12, color: '#78716c', marginTop: 8, maxWidth: 320, lineHeight: 1.6 }}>{hero.hero_desc || '—'}</div>
                <div style={{ marginTop: 12, display: 'inline-block', background: '#1c1917', color: '#fff', padding: '8px 20px', fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase' }}>{hero.hero_cta || '—'}</div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <F label="Accroche (petite ligne dorée)" hint="Ex: Nouvelle collection · 2025">
                  <input className="form-input" value={hero.hero_eyebrow} onChange={e => setH('hero_eyebrow', e.target.value)} placeholder="Nouvelle collection · 2025" />
                </F>
                <F label="Titre principal" hint="Grande ligne">
                  <input className="form-input" value={hero.hero_title} onChange={e => setH('hero_title', e.target.value)} placeholder="L'excellence" />
                </F>
                <F label="Sous-titre (en italique)" hint="Deuxième ligne du titre">
                  <input className="form-input" value={hero.hero_subtitle} onChange={e => setH('hero_subtitle', e.target.value)} placeholder="à chaque instant" />
                </F>
                <F label="Texte bouton" hint="Bouton principal">
                  <input className="form-input" value={hero.hero_cta} onChange={e => setH('hero_cta', e.target.value)} placeholder="Découvrir la collection" />
                </F>
              </div>
              <F label="Description (texte sous le titre)">
                <textarea className="form-textarea" style={{ minHeight: 80 }} value={hero.hero_desc} onChange={e => setH('hero_desc', e.target.value)} placeholder="Une sélection de pièces d'exception…" />
              </F>
              <F label="Barre d'annonce (tout en haut du site)" hint="Séparateur · recommandé">
                <input className="form-input" value={hero.banner_text} onChange={e => setH('banner_text', e.target.value)} placeholder="Authenticité certifiée · Retours 30 jours" />
              </F>
              <button className="btn-primary btn-sm" onClick={saveHero} disabled={heroSaving} style={{ marginTop: 8 }}>
                {heroSaving ? 'Sauvegarde…' : "✓ Enregistrer la page d'accueil"}
              </button>
              <div style={{ border: '1px solid #e8e5e0', background: '#fff', padding: 24, marginTop: 24 }}>
                <div style={{ fontSize: 11, letterSpacing: '0.22em', color: '#78716c', textTransform: 'uppercase', marginBottom: 18, paddingBottom: 12, borderBottom: '1px solid #e8e5e0' }}>
                  Black Friday — Bandeau défilant
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 18 }}>
                  <div>
                    <div style={{ fontSize: 13, color: '#1c1917', fontWeight: 500 }}>Afficher le bandeau Black Friday</div>
                    <div style={{ fontSize: 11, color: '#78716c', marginTop: 4 }}>Active ou masque le bandeau sur la boutique.</div>
                  </div>
                  <button type="button" role="switch" aria-checked={hero.blackfriday_active === '1'}
                    onClick={() => setH('blackfriday_active', hero.blackfriday_active === '1' ? '0' : '1')}
                    className={'toggle' + (hero.blackfriday_active === '1' ? ' on' : '')}
                    style={{ minWidth: 40 }} />
                </div>
                <F label="Message défilant">
                  <input className="form-input" value={hero.blackfriday_message || ''} onChange={e => setH('blackfriday_message', e.target.value)}
                    placeholder="BLACK FRIDAY · OFFRES EXCEPTIONNELLES · PROFITEZ-EN MAINTENANT" />
                </F>
                <F label="Remise maximale affichée (%)" hint="Laisser vide pour ne pas afficher de remise">
                  <input className="form-input" type="number" min="0" max="99" value={hero.blackfriday_percent || ''}
                    onChange={e => setH('blackfriday_percent', e.target.value)} placeholder="50" />
                </F>
                <div style={{ background: '#0a0908', color: '#d9b86f', padding: '13px 16px', overflow: 'hidden', whiteSpace: 'nowrap', marginBottom: 16 }}>
                  <span style={{ fontSize: 12, letterSpacing: '.08em', fontWeight: 600 }}>
                    {(hero.blackfriday_message || 'BLACK FRIDAY · OFFRES EXCEPTIONNELLES') + ' ✦ ' + (hero.blackfriday_percent ? `JUSQU'À -${hero.blackfriday_percent}% ✦ ` : '')}
                  </span>
                </div>
                <button className="btn-primary" onClick={saveBlackFriday} disabled={heroSaving}>
                  {heroSaving ? 'Sauvegarde…' : 'Enregistrer le bandeau'}
                </button>
                <div style={{ fontSize: 11, color: '#78716c', marginTop: 10, lineHeight: 1.6 }}>
                  Mode test sans modification du backend : le réglage est conservé dans ce navigateur. Il ne sera pas automatiquement partagé avec les autres visiteurs.
                </div>
              </div>
            </>
          )}
        </Sec>

        {/* ── MOT DE PASSE ── */}
        <Sec title="Sécurité — Mot de passe admin">
          <F label="Mot de passe actuel"><input className="form-input" type="password" placeholder="••••••••" value={pwForm.currentPassword} onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))} /></F>
          <F label="Nouveau mot de passe"><input className="form-input" type="password" placeholder="••••••••" value={pwForm.newPassword} onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))} /></F>
          <F label="Confirmer le nouveau mot de passe"><input className="form-input" type="password" placeholder="••••••••" value={pwForm.confirm} onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))} /></F>
          <button className="btn-primary btn-sm" onClick={handlePwChange} disabled={pwSaving}>{pwSaving ? 'Mise à jour…' : 'Changer le mot de passe'}</button>
        </Sec>
      </div>
    </div>
  );
}