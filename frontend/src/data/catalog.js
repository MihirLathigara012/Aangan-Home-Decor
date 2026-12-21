import heroLivingImg from '../assets/hero-living.jpg'
import categoryPaintsImg from '../assets/category-paints.jpg'
import categoryWallpapersImg from '../assets/category-wallpapers.jpg'
import collectionLightingImg from '../assets/collection-lighting.jpg'
import categoryFurnitureImg from '../assets/category-furniture.jpg'
import collectionWoodImg from '../assets/collection-wood.jpg'
import collectionTextilesImg from '../assets/collection-textiles.jpg'
import collectionCeramicsImg from '../assets/collection-ceramics.jpg'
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

export const SHOP_CATEGORIES = [
  {
    id: 'paints-wall-colors',
    name: 'Paints & Wall Colors',
    subtitle: 'Mineral & limewash palettes',
    description:
      'Breathable clay emulsions and matte limewash tones crafted for soft daylight depth.',
    image: categoryPaintsImg,
    alt: 'Warm terracotta, sand beige, and espresso mineral paint swatches with limewash brush',
  },
  {
    id: 'wallpapers',
    name: 'Wallpapers',
    subtitle: 'Linen & botanical textures',
    description:
      'Tactile grasscloth, woven linen, and muted botanical wall coverings in earthy neutrals.',
    image: categoryWallpapersImg,
    alt: 'Textured linen and subtle botanical motif wallpaper rolls in taupe and caramel',
  },
  {
    id: 'lighting',
    name: 'Lighting',
    subtitle: 'Rattan, linen & brass lamps',
    description:
      'Warm ambient table lamps, sconces, and diffused fixtures in aged brass and woven cane.',
    image: collectionLightingImg,
    alt: 'Handwoven rattan shade and brushed antique brass table lamp glowing on a walnut table',
  },
  {
    id: 'furniture',
    name: 'Furniture',
    subtitle: 'Solid walnut & cane pieces',
    description:
      'Heirloom-grade solid timber lounge chairs, coffee tables, and fluted side tables.',
    image: categoryFurnitureImg,
    alt: 'Solid walnut and woven cane lounge armchair beside a fluted wooden side table',
  },
  {
    id: 'decorative-accessories',
    name: 'Decorative Accessories',
    subtitle: 'Ceramics & carved wood',
    description:
      'Hand-thrown stoneware vessels, walnut serving trays, and sculptural tabletop accents.',
    image: collectionCeramicsImg,
    alt: 'Trio of matte terracotta, chocolate brown, and warm cream ceramic vases on a walnut shelf',
  },
  {
    id: 'furnishings',
    name: 'Furnishings',
    subtitle: 'Handloom throws & cushions',
    description:
      'Soft organic cotton throws, textured linen cushions, and braided jute floor coverings.',
    image: collectionTextilesImg,
    alt: 'Folded organic linen throws and textured woven cushion covers in espresso and caramel tones',
  },
]

export const HOMEPAGE_CATEGORY_IDS = [
  'paints-wall-colors',
  'wallpapers',
  'lighting',
  'furniture',
]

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

