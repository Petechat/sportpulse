import { getCache, setCache } from '../core/cache.js';
import { state } from '../core/state.js';

export const WINTER_FALLBACK_DATA = {
  biathlonCalendar: [
    { stage: 'Östersund', country: 'Suède', flag: 'SE', dates: 'Nov - Déc 2026', races: 'Relais, Individuel, Sprint, Poursuite' },
    { stage: 'Hochfilzen', country: 'Autriche', flag: 'AT', dates: 'Déc 2026', races: 'Sprint, Poursuite, Relais' },
    { stage: 'Annecy - Le Grand-Bornand', country: 'France', flag: 'FR', dates: 'Déc 2026', races: 'Sprint, Poursuite, Mass Start', highlight: true },
    { stage: 'Oberhof', country: 'Allemagne', flag: 'DE', dates: 'Jan 2027', races: 'Sprint, Poursuite, Relais' },
    { stage: 'Ruhpolding', country: 'Allemagne', flag: 'DE', dates: 'Jan 2027', races: 'Individuel, Relais, Mass Start' },
    { stage: 'Antholz-Anterselva', country: 'Italie', flag: 'IT', dates: 'Jan 2027', races: 'Sprint, Poursuite, Relais' },
    { stage: 'Oslo-Holmenkollen', country: 'Norvège', flag: 'NO', dates: 'Mar 2027', races: 'Finales Coupe du Monde' },
  ],
  alpineCalendar: [
    { stage: 'Sölden', country: 'Autriche', flag: 'AT', dates: 'Oct 2026', races: 'Géant (H/F)' },
    { stage: 'Levi', country: 'Finlande', flag: 'FI', dates: 'Nov 2026', races: 'Slalom (H/F)' },
    { stage: 'Val d\'Isère', country: 'France', flag: 'FR', dates: 'Déc 2026', races: 'Géant & Slalom', highlight: true },
    { stage: 'Courchevel / Méribel', country: 'France', flag: 'FR', dates: 'Déc 2026', races: 'Slalom nocturne / Vitesse', highlight: true },
    { stage: 'Wengen', country: 'Suisse', flag: 'CH', dates: 'Jan 2027', races: 'Descente du Lauberhorn, Slalom' },
    { stage: 'Kitzbühel', country: 'Autriche', flag: 'AT', dates: 'Jan 2027', races: 'Hahnenkamm (Descente, Super-G, Slalom)' },
    { stage: 'Chamonix', country: 'France', flag: 'FR', dates: 'Fév 2027', races: 'Slalom du Kandahar', highlight: true },
  ],
};

export async function loadWinterData(force = false) {
  state.isLoadingWinter = true;
  const cacheId = 'winter:ibu:events:2627';
  if (!force) {
    const cached = await getCache(cacheId);
    if (cached) {
      state.winterData.biathlon = cached;
      state.isLoadingWinter = false;
      return;
    }
  }

  try {
    const base = 'https://biathlonresults.com';
    const res = await fetch(`${base}/modules/sportapi/api/Events?SeasonId=2627&Level=1`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        state.winterData.biathlon = data;
        await setCache(cacheId, data, 3600000);
      }
    }
  } catch {}
  state.isLoadingWinter = false;
}
