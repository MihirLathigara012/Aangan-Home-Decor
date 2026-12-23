import {
  Category,
  OrderItem,
  Product,
  ProductImage,
  ProductVariant,
  Review,
  SellerProfile,
} from '../models/index.js';
import {
  assertObjectId,
  asyncHandler,
  createHttpError,
  toDecimalString,
  toNumber,
} from '../utils/apiHelpers.js';

const CATEGORY_DESCRIPTIONS = {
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
};

async function enrichProducts(rawProducts, { includeSensitiveSeller = false, includeCommission = false } = {}) {
  if (rawProducts.length === 0) return [];

  const productIds = rawProducts.map((p) => p._id);
  const categoryIds = [...new Set(rawProducts.map((p) => String(p.category_id)))];
  const sellerIds = [...new Set(rawProducts.map((p) => String(p.seller_id)))];

  const [images, variants, categories, sellers] = await Promise.all([
    ProductImage.find({ product_id: { $in: productIds } }).sort({ sort_order: 1 }),
    ProductVariant.find({ product_id: { $in: productIds } }).sort({ created_at: 1 }),
    Category.find({ _id: { $in: categoryIds } }),
    SellerProfile.find({ _id: { $in: sellerIds } }),
  ]);

  const variantIds = variants.map((v) => v._id);
  const orderItems = variantIds.length
    ? await OrderItem.find({ variant_id: { $in: variantIds } }).select('_id variant_id').lean()
    : [];
  const orderItemIds = orderItems.map((oi) => oi._id);
  const reviews = orderItemIds.length
    ? await Review.find({ order_item_id: { $in: orderItemIds } }).lean()
    : [];

  const orderItemToVariant = new Map(orderItems.map((oi) => [String(oi._id), String(oi.variant_id)]));
  const variantToProduct = new Map(variants.map((v) => [String(v._id), String(v.product_id)]));
  const categoryMap = new Map(
    categories.map((c) => {
      const cat = c.toJSON();
      if (!includeCommission) delete cat.commission_percent;
      return [String(c._id), cat];
    })
  );
  const sellerMap = new Map(
    sellers.map((s) => {
      const raw = s.toJSON();
      const publicSeller = {
        _id: raw._id,
        id: String(raw._id),
        shop_name: raw.shop_name,
      };
      return [String(s._id), includeSensitiveSeller ? raw : publicSeller];
    })
  );

  const imagesByProduct = new Map();
  for (const img of images) {
    const pid = String(img.product_id);
    if (!imagesByProduct.has(pid)) imagesByProduct.set(pid, []);
    imagesByProduct.get(pid).push(img.toJSON());
  }

  const variantsByProduct = new Map();
  for (const variant of variants) {
    const pid = String(variant.product_id);
    if (!variantsByProduct.has(pid)) variantsByProduct.set(pid, []);
    variantsByProduct.get(pid).push(variant.toJSON());
  }

  const ratingsByProduct = new Map();
  for (const rev of reviews) {
    const vId = orderItemToVariant.get(String(rev.order_item_id));
    const pId = vId ? variantToProduct.get(vId) : null;
    if (!pId) continue;
    if (!ratingsByProduct.has(pId)) ratingsByProduct.set(pId, []);
    ratingsByProduct.get(pId).push(rev.rating);
  }

  return rawProducts.map((productDoc) => {
    const prod = productDoc.toJSON ? productDoc.toJSON() : productDoc;
    const pid = String(prod._id);
    const prodImages = imagesByProduct.get(pid) || [];
    const prodVariants = variantsByProduct.get(pid) || [];
    const prodRatings = ratingsByProduct.get(pid) || [];
    const cat = categoryMap.get(String(prod.category_id)) || null;
    const seller = sellerMap.get(String(prod.seller_id)) || null;

    const prices = prodVariants.map((v) => toNumber(v.price));
    const totalStock = prodVariants.reduce((sum, v) => sum + (v.stock || 0), 0);
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const ratingAvg = prodRatings.length
      ? Number((prodRatings.reduce((a, b) => a + b, 0) / prodRatings.length).toFixed(1))
      : null;

    return {
      ...prod,
      id: pid,
      category: cat,
      categoryName: cat?.name || 'Uncategorized',
      seller,
      sellerName: seller?.shop_name || 'Aangan Studio',
      images: prodImages,
      primaryImage: prodImages[0]?.image_url || '/uploads/catalog/hero-living.jpg',
      variants: prodVariants,
      defaultVariant: prodVariants[0] || null,
      price: minPrice,
      totalStock,
      ratingAvg,
      reviewCount: prodRatings.length,
    };
  });
}

