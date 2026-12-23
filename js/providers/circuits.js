import { getCache, setCache } from '../core/cache.js';
import { normalizeText } from '../core/utils.js?v=41';

const GH_RAW_BASE = ['https://raw.', 'githubusercontent.com'].join('');

export const CIRCUITS_DB = [
  {
    keys: ['sarthe', 'le mans', '24 heures du mans'],
    trackAtlasSlug: 'circuit-de-la-sarthe',
    name: 'Circuit des 24 Heures du Mans (La Sarthe)',
    location: 'Le Mans, France',
    length: '13.626 km',
    turns: 38,
    direction: 'Horaire',
    record: '3:17.297 (Kamui Kobayashi, Toyota TS050)',
    description: 'Tracé mythique combinant portions permanentes (Dunlop, Esses, Porsche) et routes départementales (Hunaudières, Mulsanne, Arnage).',
    svgPath: 'M 30,85 L 45,60 L 65,62 L 85,35 L 195,30 L 210,48 L 195,68 L 212,95 L 185,112 L 130,108 L 95,115 L 65,98 L 40,105 Z',
    startPoint: [48, 96],
  },
  {
    keys: ['spa', 'francorchamps'],
    trackAtlasSlug: 'spa-francorchamps',
    f1CircuitId: 'be-1925',
    name: 'Circuit de Spa-Francorchamps',
    location: 'Stavelot, Belgique',
    length: '7.004 km',
    turns: 19,
    direction: 'Horaire',
    record: '1:41.252 (F1) • 1:53.658 (Hypercar)',
    description: 'Le toboggan des Ardennes : Source, Raidillon de l’Eau Rouge, ligne droite de Kemmel, Pouhon et chicane de l’Arrêt de Bus.',
    svgPath: 'M 42,102 L 26,84 L 46,66 L 78,28 L 130,24 L 185,42 L 214,68 L 195,95 L 152,82 L 122,106 L 80,114 Z',
    startPoint: [44, 98],
  },
  {
    keys: ['daytona'],
    trackAtlasSlug: 'daytona',
    name: 'Daytona International Speedway (Road Course)',
    location: 'Daytona Beach, Floride, USA',
    length: '5.729 km',
    turns: 12,
    direction: 'Anti-horaire',
    record: '1:33.685 (Mazda RT24-P DPi)',
    description: 'Combine le tri-ovale incliné à 31° avec la section routière technique de l’infield et la chicane Le Mans (Bus Stop).',
    svgPath: 'M 55,32 L 185,32 C 215,32 218,108 185,108 L 155,108 L 138,78 L 105,95 L 78,75 L 55,108 C 22,108 25,32 55,32 Z',
    startPoint: [120, 32],
  },
  {
    keys: ['sebring'],
    trackAtlasSlug: 'sebring',
    name: 'Sebring International Raceway',
    location: 'Sebring, Floride, USA',
    length: '6.019 km',
    turns: 17,
    direction: 'Horaire',
    record: '1:45.865 (Acura ARX-05)',
    description: 'Ancien aérodrome militaire réputé pour ses dalles de béton bosselées, Sunset Bend et Turn 17.',
    svgPath: 'M 32,75 L 65,42 L 118,35 L 155,58 L 208,52 L 214,82 L 175,112 L 115,108 L 78,92 L 42,104 Z',
    startPoint: [82, 100],
  },
  {
    keys: ['watkins glen', 'the glen'],
    trackAtlasSlug: 'watkins-glen',
    name: 'Watkins Glen International',
    location: 'Watkins Glen, New York, USA',
    length: '5.472 km',
    turns: 11,
    direction: 'Horaire',
    record: '1:29.639 (Mazda RT24-P)',
    description: 'Circuit rapide et vallonné avec les Esses montants, l’Inner Loop et le secteur technique du Boot.',
    svgPath: 'M 34,92 L 62,48 L 108,32 L 165,30 L 208,55 L 195,95 L 155,115 L 122,95 L 82,110 L 42,106 Z',
    startPoint: [48, 102],
  },
  {
    keys: ['road atlanta', 'petit le mans'],
    trackAtlasSlug: 'road-atlanta',
    name: 'Michelin Raceway Road Atlanta',
    location: 'Braselton, Géorgie, USA',
    length: '4.088 km',
    turns: 12,
    direction: 'Horaire',
    record: '1:08.457 (Acura ARX-05)',
    description: 'Théâtre du Petit Le Mans : dénivelés spectaculaires, Esses en descente et freinage aveugle.',
    svgPath: 'M 35,88 L 72,42 L 128,36 L 178,52 L 208,74 L 182,108 L 125,98 L 82,112 L 40,104 Z',
    startPoint: [58, 106],
  },
  {
    keys: ['laguna seca'],
    trackAtlasSlug: 'laguna-seca',
    name: 'WeatherTech Raceway Laguna Seca',
    location: 'Monterey, Californie, USA',
    length: '3.602 km',
    turns: 11,
    direction: 'Anti-horaire',
    record: '1:05.786 (IndyCar)',
    description: 'Célèbre pour le Corkscrew (Tire-bouchon), une chicane en plongée aveugle de 18 m de dénivelé.',
    svgPath: 'M 36,92 L 58,48 L 118,32 L 178,42 L 205,78 L 172,110 L 112,96 L 68,112 Z',
    startPoint: [88, 104],
  },
  {
    keys: ['long beach'],
    trackAtlasSlug: 'long-beach',
    name: 'Circuit urbain de Long Beach',
    location: 'Long Beach, Californie, USA',
    length: '3.167 km',
    turns: 11,
    direction: 'Horaire',
    record: '1:05.309 (IndyCar)',
    description: 'Tracé urbain emblématique bordé de murets en béton le long du port.',
    svgPath: 'M 30,86 L 155,86 L 185,48 L 212,62 L 198,108 L 52,110 L 30,98 Z',
    startPoint: [95, 86],
  },
  {
    keys: ['road america'],
    trackAtlasSlug: 'road-america',
    name: 'Road America',
    location: 'Elkhart Lake, Wisconsin, USA',
    length: '6.515 km',
    turns: 14,
    direction: 'Horaire',
    record: '1:41.874 (IndyCar)',
    description: 'Long circuit rapide surnommé le Spa américain : Canada Corner, Kink et trois longues lignes droites.',
    svgPath: 'M 32,96 L 32,42 L 115,32 L 172,44 L 210,36 L 208,92 L 165,112 L 122,94 L 84,112 L 42,108 Z',
    startPoint: [32, 68],
  },
  {
    keys: ['indianapolis'],
    trackAtlasSlug: 'indianapolis',
    f1CircuitId: 'us-2000',
    name: 'Indianapolis Motor Speedway (Road Course)',
    location: 'Speedway, Indiana, USA',
    length: '3.925 km',
    turns: 14,
    direction: 'Horaire',
    record: '1:09.388 (IndyCar)',
    description: 'Ligne droite des stands du célèbre Brickyard et section sinueuse dans l’infield.',
    svgPath: 'M 40,35 L 195,35 L 205,72 L 175,108 L 125,108 L 125,75 L 88,92 L 48,108 L 35,72 Z',
    startPoint: [115, 35],
  },
  {
    keys: ['mosport', 'canadian tire'],
    trackAtlasSlug: 'mosport',
    name: 'Canadian Tire Motorsport Park (Mosport)',
    location: 'Bowmanville, Ontario, Canada',
    length: '3.957 km',
    turns: 10,
    direction: 'Horaire',
    record: '1:04.094 (Acura ARX-05)',
    description: 'Tracé ultra-rapide à l’ancienne avec de forts dénivelés.',
    svgPath: 'M 35,88 L 62,40 L 145,32 L 205,52 L 185,106 L 105,112 L 45,102 Z',
    startPoint: [68, 106],
  },
  {
    keys: ['detroit'],
    name: 'Detroit Street Circuit',
    location: 'Detroit, Michigan, USA',
    length: '2.647 km',
    turns: 9,
    direction: 'Horaire',
    record: '1:01.941 (IndyCar)',
    description: 'Circuit urbain au cœur du centre-ville de Detroit.',
    svgPath: 'M 32,48 L 198,48 L 210,75 L 185,104 L 45,104 L 30,78 Z',
    startPoint: [110, 48],
  },
  {
    keys: ['virginia', 'vir'],
    trackAtlasSlug: 'virginia-international-raceway',
    name: 'Virginia International Raceway (VIR)',
    location: 'Alton, Virginie, USA',
    length: '5.263 km',
    turns: 17,
    direction: 'Horaire',
    record: '1:38.2 (GTLM)',
    description: 'Circuit naturel fluide réputé pour ses Climbing Esses.',
    svgPath: 'M 35,95 L 70,55 L 125,35 L 185,42 L 208,82 L 165,110 L 110,92 L 55,110 Z',
    startPoint: [60, 108],
  },
  {
    keys: ['imola', 'enzo e dino'],
    trackAtlasSlug: 'imola',
    f1CircuitId: 'it-1953',
    name: 'Autodromo Enzo e Dino Ferrari (Imola)',
    location: 'Imola, Italie',
    length: '4.909 km',
    turns: 19,
    direction: 'Anti-horaire',
    record: '1:15.484 (F1)',
    description: 'Circuit historique rapide : Tamburello, Tosa, Acque Minerali et Rivazza.',
    svgPath: 'M 30,72 L 75,52 L 125,38 L 185,32 L 212,62 L 192,102 L 138,110 L 82,95 L 36,92 Z',
    startPoint: [105, 102],
  },
  {
    keys: ['monza'],
    trackAtlasSlug: 'monza',
    f1CircuitId: 'it-1922',
    name: 'Autodromo Nazionale Monza',
    location: 'Monza, Italie',
    length: '5.793 km',
    turns: 11,
    direction: 'Horaire',
    record: '1:21.046 (F1)',
    description: 'Le Temple de la Vitesse : Lesmo, Ascari et Parabolica.',
    svgPath: 'M 34,92 L 48,48 L 105,34 L 185,36 L 208,68 L 188,108 L 95,108 Z',
    startPoint: [110, 108],
  },
  {
    keys: ['paul ricard', 'castellet'],
    trackAtlasSlug: 'paul-ricard',
    f1CircuitId: 'fr-1969',
    name: 'Circuit Paul Ricard',
    location: 'Le Castellet, France',
    length: '5.842 km',
    turns: 15,
    direction: 'Horaire',
    record: '1:32.740 (F1)',
    description: 'Célèbre pour la ligne droite du Mistral et le virage de Signes.',
    svgPath: 'M 34,88 L 58,42 L 178,34 L 212,62 L 188,106 L 125,94 L 78,110 L 38,102 Z',
    startPoint: [82, 108],
  },
  {
    keys: ['barcelone', 'catalunya', 'barcelona'],
    trackAtlasSlug: 'barcelona',
    f1CircuitId: 'es-1991',
    name: 'Circuit de Barcelona-Catalunya',
    location: 'Montmeló, Espagne',
    length: '4.657 km',
    turns: 14,
    direction: 'Horaire',
    record: '1:16.330 (F1)',
    description: 'Tracé complet de référence mêlant courbes rapides et longue ligne droite.',
    svgPath: 'M 32,86 L 78,42 L 152,36 L 208,58 L 196,104 L 138,110 L 96,92 L 48,106 Z',
    startPoint: [118, 108],
  },
  {
    keys: ['portimao', 'algarve'],
    trackAtlasSlug: 'portimao',
    f1CircuitId: 'pt-2008',
    name: 'Autódromo Internacional do Algarve (Portimão)',
    location: 'Portimão, Portugal',
    length: '4.653 km',
    turns: 15,
    direction: 'Horaire',
    record: '1:18.750 (F1)',
    description: 'Montagnes russes portugaises avec virages aveugles et fort dénivelé.',
    svgPath: 'M 35,84 L 72,38 L 155,34 L 208,65 L 184,108 L 118,95 L 62,110 Z',
    startPoint: [102, 106],
  },
  {
    keys: ['lusail', 'qatar'],
    trackAtlasSlug: 'losail',
    f1CircuitId: 'qa-2004',
    name: 'Lusail International Circuit',
    location: 'Lusail, Qatar',
    length: '5.419 km',
    turns: 16,
    direction: 'Horaire',
    record: '1:24.319 (F1)',
    description: 'Circuit rapide et fluide disputé en nocturne.',
    svgPath: 'M 36,75 L 72,35 L 168,35 L 208,68 L 185,108 L 95,108 L 52,92 Z',
    startPoint: [120, 108],
  },
  {
    keys: ['fuji'],
    trackAtlasSlug: 'fuji',
    name: 'Fuji Speedway',
    location: 'Oyama, Japon',
    length: '4.563 km',
    turns: 16,
    direction: 'Horaire',
    record: '1:27.498 (Hypercar)',
    description: 'Dominé par une ligne droite de 1,475 km face au Mont Fuji.',
    svgPath: 'M 30,86 L 178,46 L 210,72 L 182,108 L 122,92 L 75,110 L 36,102 Z',
    startPoint: [105, 66],
  },
  {
    keys: ['interlagos', 'sao paulo', 'carlos pace'],
    trackAtlasSlug: 'interlagos',
    f1CircuitId: 'br-1940',
    name: 'Autódromo José Carlos Pace (Interlagos)',
    location: 'São Paulo, Brésil',
    length: '4.309 km',
    turns: 15,
    direction: 'Anti-horaire',
    record: '1:10.540 (F1)',
    description: 'Circuit mythique en cuvette : S de Senna et Subida dos Boxes.',
    svgPath: 'M 36,68 L 88,36 L 178,38 L 208,78 L 172,110 L 105,94 L 58,108 Z',
    startPoint: [82, 42],
  },
  {
    keys: ['cota', 'americas', 'austin', 'lone star'],
    trackAtlasSlug: 'circuit-of-the-americas',
    f1CircuitId: 'us-2012',
    name: 'Circuit of the Americas (COTA)',
    location: 'Austin, Texas, USA',
    length: '5.513 km',
    turns: 20,
    direction: 'Anti-horaire',
    record: '1:36.169 (F1)',
    description: 'Montée abrupte vers le virage 1, Esses rapides et stadium technique.',
    svgPath: 'M 34,94 L 56,36 L 108,52 L 158,34 L 208,64 L 185,108 L 125,96 L 72,112 Z',
    startPoint: [46, 68],
  },
  {
    keys: ['bahrein', 'bahrain', 'sakhir'],
    trackAtlasSlug: 'bahrain',
    f1CircuitId: 'bh-2004',
    name: 'Bahrain International Circuit',
    location: 'Sakhir, Bahreïn',
    length: '5.412 km',
    turns: 15,
    direction: 'Horaire',
    record: '1:31.447 (F1)',
    description: 'Circuit du désert avec gros freinages et zones DRS.',
    svgPath: 'M 35,88 L 58,40 L 145,32 L 205,58 L 185,108 L 118,92 L 62,110 Z',
    startPoint: [48, 66],
  },
  {
    keys: ['silverstone'],
    trackAtlasSlug: 'silverstone',
    f1CircuitId: 'gb-1948',
    name: 'Silverstone Circuit',
    location: 'Silverstone, Royaume-Uni',
    length: '5.891 km',
    turns: 18,
    direction: 'Horaire',
    record: '1:27.097 (F1)',
    description: 'Berceau de la F1 avec Copse, Maggotts, Becketts et Stowe.',
    svgPath: 'M 40,95 L 55,42 L 125,30 L 195,45 L 210,85 L 165,112 L 95,104 L 45,108 Z',
    startPoint: [70, 105],
  },
  {
    keys: ['monaco', 'monte carlo', 'monte-carlo'],
    f1CircuitId: 'mc-1929',
    name: 'Circuit de Monaco',
    location: 'Monte-Carlo, Monaco',
    length: '3.337 km',
    turns: 19,
    direction: 'Horaire',
    record: '1:12.909 (F1)',
    description: 'Le joyau urbain : Sainte-Dévote, Casino, Tunnel et Rascasse.',
    svgPath: 'M 32,88 L 55,48 L 122,36 L 185,48 L 208,82 L 175,108 L 112,96 L 62,108 Z',
    startPoint: [48, 92],
  },
  {
    keys: ['suzuka'],
    f1CircuitId: 'jp-1962',
    name: 'Suzuka International Racing Course',
    location: 'Suzuka, Japon',
    length: '5.807 km',
    turns: 18,
    direction: 'Mixte (en 8)',
    record: '1:30.983 (F1)',
    description: 'Unique tracé en forme de 8 du championnat : Esses, Degner, Spoon et 130R.',
    svgPath: 'M 32,68 L 95,38 L 165,48 L 210,86 L 155,108 L 95,78 L 42,102 Z',
    startPoint: [75, 50],
  },
  {
    keys: ['melbourne', 'albert park'],
    f1CircuitId: 'au-1953',
    name: 'Albert Park Circuit',
    location: 'Melbourne, Australie',
    length: '5.278 km',
    turns: 14,
    direction: 'Horaire',
    record: '1:19.813 (F1)',
    description: 'Circuit semi-urbain rapide autour du lac d’Albert Park.',
    svgPath: 'M 36,88 L 62,40 L 148,34 L 205,62 L 182,108 L 95,102 Z',
    startPoint: [65, 98],
  },
  {
    keys: ['gilles villeneuve', 'montreal', 'canada'],
    f1CircuitId: 'ca-1978',
    name: 'Circuit Gilles-Villeneuve',
    location: 'Montréal, Canada',
    length: '4.361 km',
    turns: 14,
    direction: 'Horaire',
    record: '1:13.078 (F1)',
    description: 'Circuit rapide sur l’île Notre-Dame célèbre pour le Mur des Champions.',
    svgPath: 'M 30,72 L 105,46 L 195,48 L 210,74 L 182,96 L 85,102 L 34,90 Z',
    startPoint: [58, 95],
  },
  {
    keys: ['sepang'],
    f1CircuitId: 'my-1999',
    name: 'Sepang International Circuit',
    location: 'Sepang, Malaisie',
    length: '5.543 km',
    turns: 15,
    direction: 'Horaire',
    record: '1:34.080 (F1)',
    description: 'Large circuit moderne avec deux longues lignes droites parallèles.',
    svgPath: 'M 36,88 L 78,42 L 168,36 L 208,68 L 178,108 L 92,98 L 45,106 Z',
    startPoint: [90, 102],
  },
  {
    keys: ['dubai', 'dubaï'],
    name: 'Dubai Autodrome',
    location: 'Dubaï, Émirats Arabes Unis',
    length: '5.390 km',
    turns: 16,
    direction: 'Horaire',
    record: '1:46.2 (LMP2)',
    description: 'Tracé désertique technique combinant courbes rapides et enchaînements sinueux.',
    svgPath: 'M 36,86 L 68,42 L 152,36 L 206,65 L 185,106 L 112,96 L 52,108 Z',
    startPoint: [82, 102],
  },
  {
    keys: ['yas marina', 'abu dhabi'],
    trackAtlasSlug: 'yas-marina',
    f1CircuitId: 'ae-2009',
    name: 'Yas Marina Circuit',
    location: 'Abu Dhabi, Émirats Arabes Unis',
    length: '5.281 km',
    turns: 16,
    direction: 'Anti-horaire',
    record: '1:26.103 (F1)',
    description: 'Circuit moderne en bord de marina et théâtre des finales de saison.',
    svgPath: 'M 35,84 L 78,36 L 165,38 L 208,74 L 178,110 L 105,98 L 48,106 Z',
    startPoint: [58, 96],
  },
  {
    keys: ['nurburgring', 'nürburgring'],
    f1CircuitId: 'de-1927',
    name: 'Nürburgring (GP-Strecke)',
    location: 'Nürburg, Allemagne',
    length: '5.148 km',
    turns: 16,
    direction: 'Horaire',
    record: '1:28.139 (F1)',
    description: 'Tracé technique de l’Eifel avec la chicane NGK.',
    svgPath: 'M 34,88 L 62,44 L 138,34 L 206,56 L 194,106 L 122,94 L 68,110 Z',
    startPoint: [82, 102],
  },
  {
    keys: ['mugello'],
    raceTracksSlug: 'mugello',
    motoGpSlug: 'mugello',
    f1CircuitId: 'it-1974',
    name: 'Autodromo Internazionale del Mugello',
    location: 'Scarperia, Italie',
    length: '5.245 km',
    turns: 15,
    direction: 'Horaire',
    record: '1:15.144 (F1) • 1:44.504 (MotoGP)',
    description: 'Circuit toscan rapide et fluide : San Donato, Casanova-Savelli, Arrabbiata 1 & 2.',
    svgPath: 'M 40,86 L 78,42 L 155,34 L 208,64 L 188,108 L 118,98 L 62,110 Z',
    startPoint: [70, 96],
  },
  {
    keys: ['zandvoort'],
    f1CircuitId: 'nl-1948',
    raceTracksSlug: 'zandvoort',
    name: 'Circuit Zandvoort',
    location: 'Zandvoort, Pays-Bas',
    length: '4.259 km',
    turns: 14,
    direction: 'Horaire',
    record: '1:11.097 (F1)',
    description: 'Circuit côtier dans les dunes avec virages relevés (Tarzan, Hugenholtz, Arie Luyendyk).',
    svgPath: 'M 42,88 L 62,38 L 145,36 L 205,68 L 175,108 L 95,102 L 48,108 Z',
    startPoint: [58, 96],
  },
  {
    keys: ['brands hatch'],
    raceTracksSlug: 'brands-hatch',
    name: 'Brands Hatch (Grand Prix)',
    location: 'Kent, Royaume-Uni',
    length: '3.916 km',
    turns: 9,
    direction: 'Horaire',
    record: '1:09.593 (A1GP)',
    description: 'Tracé britannique vallonné célèbre pour Paddock Hill Bend, Druids et Surtees.',
    svgPath: 'M 38,88 L 76,38 L 165,36 L 208,74 L 172,110 L 92,102 L 44,104 Z',
    startPoint: [66, 98],
  },
  {
    keys: ['misano'],
    motoGpSlug: 'misano',
    raceTracksSlug: 'misano',
    name: 'Misano World Circuit Marco Simoncelli',
    location: 'Misano Adriatico, Italie',
    length: '4.226 km',
    turns: 16,
    direction: 'Horaire',
    record: '1:30.031 (MotoGP)',
    description: 'Circuit technique de la côte adriatique avec le Curvone rapide.',
    svgPath: 'M 36,88 L 68,42 L 152,36 L 204,64 L 182,110 L 96,102 L 44,106 Z',
    startPoint: [72, 102],
  },
  {
    keys: ['magny-cours', 'magny cours'],
    f1CircuitId: 'fr-1991',
    raceTracksSlug: 'magny-cours',
    name: 'Circuit de Nevers Magny-Cours',
    location: 'Magny-Cours, France',
    length: '4.411 km',
    turns: 17,
    direction: 'Horaire',
    record: '1:15.377 (F1)',
    description: 'Tracé nivernais avec Estoril, l’épingle d’Adélaïde et le Château d’Eau.',
    svgPath: 'M 38,88 L 82,36 L 165,38 L 206,72 L 178,108 L 96,100 L 46,108 Z',
    startPoint: [66, 98],
  },
  {
    keys: ['jerez'],
    motoGpSlug: 'jerez',
    f1CircuitId: 'es-1986',
    name: 'Circuito de Jerez — Ángel Nieto',
    location: 'Jerez de la Frontera, Espagne',
    length: '4.423 km',
    turns: 13,
    direction: 'Horaire',
    record: '1:36.170 (MotoGP)',
    description: 'Circuit andalou emblématique du MotoGP avec Dry Sack et le virage Jorge Lorenzo.',
    svgPath: 'M 36,88 L 72,40 L 158,34 L 206,70 L 176,108 L 94,100 L 46,106 Z',
    startPoint: [66, 98],
  },
  {
    keys: ['assen'],
    motoGpSlug: 'assen',
    name: 'TT Circuit Assen',
    location: 'Assen, Pays-Bas',
    length: '4.542 km',
    turns: 18,
    direction: 'Horaire',
    record: '1:30.540 (MotoGP)',
    description: 'La Cathédrale de la vitesse : enchaînements rapides et chicane Geert Timmer.',
    svgPath: 'M 40,92 L 62,38 L 152,32 L 206,68 L 178,110 L 92,102 L 46,108 Z',
    startPoint: [62, 100],
  },
  {
    keys: ['jeddah', 'djeddah', 'corniche'],
    trackAtlasSlug: 'jeddah',
    f1CircuitId: 'sa-2021',
    name: 'Jeddah Corniche Circuit',
    location: 'Djeddah, Arabie Saoudite',
    length: '6.174 km',
    turns: 27,
    direction: 'Anti-horaire',
    record: '1:30.734 (Lewis Hamilton)',
    description: 'Circuit urbain ultra-rapide le long de la mer Rouge avec 27 virages fluides.',
    svgPath: 'M 28,96 L 65,94 L 98,74 L 145,52 L 195,30 L 214,42 L 192,68 L 152,86 L 108,104 L 58,112 Z',
    startPoint: [72, 95],
  },
  {
    keys: ['miami'],
    trackAtlasSlug: 'miami',
    f1CircuitId: 'us-2022',
    name: 'Miami International Autodrome',
    location: 'Miami Gardens, Floride, USA',
    length: '5.412 km',
    turns: 19,
    direction: 'Anti-horaire',
    record: '1:29.708 (Max Verstappen)',
    description: 'Tracé semi-urbain autour du Hard Rock Stadium combinant longues lignes droites et chicane technique.',
    svgPath: 'M 32,78 L 88,42 L 168,38 L 208,65 L 188,104 L 122,94 L 78,108 L 36,98 Z',
    startPoint: [98, 42],
  },
  {
    keys: ['hungaroring', 'budapest', 'hongrie'],
    trackAtlasSlug: 'hungaroring',
    f1CircuitId: 'hu-1986',
    name: 'Hungaroring',
    location: 'Mogyoród, Hongrie',
    length: '4.381 km',
    turns: 14,
    direction: 'Horaire',
    record: '1:16.627 (Lewis Hamilton)',
    description: 'Circuit sinueux et technique surnommé le Monaco sans murets.',
    svgPath: 'M 40,86 L 105,36 L 176,42 L 205,74 L 172,108 L 118,92 L 72,110 L 38,98 Z',
    startPoint: [72, 62],
  },
  {
    keys: ['red bull ring', 'spielberg', 'autriche', 'austria'],
    trackAtlasSlug: 'red-bull-ring',
    f1CircuitId: 'at-1969',
    name: 'Red Bull Ring',
    location: 'Spielberg, Autriche',
    length: '4.318 km',
    turns: 10,
    direction: 'Horaire',
    record: '1:05.619 (Carlos Sainz)',
    description: 'Tracé alpin rapide à fort dénivelé avec trois zones DRS et de gros freinages.',
    svgPath: 'M 36,92 L 62,36 L 146,34 L 204,64 L 184,104 L 112,96 L 54,110 Z',
    startPoint: [76, 102],
  },
  {
    keys: ['baku', 'bakou', 'azerbaidjan', 'azerbaijan'],
    trackAtlasSlug: 'baku',
    f1CircuitId: 'az-2016',
    name: 'Baku City Circuit',
    location: 'Bakou, Azerbaïdjan',
    length: '6.003 km',
    turns: 20,
    direction: 'Anti-horaire',
    record: '1:43.009 (Charles Leclerc)',
    description: 'Circuit urbain célèbre pour sa section étroite autour de la vieille ville et sa ligne droite de 2,2 km.',
    svgPath: 'M 32,96 L 165,96 L 205,78 L 208,42 L 154,32 L 108,52 L 68,48 L 36,68 Z',
    startPoint: [110, 96],
  },
  {
    keys: ['singapore', 'singapour', 'marina bay'],
    trackAtlasSlug: 'singapore',
    f1CircuitId: 'sg-2008',
    name: 'Marina Bay Street Circuit',
    location: 'Singapour',
    length: '4.940 km',
    turns: 19,
    direction: 'Anti-horaire',
    record: '1:34.486 (Daniel Ricciardo)',
    description: 'Course nocturne urbaine exigeante sous les projecteurs de Marina Bay.',
    svgPath: 'M 34,88 L 84,46 L 152,36 L 204,58 L 194,102 L 136,108 L 78,94 L 42,106 Z',
    startPoint: [96, 102],
  },
  {
    keys: ['las vegas'],
    trackAtlasSlug: 'las-vegas',
    f1CircuitId: 'us-2023',
    name: 'Las Vegas Strip Circuit',
    location: 'Las Vegas, Nevada, USA',
    length: '6.201 km',
    turns: 17,
    direction: 'Anti-horaire',
    record: '1:34.876 (Lando Norris)',
    description: 'Tracé nocturne à haute vitesse empruntant le célèbre Las Vegas Boulevard (The Strip).',
    svgPath: 'M 34,88 L 78,44 L 188,36 L 210,72 L 178,108 L 88,104 L 44,98 Z',
    startPoint: [104, 105],
  },
  {
    keys: ['mexico', 'hermanos rodriguez'],
    trackAtlasSlug: 'mexico-city',
    f1CircuitId: 'mx-1962',
    name: 'Autódromo Hermanos Rodríguez',
    location: 'Mexico, Mexique',
    length: '4.304 km',
    turns: 17,
    direction: 'Horaire',
    record: '1:17.774 (Valtteri Bottas)',
    description: 'Circuit en haute altitude (2 200 m) traversant le stade Foro Sol.',
    svgPath: 'M 32,84 L 152,34 L 206,56 L 196,98 L 138,108 L 88,92 L 42,106 Z',
    startPoint: [92, 58],
  },
  {
    keys: ['shanghai', 'chine', 'china'],
    trackAtlasSlug: 'shanghai',
    f1CircuitId: 'cn-2004',
    name: 'Shanghai International Circuit',
    location: 'Shanghai, Chine',
    length: '5.451 km',
    turns: 16,
    direction: 'Horaire',
    record: '1:32.238 (Michael Schumacher)',
    description: 'Célèbre pour son premier virage en escargot et sa longue ligne droite arrière de 1,17 km.',
    svgPath: 'M 36,92 L 62,38 L 128,44 L 194,34 L 208,68 L 166,106 L 98,96 L 52,110 Z',
    startPoint: [72, 98],
  },
  {
    keys: ['buriram', 'chang'],
    motoGpSlug: 'buriram',
    name: 'Chang International Circuit',
    location: 'Buriram, Thaïlande',
    length: '4.554 km',
    turns: 12,
    direction: 'Horaire',
    record: '1:28.700 (MotoGP)',
    description: 'Circuit rapide combinant deux longues lignes droites et un secteur sinueux technique.',
    svgPath: 'M 34,84 L 138,34 L 204,56 L 188,106 L 106,96 L 44,106 Z',
    startPoint: [82, 62],
  },
  {
    keys: ['phillip island'],
    motoGpSlug: 'phillip-island',
    name: 'Phillip Island Grand Prix Circuit',
    location: 'Victoria, Australie',
    length: '4.448 km',
    turns: 12,
    direction: 'Anti-horaire',
    record: '1:27.246 (MotoGP)',
    description: 'Tracé côtier spectaculaire et ultra-rapide surplombant l’océan.',
    svgPath: 'M 32,76 L 86,36 L 178,42 L 210,76 L 168,108 L 78,104 Z',
    startPoint: [110, 38],
  },
  {
    keys: ['charlotte', 'talladega', 'darlington', 'martinsville', 'phoenix', 'bristol', 'kansas', 'pocono', 'homestead'],
    name: 'Ovale / Superspeedway NASCAR',
    location: 'États-Unis',
    length: '2.4 - 4.2 km',
    turns: 4,
    direction: 'Anti-horaire',
    record: 'Vitesse moyenne > 300 km/h',
    description: 'Ovale incliné NASCAR Cup Series avec virages relevés (banking) et relances en peloton.',
    svgPath: 'M 55,34 L 185,34 C 214,34 214,106 185,106 L 55,106 C 26,106 26,34 55,34 Z',
    startPoint: [120, 106],
  },
  {
    keys: ['valencia', 'valence', 'ricardo tormo'],
    motoGpSlug: 'valencia',
    name: 'Circuit Ricardo Tormo',
    location: 'Cheste, Espagne',
    length: '4.005 km',
    turns: 14,
    direction: 'Anti-horaire',
    record: '1:28.931 (MotoGP)',
    description: 'Circuit en amphithéâtre théâtre traditionnel de la finale MotoGP.',
    svgPath: 'M 38,84 L 84,36 L 166,40 L 204,76 L 172,110 L 86,102 L 42,100 Z',
    startPoint: [98, 102],
  },
];

