/**
 * Static-host fallback API engine for GitHub Pages (when no live backend URL is configured).
 * Mirrors all Aangan Home Decor endpoints, 20-collection structure, and strict RBAC rules
 * inside localStorage so every Customer, Seller, and Admin flow works seamlessly on static hosting.
 */

const STORAGE_KEY = 'aangan_static_db_v1'
const DEFAULT_SEED_HASH = 'ff7bd97b1a7789ddd2775122fd6817f3173672da9f802ceec57f284325bf589f'

const CATEGORY_META = {
  'Paints & Wall Colors': {
    subtitle: 'Mineral & limewash palettes',
    fallbackImage: '/uploads/catalog/category-paints.jpg',
  },
  Wallpapers: {
    subtitle: 'Linen & botanical textures',
    fallbackImage: '/uploads/catalog/category-wallpapers.jpg',
  },
  Lighting: {
    subtitle: 'Rattan, linen & brass lamps',
    fallbackImage: '/uploads/catalog/collection-lighting.jpg',
  },
  Furniture: {
    subtitle: 'Solid walnut & cane pieces',
    fallbackImage: '/uploads/catalog/category-furniture.jpg',
  },
  'Decorative Accessories': {
    subtitle: 'Ceramics & carved wood',
    fallbackImage: '/uploads/catalog/collection-ceramics.jpg',
  },
  Furnishings: {
    subtitle: 'Handloom throws & cushions',
    fallbackImage: '/uploads/catalog/collection-textiles.jpg',
  },
}

const STYLE_VISUALS = {
  modern: '/uploads/catalog/theme-minimalist.jpg',
  'modern-minimalist': '/uploads/catalog/theme-minimalist.jpg',
  traditional: '/uploads/catalog/theme-indian.jpg',
  'contemporary-indian': '/uploads/catalog/theme-indian.jpg',
  luxury: '/uploads/catalog/theme-luxury.jpg',
  'warm-luxury': '/uploads/catalog/theme-luxury.jpg',
  minimal: '/uploads/catalog/room-visualizer.jpg',
  bohemian: '/uploads/catalog/collection-textiles.jpg',
}

const ROOM_PLACEMENTS = [
  'Main focal seating area',
  'Beside natural daylight window',
  'Accent corner lighting',
  'Feature wall backdrop',
]

function makeId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

async function sha256Hex(text) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = new TextEncoder().encode(String(text))
    const digest = await crypto.subtle.digest('SHA-256', buf)
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }
  return String(text)
}

function httpErr(status, message) {
  const err = new Error(message)
  err.status = status
  return err
}

