import { TODAY_ISO } from './state.js';

export function isoToEspnDate(iso) {
  return String(iso || TODAY_ISO).replace(/-/g, '');
}

export function formatDateFr(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatTimeLocal(dateStr) {
  if (!dateStr) return '--:--';
  const d = new Date(dateStr);
  if (isNaN(d)) return '--:--';
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function translateLabelFr(str) {
  if (!str) return '';
  let s = String(str).trim();

  // Journées allemandes (ex: "17. Spieltag" -> "Journée 17")
  s = s.replace(/^(\d+)\.\s*Spieltag$/i, 'Journée $1');
  s = s.replace(/(\d+)\.\s*Spieltag/gi, 'Journée $1');

  // Journées / Tours anglais
  s = s.replace(/\bMatchday\s*(\d+)/gi, 'Journée $1');
  s = s.replace(/\bGameweek\s*(\d+)/gi, 'Journée $1');
  s = s.replace(/\bWeek\s*(\d+)/gi, 'Semaine $1');
  s = s.replace(/\bRound\s*(\d+)/gi, 'Tour $1');
  s = s.replace(/\bStage\s*(\d+)/gi, 'Étape $1');
  s = s.replace(/\bLeg\s*(\d+)/gi, 'Manche $1');

  // Phases finales et compétitions
  const replacements = [
    [/\bQuarter-?finals?\b/gi, 'Quarts de finale'],
    [/\bSemi-?finals?\b/gi, 'Demi-finales'],
    [/\bRound of 16\b/gi, '8es de finale'],
    [/\bRound of 32\b/gi, '16es de finale'],
    [/\bRound of 64\b/gi, '32es de finale'],
    [/\b3rd Place\b/gi, '3e place'],
    [/\bThird Place\b/gi, '3e place'],
    [/\bGroup Stage\b/gi, 'Phase de groupes'],
    [/\bKnockout Stage\b/gi, 'Phase finale'],
    [/\bRegular Season\b/gi, 'Saison régulière'],
    [/\bConference Finals\b/gi, 'Finales de conférence'],
    [/\bPlay-?offs?\b/gi, 'Playoffs'],
    [/\bGrand Final\b/gi, 'Grande Finale'],
    [/\bFinal\b/gi, 'Finale'],

    // Statuts de match
    [/\bFull Time\b/gi, 'Terminé'],
    [/\bHalftime\b/gi, 'Mi-temps'],
    [/\bHalf Time\b/gi, 'Mi-temps'],
    [/\bAfter Extra Time\b/gi, 'Après prolongations'],
    [/\bExtra Time\b/gi, 'Prolongations'],
    [/\bPenalties\b/gi, 'Tirs au but'],
    [/\bPostponed\b/gi, 'Reporté'],
    [/\bCanceled\b/gi, 'Annulé'],
    [/\bCancelled\b/gi, 'Annulé'],
    [/\bScheduled\b/gi, 'À venir'],
    [/\bIn Progress\b/gi, 'En cours'],

    // Séances sports mécaniques & hiver
    [/\bFree Practice\s*(\d+)/gi, 'Essais Libres $1'],
    [/\bPractice\s*(\d+)/gi, 'Essais Libres $1'],
    [/\bSprint Qualifying\b/gi, 'Qualifs Sprint'],
    [/\bSprint Shootout\b/gi, 'Qualifs Sprint'],
    [/\bQualifying\b/gi, 'Qualifications'],
    [/\bWarm Up\b/gi, 'Warm-up'],
    [/\bRace\b/gi, 'Course'],
    [/\bHeat\s*(\d+)/gi, 'Série $1'],
    [/\bRun\s*(\d+)/gi, 'Manche $1'],
    // Temps forts & événements de match
    [/\bNormal Goal\b/gi, 'But'],
    [/\bOwn Goal\b/gi, 'But contre son camp'],
    [/\bGoal Disallowed\b/gi, 'But refusé'],
    [/\bPenalty - Scored\b/gi, 'Penalty transformé'],
    [/\bPenalty - Missed\b/gi, 'Penalty manqué'],
    [/\bPenalty Shootout\b/gi, 'Tirs au but'],
    [/\bPenalty\b/gi, 'Penalty'],
    [/\bSecond Yellow Card\b/gi, '2e carton jaune'],
    [/\bYellow\/Red Card\b/gi, 'Carton jaune/rouge'],
    [/\bYellow Card\b/gi, 'Carton jaune'],
    [/\bRed Card\b/gi, 'Carton rouge'],
    [/\bSubstitution\b/gi, 'Remplacement'],
    [/\bSubst\b/gi, 'Remplacement'],
    [/\bVideo Assistant Referee\b/gi, 'Assistance vidéo (VAR)'],
    [/\bKickoff\b/gi, 'Coup d\'envoi'],
    [/\bEnd of Match\b/gi, 'Fin du match'],
    [/\bShot on Target\b/gi, 'Tir cadré'],
    [/\bCorner Kick\b/gi, 'Corner'],
    [/\bOffside\b/gi, 'Hors-jeu'],
    [/\bInjury\b/gi, 'Blessure'],
    [/\bNormal Goal\b/gi, 'But'],
    [/\bOwn Goal\b/gi, 'But contre son camp'],
    [/\bMissed Penalty\b/gi, 'Penalty manqué'],
    [/\bGoal\b/gi, 'But'],

    // Statistiques de match
    [/\bBall Possession\b/gi, 'Possession'],
    [/\bPossession\b/gi, 'Possession'],
    [/\bShots on Goal\b/gi, 'Tirs cadrés'],
    [/\bShots on Target\b/gi, 'Tirs cadrés'],
    [/\bShots off Goal\b/gi, 'Tirs non cadrés'],
    [/\bTotal Shots\b/gi, 'Tirs totaux'],
    [/\bBlocked Shots\b/gi, 'Tirs contrés'],
    [/\bShots insidebox\b/gi, 'Tirs dans la surface'],
    [/\bShots outsidebox\b/gi, 'Tirs hors surface'],
    [/\bCorner Kicks\b/gi, 'Corners'],
    [/\bCorners\b/gi, 'Corners'],
    [/\bOffsides\b/gi, 'Hors-jeux'],
    [/\bFouls\b/gi, 'Fautes'],
    [/\bYellow Cards\b/gi, 'Cartons jaunes'],
    [/\bRed Cards\b/gi, 'Cartons rouges'],
    [/\bGoalkeeper Saves\b/gi, 'Arrêts du gardien'],
    [/\bSaves\b/gi, 'Arrêts'],
    [/\bTotal passes\b/gi, 'Passes totales'],
    [/\bPasses accurate\b/gi, 'Passes réussies'],
    [/\bPasses %\b/gi, 'Précision passes (%)'],
    [/\bPass Accuracy\b/gi, 'Précision des passes'],
    [/\bExpected Goals\b/gi, 'Buts attendus (xG)'],
    [/\bBig Chances\b/gi, 'Grosses occasions'],
    [/\bInterceptions\b/gi, 'Interceptions'],
    [/\bTackles\b/gi, 'Tacles'],
    [/\bFree Kicks\b/gi, 'Coups francs'],
    [/\bThrow-ins\b/gi, 'Touches'],

  ];

  for (const [rx, rep] of replacements) {
    s = s.replace(rx, rep);
  }
  if (/^FT$/i.test(s)) return 'Terminé';
  if (/^HT$/i.test(s)) return 'Mi-temps';
  if (/^AET$/i.test(s)) return 'Après prol.';
  if (/^CARD$/i.test(s)) return 'Carton';
  if (/^SUBST$/i.test(s)) return 'Rempl.';
  if (/^GOAL$/i.test(s)) return 'But';
  return s;
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeJsStr(str) {
  return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export function normalizeText(str) {
  return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

export function handleImgError(imgEl) {
  imgEl.style.display = 'none';
  const fallback = imgEl.nextElementSibling;
  if (fallback) fallback.style.display = 'flex';
}

export function showToast(msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'px-4 py-2.5 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold shadow-xl border border-slate-700';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

export function renderTeamLogo(team, size = 'md') {
  const dim = size === 'lg' ? 'w-12 h-12 text-sm' : size === 'sm' ? 'w-5 h-5 text-[9px]' : 'w-7 h-7 text-[10px]';
  const bg = team?.color || '#2563EB';
  const abbr = escapeHtml((team?.short || team?.name || '?').slice(0, 3).toUpperCase());
  if (team?.logo) {
    return `
      <span class="relative inline-flex ${dim} shrink-0 items-center justify-center">
        <img src="${escapeHtml(team.logo)}" alt="" class="w-full h-full object-contain rounded-lg" onerror="handleImgError(this)" />
        <span style="display:none;background:${bg}" class="w-full h-full rounded-lg text-white font-extrabold items-center justify-center">${abbr}</span>
      </span>
    `;
  }
  return `<span style="background:${bg}" class="inline-flex ${dim} shrink-0 rounded-lg text-white font-extrabold items-center justify-center">${abbr}</span>`;
}

export function renderFormBadges(formStr) {
  if (!formStr) return '';
  return String(formStr).slice(-5).split('').map((ch) => {
    const c = ch.toUpperCase();
    const cls = c === 'W' ? 'bg-emerald-500 text-white' : c === 'D' ? 'bg-amber-400 text-slate-950' : c === 'L' ? 'bg-red-500 text-white' : 'bg-slate-400 text-white';
    const fr = c === 'W' ? 'V' : c === 'D' ? 'N' : c === 'L' ? 'D' : c;
    return `<span class="w-5 h-5 rounded-md text-[10px] font-black inline-flex items-center justify-center ${cls}">${fr}</span>`;
  }).join('');
}

export function stripHtmlText(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html || '';
  return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
}

export function formatRelativeTime(ts) {
  if (!ts) return '';
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'À l\'instant';
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Il y a ${diffH} h`;
  const diffD = Math.floor(diffH / 24);
  return `Il y a ${diffD} j`;
}


export function translateEventTextFr(str) {
  if (!str) return '';
  let s = String(str).trim();
  const patterns = [
    [/\bGoal!\s*/gi, 'But ! '],
    [/\bAttempt saved\.\s*/gi, 'Tir arrêté. '],
    [/\bAttempt missed\.\s*/gi, 'Tir non cadré. '],
    [/\bAttempt blocked\.\s*/gi, 'Tir contré. '],
    [/\bSubstitution,\s*/gi, 'Remplacement — '],
    [/\breplaces\b/gi, 'remplace'],
    [/\bAssisted by\b/gi, 'Passe décisive de'],
    [/\bconverts the penalty\b/gi, 'transforme le penalty'],
    [/\bwith a right footed shot\b/gi, 'd\'une frappe du pied droit'],
    [/\bwith a left footed shot\b/gi, 'd\'une frappe du pied gauche'],
    [/\bright footed shot\b/gi, 'frappe du pied droit'],
    [/\bleft footed shot\b/gi, 'frappe du pied gauche'],
    [/\bheader from the centre of the box\b/gi, 'tête depuis le centre de la surface'],
    [/\bfrom the centre of the box\b/gi, 'depuis le centre de la surface'],
    [/\bfrom outside the box\b/gi, 'de l\'extérieur de la surface'],
    [/\bto the bottom left corner\b/gi, 'dans le petit filet gauche'],
    [/\bto the bottom right corner\b/gi, 'dans le petit filet droit'],
    [/\bto the top left corner\b/gi, 'dans la lucarne gauche'],
    [/\bto the top right corner\b/gi, 'dans la lucarne droite'],
    [/\bis shown the yellow card\b/gi, 'reçoit un carton jaune'],
    [/\bis shown the red card\b/gi, 'reçoit un carton rouge'],
    [/\bfor a bad foul\b/gi, 'pour une faute'],
    [/\bfor unsporting behaviour\b/gi, 'pour comportement antisportif'],
    [/\bSecond Half begins\b/gi, 'Début de la 2e mi-temps'],
    [/\bFirst Half ends\b/gi, 'Fin de la 1re mi-temps'],
    [/\bSecond Half ends\b/gi, 'Fin de la 2e mi-temps'],
    [/\bMatch ends\b/gi, 'Fin du match'],
  ];
  for (const [rx, rep] of patterns) {
    s = s.replace(rx, rep);
  }
  return translateLabelFr(s);
}

const COUNTRY_ISO2_MAP = {
  // Codes IOC / IBU / FIA 3 lettres
  'FRA':'FR', 'NOR':'NO', 'GER':'DE', 'SWE':'SE', 'ITA':'IT', 'AUT':'AT', 'SUI':'CH', 'CZE':'CZ',
  'UKR':'UA', 'FIN':'FI', 'SLO':'SI', 'POL':'PL', 'USA':'US', 'CAN':'CA', 'BEL':'BE', 'BUL':'BG',
  'EST':'EE', 'LAT':'LV', 'LTU':'LT', 'ROU':'RO', 'SVK':'SK', 'KAZ':'KZ', 'JPN':'JP', 'CHN':'CN',
  'KOR':'KR', 'GBR':'GB', 'UK':'GB', 'ESP':'ES', 'POR':'PT', 'NED':'NL', 'DEN':'DK', 'MON':'MC',
  'AUS':'AU', 'BRA':'BR', 'MEX':'MX', 'ARG':'AR', 'NZL':'NZ', 'THA':'TH', 'INA':'ID', 'MAS':'MY',
  'SGP':'SG', 'IND':'IN', 'ZAF':'ZA', 'RSA':'ZA', 'UAE':'AE', 'QAT':'QA', 'BHR':'BH', 'KSA':'SA',
  'AZE':'AZ', 'TUR':'TR', 'GRE':'GR', 'HUN':'HU', 'CRO':'HR', 'SRB':'RS', 'IRL':'IE', 'COL':'CO',
  'CHI':'CL', 'ISR':'IL', 'RUS':'RU', 'BLR':'BY',
  // Noms FR / EN
  'FRANCE':'FR', 'NORVEGE':'NO', 'NORVÈGE':'NO', 'NORWAY':'NO',
  'ALLEMAGNE':'DE', 'GERMANY':'DE', 'SUEDE':'SE', 'SUÈDE':'SE', 'SWEDEN':'SE',
  'ITALIE':'IT', 'ITALY':'IT', 'AUTRICHE':'AT', 'AUSTRIA':'AT',
  'SUISSE':'CH', 'SWITZERLAND':'CH', 'ESPAGNE':'ES', 'SPAIN':'ES',
  'PORTUGAL':'PT', 'ROYAUME-UNI':'GB', 'ANGLETERRE':'GB', 'GREAT BRITAIN':'GB', 'UNITED KINGDOM':'GB', 'ENGLAND':'GB', 'SCOTLAND':'GB', 'WALES':'GB',
  'BELGIQUE':'BE', 'BELGIUM':'BE', 'PAYS-BAS':'NL', 'HOLLANDE':'NL', 'NETHERLANDS':'NL', 'THE NETHERLANDS':'NL',
  'DANEMARK':'DK', 'DENMARK':'DK', 'FINLANDE':'FI', 'FINLAND':'FI',
  'POLOGNE':'PL', 'POLAND':'PL', 'TCHEQUIE':'CZ', 'TCHÉQUIE':'CZ', 'CZECHIA':'CZ', 'CZECH REPUBLIC':'CZ', 'RÉPUBLIQUE TCHÈQUE':'CZ',
  'SLOVAQUIE':'SK', 'SLOVAKIA':'SK', 'SLOVENIE':'SI', 'SLOVÉNIE':'SI', 'SLOVENIA':'SI',
  'HONGRIE':'HU', 'HUNGARY':'HU', 'ROUMANIE':'RO', 'ROMANIA':'RO', 'BULGARIE':'BG', 'BULGARIA':'BG',
  'ESTONIE':'EE', 'ESTONIA':'EE', 'LETTONIE':'LV', 'LATVIA':'LV', 'LITUANIE':'LT', 'LITHUANIA':'LT',
  'UKRAINE':'UA', 'KAZAKHSTAN':'KZ', 'TURQUIE':'TR', 'TURKEY':'TR', 'GRECE':'GR', 'GRÈCE':'GR', 'GREECE':'GR',
  'IRLANDE':'IE', 'IRELAND':'IE', 'CROATIE':'HR', 'CROATIA':'HR', 'SERBIE':'RS', 'SERBIA':'RS',
  'ETATS-UNIS':'US', 'ÉTATS-UNIS':'US', 'UNITED STATES':'US', 'UNITED STATES OF AMERICA':'US',
  'CANADA':'CA', 'MEXIQUE':'MX', 'MEXICO':'MX',
  'BRESIL':'BR', 'BRÉSIL':'BR', 'BRAZIL':'BR', 'ARGENTINE':'AR', 'ARGENTINA':'AR', 'CHILI':'CL', 'CHILE':'CL', 'COLOMBIE':'CO', 'COLOMBIA':'CO',
  'JAPON':'JP', 'JAPAN':'JP', 'CHINE':'CN', 'CHINA':'CN', 'COREE DU SUD':'KR', 'SOUTH KOREA':'KR',
  'AUSTRALIE':'AU', 'AUSTRALIA':'AU', 'NOUVELLE-ZELANDE':'NZ', 'NOUVELLE-ZÉLANDE':'NZ', 'NEW ZEALAND':'NZ',
  'MONACO':'MC', 'QATAR':'QA', 'BAHREIN':'BH', 'BAHREÏN':'BH', 'BAHRAIN':'BH',
  'ARABIE SAOUDITE':'SA', 'SAUDI ARABIA':'SA', 'EMIRATS ARABES UNIS':'AE', 'ÉMIRATS ARABES UNIS':'AE', 'UNITED ARAB EMIRATES':'AE',
  'SINGAPOUR':'SG', 'SINGAPORE':'SG', 'MALAISIE':'MY', 'MALAYSIA':'MY', 'INDONESIE':'ID', 'INDONÉSIE':'ID', 'INDONESIA':'ID',
  'THAILANDE':'TH', 'THAÏLANDE':'TH', 'THAILAND':'TH', 'AZERBAIDJAN':'AZ', 'AZERBAÏDJAN':'AZ', 'AZERBAIJAN':'AZ',
  'INDE':'IN', 'INDIA':'IN', 'AFRIQUE DU SUD':'ZA', 'SOUTH AFRICA':'ZA', 'ISRAEL':'IL', 'ISRAËL':'IL',
  'EUROPE':'EU', 'MONDE':'UN', 'WORLD':'UN', 'INTERNATIONAL':'UN',
};

export function countryToIso2(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const up = s.toUpperCase();
  if (COUNTRY_ISO2_MAP[up]) return COUNTRY_ISO2_MAP[up];
  if (/^[A-Z]{2}$/.test(up)) return up === 'UK' ? 'GB' : up;
  return '';
}

export function countryToFlag(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^[\u{1F1E6}-\u{1F1FF}]{2}$/u.test(s)) return s;
  const iso2 = countryToIso2(s);
  if (!iso2) return s;
  if (iso2 === 'UN') return '🌐';
  return String.fromCodePoint(...[...iso2].map((ch) => 0x1F1E6 + ch.charCodeAt(0) - 65));
}

export function countryToFlagHtml(raw, sizeClass = 'w-5 h-3.5') {
  const s = String(raw || '').trim();
  if (!s) return '';
  const iso2 = countryToIso2(s);
  if (!iso2) return escapeHtml(s);
  if (iso2 === 'UN') return '<span title="International">🌐</span>';
  const code = iso2.toLowerCase();
  const emoji = String.fromCodePoint(...[...iso2].map((ch) => 0x1F1E6 + ch.charCodeAt(0) - 65));
  return `<img src="https://flagcdn.com/w40/${code}.png" alt="${iso2}" title="${escapeHtml(s)}" class="inline-block ${sizeClass} object-cover rounded-[2px] align-middle shadow-sm shrink-0" onerror="this.replaceWith(document.createTextNode('${emoji}'))" />`;
}
