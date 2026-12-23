import { useCallback, useEffect, useState } from 'react'
import {
  authApi,
  cartApi,
  catalogApi,
  getStoredToken,
  normalizeProduct,
  resolveAssetUrl,
  setStoredToken,
} from '../api/client'
import { StoreContext } from './useStore'

const WISHLIST_STORAGE_KEY = 'aangan_wishlist_ids'
const GUEST_CART_STORAGE_KEY = 'aangan_guest_cart'

function readStoredArray(key) {
  try {
    const raw = window.localStorage.getItem(key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function StoreProvider({ children }) {
  const [user, setUser] = useState(null)
  const [sellerProfile, setSellerProfile] = useState(null)
  const [addresses, setAddresses] = useState([])
  const [authReady, setAuthReady] = useState(false)

  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [catalogError, setCatalogError] = useState('')

  const [cartItems, setCartItems] = useState(() => readStoredArray(GUEST_CART_STORAGE_KEY))
  const [wishlistIds, setWishlistIds] = useState(() => readStoredArray(WISHLIST_STORAGE_KEY))

  useEffect(() => {
    window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds))
  }, [wishlistIds])

  const loadCatalogData = useCallback(async () => {
    const [catRes, prodRes] = await Promise.all([
      catalogApi.getCategories(),
      catalogApi.getProducts(),
    ])
    return {
      categories: (catRes.categories || []).map((cat) => ({
        ...cat,
        id: String(cat.id || cat._id),
        image: resolveAssetUrl(cat.image),
        alt: `${cat.name} collection`,
      })),
      products: (prodRes.products || []).map(normalizeProduct),
    }
  }, [])

  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true)
    setCatalogError('')
    try {
      const data = await loadCatalogData()
      setCategories(data.categories)
      setProducts(data.products)
    } catch (err) {
      setCatalogError(err.message || 'Could not reach backend catalogue API.')
    } finally {
      setCatalogLoading(false)
    }
  }, [loadCatalogData])

  const refreshCart = useCallback(async () => {
    if (!getStoredToken()) {
      setCartItems(readStoredArray(GUEST_CART_STORAGE_KEY))
      return
    }
    try {
      const res = await cartApi.getCart()
      setCartItems(
        (res.items || []).map((item) => ({
          ...item,
          image: resolveAssetUrl(item.image),
          alt: item.name,
        }))
      )
    } catch {
      setCartItems([])
    }
  }, [])

  const refreshProfile = useCallback(async () => {
    const token = getStoredToken()
    if (!token) {
      setUser(null)
      setSellerProfile(null)
      setAddresses([])
      setAuthReady(true)
      return
    }

    try {
      const res = await authApi.me()
      setUser(res.user)
      setSellerProfile(res.sellerProfile || null)
      setAddresses(res.addresses || [])
      await refreshCart()
    } catch {
      setStoredToken('')
      setUser(null)
      setSellerProfile(null)
      setAddresses([])
    } finally {
      setAuthReady(true)
    }
  }, [refreshCart])

  useEffect(() => {
    let active = true

    loadCatalogData()
      .then((data) => {
        if (!active) return
        setCategories(data.categories)
        setProducts(data.products)
      })
      .catch((err) => {
        if (!active) return
        setCatalogError(err.message || 'Could not reach backend catalogue API.')
      })
      .finally(() => {
        if (active) setCatalogLoading(false)
      })

    const token = getStoredToken()
    if (token) {
      authApi
        .me()
        .then(async (res) => {
          if (!active) return
          setUser(res.user)
          setSellerProfile(res.sellerProfile || null)
          setAddresses(res.addresses || [])
          const cartRes = await cartApi.getCart().catch(() => ({ items: [] }))
          if (!active) return
          setCartItems(
            (cartRes.items || []).map((item) => ({
              ...item,
              image: resolveAssetUrl(item.image),
              alt: item.name,
            }))
          )
        })
        .catch(() => {
          if (!active) return
          setStoredToken('')
          setUser(null)
          setSellerProfile(null)
          setAddresses([])
        })
        .finally(() => {
          if (active) setAuthReady(true)
        })
    } else {
      Promise.resolve().then(() => {
        if (active) setAuthReady(true)
      })
    }

    return () => {
      active = false
    }
  }, [loadCatalogData])

  const syncGuestCartToServer = async () => {
    const guestItems = readStoredArray(GUEST_CART_STORAGE_KEY)
    if (guestItems.length === 0) return
    for (const item of guestItems) {
      const variantId = item.variant_id || item.defaultVariant?._id
      if (!variantId) continue
      try {
        await cartApi.addToCart({ variant_id: variantId, quantity: item.quantity || 1 })
      } catch {
        // Skip items that exceed stock or no longer exist
      }
    }
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY)
  }

  const login = async (credentials) => {
    const res = await authApi.login(credentials)
    setStoredToken(res.token)
    setUser(res.user)
    setSellerProfile(res.sellerProfile || null)
    setAddresses(res.addresses || [])
    await syncGuestCartToServer()
    await refreshCart()
    return res
  }

  const register = async (payload) => {
    const res = await authApi.register(payload)
    setStoredToken(res.token)
    setUser(res.user)
    setSellerProfile(res.sellerProfile || null)
    setAddresses([])
    await syncGuestCartToServer()
    await refreshCart()
    return res
  }

  const logout = () => {
    setStoredToken('')
    setUser(null)
    setSellerProfile(null)
    setAddresses([])
    setCartItems([])
    window.localStorage.removeItem(GUEST_CART_STORAGE_KEY)
  }

  const addToCart = async (product, qty = 1, explicitVariantId = null, designItemId = null) => {
    const variant =
      (explicitVariantId &&
        product.variants?.find((v) => String(v._id) === String(explicitVariantId))) ||
      product.defaultVariant ||
      product.variants?.[0]

    if (!variant) return

    if (user && getStoredToken()) {
      const res = await cartApi.addToCart({
        variant_id: variant._id,
        quantity: qty,
        design_item_id: designItemId,
      })
      setCartItems(
        (res.items || []).map((item) => ({
          ...item,
          image: resolveAssetUrl(item.image),
          alt: item.name,
        }))
      )
      return
    }

    setCartItems((prev) => {
      const existing = prev.find((i) => String(i.variant_id) === String(variant._id))
      const next = existing
        ? prev.map((i) =>
            String(i.variant_id) === String(variant._id)
              ? { ...i, quantity: i.quantity + qty }
              : i
          )
        : [
            ...prev,
            {
              id: `guest-${variant._id}`,
              variant_id: variant._id,
              productId: product.id,
              name: product.name,
              category: product.categoryName || product.category,
              sellerName: product.sellerName,
              image: product.primaryImage || product.image,
              alt: product.name,
              price: Number(variant.price),
              stock: variant.stock,
              sku: variant.sku,
              size: variant.size,
              colour: variant.colour,
              quantity: qty,
            },
          ]
      window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  const updateCartQuantity = async (cartItemId, delta) => {
    const target = cartItems.find((item) => String(item.id) === String(cartItemId))
    if (!target) return
    const nextQty = target.quantity + delta

    if (user && getStoredToken()) {
      const res = await cartApi.updateItem(cartItemId, nextQty)
      setCartItems(
        (res.items || []).map((item) => ({
          ...item,
          image: resolveAssetUrl(item.image),
          alt: item.name,
        }))
      )
      return
    }

    setCartItems((prev) => {
      const next = prev
        .map((i) => (String(i.id) === String(cartItemId) ? { ...i, quantity: nextQty } : i))
        .filter((i) => i.quantity > 0)
      window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  const removeCartItem = async (cartItemId) => {
    if (user && getStoredToken()) {
      const res = await cartApi.removeItem(cartItemId)
      setCartItems(
        (res.items || []).map((item) => ({
          ...item,
          image: resolveAssetUrl(item.image),
          alt: item.name,
        }))
      )
      return
    }

    setCartItems((prev) => {
      const next = prev.filter((i) => String(i.id) !== String(cartItemId))
      window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  const toggleWishlist = (productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    )
  }

  const value = {
    user,
    sellerProfile,
    addresses,
    setAddresses,
    setSellerProfile,
    authReady,
    categories,
    products,
    catalogLoading,
    catalogError,
    cartItems,
    setCartItems,
    wishlistIds,
    refreshCatalog,
    refreshProfile,
    refreshCart,
    login,
    register,
    logout,
    addToCart,
    updateCartQuantity,
    removeCartItem,
    toggleWishlist,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
