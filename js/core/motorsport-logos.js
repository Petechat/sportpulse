// 9 logos vectoriels SVG unifiés (planche v2 validée) — fond 100 % transparent, adaptation clair/sombre via currentColor

export const UNIFIED_MOTORSPORT_LOGOS = {
  f1: `<svg viewBox="0 0 88 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Formule 1">
    <path d="M12 22L20 6H54L50 11H26L24.5 14H46L42.5 19H22.5L20 22H12Z" fill="#FF1E00"/>
    <path d="M58 6H68L57 22H47L58 6Z" fill="#FF1E00"/>
    <path d="M68 6H75L64 22H57L68 6Z" fill="#FF1E00" fill-opacity="0.72"/>
  </svg>`,

  wec: `<svg viewBox="0 0 96 28" class="h-6 w-auto" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="FIA WEC">
    <path d="M10 21L16 7H22L19.5 15L25.5 7H31L28.5 15L34.5 7H40.5L31 21H25L27 14L21.5 21H10Z" fill="#00B5E2"/>
    <path d="M43 7H62L59.5 11H48.5L47.5 13H57L55 16.5H45.5L44.5 17.5H56.5L54 21H37.5L43 7Z" fill="currentColor"/>
    <path d="M65.5 7H83L80.5 11.2H70.2L68.2 16.8H78.5L76 21H60L65.5 7Z" fill="#0057B8"/>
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