export function resolveCircuitInfo(venueOrName = '', fallbackTitle = '') {
  const hay = normalizeText(`${venueOrName} ${fallbackTitle}`);
  const found = CIRCUITS_DB.find((c) => c.keys.some((k) => hay.includes(k)));
  if (found) return found;

  return {
    name: venueOrName || fallbackTitle || 'Circuit',
    location: '',
    length: 'N/C',
    turns: 'N/C',
    direction: 'Standard',
    record: 'Non communiqué',
    description: `Épreuve disputée sur ${venueOrName || fallbackTitle || 'ce tracé'}.`,
    svgPath: 'M 40,88 C 35,45 85,30 145,35 C 195,38 212,68 195,95 C 175,115 120,105 78,110 C 50,112 42,105 40,88 Z',
    startPoint: [90, 108],
  };
}

function geojsonToSvgData(geojson) {
  const features = geojson?.features || (geojson?.geometry ? [geojson] : []);
  const coords = [];
  features.forEach((f) => {
    const geom = f.geometry || f;
    if (geom.type === 'LineString' && Array.isArray(geom.coordinates)) {
      coords.push(...geom.coordinates);
    } else if (geom.type === 'MultiLineString' && Array.isArray(geom.coordinates)) {
      geom.coordinates.forEach((line) => coords.push(...line));
    } else if (geom.type === 'Polygon' && Array.isArray(geom.coordinates?.[0])) {
      coords.push(...geom.coordinates[0]);
    }
  });
  if (coords.length < 4) return null;

  const avgLat = coords.reduce((acc, c) => acc + c[1], 0) / coords.length;
  const lonScale = Math.cos((avgLat * Math.PI) / 180) || 1;
  const pts = coords.map(([lon, lat]) => [lon * lonScale, -lat]);

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  pts.forEach(([x, y]) => {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  });

  const w = maxX - minX || 1;
  const h = maxY - minY || 1;
  const pad = 16;
  const scale = Math.min((240 - pad * 2) / w, (140 - pad * 2) / h);
  const offsetX = (240 - w * scale) / 2;
  const offsetY = (140 - h * scale) / 2;

  const step = Math.max(1, Math.floor(pts.length / 240));
  const sampled = pts.filter((_, i) => i % step === 0);
  const mapped = sampled.map(([x, y]) => [
    Number((offsetX + (x - minX) * scale).toFixed(1)),
    Number((offsetY + (y - minY) * scale).toFixed(1)),
  ]);

  const d = mapped.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x},${y}`).join(' ') + ' Z';
  return { svgPath: d, startPoint: mapped[0], isReal: true };
}

function extractSvgTrackData(svgText) {
  if (!svgText || !svgText.includes('<svg')) return null;
  try {
    const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
    const svgEl = doc.querySelector('svg');
    if (!svgEl) return null;
    const viewBox = svgEl.getAttribute('viewBox') || '0 0 240 140';
    const paths = Array.from(svgEl.querySelectorAll('path'))
      .map((p) => p.getAttribute('d') || '')
      .filter((d) => d.length > 20)
      .sort((a, b) => b.length - a.length);
    if (paths.length > 0) {
      return { svgPath: paths[0], viewBox, startPoint: null, isReal: true };
    }
    const polys = Array.from(svgEl.querySelectorAll('polyline, polygon'))
      .map((p) => p.getAttribute('points') || '')
      .filter((pts) => pts.length > 20)
      .sort((a, b) => b.length - a.length);
    if (polys.length > 0) {
      const pairs = polys[0].trim().split(/\s+/);
      const d = pairs.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt}`).join(' ') + ' Z';
      return { svgPath: d, viewBox, startPoint: null, isReal: true };
    }
  } catch {}
  return null;
}