export const listCategories = asyncHandler(async (req, res) => {
  const canSeeCommission = req.user?.role === 'admin' || req.user?.role === 'seller';
  const categories = await Category.find().sort({ name: 1 });
  const approvedProducts = await Product.find({ status: 'approved' }).select('_id category_id').lean();
  const productIds = approvedProducts.map((p) => p._id);
  const firstImages = await ProductImage.find({ product_id: { $in: productIds }, sort_order: 0 }).lean();
  const imageByProduct = new Map(firstImages.map((img) => [String(img.product_id), img.image_url]));

  const countByCategory = new Map();
  const previewByCategory = new Map();
  for (const prod of approvedProducts) {
    const cid = String(prod.category_id);
    countByCategory.set(cid, (countByCategory.get(cid) || 0) + 1);
    if (!previewByCategory.has(cid) && imageByProduct.has(String(prod._id))) {
      previewByCategory.set(cid, imageByProduct.get(String(prod._id)));
    }
  }

  const enriched = categories.map((cat) => {
    const obj = cat.toJSON();
    const meta = CATEGORY_DESCRIPTIONS[obj.name] || {};
    const cid = String(obj._id);
    if (!canSeeCommission) {
      delete obj.commission_percent;
    }
    return {
      ...obj,
      id: cid,
      subtitle: meta.subtitle || 'Curated home decor',
      image: previewByCategory.get(cid) || meta.fallbackImage || '/uploads/catalog/hero-living.jpg',
      productCount: countByCategory.get(cid) || 0,
    };
  });

  res.status(200).json({ success: true, categories: enriched });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, parent_id = null, commission_percent = '10.00' } = req.body;
  if (!name?.trim()) {
    throw createHttpError(400, 'Category name is required.');
  }
  const category = await Category.create({
    name: name.trim(),
    parent_id: parent_id || null,
    commission_percent: toDecimalString(commission_percent, 2),
  });
  res.status(201).json({ success: true, category });
});

export const listProducts = asyncHandler(async (req, res) => {
  const { category, q, sort = 'featured', includeAll } = req.query;
  const filter = {};
  const isAdmin = req.user?.role === 'admin';

  if (includeAll === 'true' && isAdmin) {
    // Admin can inspect all statuses
  } else {
    filter.status = 'approved';
  }

  if (category && category !== 'All') {
    const catDoc = await Category.findOne({ name: category });
    if (catDoc) {
      filter.category_id = catDoc._id;
    } else {
      return res.status(200).json({ success: true, products: [] });
    }
  }

  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ name: regex }, { description: regex }];
  }

  const rawProducts = await Product.find(filter).sort({ created_at: -1 });
  const enriched = await enrichProducts(rawProducts, {
    includeSensitiveSeller: isAdmin,
    includeCommission: isAdmin,
  });

  if (sort === 'price-asc') {
    enriched.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    enriched.sort((a, b) => b.price - a.price);
  }

  res.status(200).json({ success: true, products: enriched });
});

export const getProductById = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'product ID');
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw createHttpError(404, 'Product not found.');
  }

  const isAdmin = req.user?.role === 'admin';
  const isOwnerSeller =
    Boolean(req.sellerProfile) &&
    String(product.seller_id) === String(req.sellerProfile._id);

  if (product.status !== 'approved' && !isAdmin && !isOwnerSeller) {
    throw createHttpError(404, 'Product not found.');
  }

  const [enriched] = await enrichProducts([product], {
    includeSensitiveSeller: isAdmin || isOwnerSeller,
    includeCommission: isAdmin || isOwnerSeller,
  });
  const variantIds = enriched.variants.map((v) => v._id);

  const orderItems = variantIds.length
    ? await OrderItem.find({ variant_id: { $in: variantIds } })
        .populate({
          path: 'order_id',
          select: 'customer_id created_at',
          populate: { path: 'customer_id', select: 'name' },
        })
        .lean()
    : [];

  const orderItemMap = new Map(orderItems.map((oi) => [String(oi._id), oi]));
  const rawReviews = orderItems.length
    ? await Review.find({ order_item_id: { $in: orderItems.map((o) => o._id) } }).sort({
        created_at: -1,
      })
    : [];

  const reviews = rawReviews.map((rev) => {
    const obj = rev.toJSON();
    const oi = orderItemMap.get(String(obj.order_item_id));
    return {
      ...obj,
      authorName: oi?.order_id?.customer_id?.name || 'Verified Buyer',
    };
  });

  res.status(200).json({
    success: true,
    product: enriched,
    reviews,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const { name, description, category_id, images = [], variants = [], status } = req.body;

  let sellerId = req.sellerProfile?._id;
  if (req.user.role === 'admin' && req.body.seller_id) {
    sellerId = req.body.seller_id;
  }
  if (!sellerId) {
    throw createHttpError(403, 'Complete seller profile onboarding before adding products.');
  }
  if (!name?.trim() || !description?.trim() || !category_id) {
    throw createHttpError(400, 'Product name, description, and category_id are required.');
  }
  if (!Array.isArray(variants) || variants.length === 0) {
    throw createHttpError(400, 'At least one product variant with SKU, price, and stock is required.');
  }

  const productStatus =
    req.user.role === 'admin' && status ? status : req.sellerProfile?.approval_status === 'approved' ? 'approved' : 'pending';

  const product = await Product.create({
    seller_id: sellerId,
    category_id,
    name: name.trim(),
    description: description.trim(),
    status: productStatus,
  });

  const normalizedImages = images.length
    ? images.map((url, idx) => ({
        product_id: product._id,
        image_url: url,
        sort_order: idx,
      }))
    : [{ product_id: product._id, image_url: '/uploads/catalog/hero-living.jpg', sort_order: 0 }];

  await ProductImage.create(normalizedImages);

  await ProductVariant.create(
    variants.map((v) => ({
      product_id: product._id,
      sku: String(v.sku).trim().toUpperCase(),
      size: v.size || null,
      colour: v.colour || null,
      price: toDecimalString(v.price, 2),
      stock: Number(v.stock ?? 0),
    }))
  );

  const [enriched] = await enrichProducts([product], {
    includeSensitiveSeller: true,
    includeCommission: true,
  });
  res.status(201).json({ success: true, product: enriched });
});