function createInitialDb() {
  const now = new Date().toISOString()

  const users = [
    {
      _id: 'usr_priya',
      name: 'Priya Sharma',
      email: 'priya@aangan.in',
      phone: '9876543210',
      password_hash: DEFAULT_SEED_HASH,
      role: 'customer',
      status: 'active',
      created_at: now,
    },
    {
      _id: 'usr_seller1',
      name: 'Aarav Mehta',
      email: 'seller@aangan.in',
      phone: '9876543211',
      password_hash: DEFAULT_SEED_HASH,
      role: 'seller',
      status: 'active',
      created_at: now,
    },
    {
      _id: 'usr_seller2',
      name: 'Meera Patel',
      email: 'seller2@aangan.in',
      phone: '9876543212',
      password_hash: DEFAULT_SEED_HASH,
      role: 'seller',
      status: 'active',
      created_at: now,
    },
    {
      _id: 'usr_admin',
      name: 'Aangan Admin',
      email: 'admin@aangan.in',
      phone: '9876543213',
      password_hash: DEFAULT_SEED_HASH,
      role: 'admin',
      status: 'active',
      created_at: now,
    },
  ]

  const addresses = [
    {
      _id: 'addr_1',
      user_id: 'usr_priya',
      label: 'Home',
      address_line: '14 Courtyard Residency, Satellite Road',
      city: 'Ahmedabad',
      state: 'Gujarat',
      pincode: '380015',
      created_at: now,
    },
    {
      _id: 'addr_2',
      user_id: 'usr_priya',
      label: 'Office',
      address_line: 'Suite 402, Heritage House, Fort',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      created_at: now,
    },
  ]

  const seller_profiles = [
    {
      _id: 'sell_crafts',
      user_id: 'usr_seller1',
      shop_name: 'Aangan Crafts Studio',
      gst_number: '24AABCA1234E1Z5',
      approval_status: 'approved',
      created_at: now,
    },
    {
      _id: 'sell_terra',
      user_id: 'usr_seller2',
      shop_name: 'Terracotta & Brass Co.',
      gst_number: '24AABCT5678G1Z9',
      approval_status: 'approved',
      created_at: now,
    },
  ]

  const categories = [
    { _id: 'cat_paints', name: 'Paints & Wall Colors', parent_id: null, commission_percent: '8.00', created_at: now },
    { _id: 'cat_wallpapers', name: 'Wallpapers', parent_id: null, commission_percent: '10.00', created_at: now },
    { _id: 'cat_lighting', name: 'Lighting', parent_id: null, commission_percent: '15.00', created_at: now },
    { _id: 'cat_furniture', name: 'Furniture', parent_id: null, commission_percent: '10.00', created_at: now },
    { _id: 'cat_decor', name: 'Decorative Accessories', parent_id: null, commission_percent: '12.00', created_at: now },
    { _id: 'cat_furnishings', name: 'Furnishings', parent_id: null, commission_percent: '12.00', created_at: now },
  ]

  const rawCatalog = [
    {
      id: 'prod_kora',
      name: 'Kora Matte Stoneware Vase Trio',
      cat: 'cat_decor',
      seller: 'sell_terra',
      desc: 'Three organic-silhouette vessels wheel-thrown in terracotta, deep cocoa, and speckled oat glaze. Ideal for consoles and bookshelves. Heights: 28 cm, 19 cm, 27 cm.',
      imgs: ['/uploads/catalog/collection-ceramics.jpg', '/uploads/catalog/theme-minimalist.jpg'],
      vars: [
        { id: 'var_kora_1', sku: 'KORA-VASE-TRIO', size: 'Set of 3', colour: 'Terracotta & Oat', price: '3450.00', stock: 18 },
        { id: 'var_kora_2', sku: 'KORA-VASE-COCOA', size: 'Tall Single', colour: 'Deep Cocoa', price: '1650.00', stock: 24 },
      ],
    },
    {
      id: 'prod_deodar',
      name: 'Deodar Walnut & Cane Lounge Chair',
      cat: 'cat_furniture',
      seller: 'sell_crafts',
      desc: 'Crafted with sculpted walnut armrests and a breathable hand-woven cane backrest, paired with a plush removable oatmeal linen seat cushion. Dimensions: 72 W x 76 D x 78 H cm.',
      imgs: ['/uploads/catalog/category-furniture.jpg', '/uploads/catalog/theme-indian.jpg'],
      vars: [
        { id: 'var_deodar_1', sku: 'DEODAR-CHR-OAT', size: 'Standard Lounge', colour: 'Walnut & Oatmeal Linen', price: '18900.00', stock: 9 },
        { id: 'var_deodar_2', sku: 'DEODAR-CHR-TERRA', size: 'Standard Lounge', colour: 'Walnut & Terracotta', price: '19400.00', stock: 6 },
      ],
    },
    {
      id: 'prod_surya',
      name: 'Surya Rattan & Brass Table Lamp',
      cat: 'cat_lighting',
      seller: 'sell_terra',
      desc: 'An airy lattice-woven rattan shade atop a turned antique brass base that casts a warm, dappled evening glow across bedside or console tables. 34 Dia x 52 H cm.',
      imgs: ['/uploads/catalog/collection-lighting.jpg', '/uploads/catalog/theme-luxury.jpg'],
      vars: [
        { id: 'var_surya_1', sku: 'SURYA-LMP-STD', size: '52 cm Tall', colour: 'Antique Brass & Natural Cane', price: '4850.00', stock: 14 },
        { id: 'var_surya_2', sku: 'SURYA-LMP-MINI', size: '38 cm Bedside', colour: 'Warm Brass & Cane', price: '3750.00', stock: 20 },
      ],
    },
    {
      id: 'prod_aravali',
      name: 'Aravali Handloom Throw & Cushion Set',
      cat: 'cat_furnishings',
      seller: 'sell_crafts',
      desc: 'Curated textile bundle pairing herringbone and waffle-weave organic cotton throws with heavyweight Belgian flax linen cushion covers in earthy neutrals.',
      imgs: ['/uploads/catalog/collection-textiles.jpg', '/uploads/catalog/hero-living.jpg'],
      vars: [
        { id: 'var_aravali_1', sku: 'ARAVALI-SET-ESP', size: '1 Throw + 2 Cushions', colour: 'Espresso & Caramel', price: '3600.00', stock: 22 },
        { id: 'var_aravali_2', sku: 'ARAVALI-SET-OAT', size: '1 Throw + 2 Cushions', colour: 'Sandstone & Ivory', price: '3600.00', stock: 16 },
      ],
    },
    {
      id: 'prod_vana',
      name: 'Vana Carved Walnut Tray & Candle Set',
      cat: 'cat_decor',
      seller: 'sell_crafts',
      desc: 'Hand-turned candle pillars and a softly rounded walnut tray sculpted from single-plank Indian walnut timber with beeswax polish.',
      imgs: ['/uploads/catalog/collection-wood.jpg', '/uploads/catalog/theme-luxury.jpg'],
      vars: [
        { id: 'var_vana_1', sku: 'VANA-TRAY-SET', size: 'Tray + 2 Pillars', colour: 'Natural Walnut', price: '2950.00', stock: 15 },
        { id: 'var_vana_2', sku: 'VANA-TRAY-ONLY', size: '38 x 26 cm Tray', colour: 'Smoked Walnut', price: '1950.00', stock: 25 },
      ],
    },
    {
      id: 'prod_mitti',
      name: 'Mitti Mineral Limewash Paint Kit (4L)',
      cat: 'cat_paints',
      seller: 'sell_crafts',
      desc: 'Breathable zero-VOC mineral limewash paint formulated with natural earth pigments to create subtle plaster movement and soft tonal depth. Covers approx. 200 sq. ft.',
      imgs: ['/uploads/catalog/category-paints.jpg', '/uploads/catalog/service-painting.jpg'],
      vars: [
        { id: 'var_mitti_1', sku: 'MITTI-LW-IVORY', size: '4 Litres', colour: 'Ivory Limewash', price: '2400.00', stock: 40 },
        { id: 'var_mitti_2', sku: 'MITTI-LW-SAND', size: '4 Litres', colour: 'Sandstone Beige', price: '2450.00', stock: 32 },
      ],
    },
    {
      id: 'prod_vanika',
      name: 'Vanika Botanical Textured Wallpaper Roll',
      cat: 'cat_wallpapers',
      seller: 'sell_terra',
      desc: 'Delicate trailing leaf motifs rendered in warm caramel brown on a heavyweight non-woven ivory-linen textured backing. 0.53 m x 10 m roll.',
      imgs: ['/uploads/catalog/category-wallpapers.jpg', '/uploads/catalog/room-visualizer.jpg'],
      vars: [
        { id: 'var_vanika_1', sku: 'VANIKA-WP-CARAMEL', size: '0.53m x 10m Roll', colour: 'Caramel on Ivory Linen', price: '4200.00', stock: 28 },
        { id: 'var_vanika_2', sku: 'VANIKA-WP-TAUPE', size: '0.53m x 10m Roll', colour: 'Warm Taupe Linen', price: '4200.00', stock: 19 },
      ],
    },
    {
      id: 'prod_aarav',
      name: 'Aarav Solid Walnut Center Table',
      cat: 'cat_furniture',
      seller: 'sell_crafts',
      desc: 'Architectural slab-leg coffee table highlighting continuous kiln-dried walnut wood grain—built low to complement contemporary sofas. 120 L x 65 W x 36 H cm.',
      imgs: ['/uploads/catalog/hero-living.jpg', '/uploads/catalog/category-furniture.jpg'],
      vars: [
        { id: 'var_aarav_1', sku: 'AARAV-TBL-120', size: '120 x 65 cm', colour: 'Natural Walnut Matte', price: '24500.00', stock: 5 },
        { id: 'var_aarav_2', sku: 'AARAV-TBL-140', size: '140 x 75 cm', colour: 'Deep Espresso Walnut', price: '27900.00', stock: 4 },
      ],
    },
    {
      id: 'prod_geru',
      name: 'Geru Earth Velvet Wall Emulsion (4L)',
      cat: 'cat_paints',
      seller: 'sell_terra',
      desc: 'Rich roasted terracotta-caramel interior emulsion engineered for low-VOC comfort, smooth satin-matte coverage, and easy everyday wipeability.',
      imgs: ['/uploads/catalog/service-painting.jpg', '/uploads/catalog/category-paints.jpg'],
      vars: [
        { id: 'var_geru_1', sku: 'GERU-EM-TERRA', size: '4 Litres', colour: 'Muted Terracotta', price: '2750.00', stock: 30 },
        { id: 'var_geru_2', sku: 'GERU-EM-COCOA', size: '4 Litres', colour: 'Warm Cocoa', price: '2750.00', stock: 26 },
      ],
    },
    {
      id: 'prod_tarang',
      name: 'Tarang Natural Grasscloth Wallpaper Roll',
      cat: 'cat_wallpapers',
      seller: 'sell_crafts',
      desc: 'Hand-loomed warm taupe grasscloth wallcovering bringing organic horizontal slub depth and subtle acoustic softness to lounges and study rooms.',
      imgs: ['/uploads/catalog/category-wallpapers.jpg', '/uploads/catalog/theme-luxury.jpg'],
      vars: [
        { id: 'var_tarang_1', sku: 'TARANG-WP-TAUPE', size: '0.91m x 5.5m Roll', colour: 'Warm Taupe Sisal', price: '5400.00', stock: 12 },
      ],
    },
    {
      id: 'prod_noor',
      name: 'Noor Fluted Brass Wall Sconce',
      cat: 'cat_lighting',
      seller: 'sell_terra',
      desc: 'Curved architectural spun-brass wall sconce casting upward and downward warm light softly across fluted walnut paneling or limewashed accent walls.',
      imgs: ['/uploads/catalog/theme-luxury.jpg', '/uploads/catalog/collection-lighting.jpg'],
      vars: [
        { id: 'var_noor_1', sku: 'NOOR-SCN-BRASS', size: '18 x 11 x 26 cm', colour: 'Aged Satin Brass', price: '6200.00', stock: 11 },
      ],
    },
    {
      id: 'prod_chatai',
      name: 'Chatai Braided Jute & Wool Rug (5x8 ft)',
      cat: 'cat_furnishings',
      seller: 'sell_crafts',
      desc: 'Durable hand-braided flatweave area rug combining golden jute strength with New Zealand wool softness underfoot—sized for sunlit living rooms.',
      imgs: ['/uploads/catalog/theme-minimalist.jpg', '/uploads/catalog/collection-textiles.jpg'],
      vars: [
        { id: 'var_chatai_1', sku: 'CHATAI-RUG-5X8', size: '5 x 8 ft', colour: 'Natural Sand & Oat', price: '8900.00', stock: 8 },
        { id: 'var_chatai_2', sku: 'CHATAI-RUG-6X9', size: '6 x 9 ft', colour: 'Natural Sand & Oat', price: '11400.00', stock: 5 },
      ],
    },
  ]

  const products = []
  const product_images = []
  const product_variants = []

  for (const item of rawCatalog) {
    products.push({
      _id: item.id,
      seller_id: item.seller,
      category_id: item.cat,
      name: item.name,
      description: item.desc,
      status: 'approved',
      created_at: now,
    })
    item.imgs.forEach((url, idx) => {
      product_images.push({
        _id: `${item.id}_img_${idx}`,
        product_id: item.id,
        image_url: url,
        sort_order: idx,
        created_at: now,
      })
    })
    item.vars.forEach((v) => {
      product_variants.push({
        _id: v.id,
        product_id: item.id,
        sku: v.sku,
        size: v.size,
        colour: v.colour,
        price: v.price,
        stock: v.stock,
        created_at: now,
      })
    })
  }

  return {
    users,
    addresses,
    seller_profiles,
    categories,
    products,
    product_images,
    product_variants,
    design_projects: [
      {
        _id: 'proj_1',
        customer_id: 'usr_priya',
        title: '2BHK Warm Living Makeover',
        style: 'modern',
        budget: '85000.00',
        status: 'active',
        created_at: now,
      },
    ],
    rooms: [
      {
        _id: 'room_1',
        project_id: 'proj_1',
        room_type: 'living',
        length_ft: '12.00',
        width_ft: '14.00',
        photo_url: '/uploads/catalog/hero-living.jpg',
        created_at: now,
      },
    ],
    ai_generations: [
      {
        _id: 'gen_1',
        room_id: 'room_1',
        prompt: 'Warm Modern Minimalist living room with walnut center table, cane lounge chair, and woven rattan lamp',
        input_image_url: '/uploads/catalog/hero-living.jpg',
        output_image_url: '/uploads/catalog/room-visualizer.jpg',
        status: 'done',
        cost: '0.0450',
        created_at: now,
      },
    ],
    designs: [
      {
        _id: 'des_1',
        room_id: 'room_1',
        generation_id: 'gen_1',
        version: 1,
        status: 'approved',
        created_at: now,
      },
    ],
    design_items: [
      { _id: 'di_1', design_id: 'des_1', variant_id: 'var_deodar_1', quantity: 1, placement: 'Near sunlit courtyard window', created_at: now },
      { _id: 'di_2', design_id: 'des_1', variant_id: 'var_surya_1', quantity: 1, placement: 'Beside walnut console corner', created_at: now },
      { _id: 'di_3', design_id: 'des_1', variant_id: 'var_aarav_1', quantity: 1, placement: 'Center seating zone', created_at: now },
    ],
    ai_messages: [
      {
        _id: 'msg_1',
        user_id: 'usr_priya',
        project_id: 'proj_1',
        sender: 'customer',
        message: 'Suggest warm wooden furniture and rattan lighting for my 12x14 ft living room.',
        created_at: now,
      },
      {
        _id: 'msg_2',
        user_id: 'usr_priya',
        project_id: 'proj_1',
        sender: 'ai',
        message:
          'Paired the Deodar Walnut & Cane Lounge Chair with the Surya Rattan & Brass Table Lamp and Aarav Center Table to keep sightlines airy and warm.',
        created_at: now,
      },
    ],
    cart_items: [
      { _id: 'cart_1', user_id: 'usr_priya', variant_id: 'var_kora_1', quantity: 1, design_item_id: null, created_at: now },
    ],
    orders: [
      {
        _id: 'ord_1001',
        customer_id: 'usr_priya',
        address_id: 'addr_1',
        ship_address_line: '14 Courtyard Residency, Satellite Road',
        ship_city: 'Ahmedabad',
        ship_state: 'Gujarat',
        ship_pincode: '380015',
        total_amount: '23750.00',
        status: 'completed',
        created_at: now,
      },
    ],
    order_items: [
      {
        _id: 'oi_1',
        order_id: 'ord_1001',
        variant_id: 'var_deodar_1',
        seller_id: 'sell_crafts',
        design_item_id: 'di_1',
        quantity: 1,
        unit_price: '18900.00',
        status: 'delivered',
        tracking_number: 'AAG-BLUEDART-8841',
        created_at: now,
      },
      {
        _id: 'oi_2',
        order_id: 'ord_1001',
        variant_id: 'var_surya_1',
        seller_id: 'sell_terra',
        design_item_id: 'di_2',
        quantity: 1,
        unit_price: '4850.00',
        status: 'delivered',
        tracking_number: 'AAG-DELHIVERY-2093',
        created_at: now,
      },
    ],
    reviews: [
      {
        _id: 'rev_1',
        order_item_id: 'oi_1',
        rating: 5,
        comment: 'Beautiful walnut joinery and super comfortable cane backrest. Matched our AI room render!',
        created_at: now,
      },
    ],
    payments: [
      {
        _id: 'pay_1',
        order_id: 'ord_1001',
        gateway_ref: 'pay_UPI_AAG_1001',
        method: 'UPI',
        amount: '23750.00',
        status: 'paid',
        refunded_amount: '0.00',
        created_at: now,
      },
    ],
    seller_payouts: [
      {
        _id: 'payout_1',
        seller_id: 'sell_crafts',
        amount: '17010.00',
        status: 'paid',
        bank_ref: 'UTR_HDFC_2026122301',
        paid_at: now,
        created_at: now,
      },
      {
        _id: 'payout_2',
        seller_id: 'sell_terra',
        amount: '4122.50',
        status: 'paid',
        bank_ref: 'UTR_ICIC_2026122302',
        paid_at: now,
        created_at: now,
      },
    ],
    commissions: [
      {
        _id: 'comm_1',
        order_item_id: 'oi_1',
        rate_percent: '10.00',
        amount: '1890.00',
        status: 'confirmed',
        payout_id: 'payout_1',
        created_at: now,
      },
      {
        _id: 'comm_2',
        order_item_id: 'oi_2',
        rate_percent: '15.00',
        amount: '727.50',
        status: 'confirmed',
        payout_id: 'payout_2',
        created_at: now,
      },
    ],
  }
}

