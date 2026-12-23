import {
  CartItem,
  Category,
  Product,
  ProductImage,
  ProductVariant,
  SellerProfile,
} from '../models/index.js';
import { assertObjectId, asyncHandler, createHttpError } from '../utils/apiHelpers.js';

export async function buildPopulatedCart(userId) {
  const rawCart = await CartItem.find({ user_id: userId }).sort({ created_at: 1 });
  if (rawCart.length === 0) return [];

  const variantIds = rawCart.map((c) => c.variant_id);
  const variants = await ProductVariant.find({ _id: { $in: variantIds } });
  const productIds = [...new Set(variants.map((v) => String(v.product_id)))];

  const [products, images] = await Promise.all([
    Product.find({ _id: { $in: productIds } }),
    ProductImage.find({ product_id: { $in: productIds }, sort_order: 0 }),
  ]);

  const categoryIds = [...new Set(products.map((p) => String(p.category_id)))];
  const sellerIds = [...new Set(products.map((p) => String(p.seller_id)))];
  const [categories, sellers] = await Promise.all([
    Category.find({ _id: { $in: categoryIds } }),
    SellerProfile.find({ _id: { $in: sellerIds } }),
  ]);

  const variantMap = new Map(variants.map((v) => [String(v._id), v.toJSON()]));
  const productMap = new Map(products.map((p) => [String(p._id), p.toJSON()]));
  const imageMap = new Map(images.map((i) => [String(i.product_id), i.image_url]));
  const categoryMap = new Map(categories.map((c) => [String(c._id), c.name]));
  const sellerMap = new Map(sellers.map((s) => [String(s._id), s.shop_name]));

  return rawCart
    .map((entry) => {
      const obj = entry.toJSON();
      const variant = variantMap.get(String(obj.variant_id));
      if (!variant) return null;
      const product = productMap.get(String(variant.product_id));
      if (!product) return null;

      return {
        ...obj,
        id: String(obj._id),
        variant,
        productId: String(product._id),
        name: product.name,
        category: categoryMap.get(String(product.category_id)) || 'Decor',
        sellerName: sellerMap.get(String(product.seller_id)) || 'Aangan Studio',
        image: imageMap.get(String(product._id)) || '/uploads/catalog/hero-living.jpg',
        price: Number(variant.price),
        stock: variant.stock,
        sku: variant.sku,
        size: variant.size,
        colour: variant.colour,
      };
    })
    .filter(Boolean);
}

export const getCart = asyncHandler(async (req, res) => {
  const items = await buildPopulatedCart(req.user._id);
  res.status(200).json({ success: true, items });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { variant_id, quantity = 1, design_item_id = null } = req.body;
  assertObjectId(variant_id, 'variant_id');

  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1) {
    throw createHttpError(400, 'Quantity must be a positive integer.');
  }

  const variant = await ProductVariant.findById(variant_id);
  if (!variant) {
    throw createHttpError(404, 'Product variant not found.');
  }
  if (variant.stock < qty) {
    throw createHttpError(400, `Only ${variant.stock} unit(s) left in stock.`);
  }

  const existing = await CartItem.findOne({ user_id: req.user._id, variant_id });
  if (existing) {
    const nextQty = existing.quantity + qty;
    if (variant.stock < nextQty) {
      throw createHttpError(400, `Only ${variant.stock} unit(s) left in stock.`);
    }
    existing.quantity = nextQty;
    if (design_item_id) existing.design_item_id = design_item_id;
    await existing.save();
  } else {
    await CartItem.create({
      user_id: req.user._id,
      variant_id,
      quantity: qty,
      design_item_id: design_item_id || null,
    });
  }

  const items = await buildPopulatedCart(req.user._id);
  res.status(200).json({ success: true, items });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'cart item ID');
  const cartItem = await CartItem.findOne({ _id: req.params.id, user_id: req.user._id });
  if (!cartItem) {
    throw createHttpError(404, 'Cart item not found.');
  }

  const qty = Number(req.body.quantity);
  if (!Number.isInteger(qty)) {
    throw createHttpError(400, 'Quantity must be an integer.');
  }

  if (qty <= 0) {
    await cartItem.deleteOne();
  } else {
    const variant = await ProductVariant.findById(cartItem.variant_id);
    if (variant && variant.stock < qty) {
      throw createHttpError(400, `Only ${variant.stock} unit(s) available.`);
    }
    cartItem.quantity = qty;
    await cartItem.save();
  }

  const items = await buildPopulatedCart(req.user._id);
  res.status(200).json({ success: true, items });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'cart item ID');
  await CartItem.deleteOne({ _id: req.params.id, user_id: req.user._id });
  const items = await buildPopulatedCart(req.user._id);
  res.status(200).json({ success: true, items });
});
