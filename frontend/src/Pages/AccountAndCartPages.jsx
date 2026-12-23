import { useCallback, useEffect, useState } from 'react'
import { authApi, orderApi, resolveAssetUrl } from '../api/client'
import { formatInr } from '../data/catalog'
import { useStore } from '../context/useStore'
import { navigate } from '../utils/routeUtils'
import AppLink from '../Components/AppLink'
import PageHeader from '../Components/PageHeader'
import ProductCard from '../Components/ProductCard'
import { AlertBanner, EmptyState } from '../Components/ui/Primitives'
import {
  ArrowRight,
  Heart,
  LayoutDashboard,
  MapPin,
  Package,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react'

/**
 * Saved Wishlist page (/wishlist).
 */
export function WishlistPage() {
  const { products, wishlistIds, toggleWishlist, addToCart } = useStore()
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id))

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Saved Inspiration"
        title="Your Wishlist"
        description="Pieces you have saved while exploring Aangan collections and themes."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {savedProducts.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            description="Save wooden accents, lighting, ceramics, or wallpapers from our collection to revisit them anytime."
            action={
              <AppLink
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#5E3C2A] px-7 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-4 w-4" />
              </AppLink>
            }
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {savedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted
                onToggleWishlist={toggleWishlist}
                onAddToCart={(p) => addToCart(p, 1)}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

/**
 * Customer Shopping Bag (/cart) with vendor fulfillment grouping.
 */
export function CartPage() {
  const { user, cartItems, updateCartQuantity, removeCartItem } = useStore()
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  // Group items by artisan studio for multi-vendor clarity
  const groupedBySeller = cartItems.reduce((acc, item) => {
    const key = item.sellerName || 'Aangan Studio'
    if (!acc[key]) acc[key] = []
    acc[key].push(item)
    return acc
  }, {})

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Shopping Bag"
        title="Your Shopping Bag"
        description={
          user
            ? `Saved for ${user.name}. Items from multiple artisan studios ship with coordinated packaging.`
            : 'Review your curated pieces. Sign in during checkout to complete your order.'
        }
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Shopping Bag' }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {cartItems.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your shopping bag is empty"
            description="Browse our curated decor pieces or add an entire room look straight from the AI Room Studio."
            action={
              <>
                <AppLink
                  to="/shop"
                  className="inline-flex items-center gap-2 rounded-full bg-[#5E3C2A] px-7 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                >
                  <span>Shop Home Decor</span>
                  <ArrowRight className="h-4 w-4" />
                </AppLink>
                <AppLink
                  to="/visualizer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-6 py-3 text-sm font-medium text-[#2C241E] hover:bg-[#E8DED1]"
                >
                  <Sparkles className="h-4 w-4 text-[#8A6246]" />
                  <span>Open AI Studio</span>
                </AppLink>
              </>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              {Object.entries(groupedBySeller).map(([sellerName, items]) => (
                <div
                  key={sellerName}
                  className="overflow-hidden rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5]"
                >
                  <div className="flex items-center justify-between border-b border-[#E3D8CB] bg-[#F7F3EC]/80 px-5 py-3 text-xs">
                    <span className="font-semibold text-[#2C241E]">
                      Fulfilled by {sellerName}
                    </span>
                    <span className="text-[#68594E]">
                      {items.length} item{items.length === 1 ? '' : 's'} &middot; Complimentary Shipping
                    </span>
                  </div>

                  <div className="divide-y divide-[#E3D8CB]">
                    {items.map((item) => (
                      <article
                        key={item.id}
                        className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                      >
                        <AppLink
                          to={`/product/${item.productId || item.id}`}
                          className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#E8DED1]"
                        >
                          <img
                            src={resolveAssetUrl(item.image)}
                            alt={item.alt || item.name}
                            className="h-full w-full object-cover"
                          />
                        </AppLink>

                        <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A6246]">
                                {item.category}
                              </p>
                              {item.design_item_id && (
                                <span className="rounded-full bg-[#E8DED1] px-2.5 py-0.5 text-[10px] font-semibold text-[#5E3C2A]">
                                  From AI Room Look
                                </span>
                              )}
                            </div>
                            <h2 className="mt-0.5 font-serif text-lg font-semibold text-[#2C241E]">
                              <AppLink
                                to={`/product/${item.productId || item.id}`}
                                className="hover:text-[#5E3C2A]"
                              >
                                {item.name}
                              </AppLink>
                            </h2>
                            <p className="mt-1 text-xs text-[#68594E]">
                              {[item.colour, item.size].filter(Boolean).join(' · ') || 'Standard finish'} &middot;{' '}
                              {formatInr(item.price)} each
                            </p>
                          </div>

                          <div className="flex items-center gap-5">
                            <div className="inline-flex items-center rounded-full border border-[#D4C3B0] bg-[#F7F3EC]">
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.id, -1)}
                                aria-label="Decrease quantity"
                                className="cursor-pointer px-3 py-1.5 text-sm text-[#2C241E]"
                              >
                                &minus;
                              </button>
                              <span className="px-2 text-xs font-semibold text-[#2C241E]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateCartQuantity(item.id, 1)}
                                aria-label="Increase quantity"
                                className="cursor-pointer px-3 py-1.5 text-sm text-[#2C241E]"
                              >
                                +
                              </button>
                            </div>

                            <div className="text-right">
                              <p className="text-sm font-semibold text-[#2C241E]">
                                {formatInr(item.price * item.quantity)}
                              </p>
                              <button
                                type="button"
                                onClick={() => removeCartItem(item.id)}
                                className="mt-1 cursor-pointer text-xs text-[#8A6246] underline underline-offset-2 hover:text-[#3E2A20]"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4">
              <div className="sticky top-28 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                <h2 className="font-serif text-xl font-semibold text-[#2C241E]">
                  Order Summary
                </h2>
                <dl className="mt-5 space-y-3 border-b border-[#E3D8CB] pb-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#68594E]">Subtotal</dt>
                    <dd className="font-medium text-[#2C241E]">{formatInr(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#68594E]">Delivery</dt>
                    <dd className="font-medium text-[#2C241E]">Complimentary</dd>
                  </div>
                </dl>
                <div className="mt-4 flex items-baseline justify-between">
                  <span className="text-sm font-medium text-[#2C241E]">Total</span>
                  <span className="font-serif text-2xl font-semibold text-[#3E2A20]">
                    {formatInr(subtotal)}
                  </span>
                </div>

                <AppLink
                  to="/checkout"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#5E3C2A] px-6 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4" />
                </AppLink>
              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  )
}

/**
 * Clean Customer Checkout page (/checkout).
 */
export function CheckoutPage() {
  const { user, addresses, setAddresses, cartItems, refreshCart, refreshCatalog } =
    useStore()

  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [confirmed, setConfirmed] = useState(null)

  const [showNewAddr, setShowNewAddr] = useState(false)
  const [label, setLabel] = useState('Home')
  const [addressLine, setAddressLine] = useState('')
  const [city, setCity] = useState('')
  const [stateName, setStateName] = useState('')
  const [pincode, setPincode] = useState('')

  const effectiveAddressId = addresses.some((a) => String(a._id) === selectedAddressId)
    ? selectedAddressId
    : String(addresses[0]?._id || '')

  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const handleSaveAddress = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    try {
      const res = await authApi.createAddress({
        label,
        address_line: addressLine,
        city,
        state: stateName,
        pincode,
      })
      setAddresses((prev) => [res.address, ...prev])
      setSelectedAddressId(String(res.address._id))
      setShowNewAddr(false)
      setAddressLine('')
      setCity('')
      setStateName('')
      setPincode('')
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault()
    if (!effectiveAddressId) {
      setErrorMsg('Please select or add a delivery address.')
      return
    }
    setSubmitting(true)
    setErrorMsg('')
    try {
      const res = await orderApi.placeOrder({
        address_id: effectiveAddressId,
        payment_method: paymentMethod,
      })
      setConfirmed(res)
      await Promise.all([refreshCart(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Secure Checkout"
        title="Complete Your Order"
        description="Select your delivery address and preferred payment method."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Shopping Bag', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="mb-6">
          <AlertBanner type="error" message={errorMsg} onDismiss={() => setErrorMsg('')} />
        </div>

        {confirmed ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-8 text-center sm:p-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
              Order Confirmed &middot; #{String(confirmed.order._id).slice(-6).toUpperCase()}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#2C241E]">
              Thank you, {user?.name}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#68594E]">
              Your order of{' '}
              <strong className="text-[#2C241E]">
                {formatInr(Number(confirmed.order.total_amount))}
              </strong>{' '}
              via <strong>{confirmed.payment.method}</strong> is confirmed and scheduled for dispatch to{' '}
              {confirmed.order.ship_city} ({confirmed.order.ship_pincode}).
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <AppLink
                to="/account"
                className="rounded-full bg-[#5E3C2A] px-6 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                Track in My Orders
              </AppLink>
              <AppLink
                to="/shop"
                className="rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-6 py-3 text-sm font-medium text-[#2C241E] hover:bg-[#E8DED1]"
              >
                Continue Shopping
              </AppLink>
            </div>
          </div>
        ) : !user ? (
          <EmptyState
            icon={ShoppingBag}
            title="Sign in to complete checkout"
            description="Your bag is saved. Sign in or create a customer account to choose your delivery address and place your order."
            action={
              <AppLink
                to="/account"
                className="inline-flex items-center gap-2 rounded-full bg-[#5E3C2A] px-7 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                <span>Sign In / Register</span>
                <ArrowRight className="h-4 w-4" />
              </AppLink>
            }
          />
        ) : cartItems.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="No items in checkout"
            description="Add curated pieces to your bag before checking out."
            action={
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="cursor-pointer rounded-full bg-[#5E3C2A] px-7 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                Browse Shop
              </button>
            }
          />
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-serif text-2xl font-semibold text-[#2C241E]">
                    1. Delivery Address
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowNewAddr((prev) => !prev)}
                    className="cursor-pointer rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-1.5 text-xs font-medium text-[#2C241E]"
                  >
                    {showNewAddr ? 'Cancel' : '+ New Address'}
                  </button>
                </div>

                {showNewAddr && (
                  <form onSubmit={handleSaveAddress} className="mt-4 grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="Label (Home / Office)"
                      className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      pattern="\d{6}"
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="6-digit Pincode"
                      className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="Street & House / Flat"
                      className="sm:col-span-2 rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="City"
                      className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="State"
                      className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-2 cursor-pointer rounded-full bg-[#5E3C2A] px-5 py-2.5 text-xs font-medium text-[#FBF9F5]"
                    >
                      Save Delivery Address
                    </button>
                  </form>
                )}

                <div className="mt-4 space-y-3">
                  {addresses.length === 0 ? (
                    <p className="text-sm text-[#68594E]">
                      No saved addresses yet. Click &ldquo;+ New Address&rdquo; above to add one.
                    </p>
                  ) : (
                    addresses.map((addr) => (
                      <label
                        key={addr._id}
                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition-all ${
                          effectiveAddressId === String(addr._id)
                            ? 'border-[#5E3C2A] bg-[#E8DED1]'
                            : 'border-[#E3D8CB] bg-[#F7F3EC]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={effectiveAddressId === String(addr._id)}
                          onChange={() => setSelectedAddressId(String(addr._id))}
                          className="mt-1"
                        />
                        <div className="text-sm">
                          <p className="font-semibold text-[#2C241E]">
                            {addr.label} &middot; {addr.pincode}
                          </p>
                          <p className="text-xs text-[#68594E]">
                            {addr.address_line}, {addr.city}, {addr.state}
                          </p>
                        </div>
                      </label>
                    ))
                  )}
                </div>
              </div>

              <form
                onSubmit={handlePlaceOrder}
                className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-8"
              >
                <h2 className="font-serif text-2xl font-semibold text-[#2C241E]">
                  2. Payment Method
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    { id: 'UPI', label: 'UPI' },
                    { id: 'card', label: 'Card' },
                    { id: 'netbanking', label: 'Netbanking' },
                    { id: 'COD', label: 'Cash on Delivery' },
                  ].map((method) => (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className={`cursor-pointer rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                        paymentMethod === method.id
                          ? 'border-[#5E3C2A] bg-[#5E3C2A] text-[#FBF9F5]'
                          : 'border-[#D4C3B0] bg-[#F7F3EC] text-[#2C241E]'
                      }`}
                    >
                      {method.label}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={submitting || !effectiveAddressId}
                  className="mt-6 w-full cursor-pointer rounded-full bg-[#5E3C2A] px-6 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20] disabled:opacity-60"
                >
                  {submitting
                    ? 'Confirming Order...'
                    : `Place Order (${formatInr(subtotal)})`}
                </button>
              </form>
            </div>

            <aside className="lg:col-span-5">
              <div className="sticky top-28 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                <h2 className="font-serif text-xl font-semibold text-[#2C241E]">
                  Order Summary ({cartItems.length})
                </h2>
                <ul className="mt-4 divide-y divide-[#E3D8CB]">
                  {cartItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#2C241E]">{item.name}</p>
                        <p className="text-xs text-[#68594E]">
                          {item.sellerName} &middot; Qty {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold text-[#2C241E]">
                        {formatInr(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex justify-between border-t border-[#E3D8CB] pt-4">
                  <span className="text-sm font-medium text-[#2C241E]">Total</span>
                  <span className="font-serif text-2xl font-semibold text-[#3E2A20]">
                    {formatInr(subtotal)}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  )
}

/**
 * Customer Account Portal (/account).
 * Strictly customer-oriented: Sign In / Create Customer Account, Orders & Verified Reviews,
 * Saved Addresses, and AI Projects link. Zero Admin demo shortcuts or Database internals.
 */
export function AccountPage() {
  const {
    user,
    addresses,
    setAddresses,
    wishlistIds,
    cartItems,
    login,
    register,
    logout,
    refreshCatalog,
  } = useStore()

  const [authMode, setAuthMode] = useState('login')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  const [activeTab, setActiveTab] = useState('orders')
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Address form
  const [addrLabel, setAddrLabel] = useState('Home')
  const [addrLine, setAddrLine] = useState('')
  const [addrCity, setAddrCity] = useState('')
  const [addrState, setAddrState] = useState('')
  const [addrPincode, setAddrPincode] = useState('')

  // Review state per orderItemId
  const [reviewDrafts, setReviewDrafts] = useState({})

  const loadOrders = useCallback(async () => {
    if (!user) {
      setOrders([])
      return
    }
    setLoadingOrders(true)
    try {
      const res = await orderApi.listOrders()
      setOrders(res.orders || [])
    } catch {
      setOrders([])
    } finally {
      setLoadingOrders(false)
    }
  }, [user])

  useEffect(() => {
    if (!user) return undefined
    let active = true
    orderApi
      .listOrders()
      .then((res) => {
        if (active) setOrders(res.orders || [])
      })
      .catch(() => {
        if (active) setOrders([])
      })
      .finally(() => {
        if (active) setLoadingOrders(false)
      })
    return () => {
      active = false
    }
  }, [user])

  const handleAuthSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setStatusMsg('')
    try {
      if (authMode === 'login') {
        const res = await login({ identifier, password })
        if (res.user?.role === 'seller') {
          navigate('/seller')
        } else if (res.user?.role === 'admin') {
          navigate('/admin')
        }
      } else {
        await register({
          name,
          email,
          phone,
          password,
          role: 'customer',
        })
      }
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleCreateAddress = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    try {
      const res = await authApi.createAddress({
        label: addrLabel,
        address_line: addrLine,
        city: addrCity,
        state: addrState,
        pincode: addrPincode,
      })
      setAddresses((prev) => [res.address, ...prev])
      setAddrLine('')
      setAddrCity('')
      setAddrState('')
      setAddrPincode('')
      setStatusMsg('Saved new delivery address.')
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleDeleteAddress = async (id) => {
    setErrorMsg('')
    try {
      await authApi.deleteAddress(id)
      setAddresses((prev) => prev.filter((a) => String(a._id) !== String(id)))
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleCancelOrder = async (orderId) => {
    setErrorMsg('')
    try {
      await orderApi.cancelOrder(orderId)
      setStatusMsg('Order cancelled and refund initiated.')
      await Promise.all([loadOrders(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleSubmitReview = async (orderItemId) => {
    const draft = reviewDrafts[orderItemId] || { rating: 5, comment: '' }
    setErrorMsg('')
    try {
      await orderApi.createReview({
        order_item_id: orderItemId,
        rating: Number(draft.rating || 5),
        comment: draft.comment || '',
      })
      setStatusMsg('Thank you! Your review has been published.')
      await Promise.all([loadOrders(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Personal Account"
        title={user ? `Welcome, ${user.name}` : 'Sign In or Create Account'}
        description={
          user
            ? `Signed in as ${user.email}. Manage your saved delivery addresses, track orders, and share product reviews.`
            : 'Access your saved room designs, wishlist, delivery addresses, and order history.'
        }
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Account' }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="space-y-3 pb-6">
          <AlertBanner type="info" message={statusMsg} onDismiss={() => setStatusMsg('')} />
          <AlertBanner type="error" message={errorMsg} onDismiss={() => setErrorMsg('')} />
        </div>

        {!user ? (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleAuthSubmit}
              className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-8 lg:col-span-7"
            >
              <div className="flex gap-2 border-b border-[#E3D8CB] pb-4">
                {[
                  { id: 'login', label: 'Sign In' },
                  { id: 'register', label: 'Create Account' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setAuthMode(mode.id)}
                    className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold ${
                      authMode === mode.id
                        ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                        : 'border border-[#D4C3B0] bg-[#F7F3EC] text-[#2C241E]'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>

              {authMode === 'login' ? (
                <div className="mt-5 space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                      Email or Mobile Number
                    </label>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-3 text-sm focus:border-[#5E3C2A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="mt-1.5 w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-3 text-sm focus:border-[#5E3C2A] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-3 text-sm focus:border-[#5E3C2A] focus:outline-none"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-3 text-sm focus:border-[#5E3C2A] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit Mobile"
                    className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-3 text-sm focus:border-[#5E3C2A] focus:outline-none"
                  />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password (min 6 chars)"
                    className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-3 text-sm focus:border-[#5E3C2A] focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                className="mt-6 w-full cursor-pointer rounded-full bg-[#5E3C2A] px-6 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
              >
                {authMode === 'login' ? 'Sign In' : 'Create Customer Account'}
              </button>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#E3D8CB] pt-4 text-xs text-[#68594E]">
                <span>Are you an artisan studio or decor vendor?</span>
                <AppLink
                  to="/seller"
                  className="inline-flex items-center gap-1 font-semibold text-[#5E3C2A] underline underline-offset-4 hover:text-[#3E2A20]"
                >
                  <span>Go to Seller Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </AppLink>
              </div>
            </form>

            <aside className="flex flex-col justify-between rounded-3xl border border-[#D4C3B0] bg-[#E8DED1] p-6 sm:p-8 lg:col-span-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                  Aangan Membership
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#2C241E]">
                  Designed for Calm, Thoughtful Living
                </h2>
                <ul className="mt-5 space-y-3.5 text-sm text-[#2C241E]">
                  <li className="flex items-start gap-3">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#5E3C2A]" />
                    <span>Save unlimited AI Room Studio projects and colour schemes.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <Package className="mt-0.5 h-4 w-4 shrink-0 text-[#5E3C2A]" />
                    <span>Track shipments from individual craft studios with live tracking numbers.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5E3C2A]" />
                    <span>Store multiple home or project site addresses for fast checkout.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 rounded-2xl border border-[#D4C3B0] bg-[#FBF9F5] p-5">
                <p className="text-xs font-semibold text-[#2C241E]">
                  Need styling help before ordering?
                </p>
                <p className="mt-1 text-xs text-[#68594E]">
                  Book a daylight colour or room layout session with our studio specialists.
                </p>
                <AppLink
                  to="/contact?subject=consultation"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E3C2A] hover:text-[#3E2A20]"
                >
                  <span>Book Consultation</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </AppLink>
              </div>
            </aside>
          </div>
        ) : (
          <>
            {/* Role shortcut banner only for Seller / Admin accounts */}
            {user.role === 'seller' && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#D4C3B0] bg-[#E8DED1] px-6 py-4">
                <div className="flex items-center gap-3">
                  <Store className="h-5 w-5 text-[#5E3C2A]" />
                  <div>
                    <p className="text-sm font-semibold text-[#2C241E]">
                      Seller Partner Account Active
                    </p>
                    <p className="text-xs text-[#68594E]">
                      Manage your product listings, stock, order fulfillment, and payouts in Seller Studio.
                    </p>
                  </div>
                </div>
                <AppLink
                  to="/seller"
                  className="inline-flex items-center gap-2 rounded-full bg-[#5E3C2A] px-5 py-2 text-xs font-semibold text-[#FBF9F5] hover:bg-[#3E2A20]"
                >
                  <span>Open Seller Studio</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </AppLink>
              </div>
            )}

            {user.role === 'admin' && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#3E2A20] bg-[#3E2A20] px-6 py-4 text-[#FBF9F5]">
                <div className="flex items-center gap-3">
                  <LayoutDashboard className="h-5 w-5 text-[#C98F6B]" />
                  <div>
                    <p className="text-sm font-semibold">Administrator Session Active</p>
                    <p className="text-xs text-[#D8C5B2]">
                      Open the Admin Control Center to manage sellers, catalog approvals, payouts, and system records.
                    </p>
                  </div>
                </div>
                <AppLink
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-full bg-[#B7855A] px-5 py-2 text-xs font-semibold text-[#2C241E] hover:bg-[#C98F6B]"
                >
                  <span>Open Admin Console</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </AppLink>
              </div>
            )}

            {/* Summary Cards */}
            <div className="grid gap-5 md:grid-cols-4">
              <AppLink
                to="/wishlist"
                className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-5 transition-colors hover:border-[#B7855A]"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                  Wishlist
                </p>
                <p className="mt-1 font-serif text-3xl font-semibold text-[#2C241E]">
                  {wishlistIds.length}
                </p>
              </AppLink>
              <AppLink
                to="/cart"
                className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-5 transition-colors hover:border-[#B7855A]"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                  Shopping Bag
                </p>
                <p className="mt-1 font-serif text-3xl font-semibold text-[#2C241E]">
                  {cartCount}
                </p>
              </AppLink>
              <div className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                  Orders
                </p>
                <p className="mt-1 font-serif text-3xl font-semibold text-[#2C241E]">
                  {orders.length}
                </p>
              </div>
              <div className="flex flex-col justify-between rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                    Signed In
                  </p>
                  <p className="mt-1 truncate font-serif text-xl font-semibold text-[#2C241E]">
                    {user.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="mt-3 cursor-pointer self-start text-xs font-semibold text-[#5E3C2A] underline hover:text-[#3E2A20]"
                >
                  Sign Out
                </button>
              </div>
            </div>

            {/* Customer Tabs */}
            <div className="mt-8 flex flex-wrap gap-2">
              {[
                { id: 'orders', label: 'My Orders & Reviews' },
                { id: 'addresses', label: `Saved Addresses (${addresses.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                      : 'border border-[#D4C3B0] bg-[#FBF9F5] text-[#2C241E] hover:bg-[#E8DED1]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
              <AppLink
                to="/visualizer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-5 py-2 text-xs font-semibold text-[#5E3C2A] hover:bg-[#E8DED1]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>My AI Room Projects</span>
              </AppLink>
            </div>

            <div className="mt-6">
              {activeTab === 'orders' && (
                <div className="space-y-5">
                  {loadingOrders ? (
                    <p className="text-sm text-[#68594E]">Loading your order history...</p>
                  ) : orders.length === 0 ? (
                    <EmptyState
                      icon={Package}
                      title="No orders yet"
                      description="Add decor pieces to your bag or shop an entire look from the AI Room Studio."
                      action={
                        <AppLink
                          to="/shop"
                          className="rounded-full bg-[#5E3C2A] px-6 py-2.5 text-xs font-semibold text-[#FBF9F5]"
                        >
                          Explore Shop
                        </AppLink>
                      }
                    />
                  ) : (
                    orders.map((order) => (
                      <article
                        key={order.id}
                        className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E3D8CB] pb-4">
                          <div>
                            <p className="font-serif text-xl font-semibold text-[#2C241E]">
                              Order #{order.id.slice(-6).toUpperCase()}
                            </p>
                            <p className="mt-0.5 text-xs text-[#68594E]">
                              Deliver to: {order.ship_address_line}, {order.ship_city} (
                              {order.ship_pincode}) &middot; Paid via {order.payment?.method} (
                              {order.payment?.status})
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="rounded-full bg-[#E8DED1] px-3 py-1 text-xs font-semibold capitalize text-[#5E3C2A]">
                              {order.status}
                            </span>
                            <span className="font-serif text-xl font-semibold text-[#3E2A20]">
                              {formatInr(Number(order.total_amount))}
                            </span>
                            {order.status === 'placed' && (
                              <button
                                type="button"
                                onClick={() => handleCancelOrder(order.id)}
                                className="cursor-pointer rounded-full border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
                              >
                                Cancel Order
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="mt-4 space-y-4">
                          {(order.items || []).map((oi) => (
                            <div
                              key={oi._id}
                              className="rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] p-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={resolveAssetUrl(oi.image)}
                                    alt={oi.productName}
                                    className="h-14 w-14 rounded-xl object-cover"
                                  />
                                  <div>
                                    <AppLink
                                      to={`/product/${oi.productId}`}
                                      className="font-serif text-base font-semibold text-[#2C241E] hover:text-[#5E3C2A]"
                                    >
                                      {oi.productName}
                                    </AppLink>
                                    <p className="text-xs text-[#68594E]">
                                      Fulfilled by {oi.sellerName} &middot; Qty {oi.quantity} &middot;{' '}
                                      <strong className="capitalize text-[#2C241E]">{oi.status}</strong>
                                      {oi.tracking_number
                                        ? ` · Tracking: ${oi.tracking_number}`
                                        : ''}
                                    </p>
                                  </div>
                                </div>
                                <span className="font-semibold text-[#2C241E]">
                                  {formatInr(Number(oi.unit_price) * oi.quantity)}
                                </span>
                              </div>

                              {oi.review ? (
                                <p className="mt-3 rounded-xl bg-[#FBF9F5] px-3 py-2 text-xs text-[#68594E]">
                                  <strong className="text-[#5E3C2A]">
                                    Your Review ({oi.review.rating}/5 ★):
                                  </strong>{' '}
                                  {oi.review.comment || 'No comment'}
                                </p>
                              ) : (
                                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E3D8CB] pt-3">
                                  <select
                                    value={reviewDrafts[oi._id]?.rating ?? 5}
                                    onChange={(e) =>
                                      setReviewDrafts((prev) => ({
                                        ...prev,
                                        [oi._id]: {
                                          ...prev[oi._id],
                                          rating: e.target.value,
                                        },
                                      }))
                                    }
                                    className="rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-3 py-1 text-xs"
                                  >
                                    {[5, 4, 3, 2, 1].map((r) => (
                                      <option key={r} value={r}>
                                        {r} ★
                                      </option>
                                    ))}
                                  </select>
                                  <input
                                    type="text"
                                    value={reviewDrafts[oi._id]?.comment ?? ''}
                                    onChange={(e) =>
                                      setReviewDrafts((prev) => ({
                                        ...prev,
                                        [oi._id]: {
                                          rating: prev[oi._id]?.rating ?? 5,
                                          comment: e.target.value,
                                        },
                                      }))
                                    }
                                    placeholder="Share your experience with this piece..."
                                    className="min-w-[180px] flex-1 rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-3 py-1 text-xs"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSubmitReview(oi._id)}
                                    className="cursor-pointer rounded-full bg-[#5E3C2A] px-4 py-1 text-xs font-medium text-[#FBF9F5]"
                                  >
                                    Submit Review
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </article>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'addresses' && (
                <div className="grid gap-8 lg:grid-cols-12">
                  <form
                    onSubmit={handleCreateAddress}
                    className="space-y-3 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 lg:col-span-5"
                  >
                    <h3 className="font-serif text-xl font-semibold text-[#2C241E]">
                      Add Delivery Address
                    </h3>
                    <input
                      type="text"
                      required
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Label (Home / Office / Site)"
                      className="w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-2.5 text-sm"
                    />
                    <input
                      type="text"
                      required
                      value={addrLine}
                      onChange={(e) => setAddrLine(e.target.value)}
                      placeholder="Street & House / Flat"
                      className="w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-2.5 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        value={addrCity}
                        onChange={(e) => setAddrCity(e.target.value)}
                        placeholder="City"
                        className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-2.5 text-sm"
                      />
                      <input
                        type="text"
                        required
                        value={addrState}
                        onChange={(e) => setAddrState(e.target.value)}
                        placeholder="State"
                        className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      pattern="\d{6}"
                      value={addrPincode}
                      onChange={(e) => setAddrPincode(e.target.value)}
                      placeholder="6-digit Pincode"
                      className="w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-2.5 text-sm"
                    />
                    <button
                      type="submit"
                      className="w-full cursor-pointer rounded-full bg-[#5E3C2A] px-5 py-2.5 text-xs font-medium text-[#FBF9F5]"
                    >
                      Save Address
                    </button>
                  </form>

                  <div className="space-y-3 lg:col-span-7">
                    {addresses.map((addr) => (
                      <div
                        key={addr._id}
                        className="flex items-center justify-between gap-4 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-5"
                      >
                        <div>
                          <p className="font-serif text-lg font-semibold text-[#2C241E]">
                            {addr.label} &middot; {addr.pincode}
                          </p>
                          <p className="mt-1 text-xs text-[#68594E]">
                            {addr.address_line}, {addr.city}, {addr.state}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="cursor-pointer text-xs text-[#8A6246] underline hover:text-red-700"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </main>
  )
}