function loadDb() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore corrupted storage
  }
  const fresh = createInitialDb()
  saveDb(fresh)
  return fresh
}

function saveDb(db) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

function safeUser(u) {
  if (!u) return null
  const copy = { ...u }
  delete copy.password_hash
  return copy
}

function makeToken(userId) {
  return `static.${btoa(userId)}`
}

function getAuthContext(db, token) {
  if (!token || !token.startsWith('static.')) return null
  try {
    const userId = atob(token.slice(7))
    const user = db.users.find((u) => u._id === userId)
    if (!user) throw httpErr(401, 'User account not found.')
    if (user.status === 'blocked') throw httpErr(403, 'This account is currently blocked.')
    const sellerProfile =
      user.role === 'seller'
        ? db.seller_profiles.find((s) => s.user_id === user._id) || null
        : null
    return { user, sellerProfile }
  } catch (err) {
    if (err.status) throw err
    throw httpErr(401, 'Invalid or expired authentication token.')
  }
}

function requireAuth(db, token) {
  const ctx = getAuthContext(db, token)
  if (!ctx) throw httpErr(401, 'Authentication required. Please sign in.')
  return ctx
}

function requireRole(ctx, ...roles) {
  if (!roles.includes(ctx.user.role)) {
    throw httpErr(403, `Access restricted to roles: ${roles.join(', ')}.`)
  }
}

function enrichProducts(db, rawProducts, { includeSensitiveSeller = false, includeCommission = false } = {}) {
  return rawProducts.map((prod) => {
    const imgs = db.product_images
      .filter((i) => i.product_id === prod._id)
      .sort((a, b) => a.sort_order - b.sort_order)
    const vars = db.product_variants.filter((v) => v.product_id === prod._id)
    const rawCat = db.categories.find((c) => c._id === prod.category_id) || null
    const cat = rawCat ? { ...rawCat } : null
    if (cat && !includeCommission) delete cat.commission_percent

    const rawSeller = db.seller_profiles.find((s) => s._id === prod.seller_id) || null
    const seller = rawSeller
      ? includeSensitiveSeller
        ? { ...rawSeller }
        : { _id: rawSeller._id, id: rawSeller._id, shop_name: rawSeller.shop_name }
      : null

    const varIds = new Set(vars.map((v) => v._id))
    const oiIds = new Set(
      db.order_items.filter((oi) => varIds.has(oi.variant_id)).map((oi) => oi._id)
    )
    const prodReviews = db.reviews.filter((r) => oiIds.has(r.order_item_id))

    const prices = vars.map((v) => Number(v.price))
    const totalStock = vars.reduce((s, v) => s + Number(v.stock || 0), 0)
    const minPrice = prices.length ? Math.min(...prices) : 0
    const ratingAvg = prodReviews.length
      ? Number((prodReviews.reduce((a, b) => a + b.rating, 0) / prodReviews.length).toFixed(1))
      : null

    return {
      ...prod,
      id: prod._id,
      category: cat,
      categoryName: cat?.name || 'Uncategorized',
      seller,
      sellerName: seller?.shop_name || 'Aangan Studio',
      images: imgs,
      primaryImage: imgs[0]?.image_url || '/uploads/catalog/hero-living.jpg',
      variants: vars,
      defaultVariant: vars[0] || null,
      price: minPrice,
      totalStock,
      ratingAvg,
      reviewCount: prodReviews.length,
    }
  })
}

