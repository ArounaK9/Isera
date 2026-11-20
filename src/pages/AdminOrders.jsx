import { useState, useEffect } from 'react';
import { ordersApi } from '../api';
import toast from 'react-hot-toast';

const STATUSES = [
  { value: '', label: 'Tous les statuts' },
  { value: 'pending', label: 'En attente' },
  { value: 'confirmed', label: 'Confirmée' },
  { value: 'shipped', label: 'Expédiée' },
  { value: 'delivered', label: 'Livrée' },
  { value: 'cancelled', label: 'Annulée' },
];
const STATUS_COLORS = { pending: '#c2410c', confirmed: '#9a7b4f', shipped: '#b8955e', delivered: 'var(--green)', cancelled: 'var(--red)' };
const STATUS_LABELS = { pending: 'En attente', confirmed: 'Confirmée', shipped: 'Expédiée', delivered: 'Livrée', cancelled: 'Annulée' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);

  const fetchOrders = async (status) => {
    setLoading(true);
    try {
      const params = {};
      if (status) params.status = status;
      const r = await ordersApi.list(params);
      setOrders(r.data.orders);
      setTotal(r.data.total);
    } catch { toast.error('Erreur de chargement'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(statusFilter); }, [statusFilter]);

  const updateStatus = async (id, status) => {
    try {
      await ordersApi.updateStatus(id, status);
      toast.success('Statut mis à jour');
      fetchOrders(statusFilter);
      if (selected?.id === id) setSelected(o => ({ ...o, status }));
    } catch { toast.error('Erreur'); }
  };

  return (
    <div>
      <div style={{ padding: '16px 32px', borderBottom: '1px solid #e8e5e0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff' }}>
        <div style={{ fontSize: 18, fontWeight: 400, color: '#1c1917' }}>Commandes</div>
        <div style={{ fontSize: 13, color: '#a8a29e' }}>{total} commande{total > 1 ? 's' : ''}</div>
      </div>

      <div style={{ padding: 32, background: '#f4f3f0' }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          {STATUSES.map(s => (
            <button key={s.value} onClick={() => setStatusFilter(s.value)}
              style={{ padding: '8px 16px', fontSize: 11, letterSpacing: '0.1em', border: '1px solid', cursor: 'pointer', fontFamily: 'Inter,sans-serif', transition: 'all 0.2s',
                borderColor: statusFilter === s.value ? '#9a7b4f' : '#d0cdc6',
                background: statusFilter === s.value ? 'rgba(154,123,79,0.1)' : 'transparent',
                color: statusFilter === s.value ? '#9a7b4f' : '#44403c',
              }}>
              {s.label}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          {loading ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#a8a29e' }}>Chargement…</div>
          ) : orders.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center', color: '#a8a29e' }}>Aucune commande</div>
          ) : (
            <table>
              <thead>
                <tr><th>Commande</th><th>Date</th><th>Client</th><th>Produits</th><th>Total</th><th>Statut</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(o)}>
                    <td style={{ color: '#9a7b4f' }}>{o.order_number}</td>
                    <td style={{ color: '#a8a29e' }}>{new Date(o.created_at).toLocaleDateString('fr-FR')}</td>
                    <td>
                      <div style={{ fontSize: 13, color: '#1c1917' }}>{o.customer_name}</div>
                      <div style={{ fontSize: 11, color: '#a8a29e' }}>{o.customer_email}</div>
                    </td>
                    <td style={{ color: '#44403c' }}>{Array.isArray(o.items) ? o.items.length : 0} article{o.items?.length > 1 ? 's' : ''}</td>
                    <td style={{ fontWeight: 400 }}>{o.total?.toLocaleString('fr-FR')} €</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: STATUS_COLORS[o.status] || '#78716c', flexShrink: 0 }} />
                        <span style={{ fontSize: 12 }}>{STATUS_LABELS[o.status] || o.status}</span>
                      </div>
                    </td>
                    <td onClick={e => e.stopPropagation()}>
                      <select className="form-select" style={{ width: 140, padding: '6px 30px 6px 10px', fontSize: 11 }}
                        value={o.status} onChange={e => updateStatus(o.id, e.target.value)}>
                        <option value="pending">En attente</option>
                        <option value="confirmed">Confirmée</option>
                        <option value="shipped">Expédiée</option>
                        <option value="delivered">Livrée</option>
                        <option value="cancelled">Annulée</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Order detail modal */}
      {selected && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(6,6,8,0.85)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}
          onClick={() => setSelected(null)}>
          <div style={{ background: '#f4f3f0', border: '1px solid #d0cdc6', width: 540, maxHeight: '85vh', overflow: 'auto' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e8e5e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 15, color: '#9a7b4f' }}>{selected.order_number}</div>
                <div style={{ fontSize: 11, color: '#a8a29e', marginTop: 2 }}>{new Date(selected.created_at).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <button style={{ background: 'none', border: 'none', color: '#a8a29e', cursor: 'pointer', fontSize: 18 }} onClick={() => setSelected(null)}>✕</button>
            </div>
            <div style={{ padding: 24 }}>
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 11, letterSpacing: '0.2em', color: '#a8a29e', textTransform: 'uppercase', marginBottom: 12 }}>Client</div>
                <div style={{ fontSize: 14, color: '#1c1917' }}>{selected.customer_name}</div>
                <div style={{ fontSize: 13, color: '#a8a29e' }}>{selected.customer_email}</div>
                {selected.customer_phone && <div style={{ fontSize: 13, color: '#a8a29e' }}>{selected.customer_phone}</div>}
                {selected.address && <div style={{ fontSize: 13, color: '#a8a29e', marginTop: 6 }}>{selected.address}, {selected.postal_code} {selected.city}</div>}
              </div>

              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 11, letterSpacing: '0.2em', color: '#a8a29e', textTransform: 'uppercase', marginBottom: 12 }}>Articles</div>
                {(Array.isArray(selected.items) ? selected.items : []).map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #e8e5e0' }}>
                    <div>
                      <div style={{ fontSize: 13, color: '#1c1917' }}>{item.name || item.product?.name || 'Article'}</div>
                      {item.variant && <div style={{ fontSize: 11, color: '#a8a29e' }}>{JSON.stringify(item.variant)}</div>}
                    </div>
                    <span style={{ fontSize: 13, color: '#9a7b4f' }}>{((item.price || item.product?.price || 0) * (item.qty || 1)).toLocaleString('fr-FR')} €</span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 16, borderTop: '1px solid #d0cdc6' }}>
                <div>
                  <div style={{ fontSize: 12, letterSpacing: '0.15em', color: '#44403c', textTransform: 'uppercase' }}>Total</div>
                  <div style={{ fontSize: 11, color: '#a8a29e' }}>Paiement : {selected.payment_method || 'carte'}</div>
                </div>
                <div style={{ fontSize: 24, fontWeight: 200 }}>{selected.total?.toLocaleString('fr-FR')} €</div>
              </div>

              <div style={{ marginTop: 20 }}>
                <div style={{ fontSize: 11, letterSpacing: '0.2em', color: '#a8a29e', textTransform: 'uppercase', marginBottom: 10 }}>Changer le statut</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['pending','confirmed','shipped','delivered','cancelled'].map(s => (
                    <button key={s} onClick={() => updateStatus(selected.id, s)}
                      style={{ padding: '8px 14px', fontSize: 11, border: '1px solid', cursor: 'pointer', fontFamily: 'Inter,sans-serif', transition: 'all 0.2s',
                        borderColor: selected.status === s ? STATUS_COLORS[s] : '#d0cdc6',
                        background: selected.status === s ? `${STATUS_COLORS[s]}20` : 'transparent',
                        color: selected.status === s ? STATUS_COLORS[s] : '#44403c',
                      }}>
                      {STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}