export const updateProduct = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'product ID');
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw createHttpError(404, 'Product not found.');
  }

  if (
    req.user.role !== 'admin' &&
    String(product.seller_id) !== String(req.sellerProfile?._id)
  ) {
    throw createHttpError(403, 'You do not own this product.');
  }

  for (const field of ['name', 'description', 'category_id']) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  }
  if (req.body.status) {
    if (req.user.role === 'admin') {
      product.status = req.body.status;
    } else if (req.body.status === 'hidden') {
      product.status = 'hidden';
    } else if (
      req.body.status === 'approved' &&
      req.sellerProfile?.approval_status === 'approved'
    ) {
      product.status = 'approved';
    }
  }

  await product.save();
  const [enriched] = await enrichProducts([product], {
    includeSensitiveSeller: true,
    includeCommission: true,
  });
  res.status(200).json({ success: true, product: enriched });
});

export const addProductVariant = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'product ID');
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw createHttpError(404, 'Product not found.');
  }

  if (
    req.user.role !== 'admin' &&
    String(product.seller_id) !== String(req.sellerProfile?._id)
  ) {
    throw createHttpError(403, 'You do not own this product.');
  }

  const { sku, size = null, colour = null, price, stock = 0 } = req.body;
  if (!sku?.trim() || price === undefined) {
    throw createHttpError(400, 'Variant SKU and price are required.');
  }

  const variant = await ProductVariant.create({
    product_id: product._id,
    sku: String(sku).trim().toUpperCase(),
    size: size ? String(size).trim() : null,
    colour: colour ? String(colour).trim() : null,
    price: toDecimalString(price, 2),
    stock: Number(stock ?? 0),
  });

  res.status(201).json({ success: true, variant });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'product ID');
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw createHttpError(404, 'Product not found.');
  }

  if (
    req.user.role !== 'admin' &&
    String(product.seller_id) !== String(req.sellerProfile?._id)
  ) {
    throw createHttpError(403, 'You do not own this product.');
  }

  await product.deleteOne();
  await ProductVariant.deleteMany({ product_id: product._id });
  res.status(200).json({ success: true, message: 'Product deleted.' });
});

export const updateVariant = asyncHandler(async (req, res) => {
  assertObjectId(req.params.variantId, 'variant ID');
  const variant = await ProductVariant.findById(req.params.variantId);
  if (!variant) {
    throw createHttpError(404, 'Product variant not found.');
  }

  const product = await Product.findById(variant.product_id);
  if (
    req.user.role !== 'admin' &&
    String(product?.seller_id) !== String(req.sellerProfile?._id)
  ) {
    throw createHttpError(403, 'You do not own this product variant.');
  }

  if (req.body.price !== undefined) variant.price = toDecimalString(req.body.price, 2);
  if (req.body.stock !== undefined) variant.stock = Number(req.body.stock);
  if (req.body.size !== undefined) variant.size = req.body.size;
  if (req.body.colour !== undefined) variant.colour = req.body.colour;

  await variant.save();
  res.status(200).json({ success: true, variant });
});
