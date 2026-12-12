// 9 logos vectoriels SVG unifiés (planche v2 validée) — fond 100 % transparent, adaptation clair/sombre via currentColor

export const UNIFIED_MOTORSPORT_LOGOS = {
  f1: `<svg viewBox="0 0 88 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Formule 1">
    <path d="M12 22L20 6H54L50 11H26L24.5 14H46L42.5 19H22.5L20 22H12Z" fill="#FF1E00"/>
    <path d="M58 6H68L57 22H47L58 6Z" fill="#FF1E00"/>
    <path d="M68 6H75L64 22H57L68 6Z" fill="#FF1E00" fill-opacity="0.72"/>
  </svg>`,

  wec: `<svg viewBox="0 0 104 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="FIA WEC">
    <defs>
      <linearGradient id="wecFlowGrad" x1="6" y1="6" x2="98" y2="22" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#00D2FF"/>
        <stop offset="55%" stop-color="#00A6E8"/>
        <stop offset="100%" stop-color="#0066CC"/>
      </linearGradient>
    </defs>
    <!-- W fluide courbé -->
    <path d="M8 21.5C6.5 21.5 5.8 20.3 6.4 18.8L11.5 7.5C12 6.5 13 6 14.3 6H17.2C18.3 6 18.8 6.8 18.3 7.9L14.5 16.5L22.2 7.5C23 6.5 24 6 25.3 6H27.8C28.9 6 29.4 6.8 28.9 7.9L25.1 16.5L32.8 7.5C33.6 6.5 34.7 6 36 6H39.5L30.2 19.6C29.3 20.9 28.2 21.5 26.8 21.5H23.2C22 21.5 21.5 20.7 22 19.6L24.5 13.8L17.4 20.2C16.5 21.1 15.5 21.5 14.2 21.5H8Z" fill="url(#wecFlowGrad)"/>
    <!-- E fluide relié -->
    <path d="M38.5 19.6C37.9 20.8 38.5 21.5 39.8 21.5H61.5C63 21.5 64 20.8 64.6 19.6L65.7 17.5H45.2L46.4 15.2H63.2C64.4 15.2 65.3 14.6 65.8 13.5L66.8 11.6H48.2L49.3 9.6H68.5C69.8 9.6 70.7 9 71.2 7.9L72.1 6H47.5C45.8 6 44.5 6.8 43.7 8.4L38.5 19.6Z" fill="url(#wecFlowGrad)"/>
    <!-- C dynamique -->
    <path d="M71.5 14.2C72.8 9.2 77.2 6 83.4 6H96.5C97.8 6 98.4 6.9 97.7 8.1L96.3 10.3H84.4C80.8 10.3 78.3 12 77.5 14.8C76.8 17.2 78.4 18.2 81.2 18.2H91.5C92.8 18.2 93.4 19 92.7 20.1L91.5 21.5H78.2C72.2 21.5 69.8 18.6 71.5 14.2Z" fill="url(#wecFlowGrad)"/>
  </svg>`,

  imsa: `<svg viewBox="0 0 104 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="IMSA">
    <path d="M8 21L15 7H21L14 21H8Z" fill="#E31B23"/>
    <path d="M17 21L24 7H29L22 21H17Z" fill="#E31B23" fill-opacity="0.75"/>
    <text x="33" y="20" fill="currentColor" font-family="Inter, Arial, sans-serif" font-weight="900" font-style="italic" font-size="16" letter-spacing="0.5">IMSA</text>
  </svg>`,

  elms: `<svg viewBox="0 0 108 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="ELMS">
    <rect x="8" y="10" width="16" height="3.2" rx="1" transform="skewX(-18)" fill="#FF6B00"/>
    <rect x="6" y="15.5" width="13" height="2.8" rx="1" transform="skewX(-18)" fill="#FF6B00" fill-opacity="0.75"/>
    <text x="29" y="20" fill="currentColor" font-family="Inter, Arial, sans-serif" font-weight="900" font-style="italic" font-size="16" letter-spacing="0.5">ELMS</text>
  </svg>`,

  alms: `<svg viewBox="0 0 108 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="ALMS">
    <path d="M9 20L15 8H20.5L14.5 20H9Z" fill="#EF4444"/>
    <path d="M17 20L23 8H28.5L22.5 20H17Z" fill="#06B6D4"/>
    <text x="32" y="20" fill="currentColor" font-family="Inter, Arial, sans-serif" font-weight="900" font-style="italic" font-size="16" letter-spacing="0.5">ALMS</text>
  </svg>`,

  gtwc: `<svg viewBox="0 0 64 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="GT World Challenge">
    <path d="M14 7H32L30 11.2H18.5L16.5 16.8H25.2L26 14.5H21L22.5 11.5H31.5L28 21H10.5L14 7Z" fill="#E30613"/>
    <path d="M34.5 7H54L52.2 11.2H45.2L41.5 21H35.5L39.2 11.2H32.8L34.5 7Z" fill="#E30613"/>
  </svg>`,

  motogp: `<svg viewBox="0 0 108 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="MotoGP">
    <path d="M8 10H18L15.5 14H10L8 10Z" fill="currentColor" fill-opacity="0.45"/>
    <text x="20" y="20" fill="currentColor" font-family="Inter, Arial, sans-serif" font-weight="900" font-style="italic" font-size="15.5" letter-spacing="-0.2">MotoGP</text>
  </svg>`,

  formulae: `<svg viewBox="0 0 64 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Formula E">
    <path d="M12 21L19 7H35L33 10.8H22.8L21.5 13.4H30.5L28.7 17H19.7L17.8 21H12Z" fill="#00B5E2"/>
    <path d="M36 7H53L51 10.8H40.5L39.3 13H48.5L46.8 16.5H37.6L36.5 17.3H47.5L45.5 21H30.5L36 7Z" fill="#0057B8"/>
  </svg>`,

  nascar: `<svg viewBox="0 0 116 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="NASCAR">
    <path d="M7 20L12 8H16L11 20H7Z" fill="#FFD659"/>
    <path d="M13 20L18 8H22L17 20H13Z" fill="#E4002B"/>
    <path d="M19 20L24 8H28L23 20H19Z" fill="#007AC2"/>
    <text x="31" y="20" fill="currentColor" font-family="Inter, Arial, sans-serif" font-weight="900" font-style="italic" font-size="15.5" letter-spacing="0.4">NASCAR</text>
  </svg>`,
};

export function renderUnifiedMotorsportLogo(seriesId, sizeClass = 'h-6 w-auto') {
  const svg = UNIFIED_MOTORSPORT_LOGOS[seriesId] || UNIFIED_MOTORSPORT_LOGOS.f1;
  return svg.replace('class="h-6 w-auto"', `class="${sizeClass}"`);
}
