import { resolveBundledAsset } from './catalogAssets'
import { handleStaticApiRequest } from './staticHostStore'

const TOKEN_STORAGE_KEY = 'aangan_auth_token'
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
const IS_LOCALHOST =
  typeof window !== 'undefined' &&
  ['localhost', '127.0.0.1'].includes(window.location.hostname)

export const IS_STATIC_HOST_MODE = !API_BASE && !IS_LOCALHOST

export function getStoredToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY) || ''
}

export function setStoredToken(token) {
  if (token) {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } else {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
  }
}

export function resolveAssetUrl(url) {
  if (!url) return ''
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:')
  ) {
    return url
  }
  const bundled = resolveBundledAsset(url)
  if (bundled !== url) {
    return bundled
  }
  if (url.startsWith('/uploads/') && API_BASE) {
    return `${API_BASE}${url}`
  }
  return url
}

export function normalizeProduct(raw) {
  if (!raw) return null
  const images = (raw.images || []).map((img) => ({
    ...img,
    resolvedUrl: resolveAssetUrl(img.image_url),
  }))
  const variants = raw.variants || []
  const defaultVariant = raw.defaultVariant || variants[0] || null
  const primaryImage = resolveAssetUrl(
    raw.primaryImage || images[0]?.image_url || '/uploads/catalog/hero-living.jpg'
  )

  return {
    ...raw,
    id: String(raw.id || raw._id),
    categoryName: raw.categoryName || raw.category?.name || 'Decor',
    sellerName: raw.sellerName || raw.seller?.shop_name || 'Aangan Studio',
    images,
    primaryImage,
    image: primaryImage,
    alt: raw.name,
    variants,
    defaultVariant,
    price: Number(raw.price ?? defaultVariant?.price ?? 0),
  }
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Could not read uploaded file.'))
    reader.readAsDataURL(file)
  })
}

export async function apiRequest(path, { method = 'GET', body, isFormData = false } = {}) {
  const token = getStoredToken()

  if (IS_STATIC_HOST_MODE) {
    return handleStaticApiRequest(path, { method, body, token })
  }

  const headers = {}

  if (!isFormData) {
    headers['Content-Type'] = 'application/json'
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE}/api${path}`, {
    method,
    headers,
    body: isFormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`)
    error.status = response.status
    throw error
  }
  return data
}

export const authApi = {
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload }),
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload }),
  me: () => apiRequest('/auth/me'),
  listAddresses: () => apiRequest('/addresses'),
  createAddress: (payload) => apiRequest('/addresses', { method: 'POST', body: payload }),
  updateAddress: (id, payload) =>
    apiRequest(`/addresses/${id}`, { method: 'PUT', body: payload }),
  deleteAddress: (id) => apiRequest(`/addresses/${id}`, { method: 'DELETE' }),
}

export const catalogApi = {
  getCategories: () => apiRequest('/categories'),
  createCategory: (payload) => apiRequest('/categories', { method: 'POST', body: payload }),
  getProducts: (params = {}) => {
    const search = new URLSearchParams()
    if (params.category && params.category !== 'All') search.set('category', params.category)
    if (params.q) search.set('q', params.q)
    if (params.sort) search.set('sort', params.sort)
    if (params.includeAll) search.set('includeAll', 'true')
    const suffix = search.toString() ? `?${search.toString()}` : ''
    return apiRequest(`/products${suffix}`)
  },
  getProduct: (id) => apiRequest(`/products/${id}`),
  createProduct: (payload) => apiRequest('/products', { method: 'POST', body: payload }),
  updateProduct: (id, payload) =>
    apiRequest(`/products/${id}`, { method: 'PATCH', body: payload }),
  deleteProduct: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),
  addVariant: (productId, payload) =>
    apiRequest(`/products/${productId}/variants`, { method: 'POST', body: payload }),
  updateVariant: (variantId, payload) =>
    apiRequest(`/variants/${variantId}`, { method: 'PATCH', body: payload }),
}

