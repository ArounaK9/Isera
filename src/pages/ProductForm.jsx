import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productsApi, categoriesApi } from '../api';
import AdminShell, { Panel, Field, Toggle, T, Icon } from '../components/AdminShell';
import toast from 'react-hot-toast';

// Définie hors du composant principal : évite la perte de focus à chaque frappe
function PairRow({ a, b, index, phA, phB, onChange, onRemove }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
      <input className="form-input" style={{ flex: 1 }} placeholder={phA} value={a} onChange={e => onChange(index, 0, e.target.value)} />
      <input className="form-input" style={{ flex: 2 }} placeholder={phB} value={b} onChange={e => onChange(index, 1, e.target.value)} />
      <button onClick={() => onRemove(index)} aria-label="Supprimer la ligne" style={{ background: 'none', border: 'none', color: T.sub, cursor: 'pointer', padding: '0 6px', display: 'grid', placeItems: 'center' }}><Icon name="close" size={16} /></button>
    </div>
  );
}

const BOOL_FIELDS = ['featured', 'limited', 'is_new'];

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newImages, setNewImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [form, setForm] = useState({
    name: '', brand: '', reference: '', description: '', description_long: '',
    price: '', price_old: '', stock: '', stock_alert: '3',
    category_id: '', type: '', genre: '', tags: '', badge: '', status: 'draft',
    featured: false, limited: false, is_new: false,
  });
  const [specs, setSpecs] = useState([{ key: '', value: '' }]);
  const [variants, setVariants] = useState([{ name: '', options: '' }]);

  useEffect(() => {
    categoriesApi.list().then(r => setCategories(Array.isArray(r.data) ? r.data : (r.data.categories || []))).catch(() => {});
    if (!isEdit) return;
    setLoading(true);
    productsApi.get(id).then(r => {
      const p = r.data;
      setForm({
        name: p.name || '', brand: p.brand || '', reference: p.reference || '', description: p.description || '', description_long: p.description_long || '',
        price: p.price || '', price_old: p.price_old || '', stock: p.stock ?? '', stock_alert: p.stock_alert ?? '3',
        category_id: p.category_id || '', type: p.type || '', genre: p.genre || '',
        tags: Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags || ''), badge: p.badge || '', status: p.status || 'draft',
        featured: !!p.featured, limited: !!p.limited, is_new: !!p.is_new,
      });
      if (p.specs?.length) setSpecs(p.specs);
      if (p.variants?.length) setVariants(p.variants.map(v => ({ name: v.name, options: v.options.join(', ') })));
      if (p.images?.length) setExistingImages(p.images);
    }).catch(() => toast.error('Produit introuvable')).finally(() => setLoading(false));
  }, [id, isEdit]);

  const setField = useCallback((k, v) => setForm(f => ({ ...f, [k]: v })), []);
  const updateSpec = useCallback((i, c, v) => setSpecs(s => s.map((x, n) => n === i ? { ...x, [c === 0 ? 'key' : 'value']: v } : x)), []);
  const removeSpec = useCallback(i => setSpecs(s => s.filter((_, n) => n !== i)), []);
  const updateVariant = useCallback((i, c, v) => setVariants(s => s.map((x, n) => n === i ? { ...x, [c === 0 ? 'name' : 'options']: v } : x)), []);
  const removeVariant = useCallback(i => setVariants(s => s.filter((_, n) => n !== i)), []);

  const handleFiles = e => {
    const files = Array.from(e.target.files);
    setNewImages(p => [...p, ...files]);
    files.forEach(f => { const r = new FileReader(); r.onload = ev => setPreviews(p => [...p, ev.target.result]); r.readAsDataURL(f); });
  };
  const removeNew = i => { setNewImages(p => p.filter((_, n) => n !== i)); setPreviews(p => p.filter((_, n) => n !== i)); };

  const handleSave = async publishStatus => {
    if (!form.name || !form.brand || !form.price) { toast.error('Nom, marque et prix sont requis'); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      // Les booléens : 'true' ou vide (FormData transforme false en "false", considéré comme vrai côté serveur)
      Object.entries({ ...form, status: publishStatus || form.status }).forEach(([k, v]) => fd.append(k, BOOL_FIELDS.includes(k) ? (v ? 'true' : '') : v));
      fd.append('specs', JSON.stringify(specs.filter(s => s.key)));
      fd.append('variants', JSON.stringify(variants.filter(v => v.name).map(v => ({ name: v.name, options: v.options.split(',').map(o => o.trim()).filter(Boolean) }))));
      fd.append('existing_images', JSON.stringify(existingImages));
      newImages.forEach(f => fd.append('images', f));
      if (isEdit) { await productsApi.update(id, fd); toast.success('Produit mis à jour'); }
      else { await productsApi.create(fd); toast.success('Produit créé'); }
      navigate('/admin/products');
    } catch (e) { toast.error(e.response?.data?.error || 'Erreur lors de la sauvegarde'); }
    finally { setSaving(false); }
  };

  const thumb = (src, key, onRemove, accent) => (
    <div key={key} style={{ width: 66, height: 66, position: 'relative', flexShrink: 0 }}>
      <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 12, border: `1px solid ${accent ? T.accent : T.border}` }} />
      <button onClick={onRemove} aria-label="Retirer la photo" style={{ position: 'absolute', top: -7, right: -7, width: 20, height: 20, background: '#ff6b6b', color: '#fff', border: 'none', borderRadius: '50%', cursor: 'pointer', display: 'grid', placeItems: 'center', padding: 0 }}><Icon name="close" size={12} /></button>
    </div>
  );

  const actions = (
    <>
      <button className="btn-ghost" onClick={() => navigate('/admin/products')}><Icon name="back" size={16} /> Retour</button>
      <button className="btn-ghost" onClick={() => handleSave('draft')} disabled={saving}>Brouillon</button>
      <button className="btn-primary" onClick={() => handleSave('active')} disabled={saving}>{saving ? 'Enregistrement…' : isEdit ? 'Mettre à jour' : 'Publier'}</button>
    </>
  );

  if (loading) return <AdminShell title="Modifier le produit"><div style={{ display: 'grid', placeItems: 'center', padding: 80 }}><div className="loader-ring" /></div></AdminShell>;

  return (
    <AdminShell title={isEdit ? 'Modifier le produit' : 'Nouveau produit'} actions={actions}>
      <div className="mk-form-grid">
        <div>
          <Panel title="Informations générales">
            <div className="mk-2col">
              <Field label="Nom du produit *" span2><input className="form-input" placeholder="Ex : Montre Apex Titanium" value={form.name} onChange={e => setField('name', e.target.value)} /></Field>
              <Field label="Marque *"><input className="form-input" placeholder="Ex : Citizen" value={form.brand} onChange={e => setField('brand', e.target.value)} /></Field>
              <Field label="Référence"><input className="form-input" placeholder="Ex : MK-2026-001" value={form.reference} onChange={e => setField('reference', e.target.value)} /></Field>
              <Field label="Description courte" span2><textarea className="form-textarea" style={{ minHeight: 70 }} placeholder="Une phrase de présentation…" value={form.description} onChange={e => setField('description', e.target.value)} /></Field>
              <Field label="Description longue" span2><textarea className="form-textarea" style={{ minHeight: 120 }} placeholder="Histoire, savoir-faire, matériaux…" value={form.description_long} onChange={e => setField('description_long', e.target.value)} /></Field>
            </div>
          </Panel>

          <Panel title="Spécifications techniques">
            {specs.map((s, i) => <PairRow key={i} index={i} a={s.key} b={s.value} phA="Caractéristique (ex : Mouvement)" phB="Valeur (ex : Automatique · 72 h)" onChange={updateSpec} onRemove={removeSpec} />)}
            <button className="btn-ghost btn-sm" style={{ marginTop: 6 }} onClick={() => setSpecs(s => [...s, { key: '', value: '' }])}><Icon name="plus" size={14} /> Ajouter une spécification</button>
          </Panel>

          <Panel title="Variantes" hint="Taille, bracelet, cadran… le client choisit avant d'ajouter au panier">
            {variants.map((v, i) => <PairRow key={i} index={i} a={v.name} b={v.options} phA="Nom (ex : Taille)" phB="Options séparées par des virgules (ex : S, M, L, XL)" onChange={updateVariant} onRemove={removeVariant} />)}
            <button className="btn-ghost btn-sm" style={{ marginTop: 6 }} onClick={() => setVariants(s => [...s, { name: '', options: '' }])}><Icon name="plus" size={14} /> Ajouter une variante</button>
          </Panel>
        </div>

        <div>
          <Panel title="Photos">
            <div className="upload-zone">
              <input type="file" accept="image/*" multiple onChange={handleFiles} aria-label="Ajouter des photos" />
              <div style={{ fontSize: 14, color: T.text }}>Déposer ou choisir des photos</div>
              <div style={{ fontSize: 12, marginTop: 4 }}>PNG, JPG, WEBP · 10 Mo maximum</div>
            </div>
            {(existingImages.length > 0 || previews.length > 0) && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
                {existingImages.map(u => thumb(u, u, () => setExistingImages(p => p.filter(x => x !== u))))}
                {previews.map((s, i) => thumb(s, 'n' + i, () => removeNew(i), true))}
              </div>
            )}
          </Panel>

          <Panel title="Prix et stock">
            <Field label="Prix de vente (XOF) *"><input className="form-input" type="number" placeholder="85000" value={form.price} onChange={e => setField('price', e.target.value)} /></Field>
            <Field label="Prix barré (XOF)" hint="Vide = pas de promo"><input className="form-input" type="number" value={form.price_old} onChange={e => setField('price_old', e.target.value)} /></Field>
            <div className="mk-2col">
              <Field label="Stock"><input className="form-input" type="number" placeholder="10" value={form.stock} onChange={e => setField('stock', e.target.value)} /></Field>
              <Field label="Seuil d'alerte"><input className="form-input" type="number" placeholder="3" value={form.stock_alert} onChange={e => setField('stock_alert', e.target.value)} /></Field>
            </div>
          </Panel>

          <Panel title="Organisation">
            <Field label="Catégorie *">
              <select className="form-select" value={form.category_id} onChange={e => setField('category_id', e.target.value)}>
                <option value="">Sélectionner…</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Type">
              <select className="form-select" value={form.type} onChange={e => setField('type', e.target.value)}>
                <option value="">Sélectionner…</option>{['Sport', 'Habillée', 'Plongée', 'Chronographe', 'Édition limitée', 'GMT', 'T-Shirt', 'Polo', 'Chemise'].map(t => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Genre">
              <select className="form-select" value={form.genre} onChange={e => setField('genre', e.target.value)}>
                <option value="">Sélectionner…</option><option value="Homme">Homme</option><option value="Femme">Femme</option><option value="Unisex">Unisex (Homme et Femme)</option>
              </select>
            </Field>
            <Field label="Badge">
              <select className="form-select" value={form.badge} onChange={e => setField('badge', e.target.value)}>
                <option value="">Aucun</option><option value="new">Nouveau</option><option value="sale">Promo</option><option value="limited">Édition limitée</option>
              </select>
            </Field>
            <Field label="Tags" hint="séparés par des virgules"><input className="form-input" placeholder="luxe, titane, automatique" value={form.tags} onChange={e => setField('tags', e.target.value)} /></Field>

            <div style={{ marginTop: 18, paddingTop: 18, borderTop: `1px solid ${T.border}` }}>
              <Toggle label="Produit actif (visible sur la boutique)" checked={form.status === 'active'} onChange={v => setField('status', v ? 'active' : 'draft')} />
              <Toggle label="Afficher dans Nouveautés" checked={form.is_new} onChange={v => setField('is_new', v)} />
              <Toggle label="Mettre en avant (best-seller)" checked={form.featured} onChange={v => setField('featured', v)} />
              <Toggle label="Édition limitée" checked={form.limited} onChange={v => setField('limited', v)} />
              <Toggle label="En promotion" checked={form.badge === 'sale'} onChange={v => setField('badge', v ? 'sale' : '')} />
            </div>
          </Panel>
        </div>
      </div>
    </AdminShell>
  );
}