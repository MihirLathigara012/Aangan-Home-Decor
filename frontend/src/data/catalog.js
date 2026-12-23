import heroLivingImg from '../assets/hero-living.jpg'
import categoryWallpapersImg from '../assets/category-wallpapers.jpg'
import collectionTextilesImg from '../assets/collection-textiles.jpg'
import themeMinimalistImg from '../assets/theme-minimalist.jpg'
import themeIndianImg from '../assets/theme-indian.jpg'
import themeLuxuryImg from '../assets/theme-luxury.jpg'
import servicePaintingImg from '../assets/service-painting.jpg'
import roomVisualizerImg from '../assets/room-visualizer.jpg'

export const ANNOUNCEMENT_TEXT =
  'Thoughtful interiors. Beautiful homes. Discover Aangan.'

export const HERO_DATA = {
  eyebrow: 'Curated Interiors & Home Decor',
  heading: 'Beautiful Spaces. Thoughtfully Designed.',
  description:
    'Discover inspiring interiors, curated home decor and thoughtful design solutions to make every corner feel like home.',
  image: heroLivingImg,
  imageAlt:
    'Contemporary warm living room featuring a solid walnut coffee table, linen sofa, terracotta accents, and natural daylight',
}

// Categories and products will be fetched from the database once backend integration is added.
export const SHOP_CATEGORIES = []

export const INTERIOR_THEMES = [
  {
    id: 'modern-minimalist',
    name: 'Modern Minimalist',
    tagline: 'Quiet silhouettes & warm negative space',
    description:
      'Clean architectural lines softened by oatmeal linen, pale oak timber, and sculptural clay accents.',
    story:
      'Modern Minimalist at Aangan replaces cold starkness with tactile warmth—pairing limewashed ivory walls with grounded oak furniture and restraint in every accessory.',
    image: themeMinimalistImg,
    alt: 'Modern Minimalist living room with oatmeal sofa, oak plinth coffee table, and sculptural ceramic vase',
    palette: ['#F7F3EC', '#D8C5B2', '#8A6246', '#3E2A20'],
    materials: ['White Oak', 'Linen Weave', 'Matte Stoneware', 'Limewash Plaster'],
    tips: [
      'Anchor seating with a low solid-timber coffee table to keep sightlines open.',
      'Limit tabletop accents to one or two matte ceramic forms with organic curves.',
      'Use warm neutral wall finishes instead of flat cool white for softer daylight.',
    ],
  },
  {
    id: 'contemporary-indian',
    name: 'Contemporary Indian',
    tagline: 'Crafted heritage for modern homes',
    description:
      'Carved teak woodwork, handloom terracotta textiles, and hammered brass details bathed in soft daylight.',
    story:
      'Rooted in traditional courtyard living, Contemporary Indian celebrates regional craft—combining finely turned wood joinery, natural cane, and warm terracotta textiles.',
    image: themeIndianImg,
    alt: 'Contemporary Indian living space with carved teak daybed, terracotta cushions, and antique brass urli',
    palette: ['#FBF9F5', '#C98F6B', '#6B4632', '#302923'],
    materials: ['Carved Teak', 'Handloom Cotton', 'Hammered Brass', 'Terracotta Clay'],
    tips: [
      'Pair carved wood furniture with breathable unbleached cotton upholstery.',
      'Introduce antique brass accents through tabletop vessels and warm lamps.',
      'Layer handwoven cushions in muted terracotta and cocoa for visual depth.',
    ],
  },
  {
    id: 'warm-luxury',
    name: 'Warm Luxury',
    tagline: 'Rich walnut textures & tactile warmth',
    description:
      'Fluted espresso paneling, honed travertine stone, plush boucle seating, and warm brass sconces.',
    story:
      'Warm Luxury highlights deep espresso walnut, velvety stone surfaces, and layered golden lighting to create intimate, hotel-inspired living corners.',
    image: themeLuxuryImg,
    alt: 'Warm Luxury lounge with fluted espresso walnut wall paneling, brass sconce, and travertine table',
    palette: ['#E8DED1', '#B7855A', '#6B4632', '#3E2A20'],
    materials: ['Fluted Walnut', 'Honed Travertine', 'Boucle Upholstery', 'Brushed Brass'],
    tips: [
      'Balance deep espresso wood walls with light boucle or travertine surfaces.',
      'Install warm dimmable sconces to emphasize fluted wood texture in the evening.',
      'Ground lounge zones with subtle textured wool or jute-blend rugs.',
    ],
  },
  {
    id: 'natural-bohemian',
    name: 'Natural Bohemian',
    tagline: 'Layered weaves & relaxed organic warmth',
    description:
      'Hand-loomed herringbones, fringed cotton throws, raw clay pottery, and sunlit earthy textures.',
    story:
      'Natural Bohemian embraces relaxed comfort through mixed weaves, tactile fringes, woven rattan lighting, and sunlit botanical accents.',
    image: collectionTextilesImg,
    alt: 'Natural Bohemian woven cotton throws, textured cushions, and earthen tones on a timber bench',
    palette: ['#F7F3EC', '#C98F6B', '#8A6246', '#302923'],
    materials: ['Braided Jute', 'Handspun Cotton', 'Raw Cane', 'Earthy Terracotta'],
    tips: [
      'Mix herringbone throws with waffle-weave cushions in tonal browns.',
      'Use rattan lamp shades to cast soft patterned light across walls.',
      'Add dried botanicals or olive greens inside unglazed earthen pots.',
    ],
  },
]