export const cartApi = {
  getCart: () => apiRequest('/cart'),
  addToCart: (payload) => apiRequest('/cart', { method: 'POST', body: payload }),
  updateItem: (id, quantity) =>
    apiRequest(`/cart/${id}`, { method: 'PATCH', body: { quantity } }),
  removeItem: (id) => apiRequest(`/cart/${id}`, { method: 'DELETE' }),
}

export const orderApi = {
  listOrders: () => apiRequest('/orders'),
  placeOrder: (payload) => apiRequest('/orders', { method: 'POST', body: payload }),
  cancelOrder: (id) => apiRequest(`/orders/${id}/cancel`, { method: 'PATCH' }),
  createReview: (payload) => apiRequest('/reviews', { method: 'POST', body: payload }),
}

export const aiApi = {
  listProjects: () => apiRequest('/ai/projects'),
  createProject: (payload) => apiRequest('/ai/projects', { method: 'POST', body: payload }),
  createRoom: (projectId, payload) =>
    apiRequest(`/ai/projects/${projectId}/rooms`, { method: 'POST', body: payload }),
  generateDesign: (roomId, payload) =>
    apiRequest(`/ai/rooms/${roomId}/generate`, { method: 'POST', body: payload }),
  updateDesignStatus: (designId, status) =>
    apiRequest(`/ai/designs/${designId}`, { method: 'PATCH', body: { status } }),
  addDesignItem: (designId, payload) =>
    apiRequest(`/ai/designs/${designId}/items`, { method: 'POST', body: payload }),
  removeDesignItem: (itemId) =>
    apiRequest(`/ai/design-items/${itemId}`, { method: 'DELETE' }),
  addDesignToCart: (designId) =>
    apiRequest(`/ai/designs/${designId}/add-to-cart`, { method: 'POST' }),
  listMessages: (projectId) =>
    apiRequest(`/ai/messages${projectId ? `?projectId=${projectId}` : ''}`),
  sendMessage: (payload) => apiRequest('/ai/messages', { method: 'POST', body: payload }),
}

export const sellerApi = {
  getDashboard: () => apiRequest('/seller/dashboard'),
  upsertProfile: (payload) => apiRequest('/seller/profile', { method: 'POST', body: payload }),
  updateFulfillment: (orderItemId, payload) =>
    apiRequest(`/seller/order-items/${orderItemId}`, { method: 'PATCH', body: payload }),
}

export const adminApi = {
  getDatabaseSummary: () => apiRequest('/database/summary'),
  getOverview: () => apiRequest('/admin/overview'),
  getCollectionRecords: (name) => apiRequest(`/admin/collections/${name}`),
  updateUserStatus: (id, status) =>
    apiRequest(`/admin/users/${id}/status`, { method: 'PATCH', body: { status } }),
  updateSellerApproval: (id, approval_status) =>
    apiRequest(`/admin/sellers/${id}/approval`, {
      method: 'PATCH',
      body: { approval_status },
    }),
  updateProductStatus: (id, status) =>
    apiRequest(`/admin/products/${id}/status`, { method: 'PATCH', body: { status } }),
  updateCategory: (id, payload) =>
    apiRequest(`/admin/categories/${id}`, { method: 'PATCH', body: payload }),
  settlePayout: (seller_id) =>
    apiRequest('/admin/payouts/settle', { method: 'POST', body: { seller_id } }),
}

export const uploadApi = {
  uploadFile: async (folder, file) => {
    if (IS_STATIC_HOST_MODE) {
      const token = getStoredToken()
      if (!token) {
        const err = new Error('Authentication required. Please sign in.')
        err.status = 401
        throw err
      }
      if (file?.type?.startsWith('image/')) {
        const dataUrl = await readFileAsDataUrl(file)
        return { success: true, url: dataUrl }
      }
      return { success: true, url: `/uploads/${folder}/${file?.name || 'uploaded.pdf'}` }
    }

    const formData = new FormData()
    formData.append('file', file)
    return apiRequest(`/uploads/${folder}`, {
      method: 'POST',
      body: formData,
      isFormData: true,
    })
  },
}
