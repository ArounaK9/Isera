import { useState, useEffect } from 'react';
import { categoriesApi, customersApi, authApi, settingsApi } from '../api';
import AdminShell, { Panel, Field, Toggle, Modal, T, fmt, Icon } from '../components/AdminShell';
import toast from 'react-hot-toast';

const slugify = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ─── CATEGORIES ───
export function AdminCategories() {
  const [cats, setCats] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ name: '', slug: '', description: '' });
  const [saving, setSaving] = useState(false);

  const load = () => categoriesApi.list().then(r => setCats(Array.isArray(r.data) ? r.data : (r.data.categories || [])));
  useEffect(() => { load(); }, []);

  const create = async () => {
    if (!form.name || !form.slug) { toast.error('Nom et slug requis'); return; }
    setSaving(true);
    try { await categoriesApi.create(form); toast.success('Catégorie créée'); setModal(false); setForm({ name: '', slug: '', description: '' }); load(); }
    catch (e) { toast.error(e.response?.data?.error || 'Erreur'); }
    finally { setSaving(false); }
  };
  const remove = async id => {
    if (!window.confirm('Supprimer cette catégorie ?')) return;
    try { await categoriesApi.delete(id); toast.success('Catégorie supprimée'); load(); }
    catch (e) { toast.error(e.response?.data?.error || 'Erreur'); }
  };
  const toggle = async c => {
    try { await categoriesApi.update(c.id, { ...c, active: !c.active }); load(); } catch { toast.error('Erreur'); }
  };

  return (
    <AdminShell title="Catégories" subtitle={`${cats.length} catégorie${cats.length > 1 ? 's' : ''}`}
      actions={<button className="btn-primary" onClick={() => setModal(true)}><Icon name="plus" size={16} /> Nouvelle catégorie</button>}>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Nom</th><th>Adresse</th><th>Produits</th><th>Active</th><th>Actions</th></tr></thead>
          <tbody>
            {cats.map(c => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td style={{ color: T.sub }}>/{c.slug}</td>
                <td>{c.product_count || 0}</td>
                <td><div className={'toggle' + (c.active ? ' on' : '')} role="switch" aria-checked={!!c.active} aria-label={`Activer ${c.name}`} tabIndex={0} onClick={() => toggle(c)} onKeyDown={e => (e.key === ' ' || e.key === 'Enter') && (e.preventDefault(), toggle(c))} /></td>
                <td><button className="btn-danger btn-sm" onClick={() => remove(c.id)} disabled={c.product_count > 0} title={c.product_count > 0 ? 'Contient des produits' : ''}>Suppr.</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title="Nouvelle catégorie" onClose={() => setModal(false)} width={460}
          footer={<><button className="btn-ghost" onClick={() => setModal(false)}>Annuler</button><button className="btn-primary" onClick={create} disabled={saving}>{saving ? 'Création…' : 'Créer'}</button></>}>
          <Field label="Nom *"><input className="form-input" placeholder="Ex : Chronographes" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: slugify(e.target.value) }))} /></Field>
          <Field label="Adresse (slug) *"><input className="form-input" placeholder="chronographes" value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} /></Field>
          <Field label="Description"><textarea className="form-textarea" style={{ minHeight: 80 }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} /></Field>
        </Modal>
      )}
    </AdminShell>
  );
}

// ─── CUSTOMERS ───
export function AdminCustomers() {
  const [data, setData] = useState({ customers: [], total: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    customersApi.list(search ? { search } : {}).then(r => setData(r.data)).catch(() => toast.error('Erreur')).finally(() => setLoading(false));
  }, [search]);

  return (
    <AdminShell title="Clients" subtitle={`${data.total} client${data.total > 1 ? 's' : ''}`}>
      <div className="table-wrap">
        <div style={{ padding: '14px 18px', borderBottom: `1px solid ${T.border}` }}>
          <input className="form-input" style={{ maxWidth: 320 }} placeholder="Rechercher un client…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        {loading ? <div style={{ padding: 40, textAlign: 'center', color: T.sub }}>Chargement…</div> : (
          <table>
            <thead><tr><th>Client</th><th>Email</th><th>Commandes</th><th>Total dépensé</th><th>Membre depuis</th></tr></thead>
            <tbody>
              {data.customers.map(c => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td style={{ color: T.sub }}>{c.email}</td>
                  <td>{c.total_orders}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmt(c.total_spent)} XOF</td>
                  <td style={{ color: T.sub }}>{new Date(c.created_at).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })}</td>
                </tr>
              ))}
              {data.customers.length === 0 && <tr><td colSpan={5} style={{ textAlign: 'center', padding: 36, color: T.sub }}>Aucun client</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </AdminShell>
  );
}