function buildCartItems(db, userId) {
  return db.cart_items
    .filter((c) => c.user_id === userId)
    .map((entry) => {
      const variant = db.product_variants.find((v) => v._id === entry.variant_id)
      if (!variant) return null
      const product = db.products.find((p) => p._id === variant.product_id)
      if (!product) return null
      const img = db.product_images.find((i) => i.product_id === product._id)
      const cat = db.categories.find((c) => c._id === product.category_id)
      const seller = db.seller_profiles.find((s) => s._id === product.seller_id)
      return {
        ...entry,
        id: entry._id,
        variant,
        productId: product._id,
        name: product.name,
        category: cat?.name || 'Decor',
        sellerName: seller?.shop_name || 'Aangan Studio',
        image: img?.image_url || '/uploads/catalog/hero-living.jpg',
        price: Number(variant.price),
        stock: variant.stock,
        sku: variant.sku,
        size: variant.size,
        colour: variant.colour,
      }
    })
    .filter(Boolean)
}

function populateAiProjects(db, userId) {
  return db.design_projects
    .filter((p) => p.customer_id === userId)
    .map((proj) => {
      const rooms = db.rooms
        .filter((r) => r.project_id === proj._id)
        .map((rm) => {
          const designs = db.designs
            .filter((d) => d.room_id === rm._id)
            .sort((a, b) => b.version - a.version)
            .map((des) => {
              const rawGen = db.ai_generations.find((g) => g._id === des.generation_id)
              const gen = rawGen ? { ...rawGen } : null
              if (gen) delete gen.cost
              const items = db.design_items
                .filter((di) => di.design_id === des._id)
                .map((di) => {
                  const variant = db.product_variants.find((v) => v._id === di.variant_id)
                  const product = variant
                    ? db.products.find((p) => p._id === variant.product_id)
                    : null
                  const img = product
                    ? db.product_images.find((i) => i.product_id === product._id)
                    : null
                  return {
                    ...di,
                    id: di._id,
                    variant,
                    productId: product?._id || null,
                    productName: product?.name || 'Decor Item',
                    image: img?.image_url || '/uploads/catalog/hero-living.jpg',
                    unitPrice: variant ? Number(variant.price) : 0,
                  }
                })
              return { ...des, id: des._id, generation: gen, items }
            })
          return { ...rm, id: rm._id, designs }
        })
      return { ...proj, id: proj._id, rooms }
    })
}

const COLLECTION_GROUPS = {
  users: 'Users',
  addresses: 'Users',
  seller_profiles: 'Users',
  design_projects: 'Interior & AI',
  rooms: 'Interior & AI',
  ai_generations: 'Interior & AI',
  designs: 'Interior & AI',
  design_items: 'Interior & AI',
  ai_messages: 'Interior & AI',
  categories: 'Products',
  products: 'Products',
  product_images: 'Products',
  product_variants: 'Products',
  cart_items: 'Shopping',
  orders: 'Shopping',
  order_items: 'Shopping',
  reviews: 'Shopping',
  payments: 'Paisa',
  seller_payouts: 'Paisa',
  commissions: 'Paisa',
}

