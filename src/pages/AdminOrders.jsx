import { useState, useEffect } from 'react';
import { ordersApi } from '../api';
import AdminShell, { Modal, T, fmt } from '../components/AdminShell';
import toast from 'react-hot-toast';

const STATUSES = [
  { value: '', label: 'Toutes' }, { value: 'pending', label: 'En attente' }, { value: 'confirmed', label: 'Confirmées' },
  { value: 'shipped', label: 'Expédiées' }, { value: 'delivered', label: 'Livrées' }, { value: 'cancelled', label: 'Annulées' },
];
const COLORS = { pending: T.warn, confirmed: '#8fd0ff', shipped: '#c3b1ff', delivered: T.accent, cancelled: T.danger };
const LABELS = { pending: 'En attente', confirmed: 'Confirmée', shipped: 'Expédiée', delivered: 'Livrée', cancelled: 'Annulée' };

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);

  const fetchOrders = async status => {
    setLoading(true);
    try {
      const r = await ordersApi.list(status ? { status } : {});
      setOrders(r.data.orders); setTotal(r.data.total);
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

  const Dot = ({ s }) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      <span style={{ width: 7, height: 7, borderRadius: '50%', background: COLORS[s] || T.sub }} />{LABELS[s] || s}
    </span>
  );

  return (
    <AdminShell title="Commandes" subtitle={`${total} commande${total > 1 ? 's' : ''}`}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        {STATUSES.map(s => <button key={s.value} className={'mk-chip' + (statusFilter === s.value ? ' on' : '')} onClick={() => setStatusFilter(s.value)}>{s.label}</button>)}
      </div>

      <div className="table-wrap">
        {loading ? <div style={{ padding: 48, textAlign: 'center', color: T.sub }}>Chargement…</div>
        : orders.length === 0 ? <div style={{ padding: 48, textAlign: 'center', color: T.sub }}>Aucune commande</div>
        : (
          <table>
            <thead><tr><th>Commande</th><th>Date</th><th>Client</th><th>Articles</th><th>Total</th><th>Statut</th><th>Changer</th></tr></thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => setSelected(o)}>
                  <td>{o.order_number}</td>
                  <td style={{ color: T.sub }}>{new Date(o.created_at).toLocaleDateString('fr-FR')}</td>
                  <td><div>{o.customer_name}</div><div style={{ fontSize: 12, color: T.sub }}>{o.customer_email}</div></td>
                  <td style={{ color: T.sub }}>{Array.isArray(o.items) ? o.items.length : 0}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmt(o.total)} XOF</td>
                  <td><Dot s={o.status} /></td>
                  <td onClick={e => e.stopPropagation()}>
                    <select className="form-select" style={{ width: 140, padding: '7px 10px', fontSize: 13 }} value={o.status} onChange={e => updateStatus(o.id, e.target.value)}>
                      {Object.entries(LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <Modal title={`Commande ${selected.order_number}`} onClose={() => setSelected(null)} width={560}>
          <div style={{ fontSize: 13, color: T.sub, marginBottom: 20 }}>{new Date(selected.created_at).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>

          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 13, color: T.sub, marginBottom: 8 }}>Client</div>
            <div>{selected.customer_name}</div>
            <div style={{ color: T.sub }}>{selected.customer_email}</div>
            {selected.customer_phone && <div style={{ color: T.sub }}>{selected.customer_phone}</div>}
            {selected.address && <div style={{ color: T.sub, marginTop: 6 }}>{selected.address}, {selected.postal_code} {selected.city}</div>}
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: T.sub, marginBottom: 4 }}>Articles</div>
            {(Array.isArray(selected.items) ? selected.items : []).map((item, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderBottom: `1px solid ${T.border}` }}>
                <div>
                  <div>{item.name || item.product?.name || 'Article'}{item.qty > 1 ? ` × ${item.qty}` : ''}</div>
                  {item.variant && Object.keys(item.variant).length > 0 && <div style={{ fontSize: 12, color: T.sub }}>{Object.entries(item.variant).map(([k, v]) => `${k} : ${v}`).join(' · ')}</div>}
                </div>
                <span style={{ whiteSpace: 'nowrap' }}>{fmt((item.price || item.product?.price || 0) * (item.qty || 1))} XOF</span>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 22 }}>
            <div style={{ color: T.sub }}>Total · paiement {selected.payment_method || 'WhatsApp'}</div>
            <div style={{ fontSize: 24 }}>{fmt(selected.total)} XOF</div>
          </div>

          <div style={{ fontSize: 13, color: T.sub, marginBottom: 10 }}>Changer le statut</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {Object.entries(LABELS).map(([v, l]) => (
              <button key={v} className={'mk-chip' + (selected.status === v ? ' on' : '')} style={selected.status === v ? { color: COLORS[v] } : null} onClick={() => updateStatus(selected.id, v)}>{l}</button>
            ))}
          </div>
        </Modal>
      )}
    </AdminShell>
  );
}