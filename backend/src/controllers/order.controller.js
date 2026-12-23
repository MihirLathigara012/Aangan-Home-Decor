import crypto from 'node:crypto';
import {
  Address,
  CartItem,
  Category,
  Commission,
  Order,
  OrderItem,
  Payment,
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

export const listOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ customer_id: req.user._id }).sort({ created_at: -1 });
  if (orders.length === 0) {
    return res.status(200).json({ success: true, orders: [] });
  }

  const orderIds = orders.map((o) => o._id);
  const [orderItems, payments] = await Promise.all([
    OrderItem.find({ order_id: { $in: orderIds } }),
    Payment.find({ order_id: { $in: orderIds } }),
  ]);

  const variantIds = [...new Set(orderItems.map((oi) => String(oi.variant_id)))];
  const sellerIds = [...new Set(orderItems.map((oi) => String(oi.seller_id)))];
  const orderItemIds = orderItems.map((oi) => oi._id);

  const [variants, sellers, reviews] = await Promise.all([
    ProductVariant.find({ _id: { $in: variantIds } }),
    SellerProfile.find({ _id: { $in: sellerIds } }),
    Review.find({ order_item_id: { $in: orderItemIds } }),
  ]);

  const productIds = [...new Set(variants.map((v) => String(v.product_id)))];
  const [products, images] = await Promise.all([
    Product.find({ _id: { $in: productIds } }),
    ProductImage.find({ product_id: { $in: productIds }, sort_order: 0 }),
  ]);

  const variantMap = new Map(variants.map((v) => [String(v._id), v.toJSON()]));
  const productMap = new Map(products.map((p) => [String(p._id), p.toJSON()]));
  const imageMap = new Map(images.map((i) => [String(i.product_id), i.image_url]));
  const sellerMap = new Map(sellers.map((s) => [String(s._id), s.shop_name]));
  const reviewByItem = new Map(reviews.map((r) => [String(r.order_item_id), r.toJSON()]));
  const paymentByOrder = new Map(payments.map((p) => [String(p.order_id), p.toJSON()]));

  const itemsByOrder = new Map();
  for (const oi of orderItems) {
    const obj = oi.toJSON();
    const variant = variantMap.get(String(obj.variant_id));
    const product = variant ? productMap.get(String(variant.product_id)) : null;
    const oid = String(obj.order_id);
    if (!itemsByOrder.has(oid)) itemsByOrder.set(oid, []);
    itemsByOrder.get(oid).push({
      ...obj,
      productId: product ? String(product._id) : null,
      productName: product?.name || 'Product',
      image: product ? imageMap.get(String(product._id)) : '/uploads/catalog/hero-living.jpg',
      variant,
      sellerName: sellerMap.get(String(obj.seller_id)) || 'Seller',
      review: reviewByItem.get(String(obj._id)) || null,
    });
  }

  const enriched = orders.map((order) => {
    const obj = order.toJSON();
    const oid = String(obj._id);
    return {
      ...obj,
      id: oid,
      items: itemsByOrder.get(oid) || [],
      payment: paymentByOrder.get(oid) || null,
    };
  });

  res.status(200).json({ success: true, orders: enriched });
});