// ─── SETTINGS ───
export function AdminSettings() {
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwSaving, setPwSaving] = useState(false);
  const [hero, setHero] = useState({ hero_eyebrow: '', hero_title: '', hero_subtitle: '', hero_desc: '', hero_cta: '', banner_text: '' });
  const [heroSaving, setHeroSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    settingsApi.get().then(r => { setHero(p => ({ ...p, ...r.data })); setLoaded(true); }).catch(() => setLoaded(true));
  }, []);
  const setH = (k, v) => setHero(p => ({ ...p, [k]: v }));

  const saveHero = async () => {
    setHeroSaving(true);
    try { await settingsApi.update(hero); toast.success("Page d'accueil mise à jour"); }
    catch { toast.error('Erreur lors de la sauvegarde'); }
    finally { setHeroSaving(false); }
  };
  const changePw = async () => {
    if (pw.newPassword !== pw.confirm) { toast.error('Les mots de passe ne correspondent pas'); return; }
    if (pw.newPassword.length < 6) { toast.error('Mot de passe trop court (6 caractères minimum)'); return; }
    setPwSaving(true);
    try { await authApi.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword }); toast.success('Mot de passe mis à jour'); setPw({ currentPassword: '', newPassword: '', confirm: '' }); }
    catch (e) { toast.error(e.response?.data?.error || 'Erreur'); }
    finally { setPwSaving(false); }
  };

  return (
    <AdminShell title="Paramètres" subtitle="Textes de la boutique et sécurité">
      <div style={{ maxWidth: 760 }}>
        <Panel title="Page d'accueil" hint="Les textes affichés en haut de la boutique">
          {!loaded ? <div style={{ display: 'grid', placeItems: 'center', padding: 24 }}><div className="loader-ring" /></div> : (
            <>
              <div style={{ background: 'rgba(10,20,40,.35)', border: `1px solid ${T.border}`, borderRadius: 16, padding: '20px 22px', marginBottom: 22 }}>
                <div style={{ fontSize: 12, color: T.sub, marginBottom: 12 }}>Aperçu</div>
                <div style={{ fontSize: 11, letterSpacing: '0.25em', color: '#d9bd86', textTransform: 'uppercase', marginBottom: 8 }}>{hero.hero_eyebrow || '—'}</div>
                <div style={{ fontSize: 26, fontWeight: 300, lineHeight: 1.15 }}>{hero.hero_title || '—'}<br /><em>{hero.hero_subtitle || '—'}</em></div>
                <div style={{ fontSize: 13, color: T.sub, marginTop: 10, maxWidth: 360, lineHeight: 1.6 }}>{hero.hero_desc || '—'}</div>
                <div style={{ marginTop: 14, display: 'inline-block', border: '1px solid rgba(255,255,255,.4)', padding: '8px 18px', fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase' }}>{hero.hero_cta || '—'}</div>
              </div>
              <div className="mk-2col">
                <Field label="Accroche (ligne dorée)"><input className="form-input" value={hero.hero_eyebrow} onChange={e => setH('hero_eyebrow', e.target.value)} placeholder="Nouvelle collection 2026" /></Field>
                <Field label="Titre principal"><input className="form-input" value={hero.hero_title} onChange={e => setH('hero_title', e.target.value)} placeholder="L'excellence" /></Field>
                <Field label="Sous-titre (italique)"><input className="form-input" value={hero.hero_subtitle} onChange={e => setH('hero_subtitle', e.target.value)} placeholder="à chaque instant" /></Field>
                <Field label="Texte du bouton"><input className="form-input" value={hero.hero_cta} onChange={e => setH('hero_cta', e.target.value)} placeholder="Découvrir la collection" /></Field>
              </div>
              <Field label="Description"><textarea className="form-textarea" style={{ minHeight: 80 }} value={hero.hero_desc} onChange={e => setH('hero_desc', e.target.value)} /></Field>
              <Field label="Barre d'annonce (tout en haut du site)" hint="Séparez les phrases par ·"><input className="form-input" value={hero.banner_text} onChange={e => setH('banner_text', e.target.value)} placeholder="Authenticité certifiée · Retours 30 jours" /></Field>
              <button className="btn-primary" onClick={saveHero} disabled={heroSaving}>{heroSaving ? 'Sauvegarde…' : "Enregistrer la page d'accueil"}</button>
            </>
          )}
        </Panel>

        <Panel title="Sécurité" hint="Mot de passe de l'administrateur">
          <Field label="Mot de passe actuel"><input className="form-input" type="password" autoComplete="current-password" value={pw.currentPassword} onChange={e => setPw(f => ({ ...f, currentPassword: e.target.value }))} /></Field>
          <div className="mk-2col">
            <Field label="Nouveau mot de passe"><input className="form-input" type="password" autoComplete="new-password" value={pw.newPassword} onChange={e => setPw(f => ({ ...f, newPassword: e.target.value }))} /></Field>
            <Field label="Confirmer"><input className="form-input" type="password" autoComplete="new-password" value={pw.confirm} onChange={e => setPw(f => ({ ...f, confirm: e.target.value }))} /></Field>
          </div>
          <button className="btn-primary" onClick={changePw} disabled={pwSaving}>{pwSaving ? 'Mise à jour…' : 'Changer le mot de passe'}</button>
        </Panel>
      </div>
    </AdminShell>
  );
}