export const PRODUCTS = [
  {
    id: 'kora-ceramic-vases',
    name: 'Kora Matte Stoneware Vase Trio',
    category: 'Decorative Accessories',
    themeId: 'modern-minimalist',
    price: 3450,
    originalPrice: 4200,
    badge: '18% Off',
    image: collectionCeramicsImg,
    alt: 'Trio of matte terracotta, cocoa, and speckled cream ceramic vases',
    material: 'Hand-thrown stoneware & terracotta clay',
    dimensions: 'Heights: 28 cm, 19 cm, 27 cm',
    finish: 'Unglazed matte earth slip',
    description:
      'Three organic-silhouette vessels wheel-thrown in terracotta, deep cocoa, and speckled oat glaze. Ideal for consoles, bookshelves, or dried botanical arrangements.',
    care: 'Wipe gently with a dry soft cloth. Suitable for dried stems or sealed with liner for fresh florals.',
  },
  {
    id: 'deodar-cane-armchair',
    name: 'Deodar Walnut & Cane Lounge Chair',
    category: 'Furniture',
    themeId: 'contemporary-indian',
    price: 18900,
    originalPrice: 22500,
    badge: '16% Off',
    image: categoryFurnitureImg,
    alt: 'Solid walnut wood lounge armchair with woven cane backrest and linen cushion',
    material: 'Seasoned walnut timber, natural rattan cane, oatmeal linen',
    dimensions: '72 W x 76 D x 78 H cm',
    finish: 'Hand-rubbed satin matte oil',
    description:
      'Crafted with sculpted armrests and a breathable hand-woven cane backrest, paired with a plush removable linen seat cushion for sunlit reading corners.',
    care: 'Dust wood surfaces regularly with a dry microfiber cloth; avoid harsh chemical cleaners.',
  },
  {
    id: 'surya-rattan-lamp',
    name: 'Surya Rattan & Brass Table Lamp',
    category: 'Lighting',
    themeId: 'natural-bohemian',
    price: 4850,
    originalPrice: null,
    badge: 'Bestseller',
    image: collectionLightingImg,
    alt: 'Handwoven rattan shade table lamp on antique brass stand',
    material: 'Handwoven natural rattan & brushed antique brass',
    dimensions: '34 Dia x 52 H cm',
    finish: 'Antique brushed brass & natural cane',
    description:
      'An airy lattice-woven rattan shade atop a turned antique brass base that casts a warm, dappled evening glow across bedside or console tables.',
    care: 'Compatible with E27 warm-white LED bulbs up to 15W (bulb not included).',
  },
  {
    id: 'aravali-linen-bundle',
    name: 'Aravali Handloom Throw & Cushion Set',
    category: 'Furnishings',
    themeId: 'natural-bohemian',
    price: 3600,
    originalPrice: null,
    badge: 'New Arrival',
    image: collectionTextilesImg,
    alt: 'Woven espresso, caramel, and oat throw blankets with linen cushions',
    material: '100% organic handspun cotton & Belgian flax linen',
    dimensions: 'Throw: 130 x 180 cm · Cushions: 45 x 45 cm',
    finish: 'Stonewashed soft texture with knotted fringes',
    description:
      'Curated textile bundle pairing herringbone and waffle-weave cotton throws with heavyweight linen cushion covers in rich earthy neutrals.',
    care: 'Gentle cold machine wash separately; line dry in shade.',
  },
  {
    id: 'vana-walnut-tray-set',
    name: 'Vana Carved Walnut Tray & Candle Set',
    category: 'Decorative Accessories',
    themeId: 'warm-luxury',
    price: 2950,
    originalPrice: 3500,
    badge: '15% Off',
    image: collectionWoodImg,
    alt: 'Handcrafted walnut serving tray, candle holders, and carved wooden bowl',
    material: 'Solid Indian walnut wood',
    dimensions: 'Tray: 38 x 26 cm · Candle holders: 24 & 18 cm',
    finish: 'Food-safe beeswax & walnut oil polish',
    description:
      'Hand-turned candle pillars and a softly rounded walnut tray sculpted from single-plank timber to anchor coffee tables and dining centerpieces.',
    care: 'Wipe with a lightly damp cloth and re-oil seasonally with mineral or beeswax polish.',
  },
  {
    id: 'mitti-limewash-kit',
    name: 'Mitti Mineral Limewash Paint Kit (4L)',
    category: 'Paints & Wall Colors',
    themeId: 'modern-minimalist',
    price: 2400,
    originalPrice: 2800,
    badge: '14% Off',
    image: categoryPaintsImg,
    alt: 'Earthy terracotta and warm beige mineral limewash paint swatches',
    material: 'Slaked mineral lime, natural earth pigments, zero-VOC binder',
    dimensions: '4 Litres · Covers approx. 180–220 sq. ft. (2 coats)',
    finish: 'Chalky velvety cloud-textured matte',
    description:
      'Breathable mineral limewash paint formulated with earthy iron-oxide pigments to create subtle plaster movement and soft tonal depth on interior walls.',
    care: 'Apply with a wide block limewash brush in cross-hatch strokes over primed mineral surfaces.',
  },
  {
    id: 'vanika-botanical-wallpaper',
    name: 'Vanika Botanical Textured Wallpaper Roll',
    category: 'Wallpapers',
    themeId: 'contemporary-indian',
    price: 4200,
    originalPrice: 4900,
    badge: '14% Off',
    image: categoryWallpapersImg,
    alt: 'Caramel botanical and linen weave wallpaper roll on wooden table',
    material: 'Heavyweight non-woven linen-embossed backing',
    dimensions: '0.53 m x 10 m roll (covers ~57 sq. ft.)',
    finish: 'Subtle linen grain matte print',
    description:
      'Delicate trailing leaf motifs rendered in warm caramel brown on an ivory-linen textured ground, ideal for bedrooms, foyers, and dining feature walls.',
    care: 'Paste-the-wall installation; gently wipeable with a dry or barely damp sponge.',
  },
  {
    id: 'aarav-walnut-coffee-table',
    name: 'Aarav Solid Walnut Center Table',
    category: 'Furniture',
    themeId: 'modern-minimalist',
    price: 24500,
    originalPrice: null,
    badge: 'Studio Pick',
    image: heroLivingImg,
    alt: 'Solid walnut low coffee table styled in a warm living room',
    material: 'Kiln-dried solid walnut wood',
    dimensions: '120 L x 65 W x 36 H cm',
    finish: 'Natural open-grain matte lacquer',
    description:
      'Architectural slab-leg coffee table highlighting continuous natural walnut grain—built low to complement contemporary sofas and woven rugs.',
    care: 'Use coasters for hot vessels; wipe spills promptly with a soft cloth.',
  },
  {
    id: 'geru-terracotta-emulsion',
    name: 'Geru Earth Velvet Wall Emulsion (4L)',
    category: 'Paints & Wall Colors',
    themeId: 'contemporary-indian',
    price: 2750,
    originalPrice: 3100,
    badge: 'Low VOC',
    image: servicePaintingImg,
    alt: 'Warm caramel terracotta interior wall paint with fan deck swatches',
    material: 'Washable mineral-rich acrylic emulsion',
    dimensions: '4 Litres · Covers approx. 240 sq. ft.',
    finish: 'Soft satin-matte',
    description:
      'Rich roasted terracotta-caramel interior paint engineered for smooth coverage, warm light reflection, and easy everyday wipeability.',
    care: 'Allow 14 days full cure before gentle damp cleaning.',
  },
  {
    id: 'tarang-grasscloth-wallpaper',
    name: 'Tarang Natural Grasscloth Wallpaper Roll',
    category: 'Wallpapers',
    themeId: 'warm-luxury',
    price: 5400,
    originalPrice: null,
    badge: 'Artisan Weave',
    image: categoryWallpapersImg,
    alt: 'Textured taupe woven wallpaper roll with brass accent strips',
    material: 'Woven sisal & linen paper backing',
    dimensions: '0.91 m x 5.5 m roll (~54 sq. ft.)',
    finish: 'Natural horizontal slub texture',
    description:
      'Hand-loomed warm taupe grasscloth wallcovering bringing organic depth and subtle acoustic softness to study rooms and lounges.',
    care: 'Vacuum gently using a soft brush attachment; avoid direct moisture.',
  },
  {
    id: 'noor-brass-wall-sconce',
    name: 'Noor Fluted Brass Wall Sconce',
    category: 'Lighting',
    themeId: 'warm-luxury',
    price: 6200,
    originalPrice: 7200,
    badge: '14% Off',
    image: themeLuxuryImg,
    alt: 'Brushed brass architectural wall sconce glowing on walnut paneling',
    material: 'Solid spun brass with warm diffuser',
    dimensions: '18 W x 11 D x 26 H cm',
    finish: 'Aged satin brass',
    description:
      'Curved architectural wall sconce washing upward and downward light softly across timber paneling or limewashed accent walls.',
    care: 'Hardwired installation recommended; dust brass with a dry lint-free cloth.',
  },
  {
    id: 'chatai-jute-area-rug',
    name: 'Chatai Braided Jute & Wool Rug (5x8 ft)',
    category: 'Furnishings',
    themeId: 'modern-minimalist',
    price: 8900,
    originalPrice: 10500,
    badge: '15% Off',
    image: themeMinimalistImg,
    alt: 'Textured woven natural jute area rug anchoring a minimalist sofa',
    material: 'Hand-braided natural jute & New Zealand wool blend',
    dimensions: '150 x 240 cm (5 x 8 ft)',
    finish: 'Flatweave natural sand tone',
    description:
      'Durable textured floor rug combining golden jute strength with wool softness underfoot—sized for living spaces and bedrooms.',
    care: 'Vacuum regularly without beater bar; blot spills immediately.',
  },
]

export const HOMEPAGE_FEATURED_IDS = [
  'kora-ceramic-vases',
  'deodar-cane-armchair',
  'surya-rattan-lamp',
  'aravali-linen-bundle',
]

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