const JSDELIVR_GH = 'https://cdn.jsdelivr.net/gh';

export async function loadRealCircuitTrack(circuitInfo) {
  if (!circuitInfo) return null;
  const keySlug = circuitInfo.f1CircuitId || circuitInfo.trackAtlasSlug || circuitInfo.raceTracksSlug || circuitInfo.motoGpSlug;
  if (!keySlug) return null;

  const cacheId = `circuit:real:v4:${keySlug}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  const geoUrls = [];
  if (circuitInfo.f1CircuitId) {
    geoUrls.push(`${JSDELIVR_GH}/bacinger/f1-circuits@master/circuits/${circuitInfo.f1CircuitId}.geojson`);
    geoUrls.push(`${GH_RAW_BASE}/bacinger/f1-circuits/master/circuits/${circuitInfo.f1CircuitId}.geojson`);
  }
  if (circuitInfo.trackAtlasSlug) {
    try {
      let atlasIdx = await getCache('trackatlas:index:v1');
      if (!atlasIdx) {
        const idxRes = await fetch(`${JSDELIVR_GH}/tobi/track-atlas@main/tracks/index.json`);
        if (idxRes.ok) {
          atlasIdx = await idxRes.json();
          await setCache('trackatlas:index:v1', atlasIdx, 7 * 86400 * 1000);
        }
      }
      const list = Array.isArray(atlasIdx) ? atlasIdx : (atlasIdx?.tracks || Object.values(atlasIdx || {}));
      const found = Array.isArray(list)
        ? list.find((t) => String(t.slug || t.id || '').toLowerCase() === circuitInfo.trackAtlasSlug.toLowerCase())
        : null;
      const layout = found?.defaultLayout || found?.layouts?.[0]?.id || found?.layouts?.[0]?.slug || '';
      if (layout) {
        geoUrls.push(`${JSDELIVR_GH}/tobi/track-atlas@main/tracks/${circuitInfo.trackAtlasSlug}/raw/layers/${layout}.geojson`);
      }
    } catch { /* ignore */ }
  }

  for (const url of geoUrls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const geo = await res.json();
      const parsed = geojsonToSvgData(geo);
      if (parsed) {
        await setCache(cacheId, parsed, 30 * 86400 * 1000);
        return parsed;
      }
    } catch { /* try next */ }
  }

  const svgUrls = [];
  if (circuitInfo.raceTracksSlug) {
    svgUrls.push(`${JSDELIVR_GH}/LigasAVBrasil/RaceTracksAPI@main/tracks/${circuitInfo.raceTracksSlug}.svg`);
    svgUrls.push(`${GH_RAW_BASE}/LigasAVBrasil/RaceTracksAPI/main/tracks/${circuitInfo.raceTracksSlug}.svg`);
  }
  if (circuitInfo.motoGpSlug) {
    svgUrls.push(`${JSDELIVR_GH}/Steema/MotoGP@master/circuits/${circuitInfo.motoGpSlug}.svg`);
    svgUrls.push(`${GH_RAW_BASE}/Steema/MotoGP/master/circuits/${circuitInfo.motoGpSlug}.svg`);
  }

  for (const url of svgUrls) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const parsed = extractSvgTrackData(await res.text());
      if (parsed) {
        await setCache(cacheId, parsed, 30 * 86400 * 1000);
        return parsed;
      }
    } catch { /* try next */ }
  }

  return null;
}

export function hydrateCircuitSvg(svgId, circuitInfo, badgeId = null) {
  if (!circuitInfo || typeof document === 'undefined') return;
  loadRealCircuitTrack(circuitInfo).then((real) => {
    if (!real) return;
    const svg = document.getElementById(svgId);
    const badge = badgeId ? document.getElementById(badgeId) : null;
    if (!svg) return;
    if (real.viewBox) svg.setAttribute('viewBox', real.viewBox);
    const paths = svg.querySelectorAll('path');
    paths.forEach((p) => p.setAttribute('d', real.svgPath));
    const dot = svg.querySelector('circle');
    if (dot) {
      if (real.startPoint) {
        dot.setAttribute('cx', real.startPoint[0]);
        dot.setAttribute('cy', real.startPoint[1]);
        dot.style.display = '';
      } else {
        dot.style.display = 'none';
      }
    }
    if (badge) {
      badge.textContent = 'Tracé officiel GPS';
      badge.className = 'text-[10px] text-emerald-400 font-bold';
    }
  });
}

export const findCircuitInfo = resolveCircuitInfo;