export const HOMEPAGE_THEME_IDS = [
  'modern-minimalist',
  'contemporary-indian',
  'warm-luxury',
]

// Products will be fetched from the database once backend integration is added.
export const PRODUCTS = []

export const SERVICES = [
  {
    id: 'wall-painting',
    title: 'Wall Painting & Color Consultation',
    shortDesc:
      'Personalized shade curation, limewash sampling under your room light, and clean execution.',
    description:
      'Our color specialists evaluate natural and evening light in your rooms, shortlist 3–5 custom sample patches on your actual walls, and coordinate tidy application using low-VOC emulsions or mineral limewashes.',
    image: servicePaintingImg,
    alt: 'Sunlit plaster wall painted in warm caramel terracotta with wooden ladder and color swatches',
    timeline: '3–7 Days · Room or Full Home',
    highlights: [
      'In-home daylight shade testing across warm neutrals and mineral tones',
      'Eco-conscious matte emulsions and breathable limewash finishes',
      'Furniture masking, surface prep, and supervised finishing',
    ],
  },
  {
    id: 'wallpaper-installation',
    title: 'Wallpaper Selection & Installation',
    shortDesc:
      'Tactile grasscloth, linen-weave, and botanical rolls measured, matched, and installed seamlessly.',
    description:
      'From selecting pattern scale that suits your room height to laser-leveled wall priming and invisible seam alignment, our installers handle feature walls, foyers, and bedrooms cleanly.',
    image: categoryWallpapersImg,
    alt: 'Curated linen and botanical wallpaper rolls with brushed brass trim samples',
    timeline: '2–4 Days · Site Measure + Install',
    highlights: [
      'Curated sample books brought directly to your home for tactile comparison',
      'Precise wall assessment, priming, pattern matching, and clean trim edges',
      'Dedicated installation across feature walls, alcoves, and ceilings',
    ],
  },
  {
    id: 'interior-design',
    title: 'Interior Design Consultation',
    shortDesc:
      'End-to-end spatial styling pairing furniture proportions, lighting warmth, and cohesive palettes.',
    description:
      'Work one-on-one with an Aangan designer to define your room theme, furniture layout, lighting layering, and curated decor list—turning empty or mismatched rooms into calm, cohesive homes.',
    image: themeLuxuryImg,
    alt: 'Warm luxury living corner with fluted walnut paneling, travertine table, and soft lighting',
    timeline: '2–4 Weeks · Concept to Styling',
    highlights: [
      'Space planning, layout balance, and tailored moodboard direction',
      'Coordinated selection of wall colors, lighting, furnishings, and focal decor',
      'Dedicated design guidance for single rooms or full residence refreshes',
    ],
  },
]

export const ROOM_VISUALIZER_DATA = {
  eyebrow: 'Interactive Preview',
  heading: 'Imagine It. Visualize It. Make It Yours.',
  description:
    'Discover new possibilities for your space with our room design visualization experience.',
  image: roomVisualizerImg,
  imageAlt:
    'Warm contemporary living room paired with walnut, terracotta plaster, and woven linen material sample cards',
  moodSwatches: [
    {
      name: 'Ivory Limewash',
      wallHex: '#FBF9F5',
      trimHex: '#D8C5B2',
      woodHex: '#8A6246',
      note: 'Airy daylight neutral suited to Modern Minimalist living rooms.',
    },
    {
      name: 'Sandstone Beige',
      wallHex: '#E8DED1',
      trimHex: '#B7855A',
      woodHex: '#6B4632',
      note: 'Grounded warm beige pairing cleanly with oak and handwoven jute.',
    },
    {
      name: 'Warm Cocoa',
      wallHex: '#CBB59F',
      trimHex: '#8A6246',
      woodHex: '#3E2A20',
      note: 'Intimate earth-toned backdrop highlighting brass lighting and cream linen.',
    },
    {
      name: 'Muted Terracotta',
      wallHex: '#C98F6B',
      trimHex: '#6B4632',
      woodHex: '#302923',
      note: 'Sunbaked terracotta warmth inspired by Contemporary Indian courtyards.',
    },
  ],
}

export const FAQS = [
  {
    q: 'How does Aangan deliver solid timber furniture?',
    a: 'Solid walnut and teak furniture ships in protective crating via scheduled white-glove delivery within 10–14 business days across major Indian cities.',
  },
  {
    q: 'Can I book a color consultation before buying paint?',
    a: 'Yes. Use our Book a Consultation page to request a studio or in-home daylight swatch session before choosing final litres.',
  },
  {
    q: 'Are limewash and emulsion paints low-VOC?',
    a: 'All Aangan mineral limewash and interior wall emulsions are formulated low-VOC for comfortable indoor air quality.',
  },
]

export function formatInr(amount) {
  return `₹${amount.toLocaleString('en-IN')}`
}
