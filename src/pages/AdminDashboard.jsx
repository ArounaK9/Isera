import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi } from '../api';
import AdminShell, { T, fmt, Icon } from '../components/AdminShell';
import toast from 'react-hot-toast';

const STATUS = {
  pending: { label: 'En attente', color: T.warn }, confirmed: { label: 'Confirmée', color: '#8fd0ff' },
  shipped: { label: 'Expédiée', color: '#c3b1ff' }, delivered: { label: 'Livrée', color: T.accent },
  cancelled: { label: 'Annulée', color: T.danger },
};

function useCountUp(target, duration = 1100) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setV(target); return; }
    let raf, start;
    const step = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return v;
}

function StatCard({ icon, label, value, suffix = '', tone }) {
  const v = useCountUp(value);
  return (
    <div className="mk-glass mk-lift" style={{ padding: 20 }}>
      <span style={{ width: 36, height: 36, borderRadius: 11, background: T.glassStrong, display: 'grid', placeItems: 'center', color: tone || T.text, marginBottom: 18 }}><Icon name={icon} /></span>
      <div style={{ fontSize: 28, fontWeight: 500, lineHeight: 1 }}>{fmt(v)}<span style={{ fontSize: 14, color: T.sub, marginLeft: 6 }}>{suffix}</span></div>
      <div style={{ fontSize: 13, color: T.sub, marginTop: 8 }}>{label}</div>
    </div>
  );
}

