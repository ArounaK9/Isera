import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsApi, categoriesApi } from '../api';
import WatchSVG from '../components/WatchSVG';
import toast from 'react-hot-toast';

const WATCH_COLORS = ['#4f8ef7','#7c5cfc','#4f8ef7','#c9a84c','#4f8ef7','#ef4444','#7c5cfc','#4f8ef7'];

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();

  const handleEdit = (id) => {
  sessionStorage.setItem('adminProductsScrollY', String(window.scrollY));
  navigate(`/admin/products/${id}/edit`);
};

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (catFilter) params.category = catFilter;
      if (statusFilter) params.status = statusFilter;
      const [pRes, cRes] = await Promise.all([productsApi.listAdmin(params), categoriesApi.list()]);
      setProducts(Array.isArray(pRes.data) ? pRes.data : (pRes.data.products || []));
      setCategories(Array.isArray(cRes.data) ? cRes.data : (cRes.data.categories || []));
    } catch { toast.error('Erreur de chargement'); }
    finally { setLoading(false); }
  }, [search, catFilter, statusFilter]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);
  useEffect(() => {
  if (loading) return;

  const savedScroll = sessionStorage.getItem('adminProductsScrollY');

  if (savedScroll !== null) {
    requestAnimationFrame(() => {
      window.scrollTo({
        top: Number(savedScroll),
        left: 0,
        behavior: 'instant'
      });

      sessionStorage.removeItem('adminProductsScrollY');
    });
  }
}, [loading]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await productsApi.delete(deleteId);
      toast.success('Produit supprimé');
      setDeleteId(null);
      fetchProducts();
    } catch (e) { toast.error(e.response?.data?.error || 'Erreur'); }
  };

  const toggleStatus = async (id, current) => {
    const next = current === 'active' ? 'draft' : 'active';
    try {
      await productsApi.updateStatus(id, next);
      toast.success(`Produit ${next === 'active' ? 'activé' : 'mis en brouillon'}`);
      fetchProducts();
    } catch { toast.error('Erreur'); }
  };

  const exportCSV = () => {
    const rows = [['ID','Nom','Marque','Prix','Stock','Catégorie','Statut'],
      ...products.map(p => [p.id, p.name, p.brand, p.price, p.stock, p.category_name || '', p.status])];
    const csv = rows.map(r => r.join(',')).join('\n');
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    a.download = 'maisonkay-produits.csv';
    a.click();
    toast.success('Export CSV téléchargé');
  };

  return (
    <div>
      {/* Topbar */}
      <div style={{ padding: '16px 32px', borderBottom: '1px solid #e8e5e0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff', gap: 16 }}>
        <div style={{ fontSize: 18, fontWeight: 400, color: '#1c1917' }}>Produits</div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-ghost btn-sm" onClick={exportCSV}>Exporter CSV</button>
          <button className="btn-primary btn-sm" onClick={() => navigate('/admin/products/new')}>+ Nouveau produit</button>
        </div>
      </div>

      <div style={{ padding: 32, background: '#f4f3f0' }}>
        <div className="table-wrap">
          {/* Filters */}
          <div style={{ padding: '14px 20px', borderBottom: '1px solid #e8e5e0', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, fontWeight: 500, minWidth: 80 }}>{products.length} produit{products.length > 1 ? 's' : ''}</span>
            <input className="form-input" style={{ flex: 1, minWidth: 180 }} type="text" placeholder="Rechercher nom, marque…" value={search}
              onChange={e => setSearch(e.target.value)} />
            <select className="form-select" style={{ width: 160 }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
              <option value="">Toutes catégories</option>
              {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>
            <select className="form-select" style={{ width: 140 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="">Tous statuts</option>
              <option value="active">Actif</option>
              <option value="draft">Brouillon</option>
            </select>
          </div>

          {loading ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#a8a29e' }}>Chargement…</div>
          ) : products.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#a8a29e' }}>
              <div style={{ fontSize: 32, marginBottom: 12 }}>◻</div>
              <div>Aucun produit trouvé</div>
              <button className="btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/admin/products/new')}>+ Créer un produit</button>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Catégorie</th>
                  <th>Prix</th>
                  <th>Stock</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 44, height: 44, background: '#fafaf9', border: '1px solid #e8e5e0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {p.images?.[0]
                            ? <img src={p.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <WatchSVG color={WATCH_COLORS[i % WATCH_COLORS.length]} size={32} />}
                        </div>
                        <div>
                          <div style={{ fontSize: 13, color: '#1c1917', fontWeight: 400 }}>{p.name}</div>
                          <div style={{ fontSize: 11, color: '#a8a29e' }}>{p.brand} {p.reference ? `· ${p.reference}` : ''}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {p.category_name && (
                        <span style={{ fontSize: 10, padding: '3px 10px', background: 'rgba(154,123,79,0.1)', color: '#9a7b4f', border: '1px solid rgba(79,142,247,0.3)', letterSpacing: '0.1em' }}>
                          {p.category_name}
                        </span>
                      )}
                    </td>
                    <td style={{ color: '#9a7b4f', fontSize: 14 }}>
                      {p.price?.toLocaleString('fr-FR')} XOF
                      {p.price_old && <span style={{ fontSize: 11, color: '#a8a29e', textDecoration: 'line-through', marginLeft: 6 }}>{p.price_old.toLocaleString('fr-FR')} XOF</span>}
                    </td>
                    <td style={{ color: p.stock <= 1 ? 'var(--red)' : p.stock <= 3 ? '#c2410c' : '#44403c' }}>
                      {p.stock} unité{p.stock > 1 ? 's' : ''}
                    </td>
                    <td>
                      <span className={`badge ${p.status === 'active' ? 'badge-active' : 'badge-draft'}`}>
                        {p.status === 'active' ? 'Actif' : 'Brouillon'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
  className="btn-ghost btn-sm"
  onClick={() => handleEdit(p.id)}
>
  Éditer
</button>
                        <button className="btn-ghost btn-sm" onClick={() => toggleStatus(p.id, p.status)}>
                          {p.status === 'active' ? 'Désactiver' : 'Activer'}
                        </button>
                        <button className="btn-danger btn-sm" onClick={() => setDeleteId(p.id)}>Suppr.</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Delete modal */}
      {deleteId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(6,6,8,0.85)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}>
          <div style={{ background: '#f4f3f0', border: '1px solid #d0cdc6', width: 420, padding: 0 }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e8e5e0', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 15 }}>Confirmer la suppression</span>
              <button style={{ background: 'none', border: 'none', color: '#a8a29e', cursor: 'pointer', fontSize: 18 }} onClick={() => setDeleteId(null)}>✕</button>
            </div>
            <div style={{ padding: 24 }}>
              <p style={{ color: '#44403c', fontSize: 14, lineHeight: 1.6 }}>Êtes-vous sûr de vouloir supprimer ce produit ? Les images associées seront également supprimées. Cette action est irréversible.</p>
            </div>
            <div style={{ padding: '16px 24px', borderTop: '1px solid #e8e5e0', display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn-ghost btn-sm" onClick={() => setDeleteId(null)}>Annuler</button>
              <button className="btn-danger btn-sm" onClick={handleDelete}>Supprimer définitivement</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}