import crypto from 'node:crypto';
import {
  Category,
  Commission,
  MODELS,
  Order,
  OrderItem,
  Payment,
  Product,
  SellerPayout,
  SellerProfile,
  User,
} from '../models/index.js';
import {
  assertObjectId,
  asyncHandler,
  createHttpError,
  toDecimalString,
  toNumber,
} from '../utils/apiHelpers.js';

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
};

const MODEL_BY_COLLECTION = new Map(
  MODELS.map((Model) => [Model.collection.collectionName, Model])
);

export const getDatabaseSummary = asyncHandler(async (_req, res) => {
  const counts = await Promise.all(
    MODELS.map(async (Model) => {
      const collection = Model.collection.collectionName;
      const count = await Model.countDocuments();
      const fields = Object.keys(Model.schema.paths).filter((f) => f !== '__v');
      return {
        collection,
        model: Model.modelName,
        group: COLLECTION_GROUPS[collection] || 'Other',
        count,
        fields,
      };
    })
  );

  res.status(200).json({
    success: true,
    totalTables: counts.length,
    tables: counts,
  });
});

export const getCollectionRecords = asyncHandler(async (req, res) => {
  const { name } = req.params;
  const Model = MODEL_BY_COLLECTION.get(name);
  if (!Model) {
    throw createHttpError(404, `Unknown collection "${name}".`);
  }

  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 25));
  const records = await Model.find().sort({ created_at: -1 }).limit(limit);
  const total = await Model.countDocuments();

  res.status(200).json({
    success: true,
    collection: name,
    total,
    records,
  });
});

export const getAdminOverview = asyncHandler(async (_req, res) => {
  const [
    users,
    sellers,
    categories,
    products,
    orders,
    orderItems,
    payments,
    payouts,
    allCommissions,
  ] = await Promise.all([
    User.find().sort({ created_at: -1 }),
    SellerProfile.find().populate('user_id', 'name email phone').sort({ created_at: -1 }),
    Category.find().sort({ name: 1 }),
    Product.find()
      .populate('category_id', 'name commission_percent')
      .populate('seller_id', 'shop_name')
      .sort({ created_at: -1 }),
    Order.find().populate('customer_id', 'name email').sort({ created_at: -1 }).limit(100),
    OrderItem.find().lean(),
    Payment.find().lean(),
    SellerPayout.find().populate('seller_id', 'shop_name').sort({ created_at: -1 }),
    Commission.find().populate('order_item_id').sort({ created_at: -1 }),
  ]);

  const paymentByOrder = new Map(payments.map((p) => [String(p.order_id), p]));
  const itemsByOrder = new Map();
  for (const oi of orderItems) {
    const oid = String(oi.order_id);
    itemsByOrder.set(oid, (itemsByOrder.get(oid) || 0) + 1);
  }

  const enrichedOrders = orders.map((order) => {
    const obj = order.toJSON();
    const oid = String(obj._id);
    return {
      ...obj,
      id: oid,
      itemCount: itemsByOrder.get(oid) || 0,
      payment: paymentByOrder.get(oid) || null,
    };
  });

  const unsettledCommissions = allCommissions.filter(
    (c) => c.status === 'confirmed' && !c.payout_id
  );

  // Compute unsettled net payout due per seller
  const unsettledBySeller = {};
  for (const comm of unsettledCommissions) {
    const oi = comm.order_item_id;
    if (!oi || oi.status !== 'delivered') continue;
    const sid = String(oi.seller_id);
    const gross = toNumber(oi.unit_price) * oi.quantity;
    const fee = toNumber(comm.amount);
    unsettledBySeller[sid] = (unsettledBySeller[sid] || 0) + Math.max(0, gross - fee);
  }

  const totalGmv = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + toNumber(o.total_amount), 0);
  const confirmedCommissionRevenue = allCommissions
    .filter((c) => c.status === 'confirmed')
    .reduce((sum, c) => sum + toNumber(c.amount), 0);
  const pendingPayoutLiability = Object.values(unsettledBySeller).reduce(
    (sum, v) => sum + v,
    0
  );

  res.status(200).json({
    success: true,
    metrics: {
      totalGmv: toDecimalString(totalGmv, 2),
      confirmedCommissionRevenue: toDecimalString(confirmedCommissionRevenue, 2),
      pendingPayoutLiability: toDecimalString(pendingPayoutLiability, 2),
      totalOrders: orders.length,
      pendingSellers: sellers.filter((s) => s.approval_status === 'pending').length,
      pendingProducts: products.filter((p) => p.status === 'pending').length,
    },
    users,
    sellers,
    categories,
    products,
    orders: enrichedOrders,
    payouts,
    unsettledCommissions,
    unsettledBySeller,
  });
});