export async function handleStaticApiRequest(path, { method = 'GET', body, token } = {}) {
  const db = loadDb()
  const [pathname, rawQuery = ''] = path.split('?')
  const query = new URLSearchParams(rawQuery)
  const m = method.toUpperCase()

  // AUTH
  if (m === 'POST' && pathname === '/auth/login') {
    const loginValue = (body?.identifier || body?.email || '').trim().toLowerCase()
    const pwd = body?.password || ''
    if (!loginValue || !pwd) throw httpErr(400, 'Email or phone and password are required.')
    const user = db.users.find(
      (u) => u.email.toLowerCase() === loginValue || u.phone === loginValue
    )
    const hash = await sha256Hex(pwd)
    if (!user || user.password_hash !== hash) throw httpErr(401, 'Invalid credentials.')
    if (user.status === 'blocked') {
      throw httpErr(403, 'Your account has been blocked by an administrator.')
    }
    const sellerProfile =
      user.role === 'seller'
        ? db.seller_profiles.find((s) => s.user_id === user._id) || null
        : null
    const addresses = db.addresses.filter((a) => a.user_id === user._id)
    return {
      success: true,
      token: makeToken(user._id),
      user: safeUser(user),
      sellerProfile,
      addresses,
    }
  }

  if (m === 'POST' && pathname === '/auth/register') {
    const { name, email, phone, password, role = 'customer', sellerProfile } = body || {}
    if (!name?.trim() || !email?.trim() || !phone?.trim() || !password) {
      throw httpErr(400, 'Name, email, phone, and password are required.')
    }
    if (!['customer', 'seller'].includes(role)) {
      throw httpErr(400, 'Registration role must be customer or seller.')
    }
    if (db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      throw httpErr(409, 'Email is already registered.')
    }
    const hash = await sha256Hex(password)
    const newUser = {
      _id: makeId('usr'),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password_hash: hash,
      role,
      status: 'active',
      created_at: new Date().toISOString(),
    }
    db.users.push(newUser)

    let createdSeller = null
    if (role === 'seller' && sellerProfile?.shop_name && sellerProfile?.gst_number) {
      createdSeller = {
        _id: makeId('sell'),
        user_id: newUser._id,
        shop_name: sellerProfile.shop_name.trim(),
        gst_number: sellerProfile.gst_number.trim().toUpperCase(),
        approval_status: 'pending',
        created_at: new Date().toISOString(),
      }
      db.seller_profiles.push(createdSeller)
    }
    saveDb(db)
    return {
      success: true,
      token: makeToken(newUser._id),
      user: safeUser(newUser),
      sellerProfile: createdSeller,
    }
  }

  if (m === 'GET' && pathname === '/auth/me') {
    const ctx = requireAuth(db, token)
    const addresses = db.addresses.filter((a) => a.user_id === ctx.user._id)
    return {
      success: true,
      user: safeUser(ctx.user),
      sellerProfile: ctx.sellerProfile,
      addresses,
    }
  }

  // ADDRESSES
  if (pathname === '/addresses') {
    const ctx = requireAuth(db, token)
    if (m === 'GET') {
      return { success: true, addresses: db.addresses.filter((a) => a.user_id === ctx.user._id) }
    }
    if (m === 'POST') {
      const address = {
        _id: makeId('addr'),
        user_id: ctx.user._id,
        label: body.label || 'Home',
        address_line: body.address_line,
        city: body.city,
        state: body.state,
        pincode: body.pincode,
        created_at: new Date().toISOString(),
      }
      db.addresses.unshift(address)
      saveDb(db)
      return { success: true, address }
    }
  }

  if (pathname.startsWith('/addresses/')) {
    const ctx = requireAuth(db, token)
    const id = pathname.split('/')[2]
    const idx = db.addresses.findIndex((a) => a._id === id && a.user_id === ctx.user._id)
    if (idx === -1) throw httpErr(404, 'Address not found.')
    if (m === 'DELETE') {
      db.addresses.splice(idx, 1)
      saveDb(db)
      return { success: true }
    }
    if (m === 'PUT') {
      Object.assign(db.addresses[idx], body)
      saveDb(db)
      return { success: true, address: db.addresses[idx] }
    }
  }

  // CATEGORIES
  if (pathname === '/categories') {
    const ctx = getAuthContext(db, token)
    if (m === 'GET') {
      const canSeeComm = ctx?.user?.role === 'admin' || ctx?.user?.role === 'seller'
      const categories = db.categories.map((cat) => {
        const meta = CATEGORY_META[cat.name] || {}
        const approvedInCat = db.products.filter(
          (p) => p.category_id === cat._id && p.status === 'approved'
        )
        const firstImg = approvedInCat.length
          ? db.product_images.find((i) => i.product_id === approvedInCat[0]._id)?.image_url
          : null
        const copy = { ...cat }
        if (!canSeeComm) delete copy.commission_percent
        return {
          ...copy,
          id: cat._id,
          subtitle: meta.subtitle || 'Curated home decor',
          image: firstImg || meta.fallbackImage || '/uploads/catalog/hero-living.jpg',
          productCount: approvedInCat.length,
        }
      })
      return { success: true, categories }
    }
    if (m === 'POST') {
      const auth = requireAuth(db, token)
      requireRole(auth, 'admin')
      const category = {
        _id: makeId('cat'),
        name: body.name.trim(),
        parent_id: null,
        commission_percent: Number(body.commission_percent || 10).toFixed(2),
        created_at: new Date().toISOString(),
      }
      db.categories.push(category)
      saveDb(db)
      return { success: true, category }
    }
  }

  // PRODUCTS
  if (pathname === '/products') {
    const ctx = getAuthContext(db, token)
    if (m === 'GET') {
      const isAdmin = ctx?.user?.role === 'admin'
      let list = db.products.filter((p) =>
        isAdmin && query.get('includeAll') === 'true' ? true : p.status === 'approved'
      )
      const catFilter = query.get('category')
      if (catFilter && catFilter !== 'All') {
        const cat = db.categories.find((c) => c.name === catFilter)
        list = cat ? list.filter((p) => p.category_id === cat._id) : []
      }
      const q = (query.get('q') || '').trim().toLowerCase()
      if (q) {
        list = list.filter((p) => `${p.name} ${p.description}`.toLowerCase().includes(q))
      }
      const enriched = enrichProducts(db, list, {
        includeSensitiveSeller: isAdmin,
        includeCommission: isAdmin,
      })
      const sort = query.get('sort')
      if (sort === 'price-asc') enriched.sort((a, b) => a.price - b.price)
      if (sort === 'price-desc') enriched.sort((a, b) => b.price - a.price)
      return { success: true, products: enriched }
    }
    if (m === 'POST') {
      const auth = requireAuth(db, token)
      requireRole(auth, 'seller', 'admin')
      if (!auth.sellerProfile) throw httpErr(403, 'Complete seller profile onboarding first.')
      const prodId = makeId('prod')
      const prod = {
        _id: prodId,
        seller_id: auth.sellerProfile._id,
        category_id: body.category_id,
        name: body.name.trim(),
        description: body.description.trim(),
        status: auth.sellerProfile.approval_status === 'approved' ? 'approved' : 'pending',
        created_at: new Date().toISOString(),
      }
      db.products.unshift(prod)
      const imgs = body.images?.length ? body.images : ['/uploads/catalog/hero-living.jpg']
      imgs.forEach((url, idx) => {
        db.product_images.push({
          _id: makeId('img'),
          product_id: prodId,
          image_url: url,
          sort_order: idx,
          created_at: new Date().toISOString(),
        })
      })
      ;(body.variants || []).forEach((v) => {
        db.product_variants.push({
          _id: makeId('var'),
          product_id: prodId,
          sku: String(v.sku).trim().toUpperCase(),
          size: v.size || null,
          colour: v.colour || null,
          price: Number(v.price).toFixed(2),
          stock: Number(v.stock ?? 0),
          created_at: new Date().toISOString(),
        })
      })
      saveDb(db)
      return { success: true, product: enrichProducts(db, [prod], { includeSensitiveSeller: true })[0] }
    }
  }

  if (pathname.startsWith('/products/')) {
    const parts = pathname.split('/')
    const prodId = parts[2]
    if (parts[3] === 'variants' && m === 'POST') {
      const auth = requireAuth(db, token)
      requireRole(auth, 'seller', 'admin')
      const prod = db.products.find((p) => p._id === prodId)
      if (!prod) throw httpErr(404, 'Product not found.')
      if (auth.user.role !== 'admin' && prod.seller_id !== auth.sellerProfile?._id) {
        throw httpErr(403, 'You do not own this product.')
      }
      const variant = {
        _id: makeId('var'),
        product_id: prodId,
        sku: String(body.sku).trim().toUpperCase(),
        size: body.size || null,
        colour: body.colour || null,
        price: Number(body.price).toFixed(2),
        stock: Number(body.stock ?? 0),
        created_at: new Date().toISOString(),
      }
      db.product_variants.push(variant)
      saveDb(db)
      return { success: true, variant }
    }

    const prod = db.products.find((p) => p._id === prodId)
    if (!prod) throw httpErr(404, 'Product not found.')

    if (m === 'GET') {
      const ctx = getAuthContext(db, token)
      const isAdmin = ctx?.user?.role === 'admin'
      const isOwner = ctx?.sellerProfile && prod.seller_id === ctx.sellerProfile._id
      if (prod.status !== 'approved' && !isAdmin && !isOwner) {
        throw httpErr(404, 'Product not found.')
      }
      const [enriched] = enrichProducts(db, [prod], {
        includeSensitiveSeller: isAdmin || isOwner,
        includeCommission: isAdmin || isOwner,
      })
      const varIds = new Set(enriched.variants.map((v) => v._id))
      const ois = db.order_items.filter((oi) => varIds.has(oi.variant_id))
      const oiMap = new Map(ois.map((o) => [o._id, o]))
      const reviews = db.reviews
        .filter((r) => oiMap.has(r.order_item_id))
        .map((r) => {
          const oi = oiMap.get(r.order_item_id)
          const ord = db.orders.find((o) => o._id === oi?.order_id)
          const u = db.users.find((usr) => usr._id === ord?.customer_id)
          return { ...r, authorName: u?.name || 'Verified Buyer' }
        })
      return { success: true, product: enriched, reviews }
    }

    const auth = requireAuth(db, token)
    requireRole(auth, 'seller', 'admin')
    if (auth.user.role !== 'admin' && prod.seller_id !== auth.sellerProfile?._id) {
      throw httpErr(403, 'You do not own this product.')
    }
    if (m === 'PATCH') {
      if (body.status) prod.status = body.status
      if (body.name) prod.name = body.name
      if (body.description) prod.description = body.description
      saveDb(db)
      return { success: true, product: prod }
    }
    if (m === 'DELETE') {
      const varIds = new Set(db.product_variants.filter((v) => v.product_id === prodId).map((v) => v._id))
      if (db.order_items.some((oi) => varIds.has(oi.variant_id))) {
        throw httpErr(409, 'Cannot delete product with existing orders; hide it instead.')
      }
      db.products = db.products.filter((p) => p._id !== prodId)
      db.product_variants = db.product_variants.filter((v) => v.product_id !== prodId)
      db.product_images = db.product_images.filter((i) => i.product_id !== prodId)
      saveDb(db)
      return { success: true }
    }
  }

  if (pathname.startsWith('/variants/') && m === 'PATCH') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'seller', 'admin')
    const vid = pathname.split('/')[2]
    const variant = db.product_variants.find((v) => v._id === vid)
    if (!variant) throw httpErr(404, 'Variant not found.')
    const prod = db.products.find((p) => p._id === variant.product_id)
    if (auth.user.role !== 'admin' && prod?.seller_id !== auth.sellerProfile?._id) {
      throw httpErr(403, 'You do not own this variant.')
    }
    if (body.price !== undefined) variant.price = Number(body.price).toFixed(2)
    if (body.stock !== undefined) variant.stock = Number(body.stock)
    saveDb(db)
    return { success: true, variant }
  }

  // CART
  if (pathname === '/cart') {
    const auth = requireAuth(db, token)
    if (m === 'GET') return { success: true, items: buildCartItems(db, auth.user._id) }
    if (m === 'POST') {
      const variant = db.product_variants.find((v) => v._id === body.variant_id)
      if (!variant) throw httpErr(404, 'Variant not found.')
      const qty = Number(body.quantity || 1)
      const existing = db.cart_items.find(
        (c) => c.user_id === auth.user._id && c.variant_id === variant._id
      )
      if (existing) {
        if (variant.stock < existing.quantity + qty) {
          throw httpErr(400, `Only ${variant.stock} unit(s) left in stock.`)
        }
        existing.quantity += qty
      } else {
        if (variant.stock < qty) throw httpErr(400, `Only ${variant.stock} unit(s) left in stock.`)
        db.cart_items.push({
          _id: makeId('cart'),
          user_id: auth.user._id,
          variant_id: variant._id,
          quantity: qty,
          design_item_id: body.design_item_id || null,
          created_at: new Date().toISOString(),
        })
      }
      saveDb(db)
      return { success: true, items: buildCartItems(db, auth.user._id) }
    }
  }

  if (pathname.startsWith('/cart/')) {
    const auth = requireAuth(db, token)
    const cid = pathname.split('/')[2]
    const idx = db.cart_items.findIndex((c) => c._id === cid && c.user_id === auth.user._id)
    if (idx === -1) throw httpErr(404, 'Cart item not found.')
    if (m === 'DELETE') {
      db.cart_items.splice(idx, 1)
      saveDb(db)
      return { success: true, items: buildCartItems(db, auth.user._id) }
    }
    if (m === 'PATCH') {
      const qty = Number(body.quantity)
      if (qty <= 0) {
        db.cart_items.splice(idx, 1)
      } else {
        const variant = db.product_variants.find((v) => v._id === db.cart_items[idx].variant_id)
        if (variant && variant.stock < qty) {
          throw httpErr(400, `Only ${variant.stock} unit(s) available.`)
        }
        db.cart_items[idx].quantity = qty
      }
      saveDb(db)
      return { success: true, items: buildCartItems(db, auth.user._id) }
    }
  }

  // ORDERS & REVIEWS
  if (pathname === '/orders') {
    const auth = requireAuth(db, token)
    if (m === 'GET') {
      const orders = db.orders
        .filter((o) => o.customer_id === auth.user._id)
        .map((ord) => {
          const items = db.order_items
            .filter((oi) => oi.order_id === ord._id)
            .map((oi) => {
              const variant = db.product_variants.find((v) => v._id === oi.variant_id)
              const product = variant
                ? db.products.find((p) => p._id === variant.product_id)
                : null
              const img = product
                ? db.product_images.find((i) => i.product_id === product._id)
                : null
              const seller = db.seller_profiles.find((s) => s._id === oi.seller_id)
              const review = db.reviews.find((r) => r.order_item_id === oi._id) || null
              return {
                ...oi,
                productId: product?._id || null,
                productName: product?.name || 'Product',
                image: img?.image_url || '/uploads/catalog/hero-living.jpg',
                variant,
                sellerName: seller?.shop_name || 'Seller',
                review,
              }
            })
          const payment = db.payments.find((p) => p.order_id === ord._id) || null
          return { ...ord, id: ord._id, items, payment }
        })
      return { success: true, orders }
    }
    if (m === 'POST') {
      const address = db.addresses.find(
        (a) => a._id === body.address_id && a.user_id === auth.user._id
      )
      if (!address) throw httpErr(404, 'Selected address does not belong to your account.')
      const cartEntries = db.cart_items.filter((c) => c.user_id === auth.user._id)
      if (cartEntries.length === 0) throw httpErr(400, 'Your cart is empty.')

      let totalAmount = 0
      const orderId = makeId('ord')
      for (const ce of cartEntries) {
        const variant = db.product_variants.find((v) => v._id === ce.variant_id)
        const product = variant ? db.products.find((p) => p._id === variant.product_id) : null
        if (!variant || !product || product.status !== 'approved') {
          throw httpErr(400, 'An item in your bag is currently unavailable.')
        }
        if (variant.stock < ce.quantity) {
          throw httpErr(400, `Insufficient stock for ${product.name}.`)
        }
        variant.stock -= ce.quantity
        const unitPrice = Number(variant.price)
        const lineTotal = unitPrice * ce.quantity
        totalAmount += lineTotal
        const cat = db.categories.find((c) => c._id === product.category_id)
        const rate = cat ? Number(cat.commission_percent) : 10
        const oiId = makeId('oi')
        db.order_items.push({
          _id: oiId,
          order_id: orderId,
          variant_id: variant._id,
          seller_id: product.seller_id,
          design_item_id: ce.design_item_id || null,
          quantity: ce.quantity,
          unit_price: unitPrice.toFixed(2),
          status: 'pending',
          tracking_number: null,
          created_at: new Date().toISOString(),
        })
        db.commissions.push({
          _id: makeId('comm'),
          order_item_id: oiId,
          rate_percent: rate.toFixed(2),
          amount: ((lineTotal * rate) / 100).toFixed(2),
          status: body.payment_method === 'COD' ? 'pending' : 'confirmed',
          payout_id: null,
          created_at: new Date().toISOString(),
        })
      }

      const order = {
        _id: orderId,
        customer_id: auth.user._id,
        address_id: address._id,
        ship_address_line: address.address_line,
        ship_city: address.city,
        ship_state: address.state,
        ship_pincode: address.pincode,
        total_amount: totalAmount.toFixed(2),
        status: 'placed',
        created_at: new Date().toISOString(),
      }
      db.orders.unshift(order)
      const payment = {
        _id: makeId('pay'),
        order_id: orderId,
        gateway_ref: body.payment_method === 'COD' ? null : `pay_${body.payment_method}_${Date.now()}`,
        method: body.payment_method || 'UPI',
        amount: totalAmount.toFixed(2),
        status: body.payment_method === 'COD' ? 'pending' : 'paid',
        refunded_amount: '0.00',
        created_at: new Date().toISOString(),
      }
      db.payments.push(payment)
      db.cart_items = db.cart_items.filter((c) => c.user_id !== auth.user._id)
      saveDb(db)
      return { success: true, order, payment }
    }
  }

  if (pathname.endsWith('/cancel') && pathname.startsWith('/orders/') && m === 'PATCH') {
    const auth = requireAuth(db, token)
    const oid = pathname.split('/')[2]
    const order = db.orders.find((o) => o._id === oid && o.customer_id === auth.user._id)
    if (!order) throw httpErr(404, 'Order not found.')
    if (order.status !== 'placed') throw httpErr(400, 'Order cannot be cancelled now.')
    order.status = 'cancelled'
    db.order_items
      .filter((oi) => oi.order_id === order._id)
      .forEach((oi) => {
        const v = db.product_variants.find((vr) => vr._id === oi.variant_id)
        if (v) v.stock += oi.quantity
        const comm = db.commissions.find((c) => c.order_item_id === oi._id)
        if (comm) comm.status = 'cancelled'
      })
    const pay = db.payments.find((p) => p.order_id === order._id)
    if (pay && pay.status === 'paid') {
      pay.status = 'refunded'
      pay.refunded_amount = pay.amount
    }
    saveDb(db)
    return { success: true, order }
  }

  if (pathname === '/reviews' && m === 'POST') {
    const auth = requireAuth(db, token)
    const oi = db.order_items.find((i) => i._id === body.order_item_id)
    const ord = oi ? db.orders.find((o) => o._id === oi.order_id && o.customer_id === auth.user._id) : null
    if (!ord) throw httpErr(403, 'You can only review items from your own orders.')
    const review = {
      _id: makeId('rev'),
      order_item_id: oi._id,
      rating: Number(body.rating),
      comment: body.comment ? String(body.comment).trim() : null,
      created_at: new Date().toISOString(),
    }
    db.reviews.push(review)
    saveDb(db)
    return { success: true, review }
  }

  // AI STUDIO
  if (pathname === '/ai/projects') {
    const auth = requireAuth(db, token)
    if (m === 'GET') return { success: true, projects: populateAiProjects(db, auth.user._id) }
    if (m === 'POST') {
      const project = {
        _id: makeId('proj'),
        customer_id: auth.user._id,
        title: body.title.trim(),
        style: body.style || 'modern',
        budget: Number(body.budget || 50000).toFixed(2),
        status: 'active',
        created_at: new Date().toISOString(),
      }
      db.design_projects.unshift(project)
      saveDb(db)
      return { success: true, project }
    }
  }

  if (pathname.startsWith('/ai/projects/') && pathname.endsWith('/rooms') && m === 'POST') {
    const auth = requireAuth(db, token)
    const pid = pathname.split('/')[3]
    const proj = db.design_projects.find((p) => p._id === pid && p.customer_id === auth.user._id)
    if (!proj) throw httpErr(404, 'Design project not found.')
    const room = {
      _id: makeId('room'),
      project_id: pid,
      room_type: body.room_type || 'living',
      length_ft: Number(body.length_ft || 12).toFixed(2),
      width_ft: Number(body.width_ft || 14).toFixed(2),
      photo_url: body.photo_url || '/uploads/catalog/hero-living.jpg',
      created_at: new Date().toISOString(),
    }
    db.rooms.push(room)
    saveDb(db)
    return { success: true, room }
  }

  if (pathname.startsWith('/ai/rooms/') && pathname.endsWith('/generate') && m === 'POST') {
    const auth = requireAuth(db, token)
    const rid = pathname.split('/')[3]
    const room = db.rooms.find((r) => r._id === rid)
    const proj = room
      ? db.design_projects.find((p) => p._id === room.project_id && p.customer_id === auth.user._id)
      : null
    if (!proj) throw httpErr(403, 'Not authorized for this room.')
    const styleKey = (body.selectedStyle || proj.style || 'modern').toLowerCase()
    const gen = {
      _id: makeId('gen'),
      room_id: rid,
      prompt: body.prompt.trim(),
      input_image_url: room.photo_url || '/uploads/catalog/hero-living.jpg',
      output_image_url: STYLE_VISUALS[styleKey] || '/uploads/catalog/room-visualizer.jpg',
      status: 'done',
      cost: '0.0450',
      created_at: new Date().toISOString(),
    }
    db.ai_generations.push(gen)
    const existingDesigns = db.designs.filter((d) => d.room_id === rid)
    const nextVer = existingDesigns.length
      ? Math.max(...existingDesigns.map((d) => d.version)) + 1
      : 1
    const design = {
      _id: makeId('des'),
      room_id: rid,
      generation_id: gen._id,
      version: nextVer,
      status: 'draft',
      created_at: new Date().toISOString(),
    }
    db.designs.push(design)

    const tokens = `${body.prompt} ${room.room_type} ${proj.style}`.toLowerCase().split(/\W+/)
    const approved = db.products.filter((p) => p.status === 'approved')
    const picked = approved
      .map((p) => ({
        p,
        score: tokens.reduce(
          (s, t) => (t.length > 2 && `${p.name} ${p.description}`.toLowerCase().includes(t) ? s + 1 : s),
          0
        ),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)

    picked.forEach(({ p }, idx) => {
      const v = db.product_variants.find((vr) => vr.product_id === p._id && vr.stock > 0)
      if (v) {
        db.design_items.push({
          _id: makeId('di'),
          design_id: design._id,
          variant_id: v._id,
          quantity: 1,
          placement: ROOM_PLACEMENTS[idx % ROOM_PLACEMENTS.length],
          created_at: new Date().toISOString(),
        })
      }
    })

    db.ai_messages.push(
      {
        _id: makeId('msg'),
        user_id: auth.user._id,
        project_id: proj._id,
        sender: 'customer',
        message: `[${room.room_type} v${nextVer}] ${body.prompt.trim()}`,
        created_at: new Date().toISOString(),
      },
      {
        _id: makeId('msg'),
        user_id: auth.user._id,
        project_id: proj._id,
        sender: 'ai',
        message: `Generated Concept v${nextVer} for your ${room.room_type} with curated pieces matched to "${proj.style}".`,
        created_at: new Date().toISOString(),
      }
    )
    saveDb(db)
    return { success: true, design, projects: populateAiProjects(db, auth.user._id) }
  }

  if (pathname.startsWith('/ai/designs/')) {
    const auth = requireAuth(db, token)
    const parts = pathname.split('/')
    const did = parts[3]
    const des = db.designs.find((d) => d._id === did)
    const room = des ? db.rooms.find((r) => r._id === des.room_id) : null
    const proj = room
      ? db.design_projects.find((p) => p._id === room.project_id && p.customer_id === auth.user._id)
      : null
    if (!proj) throw httpErr(403, 'Not authorized.')

    if (parts[4] === 'items' && m === 'POST') {
      const item = {
        _id: makeId('di'),
        design_id: did,
        variant_id: body.variant_id,
        quantity: Number(body.quantity || 1),
        placement: body.placement || 'Custom studio addition',
        created_at: new Date().toISOString(),
      }
      db.design_items.push(item)
      saveDb(db)
      return { success: true, item }
    }
    if (parts[4] === 'add-to-cart' && m === 'POST') {
      const items = db.design_items.filter((di) => di.design_id === did)
      if (!items.length) throw httpErr(400, 'No items in this design.')
      for (const di of items) {
        const v = db.product_variants.find((vr) => vr._id === di.variant_id)
        if (!v || v.stock < 1) continue
        const ex = db.cart_items.find((c) => c.user_id === auth.user._id && c.variant_id === v._id)
        if (ex) {
          ex.quantity = Math.min(v.stock, ex.quantity + di.quantity)
          ex.design_item_id = di._id
        } else {
          db.cart_items.push({
            _id: makeId('cart'),
            user_id: auth.user._id,
            variant_id: v._id,
            quantity: Math.min(v.stock, di.quantity),
            design_item_id: di._id,
            created_at: new Date().toISOString(),
          })
        }
      }
      saveDb(db)
      return { success: true, items: buildCartItems(db, auth.user._id) }
    }
    if (m === 'PATCH') {
      des.status = body.status
      saveDb(db)
      return { success: true, design: des }
    }
  }

  if (pathname.startsWith('/ai/design-items/') && m === 'DELETE') {
    const auth = requireAuth(db, token)
    const itemId = pathname.split('/')[3]
    const di = db.design_items.find((d) => d._id === itemId)
    const des = di ? db.designs.find((d) => d._id === di.design_id) : null
    const room = des ? db.rooms.find((r) => r._id === des.room_id) : null
    const proj = room
      ? db.design_projects.find((p) => p._id === room.project_id && p.customer_id === auth.user._id)
      : null
    if (!proj) throw httpErr(403, 'Not authorized.')
    db.design_items = db.design_items.filter((d) => d._id !== itemId)
    saveDb(db)
    return { success: true }
  }

  if (pathname === '/ai/messages') {
    const auth = requireAuth(db, token)
    if (m === 'GET') {
      return {
        success: true,
        messages: db.ai_messages.filter((msg) => msg.user_id === auth.user._id),
      }
    }
    if (m === 'POST') {
      const userMsg = {
        _id: makeId('msg'),
        user_id: auth.user._id,
        project_id: body.project_id || null,
        sender: 'customer',
        message: body.message.trim(),
        created_at: new Date().toISOString(),
      }
      const terms = body.message.toLowerCase().split(/\W+/).filter((w) => w.length > 2)
      const matches = db.products
        .filter(
          (p) =>
            p.status === 'approved' &&
            terms.some((t) => `${p.name} ${p.description}`.toLowerCase().includes(t))
        )
        .slice(0, 2)
      const aiMsg = {
        _id: makeId('msg'),
        user_id: auth.user._id,
        project_id: body.project_id || null,
        sender: 'ai',
        message: matches.length
          ? `Recommended pieces from our catalogue: ${matches.map((mItem) => mItem.name).join(' and ')}.`
          : 'Try pairing warm walnut furniture with mineral limewash tones and woven cane lighting from our Shop.',
        created_at: new Date().toISOString(),
      }
      db.ai_messages.push(userMsg, aiMsg)
      saveDb(db)
      return { success: true, messages: [userMsg, aiMsg] }
    }
  }

  // SELLER PORTAL
  if (pathname === '/seller/dashboard' && m === 'GET') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'seller', 'admin')
    const sp = auth.sellerProfile
    if (!sp) {
      return {
        success: true,
        sellerProfile: null,
        metrics: {},
        products: [],
        orderItems: [],
        payouts: [],
      }
    }
    const products = db.products
      .filter((p) => p.seller_id === sp._id)
      .map((p) => {
        const cat = db.categories.find((c) => c._id === p.category_id)
        return {
          ...p,
          categoryName: cat?.name || 'Decor',
          commissionPercent: cat ? Number(cat.commission_percent) : 10,
          variants: db.product_variants.filter((v) => v.product_id === p._id),
          images: db.product_images.filter((i) => i.product_id === p._id),
        }
      })

    const orderItems = db.order_items
      .filter((oi) => oi.seller_id === sp._id)
      .map((oi) => {
        const ord = db.orders.find((o) => o._id === oi.order_id)
        const cust = db.users.find((u) => u._id === ord?.customer_id)
        const vr = db.product_variants.find((v) => v._id === oi.variant_id)
        const pr = vr ? db.products.find((p) => p._id === vr.product_id) : null
        const comm = db.commissions.find((c) => c.order_item_id === oi._id) || null
        const gross = Number(oi.unit_price) * oi.quantity
        const fee = comm ? Number(comm.amount) : 0
        return {
          ...oi,
          productName: pr?.name || 'Product',
          sku: vr?.sku || '',
          orderStatus: ord?.status || 'placed',
          customerName: cust?.name || 'Customer',
          shipCity: ord?.ship_city || '',
          shipPincode: ord?.ship_pincode || '',
          grossAmount: gross,
          netAmount: Math.max(0, gross - fee),
          commission: comm,
        }
      })

    const payouts = db.seller_payouts.filter((p) => p.seller_id === sp._id)
    const activeOis = orderItems.filter(
      (oi) => oi.orderStatus !== 'cancelled' && oi.status !== 'returned'
    )
    const grossSales = activeOis.reduce((s, o) => s + o.grossAmount, 0)
    const totalCommission = activeOis.reduce(
      (s, o) => s + Number(o.commission?.amount || 0),
      0
    )
    const settledPayouts = payouts
      .filter((p) => p.status === 'paid')
      .reduce((s, p) => s + Number(p.amount), 0)
    const lowStockCount = products.reduce(
      (s, p) => s + p.variants.filter((v) => v.stock <= 5).length,
      0
    )

    return {
      success: true,
      sellerProfile: sp,
      metrics: {
        grossSales,
        totalCommission,
        netEarnings: Math.max(0, grossSales - totalCommission),
        settledPayouts,
        pendingOrdersCount: orderItems.filter((oi) => oi.status === 'pending').length,
        lowStockCount,
      },
      products,
      orderItems,
      payouts,
    }
  }

  if (pathname === '/seller/profile' && m === 'POST') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'seller', 'admin')
    let profile = db.seller_profiles.find((s) => s.user_id === auth.user._id)
    if (profile) {
      profile.shop_name = body.shop_name.trim()
      profile.gst_number = body.gst_number.trim().toUpperCase()
    } else {
      profile = {
        _id: makeId('sell'),
        user_id: auth.user._id,
        shop_name: body.shop_name.trim(),
        gst_number: body.gst_number.trim().toUpperCase(),
        approval_status: 'pending',
        created_at: new Date().toISOString(),
      }
      db.seller_profiles.push(profile)
    }
    saveDb(db)
    return { success: true, sellerProfile: profile }
  }

  if (pathname.startsWith('/seller/order-items/') && m === 'PATCH') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'seller', 'admin')
    const itemId = pathname.split('/')[3]
    const oi = db.order_items.find(
      (i) => i._id === itemId && i.seller_id === auth.sellerProfile?._id
    )
    if (!oi) throw httpErr(404, 'Seller order item not found.')
    oi.status = body.status
    if (body.tracking_number !== undefined) oi.tracking_number = body.tracking_number || null
    const comm = db.commissions.find((c) => c.order_item_id === oi._id)
    if (body.status === 'delivered' && comm && comm.status === 'pending') comm.status = 'confirmed'
    if (body.status === 'returned' && comm) comm.status = 'cancelled'
    saveDb(db)
    return { success: true, orderItem: oi }
  }

  // ADMIN & DATABASE CONSOLE
  if (pathname === '/database/summary' && m === 'GET') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'admin')
    const tables = Object.entries(COLLECTION_GROUPS).map(([collection, group]) => {
      const rows = db[collection] || []
      return {
        collection,
        model: collection,
        group,
        count: rows.length,
        fields: rows[0] ? Object.keys(rows[0]) : ['_id'],
      }
    })
    return { success: true, totalTables: tables.length, tables }
  }

  if (pathname.startsWith('/admin/collections/') && m === 'GET') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'admin')
    const col = pathname.split('/')[3]
    const rows = (db[col] || []).map((r) => {
      const copy = { ...r }
      delete copy.password_hash
      return copy
    })
    return { success: true, collection: col, total: rows.length, records: rows }
  }

  if (pathname === '/admin/overview' && m === 'GET') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'admin')
    const sellers = db.seller_profiles.map((s) => ({
      ...s,
      user_id: safeUser(db.users.find((u) => u._id === s.user_id)),
    }))
    const products = db.products.map((p) => ({
      ...p,
      category_id: db.categories.find((c) => c._id === p.category_id),
      seller_id: db.seller_profiles.find((s) => s._id === p.seller_id),
    }))
    const orders = db.orders.map((o) => ({
      ...o,
      id: o._id,
      customer_id: safeUser(db.users.find((u) => u._id === o.customer_id)),
      payment: db.payments.find((p) => p.order_id === o._id) || null,
    }))
    const payouts = db.seller_payouts.map((pay) => ({
      ...pay,
      seller_id: db.seller_profiles.find((s) => s._id === pay.seller_id),
    }))
    const unsettledBySeller = {}
    db.commissions
      .filter((c) => c.status === 'confirmed' && !c.payout_id)
      .forEach((c) => {
        const oi = db.order_items.find((i) => i._id === c.order_item_id)
        if (!oi || oi.status !== 'delivered') return
        const gross = Number(oi.unit_price) * oi.quantity
        unsettledBySeller[oi.seller_id] =
          (unsettledBySeller[oi.seller_id] || 0) + Math.max(0, gross - Number(c.amount))
      })
    const totalGmv = db.orders
      .filter((o) => o.status !== 'cancelled')
      .reduce((s, o) => s + Number(o.total_amount), 0)
    const confirmedCommissionRevenue = db.commissions
      .filter((c) => c.status === 'confirmed')
      .reduce((s, c) => s + Number(c.amount), 0)
    const pendingPayoutLiability = Object.values(unsettledBySeller).reduce((s, v) => s + v, 0)

    return {
      success: true,
      metrics: {
        totalGmv: totalGmv.toFixed(2),
        confirmedCommissionRevenue: confirmedCommissionRevenue.toFixed(2),
        pendingPayoutLiability: pendingPayoutLiability.toFixed(2),
        totalOrders: db.orders.length,
        pendingSellers: sellers.filter((s) => s.approval_status === 'pending').length,
        pendingProducts: products.filter((p) => p.status === 'pending').length,
      },
      users: db.users.map(safeUser),
      sellers,
      categories: db.categories,
      products,
      orders,
      payouts,
      unsettledBySeller,
    }
  }

  if (pathname.startsWith('/admin/users/') && pathname.endsWith('/status') && m === 'PATCH') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'admin')
    const uid = pathname.split('/')[3]
    const target = db.users.find((u) => u._id === uid)
    if (!target) throw httpErr(404, 'User not found.')
    target.status = body.status
    saveDb(db)
    return { success: true, user: safeUser(target) }
  }

  if (pathname.startsWith('/admin/sellers/') && pathname.endsWith('/approval') && m === 'PATCH') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'admin')
    const sid = pathname.split('/')[3]
    const sp = db.seller_profiles.find((s) => s._id === sid)
    if (!sp) throw httpErr(404, 'Seller not found.')
    sp.approval_status = body.approval_status
    saveDb(db)
    return { success: true, seller: sp }
  }

  if (pathname.startsWith('/admin/products/') && pathname.endsWith('/status') && m === 'PATCH') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'admin')
    const pid = pathname.split('/')[3]
    const prod = db.products.find((p) => p._id === pid)
    if (!prod) throw httpErr(404, 'Product not found.')
    prod.status = body.status
    saveDb(db)
    return { success: true, product: prod }
  }

  if (pathname.startsWith('/admin/categories/') && m === 'PATCH') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'admin')
    const cid = pathname.split('/')[3]
    const cat = db.categories.find((c) => c._id === cid)
    if (!cat) throw httpErr(404, 'Category not found.')
    if (body.commission_percent !== undefined) {
      cat.commission_percent = Number(body.commission_percent).toFixed(2)
    }
    saveDb(db)
    return { success: true, category: cat }
  }

  if (pathname === '/admin/payouts/settle' && m === 'POST') {
    const auth = requireAuth(db, token)
    requireRole(auth, 'admin')
    const sid = body.seller_id
    const deliveredIds = new Set(
      db.order_items.filter((oi) => oi.seller_id === sid && oi.status === 'delivered').map((o) => o._id)
    )
    const eligible = db.commissions.filter(
      (c) => deliveredIds.has(c.order_item_id) && c.status === 'confirmed' && !c.payout_id
    )
    if (!eligible.length) throw httpErr(400, 'No unsettled commissions for this seller.')
    let total = 0
    eligible.forEach((c) => {
      const oi = db.order_items.find((i) => i._id === c.order_item_id)
      if (oi) total += Math.max(0, Number(oi.unit_price) * oi.quantity - Number(c.amount))
    })
    const payout = {
      _id: makeId('payout'),
      seller_id: sid,
      amount: total.toFixed(2),
      status: 'paid',
      bank_ref: `UTR_${Date.now().toString(36).toUpperCase()}`,
      paid_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
    }
    db.seller_payouts.unshift(payout)
    eligible.forEach((c) => {
      c.payout_id = payout._id
    })
    saveDb(db)
    return { success: true, payout, settledCount: eligible.length }
  }

  // UPLOAD FALLBACK
  if (pathname.startsWith('/uploads/') && m === 'POST') {
    requireAuth(db, token)
    return { success: true, url: '/uploads/catalog/hero-living.jpg' }
  }

  throw httpErr(404, `Endpoint not found (${m} ${pathname})`)
}
