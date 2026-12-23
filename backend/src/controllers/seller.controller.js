import {
  Category,
  Commission,
  Order,
  OrderItem,
  Product,
  ProductImage,
  ProductVariant,
  SellerPayout,
  SellerProfile,
} from '../models/index.js';
import {
  assertObjectId,
  asyncHandler,
  createHttpError,
  encryptSecret,
} from '../utils/apiHelpers.js';

export const getSellerDashboard = asyncHandler(async (req, res) => {
  const sellerProfile = await SellerProfile.findOne({ user_id: req.user._id });
  if (!sellerProfile) {
    return res.status(200).json({
      success: true,
      sellerProfile: null,
      products: [],
      orderItems: [],
      commissions: [],
      payouts: [],
    });
  }

  const [products, orderItems, payouts] = await Promise.all([
    Product.find({ seller_id: sellerProfile._id }).sort({ created_at: -1 }),
    OrderItem.find({ seller_id: sellerProfile._id }).sort({ created_at: -1 }),
    SellerPayout.find({ seller_id: sellerProfile._id }).sort({ created_at: -1 }),
  ]);

  const productIds = products.map((p) => p._id);
  const categoryIds = [...new Set(products.map((p) => String(p.category_id)))];
  const [variants, images, categories] = await Promise.all([
    ProductVariant.find({ product_id: { $in: productIds } }),
    ProductImage.find({ product_id: { $in: productIds } }).sort({ sort_order: 1 }),
    Category.find({ _id: { $in: categoryIds } }),
  ]);

  const catMap = new Map(categories.map((c) => [String(c._id), c]));
  const variantsByProduct = new Map();
  for (const v of variants) {
    const pid = String(v.product_id);
    if (!variantsByProduct.has(pid)) variantsByProduct.set(pid, []);
    variantsByProduct.get(pid).push(v.toJSON());
  }
  const imagesByProduct = new Map();
  for (const img of images) {
    const pid = String(img.product_id);
    if (!imagesByProduct.has(pid)) imagesByProduct.set(pid, []);
    imagesByProduct.get(pid).push(img.toJSON());
  }

  const enrichedProducts = products.map((p) => {
    const obj = p.toJSON();
    const pid = String(obj._id);
    const cat = catMap.get(String(obj.category_id));
    return {
      ...obj,
      categoryName: cat?.name || 'Decor',
      commissionPercent: cat ? Number(cat.commission_percent?.toString() || 0) : 0,
      variants: variantsByProduct.get(pid) || [],
      images: imagesByProduct.get(pid) || [],
    };
  });

  const orderIds = [...new Set(orderItems.map((oi) => String(oi.order_id)))];
  const oiVariantIds = [...new Set(orderItems.map((oi) => String(oi.variant_id)))];
  const orderItemIds = orderItems.map((oi) => oi._id);

  const [orders, oiVariants, commissions] = await Promise.all([
    Order.find({ _id: { $in: orderIds } }).populate('customer_id', 'name'),
    ProductVariant.find({ _id: { $in: oiVariantIds } }).populate('product_id', 'name'),
    Commission.find({ order_item_id: { $in: orderItemIds } }),
  ]);

  const orderMap = new Map(orders.map((o) => [String(o._id), o.toJSON()]));
  const oiVarMap = new Map(oiVariants.map((v) => [String(v._id), v.toJSON()]));
  const commMap = new Map(commissions.map((c) => [String(c.order_item_id), c.toJSON()]));

  const enrichedOrderItems = orderItems.map((oi) => {
    const obj = oi.toJSON();
    const parentOrder = orderMap.get(String(obj.order_id));
    const variant = oiVarMap.get(String(obj.variant_id));
    const commission = commMap.get(String(obj._id)) || null;
    const gross = Number(obj.unit_price) * obj.quantity;
    const fee = commission ? Number(commission.amount) : 0;
    return {
      ...obj,
      productName: variant?.product_id?.name || 'Product',
      sku: variant?.sku || '',
      orderStatus: parentOrder?.status || 'placed',
      customerName: parentOrder?.customer_id?.name || 'Customer',
      shipCity: parentOrder?.ship_city || '',
      shipPincode: parentOrder?.ship_pincode || '',
      grossAmount: gross,
      netAmount: Math.max(0, gross - fee),
      commission,
    };
  });

  const nonCancelledItems = enrichedOrderItems.filter(
    (oi) => oi.orderStatus !== 'cancelled' && oi.status !== 'returned'
  );
  const grossSales = nonCancelledItems.reduce((sum, oi) => sum + oi.grossAmount, 0);
  const totalCommission = nonCancelledItems.reduce(
    (sum, oi) => sum + Number(oi.commission?.amount || 0),
    0
  );
  const netEarnings = Math.max(0, grossSales - totalCommission);
  const settledPayouts = payouts
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + Number(p.amount?.toString() || 0), 0);
  const lowStockCount = variants.filter((v) => v.stock <= 5).length;

  res.status(200).json({
    success: true,
    sellerProfile,
    metrics: {
      grossSales,
      totalCommission,
      netEarnings,
      settledPayouts,
      pendingOrdersCount: orderItems.filter((oi) => oi.status === 'pending').length,
      lowStockCount,
    },
    products: enrichedProducts,
    orderItems: enrichedOrderItems,
    commissions,
    payouts,
  });
});

