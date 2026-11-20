import { useNavigate } from 'react-router-dom';
import { useBlackFriday } from './useStoreMenu';

// Bandeau défilant noir et or. Affiché seulement si le Black Friday est activé
// dans Admin > Paramètres. Sinon on affiche `fallback` (votre ancienne barre).
export default function BlackFridayBar({ fallback = null }) {
  const navigate = useNavigate();
  const { active, percent, message } = useBlackFriday();
  if (!active) return fallback;

  const year = new Date().getFullYear();
  const label = `${message || 'Black Friday'} ${year}${percent ? `, jusqu'à moins ${percent} pour cent` : ''}. Voir les offres`;

  const item = key => (
    <span className="mk-bf-item" key={key}>
      <strong className="mk-bf-title">{message || 'Black Friday'}</strong>
      <span className="mk-bf-year">{year}</span>
      {percent && <span className="mk-bf-up">jusqu'à <strong>-{percent}%</strong></span>}
      <span className="mk-bf-live"><i className="mk-bf-dot" />En direct</span>
      <span className="mk-bf-sep" aria-hidden="true">✦</span>
    </span>
  );
  const group = key => (
    <div className="mk-bf-group" key={key} aria-hidden={key === 1 ? 'true' : undefined}>
      {Array.from({ length: 8 }).map((_, i) => item(i))}
    </div>
  );

  return (
    <button type="button" className="mk-bf" aria-label={label} onClick={() => navigate('/catalogue?badge=blackfriday')}>
      <style>{`
        .mk-bf{display:block;width:100%;height:44px;padding:0;border:none;border-bottom:1px solid rgba(201,164,92,.35);background:#0a0908;overflow:hidden;cursor:pointer;position:relative;font-family:'Jost','Inter',system-ui,sans-serif}
        .mk-bf-track{display:flex;width:max-content;animation:mk-bf-scroll 45s linear infinite}
        .mk-bf:hover .mk-bf-track{animation-play-state:paused}
        .mk-bf-group{display:flex;flex-shrink:0}
        .mk-bf-item{display:inline-flex;align-items:center;gap:14px;height:44px;padding-left:44px;white-space:nowrap;color:#c9a45c;font-size:15px}
        .mk-bf-title{font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:#d9b86f;font-size:16px}
        .mk-bf-year{font-weight:300;font-size:16px;margin-left:-6px}
        .mk-bf-up{font-weight:300;margin-left:14px}
        .mk-bf-up strong{font-weight:600;color:#d9b86f}
        .mk-bf-live{display:inline-flex;align-items:center;gap:8px;margin-left:14px;padding:5px 14px;border-radius:999px;background:#c9a45c;color:#0a0908;font-size:13px;font-weight:500}
        .mk-bf-dot{width:9px;height:9px;border-radius:50%;background:#0a0908;animation:mk-bf-pulse 1.8s ease-out infinite}
        .mk-bf-sep{margin-left:30px;font-size:10px;color:#8f7340}
        .mk-bf:focus-visible{outline:2px solid #c9a45c;outline-offset:-3px}
        @keyframes mk-bf-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        @keyframes mk-bf-pulse{0%{box-shadow:0 0 0 0 rgba(10,9,8,.55)}100%{box-shadow:0 0 0 7px rgba(10,9,8,0)}}
        @media (prefers-reduced-motion:reduce){
          .mk-bf-track{animation:none;width:100%;justify-content:center}
          .mk-bf-group + .mk-bf-group{display:none}
          .mk-bf-item:not(:first-child){display:none}
          .mk-bf-item{padding-left:0}
          .mk-bf-sep{display:none}
          .mk-bf-dot{animation:none}
        }
      `}</style>
      <div className="mk-bf-track">{group(0)}{group(1)}</div>
    </button>
  );
}