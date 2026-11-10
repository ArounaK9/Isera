import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { productsApi, categoriesApi } from '../api';
import AdminShell, { Modal, T, Icon } from '../components/AdminShell';
import toast from 'react-hot-toast';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const navigate = useNavigate();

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

  const handleDelete = async () => {
    if (!deleteId) return;
    try { await productsApi.delete(deleteId); toast.success('Produit supprimé'); setDeleteId(null); fetchProducts(); }
    catch (e) { toast.error(e.response?.data?.error || 'Erreur'); }
  };

  const toggleStatus = async (id, current) => {
    const next = current === 'active' ? 'draft' : 'active';
    try { await productsApi.updateStatus(id, next); toast.success(next === 'active' ? 'Produit activé' : 'Produit mis en brouillon'); fetchProducts(); }
    catch { toast.error('Erreur'); }
  };

  const exportCSV = () => {
    const rows = [['ID', 'Nom', 'Marque', 'Prix', 'Stock', 'Catégorie', 'Statut'], ...products.map(p => [p.id, `"${p.name}"`, p.brand, p.price, p.stock, p.category_name || '', p.status])];
    const a = document.createElement('a');
    a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(rows.map(r => r.join(',')).join('\n'));
    a.download = 'maisonkay-produits.csv';
    a.click();
    toast.success('Export CSV téléchargé');
  };

  return (
    <AdminShell title="Produits" subtitle={`${products.length} produit${products.length > 1 ? 's' : ''}`}
      actions={<>
        <button className="btn-ghost" onClick={exportCSV}>Exporter CSV</button>
        <button className="btn-primary" onClick={() => navigate('/admin/products/new')}><Icon name="plus" size={16} /> Nouveau produit</button>
      </>}>
      <div className="table-wrap">
        <div style={{ padding: '14px 18px', borderBottom: `1px solid ${T.border}`, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input className="form-input" style={{ flex: 1, minWidth: 180 }} placeholder="Rechercher nom, marque, référence…" value={search} onChange={e => setSearch(e.target.value)} />
          <select className="form-select" style={{ width: 180 }} value={catFilter} onChange={e => setCatFilter(e.target.value)}>
            <option value="">Toutes catégories</option>
            {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <select className="form-select" style={{ width: 150 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="">Tous statuts</option><option value="active">Actif</option><option value="draft">Brouillon</option>
          </select>
        </div>

        {loading ? <div style={{ padding: 48, textAlign: 'center', color: T.sub }}>Chargement…</div>
        : products.length === 0 ? (
          <div style={{ padding: 48, textAlign: 'center', color: T.sub }}>
            <div style={{ marginBottom: 16 }}>Aucun produit trouvé</div>
            <button className="btn-primary" onClick={() => navigate('/admin/products/new')}>Créer un produit</button>
          </div>
        ) : (
          <table>
            <thead><tr><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Statut</th><th>Actions</th></tr></thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ width: 46, height: 46, borderRadius: 12, background: T.glassStrong, overflow: 'hidden', flexShrink: 0, display: 'grid', placeItems: 'center', color: T.sub }}>
                        {p.images?.[0] ? <img src={p.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '◎'}
                      </div>
                      <div>
                        <div>{p.name}</div>
                        <div style={{ fontSize: 12, color: T.sub }}>{p.brand}{p.reference ? ` · ${p.reference}` : ''}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: T.sub }}>{p.category_name || '—'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {p.price?.toLocaleString('fr-FR')} XOF
                    {p.price_old && <span style={{ fontSize: 12, color: T.sub, textDecoration: 'line-through', marginLeft: 8 }}>{p.price_old.toLocaleString('fr-FR')}</span>}
                  </td>
                  <td style={{ color: p.stock <= 1 ? T.danger : p.stock <= 3 ? T.warn : T.text, whiteSpace: 'nowrap' }}>{p.stock} unité{p.stock > 1 ? 's' : ''}</td>
                  <td><span className={`badge ${p.status === 'active' ? 'badge-active' : 'badge-draft'}`}>{p.status === 'active' ? 'Actif' : 'Brouillon'}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn-ghost btn-sm" onClick={() => navigate(`/admin/products/${p.id}/edit`)}>Éditer</button>
                      <button className="btn-ghost btn-sm" onClick={() => toggleStatus(p.id, p.status)}>{p.status === 'active' ? 'Désactiver' : 'Activer'}</button>
                      <button className="btn-danger btn-sm" onClick={() => setDeleteId(p.id)}>Suppr.</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {deleteId && (
        <Modal title="Confirmer la suppression" onClose={() => setDeleteId(null)} width={440}
          footer={<><button className="btn-ghost" onClick={() => setDeleteId(null)}>Annuler</button><button className="btn-danger" onClick={handleDelete}>Supprimer définitivement</button></>}>
          <p style={{ margin: 0, color: T.sub, lineHeight: 1.6 }}>Voulez-vous vraiment supprimer ce produit ? Ses images seront aussi supprimées. Cette action est irréversible.</p>
        </Modal>
      )}
    </AdminShell>
  );
}