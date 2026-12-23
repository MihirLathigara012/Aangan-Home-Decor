import {
  AiGeneration,
  AiMessage,
  CartItem,
  Category,
  Design,
  DesignItem,
  DesignProject,
  Product,
  ProductImage,
  ProductVariant,
  Room,
} from '../models/index.js';
import {
  assertObjectId,
  asyncHandler,
  createHttpError,
  toDecimalString,
  toNumber,
} from '../utils/apiHelpers.js';
import { buildPopulatedCart } from './cart.controller.js';

const STYLE_VISUALS = {
  modern: '/uploads/catalog/theme-minimalist.jpg',
  'modern-minimalist': '/uploads/catalog/theme-minimalist.jpg',
  traditional: '/uploads/catalog/theme-indian.jpg',
  'contemporary-indian': '/uploads/catalog/theme-indian.jpg',
  luxury: '/uploads/catalog/theme-luxury.jpg',
  'warm-luxury': '/uploads/catalog/theme-luxury.jpg',
  minimal: '/uploads/catalog/room-visualizer.jpg',
  bohemian: '/uploads/catalog/collection-textiles.jpg',
};

const ROOM_PLACEMENTS = [
  'Main focal seating area',
  'Beside natural daylight window',
  'Accent corner lighting',
  'Feature wall backdrop',
];

async function populateProjectsForUser(userId) {
  const projects = await DesignProject.find({ customer_id: userId }).sort({ created_at: -1 });
  if (projects.length === 0) return [];

  const projectIds = projects.map((p) => p._id);
  const rooms = await Room.find({ project_id: { $in: projectIds } }).sort({ created_at: 1 });
  const roomIds = rooms.map((r) => r._id);

  const [generations, designs] = roomIds.length
    ? await Promise.all([
        AiGeneration.find({ room_id: { $in: roomIds } }).sort({ created_at: -1 }),
        Design.find({ room_id: { $in: roomIds } }).sort({ version: -1 }),
      ])
    : [[], []];

  const designIds = designs.map((d) => d._id);
  const designItems = designIds.length
    ? await DesignItem.find({ design_id: { $in: designIds } }).sort({ created_at: 1 })
    : [];

  const variantIds = [...new Set(designItems.map((di) => String(di.variant_id)))];
  const variants = variantIds.length
    ? await ProductVariant.find({ _id: { $in: variantIds } })
    : [];
  const productIds = [...new Set(variants.map((v) => String(v.product_id)))];

  const [products, images] = productIds.length
    ? await Promise.all([
        Product.find({ _id: { $in: productIds } }),
        ProductImage.find({ product_id: { $in: productIds }, sort_order: 0 }),
      ])
    : [[], []];

  const variantMap = new Map(variants.map((v) => [String(v._id), v.toJSON()]));
  const productMap = new Map(products.map((p) => [String(p._id), p.toJSON()]));
  const imageMap = new Map(images.map((i) => [String(i.product_id), i.image_url]));
  const genMap = new Map(
    generations.map((g) => {
      const gen = g.toJSON();
      delete gen.cost;
      return [String(g._id), gen];
    })
  );

  const itemsByDesign = new Map();
  for (const di of designItems) {
    const obj = di.toJSON();
    const variant = variantMap.get(String(obj.variant_id));
    const product = variant ? productMap.get(String(variant.product_id)) : null;
    const did = String(obj.design_id);
    if (!itemsByDesign.has(did)) itemsByDesign.set(did, []);
    itemsByDesign.get(did).push({
      ...obj,
      id: String(obj._id),
      variant,
      productId: product ? String(product._id) : null,
      productName: product?.name || 'Decor Item',
      image: product ? imageMap.get(String(product._id)) : '/uploads/catalog/hero-living.jpg',
      unitPrice: variant ? Number(variant.price) : 0,
    });
  }

  const designsByRoom = new Map();
  for (const d of designs) {
    const obj = d.toJSON();
    const rid = String(obj.room_id);
    if (!designsByRoom.has(rid)) designsByRoom.set(rid, []);
    designsByRoom.get(rid).push({
      ...obj,
      id: String(obj._id),
      generation: genMap.get(String(obj.generation_id)) || null,
      items: itemsByDesign.get(String(obj._id)) || [],
    });
  }

  const roomsByProject = new Map();
  for (const r of rooms) {
    const obj = r.toJSON();
    const pid = String(obj.project_id);
    if (!roomsByProject.has(pid)) roomsByProject.set(pid, []);
    roomsByProject.get(pid).push({
      ...obj,
      id: String(obj._id),
      designs: designsByRoom.get(String(obj._id)) || [],
    });
  }

  return projects.map((p) => {
    const obj = p.toJSON();
    return {
      ...obj,
      id: String(obj._id),
      rooms: roomsByProject.get(String(obj._id)) || [],
    };
  });
}

export const listProjects = asyncHandler(async (req, res) => {
  const projects = await populateProjectsForUser(req.user._id);
  res.status(200).json({ success: true, projects });
});

