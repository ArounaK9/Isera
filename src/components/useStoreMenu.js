import { useEffect, useState } from 'react';
import { categoriesApi, settingsApi } from '../api';

// Ordre d'affichage des catégories connues ; les nouvelles viennent ensuite, par ordre alphabétique
const ORDER = ['montres', 'parfums', 'casquettes', 'lunettes', 'bijoux', 'accessoires', 'vetements'];
const rank = slug => { const i = ORDER.indexOf(slug); return i === -1 ? 99 : i; };

// Catégories actives créées dans l'admin, prêtes pour un menu : [{ label, slug, path }]
export function useMenuCategories() {
  const [cats, setCats] = useState([]);
  useEffect(() => {
    categoriesApi.list()
      .then(r => {
        const list = Array.isArray(r.data) ? r.data : (r.data?.categories || []);
        setCats(
          list
            .filter(c => c.active !== 0 && c.active !== false)
            .sort((a, b) => rank(a.slug) - rank(b.slug) || a.name.localeCompare(b.name, 'fr'))
            .map(c => ({ label: c.name, slug: c.slug, path: '/catalogue?category=' + c.slug }))
        );
      })
      .catch(() => {});
  }, []);
  return cats;
}

// Réglages Black Friday. Le localStorage sert de secours pour tester le frontend
// sans modifier le backend. Pour une publication à tous les visiteurs, le backend
// devra ensuite enregistrer ces paramètres.
const BF_STORAGE_KEY = 'maisonkay_blackfriday_config';

export function useBlackFriday() {
  const [bf, setBf] = useState({ active: false, percent: '', message: 'BLACK FRIDAY · OFFRES EXCEPTIONNELLES · PROFITEZ-EN MAINTENANT' });

  useEffect(() => {
    let alive = true;
    const apply = config => {
      if (!alive || !config) return;
      setBf({
        active: config.blackfriday_active === '1' || config.active === true,
        percent: String(config.blackfriday_percent ?? config.percent ?? '').replace(/\\D/g, ''),
        message: String(config.blackfriday_message ?? config.message ?? 'BLACK FRIDAY · OFFRES EXCEPTIONNELLES · PROFITEZ-EN MAINTENANT'),
      });
    };

    try {
      const local = localStorage.getItem(BF_STORAGE_KEY);
      if (local) apply(JSON.parse(local));
    } catch {}

    settingsApi.get()
      .then(r => {
        // Le réglage local est prioritaire pendant le test frontend.
        let local = null;
        try { local = JSON.parse(localStorage.getItem(BF_STORAGE_KEY) || 'null'); } catch {}
        apply(local || r.data);
      })
      .catch(() => {});

    const onStorage = e => {
      if (e.key !== BF_STORAGE_KEY) return;
      try { apply(JSON.parse(e.newValue || 'null')); } catch {}
    };
    window.addEventListener('storage', onStorage);
    return () => { alive = false; window.removeEventListener('storage', onStorage); };
  }, []);

  return bf;
}
