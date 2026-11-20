import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi } from '../api';
import toast from 'react-hot-toast';

const statusLabel = { pending: 'En attente', confirmed: 'Confirmée', shipped: 'Expédiée', delivered: 'Livrée', cancelled: 'Annulée' };
const statusColor = { pending: '#c2410c', confirmed: '#9a7b4f', shipped: '#b8955e', delivered: 'var(--green)', cancelled: 'var(--red)' };

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    dashboardApi.stats()
      .then(r => setData(r.data))
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', flexDirection: 'column', gap: 20 }}>
      <div className="loader-ring" />
      <span style={{ fontSize: 11, letterSpacing: '0.3em', color: '#a8a29e', textTransform: 'uppercase' }}>Chargement…</span>
    </div>
  );

  const stats = [
    { label: 'Chiffre d\'affaires', value: `${(data?.totalRevenue || 0).toLocaleString('fr-FR')} €`, trend: '+12.4%', up: true },
    { label: 'Commandes', value: data?.totalOrders || 0, trend: `${data?.pendingOrders || 0} en attente`, up: true },
    { label: 'Produits actifs', value: data?.activeProducts || 0, trend: 'Sur catalogue', up: null },
    { label: 'Clients', value: data?.totalCustomers || 0, trend: '+28 cette semaine', up: true },
  ];

  const maxSales = Math.max(...(data?.weeklySales?.map(d => d.revenue) || [1]), 1);
  const days = ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'];

  return (
    <div>
      {/* Topbar */}
      <div style={{ padding: '16px 32px', borderBottom: '1px solid #e8e5e0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#fff' }}>
        <div style={{ fontSize: 18, fontWeight: 400, color: '#1c1917' }}>Vue d'ensemble</div>
        <div style={{ fontSize: 12, color: '#a8a29e' }}>
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div style={{ padding: 32, background: '#f4f3f0' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 32 }}>
          {stats.map(s => (
            <div key={s.label} className="admin-card" style={{ padding: '20px 24px' }}>
              <div style={{ fontSize: 10, letterSpacing: '0.2em', color: '#a8a29e', textTransform: 'uppercase', marginBottom: 12 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 200, marginBottom: 4 }}>{s.value}</div>
              <div style={{ fontSize: 12, color: s.up === true ? 'var(--green)' : s.up === false ? 'var(--red)' : '#78716c' }}>
                {s.up === true ? '↑ ' : s.up === false ? '↓ ' : ''}{s.trend}
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 24 }}>
          {/* Sales chart */}
          <div className="table-wrap">
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #e8e5e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 13, fontWeight: 500 }}>Ventes — 7 derniers jours</span>
              <span style={{ fontSize: 13, color: '#9a7b4f' }}>
                {data?.weeklySales?.reduce((s, d) => s + d.revenue, 0).toLocaleString('fr-FR')} €
              </span>
            </div>
            <div style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 80, marginBottom: 8 }}>
                {(data?.weeklySales || []).map((d, i) => (
                  <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, height: '100%', justifyContent: 'flex-end' }}>
                    <div title={`${d.revenue.toLocaleString('fr-FR')} €`} style={{
                      width: '100%',
                      height: `${Math.round((d.revenue / maxSales) * 100)}%`,
                      minHeight: 4,
                      background: 'rgba(154,123,79,0.15)',
                      borderTop: '2px solid #9a7b4f',
                      transition: 'height 0.5s ease',
                    }} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {days.map((d, i) => (
                  <div key={i} style={{ flex: 1, textAlign: 'center', fontSize: 10, color: '#a8a29e' }}>{d}</div>
                ))}
              </div>
            </div>
          </div>

          {/* Low stock */}
          <div className="table-wrap">
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #e8e5e0' }}>
              <span style={{ fontSize: 13, fontWeight: 500 }}>Stock critique</span>
            </div>
            <div style={{ padding: '8px 16px' }}>
              {data?.lowStock?.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: '#a8a29e', fontSize: 13 }}>Aucune alerte</div>
              ) : (
                data?.lowStock?.map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 4px', borderBottom: '1px solid #e8e5e0' }}>
                    <div>
                      <div style={{ fontSize: 13, color: '#1c1917' }}>{p.name}</div>
                      <div style={{ fontSize: 11, color: '#a8a29e' }}>{p.brand}</div>
                    </div>
                    <span style={{ fontSize: 13, color: p.stock <= 1 ? 'var(--red)' : '#c2410c', fontWeight: 500 }}>{p.stock} restant{p.stock > 1 ? 's' : ''}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Recent orders */}
        <div className="table-wrap">
          <div style={{ padding: '16px 24px', borderBottom: '1px solid #e8e5e0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 500 }}>Dernières commandes</span>
            <button className="btn-ghost btn-sm" onClick={() => navigate('/admin/orders')}>Tout voir</button>
          </div>
          <table>
            <thead><tr><th>Commande</th><th>Client</th><th>Total</th><th>Statut</th><th>Date</th></tr></thead>
            <tbody>
              {data?.recentOrders?.map(o => (
                <tr key={o.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/admin/orders`)}>
                  <td style={{ color: '#9a7b4f' }}>{o.order_number}</td>
                  <td style={{ color: '#1c1917' }}>{o.customer_name}</td>
                  <td>{o.total?.toLocaleString('fr-FR')} €</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: statusColor[o.status] || '#78716c' }} />
                      <span style={{ fontSize: 12 }}>{statusLabel[o.status] || o.status}</span>
                    </div>
                  </td>
                  <td style={{ color: '#a8a29e' }}>{new Date(o.created_at).toLocaleDateString('fr-FR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}