export const createProject = asyncHandler(async (req, res) => {
  const { title, style = 'modern', budget = '50000.00', status = 'active' } = req.body;
  if (!title?.trim()) {
    throw createHttpError(400, 'Project title is required.');
  }

  const project = await DesignProject.create({
    customer_id: req.user._id,
    title: title.trim(),
    style: style.trim(),
    budget: toDecimalString(budget, 2),
    status,
  });

  res.status(201).json({ success: true, project });
});

export const createRoom = asyncHandler(async (req, res) => {
  assertObjectId(req.params.projectId, 'project ID');
  const project = await DesignProject.findOne({
    _id: req.params.projectId,
    customer_id: req.user._id,
  });
  if (!project) {
    throw createHttpError(404, 'Design project not found.');
  }

  const { room_type, length_ft, width_ft, photo_url = null } = req.body;
  const room = await Room.create({
    project_id: project._id,
    room_type,
    length_ft: toDecimalString(length_ft, 2),
    width_ft: toDecimalString(width_ft, 2),
    photo_url: photo_url || '/uploads/catalog/hero-living.jpg',
  });

  res.status(201).json({ success: true, room });
});

export const generateRoomDesign = asyncHandler(async (req, res) => {
  assertObjectId(req.params.roomId, 'room ID');
  const room = await Room.findById(req.params.roomId);
  if (!room) {
    throw createHttpError(404, 'Room not found.');
  }

  const project = await DesignProject.findOne({
    _id: room.project_id,
    customer_id: req.user._id,
  });
  if (!project) {
    throw createHttpError(403, 'You do not have access to this room.');
  }

  const { prompt, selectedStyle } = req.body;
  if (!prompt?.trim()) {
    throw createHttpError(400, 'Please enter a room styling prompt.');
  }

  const styleKey = (selectedStyle || project.style || 'modern').toLowerCase();
  const outputImage = STYLE_VISUALS[styleKey] || '/uploads/catalog/room-visualizer.jpg';

  const generation = await AiGeneration.create({
    room_id: room._id,
    prompt: prompt.trim(),
    input_image_url: room.photo_url || '/uploads/catalog/hero-living.jpg',
    output_image_url: outputImage,
    status: 'done',
    cost: '0.0450',
  });

  const latestDesign = await Design.findOne({ room_id: room._id }).sort({ version: -1 }).lean();
  const nextVersion = latestDesign ? latestDesign.version + 1 : 1;

  const design = await Design.create({
    room_id: room._id,
    generation_id: generation._id,
    version: nextVersion,
    status: 'draft',
  });

  // Match real approved products & variants in DB to the prompt & room
  const approvedProducts = await Product.find({ status: 'approved' }).lean();
  const categories = await Category.find().lean();
  const catMap = new Map(categories.map((c) => [String(c._id), c.name]));
  const tokens = `${prompt} ${room.room_type} ${project.style}`
    .toLowerCase()
    .split(/\W+/)
    .filter((t) => t.length > 2);

  const scoredProducts = approvedProducts
    .map((prod) => {
      const haystack = `${prod.name} ${prod.description} ${catMap.get(String(prod.category_id)) || ''}`.toLowerCase();
      const score = tokens.reduce((acc, tok) => (haystack.includes(tok) ? acc + 1 : acc), 0);
      return { prod, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const chosenProductIds = scoredProducts.map((entry) => entry.prod._id);
  const variants = await ProductVariant.find({
    product_id: { $in: chosenProductIds },
    stock: { $gt: 0 },
  }).lean();

  const variantByProduct = new Map();
  for (const v of variants) {
    const pid = String(v.product_id);
    if (!variantByProduct.has(pid)) variantByProduct.set(pid, v);
  }

  let placementIdx = 0;
  for (const { prod } of scoredProducts) {
    const variant = variantByProduct.get(String(prod._id));
    if (!variant) continue;
    await DesignItem.create({
      design_id: design._id,
      variant_id: variant._id,
      quantity: 1,
      placement: ROOM_PLACEMENTS[placementIdx % ROOM_PLACEMENTS.length],
    });
    placementIdx += 1;
  }

  await AiMessage.create([
    {
      user_id: req.user._id,
      project_id: project._id,
      sender: 'customer',
      message: `[${room.room_type} v${nextVersion}] ${prompt.trim()}`,
    },
    {
      user_id: req.user._id,
      project_id: project._id,
      sender: 'ai',
      message: `Generated Design v${nextVersion} for your ${room.room_type} (${room.length_ft}x${room.width_ft} ft) with ${placementIdx} curated shop items matching "${project.style}" style.`,
    },
  ]);

  const projects = await populateProjectsForUser(req.user._id);
  res.status(201).json({ success: true, design, generation, projects });
});

export const updateDesignStatus = asyncHandler(async (req, res) => {
  assertObjectId(req.params.designId, 'design ID');
  const { status } = req.body;
  if (!['draft', 'liked', 'approved'].includes(status)) {
    throw createHttpError(400, 'Design status must be draft, liked, or approved.');
  }

  const design = await Design.findById(req.params.designId);
  if (!design) throw createHttpError(404, 'Design not found.');

  const room = await Room.findById(design.room_id);
  const project = room
    ? await DesignProject.findOne({ _id: room.project_id, customer_id: req.user._id })
    : null;
  if (!project) throw createHttpError(403, 'Not authorized to update this design.');

  design.status = status;
  await design.save();

  res.status(200).json({ success: true, design });
});

export const addDesignItem = asyncHandler(async (req, res) => {
  assertObjectId(req.params.designId, 'design ID');
  const { variant_id, quantity = 1, placement = 'Curated accent' } = req.body;
  assertObjectId(variant_id, 'variant_id');

  const design = await Design.findById(req.params.designId);
  if (!design) throw createHttpError(404, 'Design not found.');

  const room = await Room.findById(design.room_id);
  const project = room
    ? await DesignProject.findOne({ _id: room.project_id, customer_id: req.user._id })
    : null;
  if (!project) throw createHttpError(403, 'Not authorized to modify this design.');

  const variant = await ProductVariant.findById(variant_id);
  if (!variant) throw createHttpError(404, 'Product variant not found.');

  const item = await DesignItem.create({
    design_id: design._id,
    variant_id: variant._id,
    quantity: Number(quantity),
    placement,
  });

  res.status(201).json({ success: true, item });
});

export const removeDesignItem = asyncHandler(async (req, res) => {
  assertObjectId(req.params.itemId, 'design item ID');
  const item = await DesignItem.findById(req.params.itemId);
  if (!item) throw createHttpError(404, 'Design item not found.');

  const design = await Design.findById(item.design_id);
  const room = design ? await Room.findById(design.room_id) : null;
  const project = room
    ? await DesignProject.findOne({ _id: room.project_id, customer_id: req.user._id })
    : null;
  if (!project) throw createHttpError(403, 'Not authorized to remove this design item.');

  await item.deleteOne();
  res.status(200).json({ success: true, message: 'Removed from design.' });
});

export const addDesignToCart = asyncHandler(async (req, res) => {
  assertObjectId(req.params.designId, 'design ID');
  const design = await Design.findById(req.params.designId);
  if (!design) throw createHttpError(404, 'Design not found.');

  const room = await Room.findById(design.room_id);
  const project = room
    ? await DesignProject.findOne({ _id: room.project_id, customer_id: req.user._id })
    : null;
  if (!project) throw createHttpError(403, 'Not authorized for this design.');

  const items = await DesignItem.find({ design_id: design._id });
  if (items.length === 0) {
    throw createHttpError(400, 'This design has no linked products yet.');
  }

  for (const item of items) {
    const variant = await ProductVariant.findById(item.variant_id);
    if (!variant || variant.stock < 1) continue;

    const existing = await CartItem.findOne({
      user_id: req.user._id,
      variant_id: item.variant_id,
    });
    if (existing) {
      existing.quantity = Math.min(variant.stock, existing.quantity + item.quantity);
      existing.design_item_id = item._id;
      await existing.save();
    } else {
      await CartItem.create({
        user_id: req.user._id,
        variant_id: item.variant_id,
        quantity: Math.min(variant.stock, item.quantity),
        design_item_id: item._id,
      });
    }
  }

  const cartItems = await buildPopulatedCart(req.user._id);
  res.status(200).json({ success: true, items: cartItems });
});

export const listMessages = asyncHandler(async (req, res) => {
  const filter = { user_id: req.user._id };
  if (req.query.projectId) {
    assertObjectId(req.query.projectId, 'projectId');
    filter.project_id = req.query.projectId;
  }
  const messages = await AiMessage.find(filter).sort({ created_at: 1 });
  res.status(200).json({ success: true, messages });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { message, project_id = null } = req.body;
  if (!message?.trim()) {
    throw createHttpError(400, 'Message cannot be empty.');
  }

  if (project_id) {
    assertObjectId(project_id, 'project_id');
  }

  const userMessage = await AiMessage.create({
    user_id: req.user._id,
    project_id: project_id || null,
    sender: 'customer',
    message: message.trim(),
  });

  // Search approved catalog for helpful real-product recommendations
  const terms = message
    .trim()
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 2);
  const products = await Product.find({ status: 'approved' }).lean();
  const matches = products
    .filter((p) =>
      terms.some((term) => `${p.name} ${p.description}`.toLowerCase().includes(term))
    )
    .slice(0, 2);

  const suggestionText = matches.length
    ? `Based on your note, I recommend checking out ${matches.map((m) => m.name).join(' and ')} from our live catalogue. You can add either directly inside your Room Design Studio.`
    : `Noted! Try pairing warm walnut furniture with mineral limewash tones and woven cane lighting from our Shop—each generated room design links directly to live product variants.`;

  const aiReply = await AiMessage.create({
    user_id: req.user._id,
    project_id: project_id || null,
    sender: 'ai',
    message: suggestionText,
  });

  res.status(201).json({ success: true, messages: [userMessage, aiReply] });
});