export const updateCategoryAdmin = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'category ID');
  const category = await Category.findById(req.params.id);
  if (!category) throw createHttpError(404, 'Category not found.');

  if (req.body.name !== undefined && req.body.name.trim()) {
    category.name = req.body.name.trim();
  }
  if (req.body.commission_percent !== undefined) {
    category.commission_percent = toDecimalString(req.body.commission_percent, 2);
  }
  await category.save();
  res.status(200).json({ success: true, category });
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'user ID');
  const { status } = req.body;
  if (!['active', 'blocked'].includes(status)) {
    throw createHttpError(400, 'Status must be active or blocked.');
  }

  const user = await User.findById(req.params.id);
  if (!user) throw createHttpError(404, 'User not found.');
  if (String(user._id) === String(req.user._id) && status === 'blocked') {
    throw createHttpError(400, 'You cannot block your own active admin account.');
  }

  user.status = status;
  await user.save();
  res.status(200).json({ success: true, user });
});

export const updateSellerApproval = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'seller profile ID');
  const { approval_status } = req.body;
  if (!['pending', 'approved', 'rejected'].includes(approval_status)) {
    throw createHttpError(400, 'approval_status must be pending, approved, or rejected.');
  }

  const seller = await SellerProfile.findByIdAndUpdate(
    req.params.id,
    { approval_status },
    { new: true }
  );
  if (!seller) throw createHttpError(404, 'Seller profile not found.');

  res.status(200).json({ success: true, seller });
});

export const updateProductStatusAdmin = asyncHandler(async (req, res) => {
  assertObjectId(req.params.id, 'product ID');
  const { status } = req.body;
  if (!['pending', 'approved', 'hidden'].includes(status)) {
    throw createHttpError(400, 'status must be pending, approved, or hidden.');
  }

  const product = await Product.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!product) throw createHttpError(404, 'Product not found.');

  res.status(200).json({ success: true, product });
});

export const settleSellerPayout = asyncHandler(async (req, res) => {
  const { seller_id } = req.body;
  assertObjectId(seller_id, 'seller_id');

  const seller = await SellerProfile.findById(seller_id);
  if (!seller) throw createHttpError(404, 'Seller profile not found.');

  const sellerOrderItems = await OrderItem.find({
    seller_id: seller._id,
    status: 'delivered',
  });
  const orderItemMap = new Map(sellerOrderItems.map((oi) => [String(oi._id), oi]));

  const eligibleCommissions = await Commission.find({
    order_item_id: { $in: sellerOrderItems.map((oi) => oi._id) },
    status: 'confirmed',
    payout_id: null,
  });

  if (eligibleCommissions.length === 0) {
    throw createHttpError(
      400,
      'No unsettled confirmed commissions on delivered items for this seller.'
    );
  }

  let payoutAmount = 0;
  for (const comm of eligibleCommissions) {
    const oi = orderItemMap.get(String(comm.order_item_id));
    if (!oi) continue;
    const gross = toNumber(oi.unit_price) * oi.quantity;
    const fee = toNumber(comm.amount);
    payoutAmount += Math.max(0, gross - fee);
  }

  const payout = await SellerPayout.create({
    seller_id: seller._id,
    amount: toDecimalString(payoutAmount, 2),
    status: 'paid',
    bank_ref: `UTR_${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
    paid_at: new Date(),
  });

  for (const comm of eligibleCommissions) {
    comm.payout_id = payout._id;
    await comm.save();
  }

  res.status(201).json({
    success: true,
    payout,
    settledCount: eligibleCommissions.length,
  });
});