function SalesChart({ data }) {
  const [on, setOn] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOn(true), 150); return () => clearTimeout(t); }, []);
  const max = Math.max(...data.map(d => d.revenue), 1);
  const W = 420, H = 190, base = 160, bw = 34, gap = (W - bw * data.length) / (data.length + 1);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }} role="img" aria-label="Chiffre d'affaires des 7 derniers jours">
      {[0.25, 0.5, 0.75, 1].map(f => <line key={f} x1="0" x2={W} y1={base - f * 130} y2={base - f * 130} stroke="rgba(255,255,255,0.1)" strokeDasharray="3 5" />)}
      {data.map((d, i) => {
        const h = Math.max((d.revenue / max) * 130, d.revenue > 0 ? 4 : 2);
        const x = gap + i * (bw + gap);
        return (
          <g key={d.date}>
            <rect x={x} y={base - h} width={bw} height={h} rx="8" fill={i === data.length - 1 ? T.accent : 'rgba(255,255,255,0.55)'}
              style={{ transformBox: 'fill-box', transformOrigin: 'bottom', transform: on ? 'scaleY(1)' : 'scaleY(0)', transition: `transform .8s cubic-bezier(.2,.8,.2,1) ${i * 70}ms` }}>
              <title>{`${fmt(d.revenue)} XOF · ${d.orders} commande${d.orders > 1 ? 's' : ''}`}</title>
            </rect>
            <text x={x + bw / 2} y={base + 22} textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.6)">{new Date(d.date).toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '')}</text>
          </g>
        );
      })}
    </svg>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.stats().then(r => setData(r.data)).catch(() => toast.error('Impossible de charger les statistiques')).finally(() => setLoading(false));
  }, []);

  const h = new Date().getHours();
  const greet = h < 6 ? 'Bonne nuit' : h < 18 ? 'Bonjour' : 'Bonsoir';
  const weekly = data?.weeklySales || [];
  const low = data?.lowStock || [];

  return (
    <AdminShell
      title={`${greet}, bienvenue`}
      subtitle={new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
      actions={<button className="btn-primary" onClick={() => navigate('/admin/products/new')}><Icon name="plus" size={16} /> Nouveau produit</button>}>
      {loading ? (
        <div className="mk-glass" style={{ padding: 60, textAlign: 'center', color: T.sub }}>Chargement des statistiques…</div>
      ) : !data ? (
        <div className="mk-glass" style={{ padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 18, marginBottom: 8 }}>Statistiques indisponibles</div>
          <div style={{ color: T.sub }}>Vérifiez que le serveur répond, puis rechargez la page.</div>
        </div>
      ) : (
        <>
          <section className="mk-stats">
            <StatCard icon="trend" label="Chiffre d'affaires" value={data.totalRevenue} suffix="XOF" tone={T.accent} />
            <StatCard icon="bag" label="Commandes" value={data.totalOrders} />
            <StatCard icon="clock" label="Commandes en attente" value={data.pendingOrders} tone={T.warn} />
            <StatCard icon="users" label="Clients" value={data.totalCustomers} />
            <StatCard icon="box" label="Produits actifs" value={data.activeProducts} />
            <StatCard icon="alert" label="Stock à surveiller" value={low.length} tone={low.length ? T.danger : T.text} />
          </section>

          <section className="mk-two">
            <div className="mk-glass" style={{ padding: 22 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 18, fontWeight: 400 }}>Ventes des 7 derniers jours</h2>
                  <div style={{ fontSize: 13, color: T.sub, marginTop: 4 }}>Hors commandes annulées</div>
                </div>
                <div style={{ fontSize: 22, fontWeight: 500 }}>{fmt(weekly.reduce((s, d) => s + d.revenue, 0))} <span style={{ fontSize: 13, color: T.sub }}>XOF</span></div>
              </div>
              <SalesChart data={weekly} />
            </div>

            <div className="mk-glass" style={{ padding: 22 }}>
              <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 400 }}>Stock à surveiller</h2>
              <div style={{ fontSize: 13, color: T.sub, marginBottom: 14 }}>Produits sous leur seuil d'alerte</div>
              {low.length === 0 ? <div style={{ color: T.sub, padding: '24px 0' }}>Tous les stocks sont corrects.</div> : low.map(p => {
                let im = p.images; try { if (typeof im === 'string') im = JSON.parse(im); } catch { im = []; }
                return (
                  <div key={p.id} onClick={() => navigate(`/admin/products/${p.id}/edit`)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: `1px solid ${T.border}`, cursor: 'pointer' }}>
                    <div style={{ width: 42, height: 42, borderRadius: 11, background: T.glassStrong, overflow: 'hidden', flexShrink: 0 }}>{im?.[0] && <img src={im[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                      <div style={{ fontSize: 12, color: T.sub }}>{p.brand}</div>
                    </div>
                    <div style={{ fontSize: 13, color: p.stock <= 1 ? T.danger : T.warn, whiteSpace: 'nowrap' }}>{p.stock} en stock</div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="mk-glass" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 400 }}>Dernières commandes</h2>
              <button onClick={() => navigate('/admin/orders')} style={{ background: 'none', border: 'none', color: T.sub, font: 'inherit', fontSize: 13, cursor: 'pointer', textDecoration: 'underline', textUnderlineOffset: 4 }}>Tout voir</button>
            </div>
            {(data.recentOrders || []).length === 0 ? (
              <div style={{ color: T.sub, padding: '24px 0' }}>Aucune commande pour le moment. Celles passées depuis la boutique apparaîtront ici.</div>
            ) : data.recentOrders.map(o => {
              const st = STATUS[o.status] || { label: o.status, color: T.sub };
              return (
                <div key={o.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderTop: `1px solid ${T.border}`, flexWrap: 'wrap' }}>
                  <div style={{ width: 110 }}>{o.order_number}</div>
                  <div style={{ flex: 1, minWidth: 120 }}>
                    <div>{o.customer_name}</div>
                    <div style={{ fontSize: 12, color: T.sub }}>{new Date(o.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                  <span style={{ fontSize: 12, padding: '5px 12px', borderRadius: 999, background: T.glassStrong, color: st.color, border: `1px solid ${T.border}` }}>{st.label}</span>
                  <div style={{ width: 120, textAlign: 'right', fontSize: 15, fontWeight: 500 }}>{fmt(o.total)} XOF</div>
                </div>
              );
            })}
          </section>
        </>
      )}
    </AdminShell>
  );
}