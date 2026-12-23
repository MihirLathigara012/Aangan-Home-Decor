import 'dotenv/config';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import {
  Address,
  AiGeneration,
  AiMessage,
  CartItem,
  Category,
  Commission,
  Design,
  DesignItem,
  DesignProject,
  Order,
  OrderItem,
  Payment,
  Product,
  ProductImage,
  ProductVariant,
  Review,
  Room,
  SellerPayout,
  SellerProfile,
  User,
} from '../models/index.js';
import { encryptSecret, hashPassword } from '../utils/apiHelpers.js';
import { initializeCollections } from './initCollections.js';

/**
 * Seeds all 20 collections with realistic Aangan Home Decor data when empty.
 */
export async function seedDatabaseIfEmpty() {
  const [userCount, categoryCount] = await Promise.all([
    User.countDocuments(),
    Category.countDocuments(),
  ]);

  if (userCount > 0 || categoryCount > 0) {
    return { seeded: false };
  }

  await initializeCollections();

  const passwordHash = await hashPassword('Password@123');

  const [priya, seller1User, seller2User, admin] = await User.create([
    {
      name: 'Priya Sharma',
      email: 'priya@aangan.in',
      phone: '9876543210',
      password_hash: passwordHash,
      role: 'customer',
      status: 'active',
    },
    {
      name: 'Aarav Mehta',
      email: 'seller@aangan.in',
      phone: '9876543211',
      password_hash: passwordHash,
      role: 'seller',
      status: 'active',
    },
    {
      name: 'Meera Patel',
      email: 'seller2@aangan.in',
      phone: '9876543212',
      password_hash: passwordHash,
      role: 'seller',
      status: 'active',
    },
    {
      name: 'Aangan Admin',
      email: 'admin@aangan.in',
      phone: '9876543213',
      password_hash: passwordHash,
      role: 'admin',
      status: 'active',
    },
  ]);

  const [priyaHome, priyaOffice] = await Address.create([
    {
      user_id: priya._id,
      label: 'Home',
      address_line: '14 Courtyard Residency, Satellite Road',
      city: 'Ahmedabad',
      state: 'Gujarat',
      pincode: '380015',
    },
    {
      user_id: priya._id,
      label: 'Office',
      address_line: 'Suite 402, Heritage House, Fort',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
    },
  ]);

  const [sellerCrafts, sellerTerracotta] = await SellerProfile.create([
    {
      user_id: seller1User._id,
      shop_name: 'Aangan Crafts Studio',
      gst_number: '24AABCA1234E1Z5',
      bank_account: encryptSecret('104958201948'),
      ifsc: encryptSecret('HDFC0001420'),
      kyc_doc_url: '/uploads/kyc/aangan-crafts-kyc.pdf',
      approval_status: 'approved',
    },
    {
      user_id: seller2User._id,
      shop_name: 'Terracotta & Brass Co.',
      gst_number: '24AABCT5678G1Z9',
      bank_account: encryptSecret('883920194857'),
      ifsc: encryptSecret('ICIC0000248'),
      kyc_doc_url: '/uploads/kyc/terracotta-brass-kyc.pdf',
      approval_status: 'approved',
    },
  ]);

  const categories = await Category.create([
    { name: 'Paints & Wall Colors', commission_percent: '8.00' },
    { name: 'Wallpapers', commission_percent: '10.00' },
    { name: 'Lighting', commission_percent: '15.00' },
    { name: 'Furniture', commission_percent: '10.00' },
    { name: 'Decorative Accessories', commission_percent: '12.00' },
    { name: 'Furnishings', commission_percent: '12.00' },
  ]);

  const categoryByName = Object.fromEntries(categories.map((cat) => [cat.name, cat]));

  const catalogSeed = [
    {
      name: 'Kora Matte Stoneware Vase Trio',
      category: 'Decorative Accessories',
      seller: sellerTerracotta._id,
      description:
        'Three organic-silhouette vessels wheel-thrown in terracotta, deep cocoa, and speckled oat glaze. Ideal for consoles and bookshelves. Material: Hand-thrown stoneware clay. Heights: 28 cm, 19 cm, 27 cm.',
      images: ['/uploads/catalog/collection-ceramics.jpg', '/uploads/catalog/theme-minimalist.jpg'],
      variants: [
        { sku: 'KORA-VASE-TRIO', size: 'Set of 3', colour: 'Terracotta & Oat', price: '3450.00', stock: 18 },
        { sku: 'KORA-VASE-COCOA', size: 'Tall Single', colour: 'Deep Cocoa', price: '1650.00', stock: 24 },
      ],
    },
    {
      name: 'Deodar Walnut & Cane Lounge Chair',
      category: 'Furniture',
      seller: sellerCrafts._id,
      description:
        'Crafted with sculpted walnut armrests and a breathable hand-woven cane backrest, paired with a plush removable oatmeal linen seat cushion for sunlit reading corners. Dimensions: 72 W x 76 D x 78 H cm.',
      images: ['/uploads/catalog/category-furniture.jpg', '/uploads/catalog/theme-indian.jpg'],
      variants: [
        { sku: 'DEODAR-CHR-OAT', size: 'Standard Lounge', colour: 'Walnut & Oatmeal Linen', price: '18900.00', stock: 9 },
        { sku: 'DEODAR-CHR-TERRA', size: 'Standard Lounge', colour: 'Walnut & Terracotta', price: '19400.00', stock: 6 },
      ],
    },
    {
      name: 'Surya Rattan & Brass Table Lamp',
      category: 'Lighting',
      seller: sellerTerracotta._id,
      description:
        'An airy lattice-woven rattan shade atop a turned antique brass base that casts a warm, dappled evening glow across bedside or console tables. Dimensions: 34 Dia x 52 H cm.',
      images: ['/uploads/catalog/collection-lighting.jpg', '/uploads/catalog/theme-luxury.jpg'],
      variants: [
        { sku: 'SURYA-LMP-STD', size: '52 cm Tall', colour: 'Antique Brass & Natural Cane', price: '4850.00', stock: 14 },
        { sku: 'SURYA-LMP-MINI', size: '38 cm Bedside', colour: 'Warm Brass & Cane', price: '3750.00', stock: 20 },
      ],
    },
    {
      name: 'Aravali Handloom Throw & Cushion Set',
      category: 'Furnishings',
      seller: sellerCrafts._id,
      description:
        'Curated textile bundle pairing herringbone and waffle-weave organic cotton throws with heavyweight Belgian flax linen cushion covers in earthy neutrals.',
      images: ['/uploads/catalog/collection-textiles.jpg', '/uploads/catalog/hero-living.jpg'],
      variants: [
        { sku: 'ARAVALI-SET-ESP', size: '1 Throw + 2 Cushions', colour: 'Espresso & Caramel', price: '3600.00', stock: 22 },
        { sku: 'ARAVALI-SET-OAT', size: '1 Throw + 2 Cushions', colour: 'Sandstone & Ivory', price: '3600.00', stock: 16 },
      ],
    },
    {
      name: 'Vana Carved Walnut Tray & Candle Set',
      category: 'Decorative Accessories',
      seller: sellerCrafts._id,
      description:
        'Hand-turned candle pillars and a softly rounded walnut tray sculpted from single-plank Indian walnut timber with beeswax polish to anchor dining tables.',
      images: ['/uploads/catalog/collection-wood.jpg', '/uploads/catalog/theme-luxury.jpg'],
      variants: [
        { sku: 'VANA-TRAY-SET', size: 'Tray + 2 Pillars', colour: 'Natural Walnut', price: '2950.00', stock: 15 },
        { sku: 'VANA-TRAY-ONLY', size: '38 x 26 cm Tray', colour: 'Smoked Walnut', price: '1950.00', stock: 25 },
      ],
    },
    {
      name: 'Mitti Mineral Limewash Paint Kit (4L)',
      category: 'Paints & Wall Colors',
      seller: sellerCrafts._id,
      description:
        'Breathable zero-VOC mineral limewash paint formulated with natural earth pigments to create subtle plaster movement and soft tonal depth. Covers approx. 200 sq. ft.',
      images: ['/uploads/catalog/category-paints.jpg', '/uploads/catalog/service-painting.jpg'],
      variants: [
        { sku: 'MITTI-LW-IVORY', size: '4 Litres', colour: 'Ivory Limewash', price: '2400.00', stock: 40 },
        { sku: 'MITTI-LW-SAND', size: '4 Litres', colour: 'Sandstone Beige', price: '2450.00', stock: 32 },
      ],
    },
    {
      name: 'Vanika Botanical Textured Wallpaper Roll',
      category: 'Wallpapers',
      seller: sellerTerracotta._id,
      description:
        'Delicate trailing leaf motifs rendered in warm caramel brown on a heavyweight non-woven ivory-linen textured backing. 0.53 m x 10 m roll.',
      images: ['/uploads/catalog/category-wallpapers.jpg', '/uploads/catalog/room-visualizer.jpg'],
      variants: [
        { sku: 'VANIKA-WP-CARAMEL', size: '0.53m x 10m Roll', colour: 'Caramel on Ivory Linen', price: '4200.00', stock: 28 },
        { sku: 'VANIKA-WP-TAUPE', size: '0.53m x 10m Roll', colour: 'Warm Taupe Linen', price: '4200.00', stock: 19 },
      ],
    },
    {
      name: 'Aarav Solid Walnut Center Table',
      category: 'Furniture',
      seller: sellerCrafts._id,
      description:
        'Architectural slab-leg coffee table highlighting continuous kiln-dried walnut wood grain—built low to complement contemporary sofas and woven rugs. 120 L x 65 W x 36 H cm.',
      images: ['/uploads/catalog/hero-living.jpg', '/uploads/catalog/category-furniture.jpg'],
      variants: [
        { sku: 'AARAV-TBL-120', size: '120 x 65 cm', colour: 'Natural Walnut Matte', price: '24500.00', stock: 5 },
        { sku: 'AARAV-TBL-140', size: '140 x 75 cm', colour: 'Deep Espresso Walnut', price: '27900.00', stock: 4 },
      ],
    },
    {
      name: 'Geru Earth Velvet Wall Emulsion (4L)',
      category: 'Paints & Wall Colors',
      seller: sellerTerracotta._id,
      description:
        'Rich roasted terracotta-caramel interior emulsion engineered for low-VOC comfort, smooth satin-matte coverage, and easy everyday wipeability.',
      images: ['/uploads/catalog/service-painting.jpg', '/uploads/catalog/category-paints.jpg'],
      variants: [
        { sku: 'GERU-EM-TERRA', size: '4 Litres', colour: 'Muted Terracotta', price: '2750.00', stock: 30 },
        { sku: 'GERU-EM-COCOA', size: '4 Litres', colour: 'Warm Cocoa', price: '2750.00', stock: 26 },
      ],
    },
    {
      name: 'Tarang Natural Grasscloth Wallpaper Roll',
      category: 'Wallpapers',
      seller: sellerCrafts._id,
      description:
        'Hand-loomed warm taupe grasscloth wallcovering bringing organic horizontal slub depth and subtle acoustic softness to lounges and study rooms.',
      images: ['/uploads/catalog/category-wallpapers.jpg', '/uploads/catalog/theme-luxury.jpg'],
      variants: [
        { sku: 'TARANG-WP-TAUPE', size: '0.91m x 5.5m Roll', colour: 'Warm Taupe Sisal', price: '5400.00', stock: 12 },
      ],
    },
    {
      name: 'Noor Fluted Brass Wall Sconce',
      category: 'Lighting',
      seller: sellerTerracotta._id,
      description:
        'Curved architectural spun-brass wall sconce casting upward and downward warm light softly across fluted walnut paneling or limewashed accent walls.',
      images: ['/uploads/catalog/theme-luxury.jpg', '/uploads/catalog/collection-lighting.jpg'],
      variants: [
        { sku: 'NOOR-SCN-BRASS', size: '18 x 11 x 26 cm', colour: 'Aged Satin Brass', price: '6200.00', stock: 11 },
      ],
    },
    {
      name: 'Chatai Braided Jute & Wool Rug (5x8 ft)',
      category: 'Furnishings',
      seller: sellerCrafts._id,
      description:
        'Durable hand-braided flatweave area rug combining golden jute strength with New Zealand wool softness underfoot—sized for sunlit living rooms.',
      images: ['/uploads/catalog/theme-minimalist.jpg', '/uploads/catalog/collection-textiles.jpg'],
      variants: [
        { sku: 'CHATAI-RUG-5X8', size: '5 x 8 ft', colour: 'Natural Sand & Oat', price: '8900.00', stock: 8 },
        { sku: 'CHATAI-RUG-6X9', size: '6 x 9 ft', colour: 'Natural Sand & Oat', price: '11400.00', stock: 5 },
      ],
    },
  ];

  const createdVariants = [];
  const createdProducts = [];

  for (const item of catalogSeed) {
    const category = categoryByName[item.category];
    const product = await Product.create({
      seller_id: item.seller,
      category_id: category._id,
      name: item.name,
      description: item.description,
      status: 'approved',
    });
    createdProducts.push(product);

    await ProductImage.create(
      item.images.map((imageUrl, idx) => ({
        product_id: product._id,
        image_url: imageUrl,
        sort_order: idx,
      }))
    );

    const variants = await ProductVariant.create(
      item.variants.map((variant) => ({
        product_id: product._id,
        ...variant,
      }))
    );
    createdVariants.push(...variants);
  }

  const vaseVariant = createdVariants.find((v) => v.sku === 'KORA-VASE-TRIO');
  const chairVariant = createdVariants.find((v) => v.sku === 'DEODAR-CHR-OAT');
  const lampVariant = createdVariants.find((v) => v.sku === 'SURYA-LMP-STD');
  const tableVariant = createdVariants.find((v) => v.sku === 'AARAV-TBL-120');

  const project = await DesignProject.create({
    customer_id: priya._id,
    title: '2BHK Warm Living Makeover',
    style: 'modern',
    budget: '85000.00',
    status: 'active',
  });

  const room = await Room.create({
    project_id: project._id,
    room_type: 'living',
    length_ft: '12.00',
    width_ft: '14.00',
    photo_url: '/uploads/catalog/hero-living.jpg',
  });

  const generation = await AiGeneration.create({
    room_id: room._id,
    prompt: 'Warm Modern Minimalist living room with walnut center table, cane lounge chair, and woven rattan lamp',
    input_image_url: '/uploads/catalog/hero-living.jpg',
    output_image_url: '/uploads/catalog/room-visualizer.jpg',
    status: 'done',
    cost: '0.0450',
  });

  const design = await Design.create({
    room_id: room._id,
    generation_id: generation._id,
    version: 1,
    status: 'approved',
  });

  const [designItemChair, designItemLamp] = await DesignItem.create([
    {
      design_id: design._id,
      variant_id: chairVariant._id,
      quantity: 1,
      placement: 'Near sunlit courtyard window',
    },
    {
      design_id: design._id,
      variant_id: lampVariant._id,
      quantity: 1,
      placement: 'Beside walnut console corner',
    },
    {
      design_id: design._id,
      variant_id: tableVariant._id,
      quantity: 1,
      placement: 'Center seating zone',
    },
  ]);

  await AiMessage.create([
    {
      user_id: priya._id,
      project_id: project._id,
      sender: 'customer',
      message: 'Suggest warm wooden furniture and rattan lighting for my 12x14 ft living room.',
    },
    {
      user_id: priya._id,
      project_id: project._id,
      sender: 'ai',
      message:
        'Paired the Deodar Walnut & Cane Lounge Chair with the Surya Rattan & Brass Table Lamp and Aarav Center Table to keep sightlines airy and warm.',
    },
  ]);

  await CartItem.create({
    user_id: priya._id,
    variant_id: vaseVariant._id,
    quantity: 1,
    design_item_id: null,
  });

  // Historical order matching Priya's Section 10 multi-seller checkout example
  const order = await Order.create({
    customer_id: priya._id,
    address_id: priyaHome._id,
    ship_address_line: priyaHome.address_line,
    ship_city: priyaHome.city,
    ship_state: priyaHome.state,
    ship_pincode: priyaHome.pincode,
    total_amount: '23750.00',
    status: 'completed',
  });

  const [orderItemChair, orderItemLamp] = await OrderItem.create([
    {
      order_id: order._id,
      variant_id: chairVariant._id,
      seller_id: sellerCrafts._id,
      design_item_id: designItemChair._id,
      quantity: 1,
      unit_price: '18900.00',
      status: 'delivered',
      tracking_number: 'AAG-BLUEDART-8841',
    },
    {
      order_id: order._id,
      variant_id: lampVariant._id,
      seller_id: sellerTerracotta._id,
      design_item_id: designItemLamp._id,
      quantity: 1,
      unit_price: '4850.00',
      status: 'delivered',
      tracking_number: 'AAG-DELHIVERY-2093',
    },
  ]);

  await Payment.create({
    order_id: order._id,
    gateway_ref: 'pay_UPI_AAG_1001',
    method: 'UPI',
    amount: '23750.00',
    status: 'paid',
    refunded_amount: '0.00',
  });

  const [payoutCrafts, payoutTerracotta] = await SellerPayout.create([
    {
      seller_id: sellerCrafts._id,
      amount: '17010.00',
      status: 'paid',
      bank_ref: 'UTR_HDFC_2026122301',
      paid_at: new Date(),
    },
    {
      seller_id: sellerTerracotta._id,
      amount: '4122.50',
      status: 'paid',
      bank_ref: 'UTR_ICIC_2026122302',
      paid_at: new Date(),
    },
  ]);

  await Commission.create([
    {
      order_item_id: orderItemChair._id,
      rate_percent: '10.00',
      amount: '1890.00',
      status: 'confirmed',
      payout_id: payoutCrafts._id,
    },
    {
      order_item_id: orderItemLamp._id,
      rate_percent: '15.00',
      amount: '727.50',
      status: 'confirmed',
      payout_id: payoutTerracotta._id,
    },
  ]);

  await Review.create({
    order_item_id: orderItemChair._id,
    rating: 5,
    comment: 'Beautiful walnut joinery and super comfortable cane backrest. Matched our AI room render!',
  });

  return { seeded: true, products: createdProducts.length, adminId: admin._id };
}

async function runCli() {
  try {
    const connection = await connectDatabase();
    if (!connection) {
      console.error('[DB Seed] Database connection unavailable.');
      process.exit(1);
    }

    const result = await seedDatabaseIfEmpty();
    console.log(
      result.seeded
        ? `[DB Seed] Seeded 20 collections (${result.products} products).`
        : '[DB Seed] Database already contains data; skipped seeding.'
    );
    await mongoose.connection.close();
  } catch (error) {
    console.error('[DB Seed] Failed:', error.message);
    process.exit(1);
  }
}

const isDirectExecution =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  runCli();
}