export const upsertSellerProfile = asyncHandler(async (req, res) => {
  const { shop_name, gst_number, bank_account, ifsc, kyc_doc_url } = req.body;
  if (!shop_name?.trim() || !gst_number?.trim()) {
    throw createHttpError(400, 'shop_name and gst_number are required.');
  }

  let profile = await SellerProfile.findOne({ user_id: req.user._id }).select(
    '+bank_account +ifsc +kyc_doc_url'
  );

  if (profile) {
    profile.shop_name = shop_name.trim();
    profile.gst_number = gst_number.trim().toUpperCase();
    if (bank_account) profile.bank_account = encryptSecret(bank_account);
    if (ifsc) profile.ifsc = encryptSecret(ifsc.toUpperCase());
    if (kyc_doc_url) profile.kyc_doc_url = kyc_doc_url;
    await profile.save();
  } else {
    if (!bank_account || !ifsc) {
      throw createHttpError(400, 'bank_account and ifsc are required for seller onboarding.');
    }
    profile = await SellerProfile.create({
      user_id: req.user._id,
      shop_name: shop_name.trim(),
      gst_number: gst_number.trim().toUpperCase(),
      bank_account: encryptSecret(bank_account),
      ifsc: encryptSecret(ifsc.toUpperCase()),
      kyc_doc_url: kyc_doc_url || '/uploads/kyc/submitted-kyc.pdf',
      approval_status: 'pending',
    });
  }

  const safeProfile = await SellerProfile.findById(profile._id);
  res.status(200).json({ success: true, sellerProfile: safeProfile });
});

export const updateOrderItemFulfillment = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'order_item ID');
  const { status, tracking_number } = req.body;

  if (!['pending', 'shipped', 'delivered', 'returned'].includes(status)) {
    throw createHttpError(400, 'Invalid fulfillment status.');
  }

  const orderItem = await OrderItem.findOne({
    _id: req.params.id,
    seller_id: req.sellerProfile?._id,
  });
  if (!orderItem) {
    throw createHttpError(404, 'Seller order item not found.');
  }

  orderItem.status = status;
  if (tracking_number !== undefined) {
    orderItem.tracking_number = tracking_number ? String(tracking_number).trim() : null;
  }
  await orderItem.save();

  if (status === 'delivered') {
    await Commission.updateOne(
      { order_item_id: orderItem._id, status: 'pending' },
      { status: 'confirmed' }
    );
    const remaining = await OrderItem.exists({
      order_id: orderItem.order_id,
      status: { $nin: ['delivered', 'returned'] },
    });
    if (!remaining) {
      await Order.updateOne({ _id: orderItem.order_id, status: 'placed' }, { status: 'completed' });
    }
  } else if (status === 'returned') {
    await Commission.updateOne({ order_item_id: orderItem._id }, { status: 'cancelled' });
  }

  res.status(200).json({ success: true, orderItem });
});