export const placeOrder = asyncHandler(async (req, res) => {
  const { address_id, payment_method = 'UPI' } = req.body;
  assertObjectId(address_id, 'address_id');

  if (!['UPI', 'card', 'netbanking', 'COD'].includes(payment_method)) {
    throw createHttpError(400, 'Unsupported payment method.');
  }

  const address = await Address.findOne({ _id: address_id, user_id: req.user._id });
  if (!address) {
    throw createHttpError(404, 'Selected address does not belong to your account.');
  }

  const cartEntries = await CartItem.find({ user_id: req.user._id });
  if (cartEntries.length === 0) {
    throw createHttpError(400, 'Your cart is empty.');
  }

  const variantIds = cartEntries.map((c) => c.variant_id);
  const variants = await ProductVariant.find({ _id: { $in: variantIds } });
  const variantMap = new Map(variants.map((v) => [String(v._id), v]));

  const productIds = [...new Set(variants.map((v) => String(v.product_id)))];
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const categoryIds = [...new Set(products.map((p) => String(p.category_id)))];
  const categories = await Category.find({ _id: { $in: categoryIds } });
  const categoryMap = new Map(categories.map((c) => [String(c._id), c]));

  let totalAmount = 0;
  const preparedItems = [];

  for (const cartEntry of cartEntries) {
    const variant = variantMap.get(String(cartEntry.variant_id));
    if (!variant) {
      throw createHttpError(404, 'One of the cart variants is no longer available.');
    }
    const product = productMap.get(String(variant.product_id));
    if (!product || product.status !== 'approved') {
      throw createHttpError(400, `Product "${product?.name || 'item'}" is unavailable.`);
    }
    if (variant.stock < cartEntry.quantity) {
      throw createHttpError(
        400,
        `Insufficient stock for ${product.name} (${variant.sku}). Available: ${variant.stock}.`
      );
    }

    const category = categoryMap.get(String(product.category_id));
    const unitPrice = toNumber(variant.price);
    const lineTotal = unitPrice * cartEntry.quantity;
    const ratePercent = category ? toNumber(category.commission_percent) : 10;
    const commissionAmount = (lineTotal * ratePercent) / 100;

    totalAmount += lineTotal;
    preparedItems.push({
      variant,
      product,
      quantity: cartEntry.quantity,
      design_item_id: cartEntry.design_item_id || null,
      unitPrice,
      ratePercent,
      commissionAmount,
    });
  }

  // Decrement stock atomically per variant before writing order records
  const decremented = [];
  try {
    for (const item of preparedItems) {
      const updated = await ProductVariant.findOneAndUpdate(
        { _id: item.variant._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updated) {
        throw createHttpError(409, `Stock changed for ${item.product.name}; please retry.`);
      }
      decremented.push({ id: item.variant._id, qty: item.quantity });
    }
  } catch (err) {
    // Roll back any already-decremented variant stocks
    for (const entry of decremented) {
      await ProductVariant.updateOne({ _id: entry.id }, { $inc: { stock: entry.qty } });
    }
    throw err;
  }

  // Immutable address snapshot & server-computed total
  const order = await Order.create({
    customer_id: req.user._id,
    address_id: address._id,
    ship_address_line: address.address_line,
    ship_city: address.city,
    ship_state: address.state,
    ship_pincode: address.pincode,
    total_amount: toDecimalString(totalAmount, 2),
    status: 'placed',
  });

  for (const item of preparedItems) {
    const orderItem = await OrderItem.create({
      order_id: order._id,
      variant_id: item.variant._id,
      seller_id: item.product.seller_id,
      design_item_id: item.design_item_id,
      quantity: item.quantity,
      unit_price: toDecimalString(item.unitPrice, 2),
      status: 'pending',
    });

    await Commission.create({
      order_item_id: orderItem._id,
      rate_percent: toDecimalString(item.ratePercent, 2),
      amount: toDecimalString(item.commissionAmount, 2),
      status: payment_method === 'COD' ? 'pending' : 'confirmed',
    });
  }

  const gatewayRef =
    payment_method === 'COD'
      ? null
      : `pay_${payment_method}_${crypto.randomBytes(4).toString('hex')}`;

  const payment = await Payment.create({
    order_id: order._id,
    gateway_ref: gatewayRef,
    method: payment_method,
    amount: toDecimalString(totalAmount, 2),
    status: payment_method === 'COD' ? 'pending' : 'paid',
    refunded_amount: '0.00',
  });

  await CartItem.deleteMany({ user_id: req.user._id });

  res.status(201).json({
    success: true,
    order,
    payment,
  });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'order ID');
  const order = await Order.findOne({ _id: req.params.id, customer_id: req.user._id });
  if (!order) {
    throw createHttpError(404, 'Order not found.');
  }
  if (order.status !== 'placed') {
    throw createHttpError(400, `Order cannot be cancelled while status is "${order.status}".`);
  }

  const items = await OrderItem.find({ order_id: order._id });
  const shipped = items.some((i) => i.status === 'shipped' || i.status === 'delivered');
  if (shipped) {
    throw createHttpError(400, 'Cannot cancel order after items have shipped.');
  }

  order.status = 'cancelled';
  await order.save();

  for (const item of items) {
    await ProductVariant.updateOne(
      { _id: item.variant_id },
      { $inc: { stock: item.quantity } }
    );
    await Commission.updateOne({ order_item_id: item._id }, { status: 'cancelled' });
  }

  const payment = await Payment.findOne({ order_id: order._id });
  if (payment && payment.status === 'paid') {
    payment.status = 'refunded';
    payment.refunded_amount = payment.amount;
    await payment.save();
  }

  res.status(200).json({ success: true, order });
});

export const createReview = asyncHandler(async (req, res) => {
  const { order_item_id, rating, comment = null } = req.body;
  assertObjectId(order_item_id, 'order_item_id');

  const orderItem = await OrderItem.findById(order_item_id);
  if (!orderItem) {
    throw createHttpError(404, 'Purchased order item not found.');
  }

  const order = await Order.findOne({ _id: orderItem.order_id, customer_id: req.user._id });
  if (!order) {
    throw createHttpError(403, 'You can only review items from your own orders.');
  }

  const review = await Review.create({
    order_item_id: orderItem._id,
    rating: Number(rating),
    comment: comment ? String(comment).trim() : null,
  });

  res.status(201).json({ success: true, review });
});
