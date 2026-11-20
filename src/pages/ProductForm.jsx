import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productsApi, categoriesApi } from '../api';
import toast from 'react-hot-toast';

// ── Composants définis HORS du composant principal ──────────────
// (sinon React les recrée à chaque rendu → perte de focus à chaque frappe)

function Field({ label, children, span2 }) {
  return (
    <div style={{ marginBottom: 16, gridColumn: span2 ? 'span 2' : 'span 1' }}>
      <label style={{ fontSize: 10, letterSpacing: '0.2em', color: '#78716c', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>{label}</label>
      {children}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e8e5e0', padding: 28, marginBottom: 20 }}>
      <div style={{ fontSize: 11, letterSpacing: '0.22em', color: '#78716c', textTransform: 'uppercase', marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid #e8e5e0', fontWeight: 500 }}>{title}</div>
      {children}
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
      <div className={`toggle ${checked ? 'on' : ''}`} onClick={() => onChange(!checked)} />
      <span style={{ fontSize: 13, color: '#44403c' }}>{label}</span>
    </div>
  );
}

function SpecRow({ spec, index, onChange, onRemove }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
      <input
        className="form-input"
        style={{ flex: 1 }}
        placeholder="Caractéristique (ex: Mouvement)"
        value={spec.key}
        onChange={e => onChange(index, 'key', e.target.value)}
      />
      <input
        className="form-input"
        style={{ flex: 2 }}
        placeholder="Valeur (ex: Automatique · 72h)"
        value={spec.value}
        onChange={e => onChange(index, 'value', e.target.value)}
      />
      <button onClick={() => onRemove(index)}
        style={{ background: 'none', border: 'none', color: '#a8a29e', cursor: 'pointer', fontSize: 18, padding: '0 8px', transition: 'color 0.2s', lineHeight: 1 }}
        onMouseOver={e => e.target.style.color = '#b91c1c'}
        onMouseOut={e => e.target.style.color = '#a8a29e'}>✕</button>
    </div>
  );
}

function VariantRow({ variant, index, onChange, onRemove }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
      <input
        className="form-input"
        style={{ flex: 1 }}
        placeholder="Nom (ex: Bracelet)"
        value={variant.name}
        onChange={e => onChange(index, 'name', e.target.value)}
      />
      <input
        className="form-input"
        style={{ flex: 2 }}
        placeholder="Options séparées par virgule (ex: Titane, Cuir)"
        value={variant.options}
        onChange={e => onChange(index, 'options', e.target.value)}
      />
      <button onClick={() => onRemove(index)}
        style={{ background: 'none', border: 'none', color: '#a8a29e', cursor: 'pointer', fontSize: 18, padding: '0 8px', transition: 'color 0.2s', lineHeight: 1 }}
        onMouseOver={e => e.target.style.color = '#b91c1c'}
        onMouseOut={e => e.target.style.color = '#a8a29e'}>✕</button>
    </div>
  );
}

// ── Composant principal ─────────────────────────────────────────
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
    featured: false, limited: false, promotion: false, is_new: false,
  });

  const [specs, setSpecs] = useState([{ key: '', value: '' }]);
  const [variants, setVariants] = useState([{ name: '', options: '' }]);

  useEffect(() => {
    categoriesApi.list().then(r => setCategories(r.data)).catch(() => { });
    if (isEdit) {
      setLoading(true);
      productsApi.get(id).then(r => {
        const p = r.data;
        setForm({
          name: p.name || '',
          brand: p.brand || '',
          reference: p.reference || '',
          description: p.description || '',
          description_long: p.description_long || '',
          price: p.price || '',
          price_old: p.price_old || '',
          stock: p.stock ?? '',
          stock_alert: p.stock_alert ?? '3',
          category_id: p.category_id || '',
          type: p.type || '',
          genre: p.genre || '',
          tags: Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags || ''),
          badge: p.badge || '',
          status: p.status || 'draft',
          featured: !!p.featured,
          limited: !!p.limited,
          promotion: !!p.promotion,
          is_new: !!p.is_new,
        });
        if (p.specs?.length) setSpecs(p.specs);
        if (p.variants?.length) setVariants(p.variants.map(v => ({ name: v.name, options: v.options.join(', ') })));
        if (p.images?.length) setExistingImages(p.images);
      }).catch(() => toast.error('Produit introuvable'))
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  // ── Handlers stables avec useCallback ──────────────────────────
  const setField = useCallback((k, v) => setForm(f => ({ ...f, [k]: v })), []);

  const updateSpec = useCallback((i, k, v) => setSpecs(s => s.map((sp, idx) => idx === i ? { ...sp, [k]: v } : sp)), []);
  const removeSpec = useCallback((i) => setSpecs(s => s.filter((_, idx) => idx !== i)), []);
  const addSpec = useCallback(() => setSpecs(s => [...s, { key: '', value: '' }]), []);

  const updateVariant = useCallback((i, k, v) => setVariants(vs => vs.map((vr, idx) => idx === i ? { ...vr, [k]: v } : vr)), []);
  const removeVariant = useCallback((i) => setVariants(vs => vs.filter((_, idx) => idx !== i)), []);
  const addVariant = useCallback(() => setVariants(vs => [...vs, { name: '', options: '' }]), []);

  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    setNewImages(prev => [...prev, ...files]);
    files.forEach(f => {
      const reader = new FileReader();
      reader.onload = ev => setPreviews(prev => [...prev, ev.target.result]);
      reader.readAsDataURL(f);
    });
  };

  const removeNewImage = (i) => { setNewImages(p => p.filter((_, idx) => idx !== i)); setPreviews(p => p.filter((_, idx) => idx !== i)); };
  const removeExistingImage = (url) => setExistingImages(prev => prev.filter(u => u !== url));

  const handleSave = async (publishStatus) => {
    if (!form.name || !form.brand || !form.price) { toast.error('Nom, marque et prix sont requis'); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries({ ...form, status: publishStatus || form.status }).forEach(([k, v]) => fd.append(k, v));
      fd.append('specs', JSON.stringify(specs.filter(s => s.key)));
      fd.append('variants', JSON.stringify(variants.filter(v => v.name).map(v => ({ name: v.name, options: v.options.split(',').map(o => o.trim()).filter(Boolean) }))));
      fd.append('existing_images', JSON.stringify(existingImages));
      newImages.forEach(f => fd.append('images', f));
      if (isEdit) { await productsApi.update(id, fd); toast.success('Produit mis à jour'); }
      else { await productsApi.create(fd); toast.success('Produit créé et publié'); }
      navigate('/admin/products');
    } catch (e) { toast.error(e.response?.data?.error || 'Erreur lors de la sauvegarde'); }
    finally { setSaving(false); }
  };

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div className="loader-ring" />
    </div>
  );

  return (
    <div style={{ background: '#f4f3f0', minHeight: '100vh' }}>
      {/* Topbar */}
      <div style={{ padding: '16px 32px', borderBottom: '1px solid #e8e5e0', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="btn-ghost btn-sm" onClick={() => navigate('/admin/products')}>← Retour</button>
          <span style={{ fontSize: 17, fontWeight: 400, color: '#1c1917' }}>{isEdit ? 'Modifier le produit' : 'Nouveau produit'}</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-ghost btn-sm" onClick={() => handleSave('draft')} disabled={saving}>Brouillon</button>
          <button className="btn-primary btn-sm" onClick={() => handleSave('active')} disabled={saving}>
            {saving ? 'Enregistrement…' : isEdit ? 'Mettre à jour →' : 'Publier →'}
          </button>
        </div>
      </div>

      <div style={{ padding: 32 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, maxWidth: 1200 }}>

          {/* ── COLONNE GAUCHE ── */}
          <div>
            <Section title="Informations générales">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <Field label="Nom du produit *" span2>
                  <input className="form-input" placeholder="Ex: Montre Apex Titanium" value={form.name} onChange={e => setField('name', e.target.value)} />
                </Field>
                <Field label="Marque *">
                  <input className="form-input" placeholder="Ex: Maison Kay" value={form.brand} onChange={e => setField('brand', e.target.value)} />
                </Field>
                <Field label="Référence">
                  <input className="form-input" placeholder="Ex: MK-2025-001" value={form.reference} onChange={e => setField('reference', e.target.value)} />
                </Field>
                <Field label="Description courte" span2>
                  <textarea className="form-textarea" style={{ minHeight: 70 }} placeholder="Une phrase de présentation…" value={form.description} onChange={e => setField('description', e.target.value)} />
                </Field>
                <Field label="Description longue" span2>
                  <textarea className="form-textarea" style={{ minHeight: 120 }} placeholder="Histoire, savoir-faire, matériaux…" value={form.description_long} onChange={e => setField('description_long', e.target.value)} />
                </Field>
              </div>
            </Section>

            <Section title="Spécifications techniques">
              {specs.map((sp, i) => (
                <SpecRow key={i} spec={sp} index={i} onChange={updateSpec} onRemove={removeSpec} />
              ))}
              <button className="btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={addSpec}>+ Ajouter une spécification</button>
            </Section>

            <Section title="Variantes (bracelet, cadran…)">
              {variants.map((v, i) => (
                <VariantRow key={i} variant={v} index={i} onChange={updateVariant} onRemove={removeVariant} />
              ))}
              <button className="btn-ghost btn-sm" style={{ marginTop: 8 }} onClick={addVariant}>+ Ajouter une variante</button>
            </Section>
          </div>

          {/* ── COLONNE DROITE ── */}
          <div>
            <Section title="Photos">
              <div className="upload-zone">
                <input type="file" accept="image/*" multiple onChange={handleFiles} />
                <div style={{ fontSize: 24, color: '#a8a29e', marginBottom: 8 }}>⬆</div>
                <div style={{ fontSize: 13, color: '#78716c' }}>Déposer les photos ici</div>
                <div style={{ fontSize: 11, color: '#a8a29e', marginTop: 4 }}>PNG, JPG, WEBP · Max 10Mo</div>
              </div>
              {(existingImages.length > 0 || previews.length > 0) && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  {existingImages.map(url => (
                    <div key={url} style={{ width: 64, height: 64, position: 'relative', flexShrink: 0 }}>
                      <img src={url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', border: '1px solid #e8e5e0' }} />
                      <button onClick={() => removeExistingImage(url)} style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, background: '#b91c1c', color: '#fff', border: 'none', borderRadius: '50%', fontSize: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                    </div>
                  ))}
                  {previews.map((src, i) => (
                    <div key={i} style={{ width: 64, height: 64, position: 'relative', flexShrink: 0 }}>
                      <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', border: '1px solid #9a7b4f' }} />
                      <button onClick={() => removeNewImage(i)} style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, background: '#b91c1c', color: '#fff', border: 'none', borderRadius: '50%', fontSize: 10, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            <Section title="Prix & stock">
              <Field label="Prix de vente (€) *">
                <input className="form-input" type="number" placeholder="15900" value={form.price} onChange={e => setField('price', e.target.value)} />
              </Field>
              <Field label="Prix barré (€)">
                <input className="form-input" type="number" placeholder="Laisser vide si aucune promo" value={form.price_old} onChange={e => setField('price_old', e.target.value)} />
              </Field>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <Field label="Stock">
                  <input className="form-input" type="number" placeholder="10" value={form.stock} onChange={e => setField('stock', e.target.value)} />
                </Field>
                <Field label="Seuil alerte">
                  <input className="form-input" type="number" placeholder="3" value={form.stock_alert} onChange={e => setField('stock_alert', e.target.value)} />
                </Field>
              </div>
            </Section>

            <Section title="Organisation">
              <Field label="Catégorie *">
                <select className="form-select" value={form.category_id} onChange={e => setField('category_id', e.target.value)}>
                  <option value="">Sélectionner…</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Type">
                <select className="form-select" value={form.type} onChange={e => setField('type', e.target.value)}>
                  <option value="">Sélectionner…</option>
                  {['Sport', 'Habillée', 'Plongée', 'Chronographe', 'Édition limitée', 'GMT', 'T-Shirt', 'Polo', 'Chemise'].map(t => <option key={t}>{t}</option>)}
                </select>
              </Field>
              <Field label="Genre">
                <select className="form-select" value={form.genre} onChange={e => setField('genre', e.target.value)}>
                  <option value="">Sélectionner…</option>
                  <option value="Homme">Homme</option>
                  <option value="Femme">Femme</option>
                  <option value="Unisex">Unisex</option>
                </select>
              </Field>
              <Field label="Badge">
                <select className="form-select" value={form.badge} onChange={e => setField('badge', e.target.value)}>
                  <option value="">Aucun</option>
                  <option value="blackfriday">Black Friday</option>
                  <option value="new">Nouveau</option>
                  <option value="sale">Promo</option>
                  <option value="limited">Édition limitée</option>
                </select>
              </Field>
              <Field label="Tags (séparés par virgule)">
                <input className="form-input" placeholder="luxe, titanium, automatique" value={form.tags} onChange={e => setField('tags', e.target.value)} />
              </Field>
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid #e8e5e0' }}>
                <Toggle label="Black Friday" checked={form.badge === 'blackfriday'} onChange={v => setField('badge', v ? 'blackfriday' : '')} />
                <Toggle label="Afficher dans Nouveautés" checked={form.is_new} onChange={v => setField('is_new', v)} />
                <Toggle label="Produit actif (visible sur la boutique)" checked={form.status === 'active'} onChange={v => setField('status', v ? 'active' : 'draft')} />
                <Toggle label="Mettre en avant (best-seller)" checked={form.featured} onChange={v => setField('featured', v)} />
                <Toggle label="Édition limitée" checked={form.limited} onChange={v => setField('limited', v)} />
                <Toggle label="En promotion" checked={form.promotion} onChange={v => setField('promotion', v)} />
              </div>
            </Section>
          </div>
        </div>
      </div>
    </div>
  );
}