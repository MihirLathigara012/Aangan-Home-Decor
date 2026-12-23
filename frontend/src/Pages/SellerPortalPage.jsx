import { useCallback, useEffect, useState } from 'react'
import { catalogApi, sellerApi, uploadApi } from '../api/client'
import { formatInr } from '../data/catalog'
import { useStore } from '../context/useStore'
import AppLink from '../Components/AppLink'
import { BrandLogo } from '../Components/Icons'
import {
  PortalWorkspaceLayout,
  RestrictedAccessView,
} from '../Components/PortalShell'
import { AlertBanner, Badge, EmptyState, StatCard } from '../Components/ui/Primitives'
import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  Box,
  CheckCircle2,
  Eye,
  EyeOff,
  LayoutDashboard,
  Package,
  Plus,
  Settings,
  Store,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react'

const SELLER_NAV = [
  { id: 'overview', label: 'Studio Overview', icon: LayoutDashboard },
  { id: 'catalog', label: 'Products & Stock', icon: Box },
  { id: 'orders', label: 'Order Fulfillment', icon: Package },
  { id: 'payouts', label: 'Earnings & Payouts', icon: Banknote },
  { id: 'profile', label: 'Shop & KYC', icon: Settings },
]

function SellerAuthGate({ onLogin, onRegister }) {
  const [mode, setMode] = useState('login')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [shopName, setShopName] = useState('')
  const [gstNumber, setGstNumber] = useState('')
  const [bankAccount, setBankAccount] = useState('')
  const [ifsc, setIfsc] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSubmitting(true)
    try {
      if (mode === 'login') {
        await onLogin({ identifier, password })
      } else {
        await onRegister({
          name,
          email,
          phone,
          password,
          role: 'seller',
          sellerProfile: {
            shop_name: shopName,
            gst_number: gstNumber,
            bank_account: bankAccount,
            ifsc,
          },
        })
      }
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F3EC] px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <AppLink to="/">
            <BrandLogo variant="dark" compact />
          </AppLink>
          <AppLink
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#2C241E] hover:bg-[#E8DED1]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Storefront</span>
          </AppLink>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-8 lg:col-span-7"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
              Artisan &amp; Vendor Partner Portal
            </p>
            <h1 className="mt-1.5 font-serif text-3xl font-semibold text-[#2C241E]">
              Aangan Seller Studio
            </h1>

            <div className="mt-5 flex gap-2 border-b border-[#E3D8CB] pb-4">
              {[
                { id: 'login', label: 'Seller Sign In' },
                { id: 'register', label: 'Apply as Seller' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`cursor-pointer rounded-full px-5 py-2 text-xs font-semibold ${
                    mode === item.id
                      ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                      : 'border border-[#D4C3B0] bg-[#F7F3EC] text-[#2C241E]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {errorMsg && (
              <div className="mt-4">
                <AlertBanner type="error" message={errorMsg} />
              </div>
            )}

            {mode === 'login' ? (
              <div className="mt-5 space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                    Seller Email or Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="studio@example.com"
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
              <div className="mt-5 grid gap-3.5 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Owner Full Name"
                  className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Business Email"
                  className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Mobile Number"
                  className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password (min 6 chars)"
                  className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Studio / Shop Name"
                  className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value)}
                  placeholder="GSTIN"
                  className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  placeholder="Bank Account Number"
                  className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value)}
                  placeholder="Bank IFSC Code"
                  className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 w-full cursor-pointer rounded-full bg-[#5E3C2A] px-6 py-3.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20] disabled:opacity-60"
            >
              {submitting
                ? 'Authenticating...'
                : mode === 'login'
                  ? 'Enter Seller Studio'
                  : 'Submit Seller Application'}
            </button>
          </form>

          <aside className="rounded-3xl border border-[#D4C3B0] bg-[#E8DED1] p-6 sm:p-8 lg:col-span-5">
            <Store className="h-7 w-7 text-[#5E3C2A]" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-[#2C241E]">
              Partner with Aangan
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#68594E]">
              Manage your curated home decor catalog, track multi-variant inventory, update dispatch tracking numbers, and view transparent net payouts.
            </p>
            <ul className="mt-5 space-y-2.5 text-xs text-[#2C241E]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#5E3C2A]" />
                <span>Dedicated inventory &amp; variant pricing controls</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#5E3C2A]" />
                <span>Direct order dispatch &amp; tracking management</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#5E3C2A]" />
                <span>Encrypted bank KYC &amp; itemized payout ledger</span>
              </li>
            </ul>
          </aside>
        </div>
      </div>
    </div>
  )
}

/**
 * Dedicated Seller Studio Workspace (/seller).
 */
export function SellerPortalPage() {
  const { user, categories, login, register, logout, refreshCatalog } = useStore()

  const [activeTab, setActiveTab] = useState('overview')
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Seller KYC / Profile state
  const [shopName, setShopName] = useState('')
  const [gstNumber, setGstNumber] = useState('')
  const [bankAccount, setBankAccount] = useState('')
  const [ifsc, setIfsc] = useState('')
  const [kycDocUrl, setKycDocUrl] = useState('')

  // Create product state
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [prodName, setProdName] = useState('')
  const [prodDesc, setProdDesc] = useState('')
  const [prodCategoryId, setProdCategoryId] = useState('')
  const [sku, setSku] = useState('')
  const [size, setSize] = useState('')
  const [colour, setColour] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('10')
  const [imageUrl, setImageUrl] = useState('/uploads/catalog/collection-wood.jpg')

  // Inline edits for variant stock/price and order tracking
  const [variantDrafts, setVariantDrafts] = useState({})
  const [newVariantByProduct, setNewVariantByProduct] = useState({})
  const [trackingByItem, setTrackingByItem] = useState({})
  const [orderFilter, setOrderFilter] = useState('all')

  const isAuthorized = user?.role === 'seller' || user?.role === 'admin'

  const loadDashboard = useCallback(async () => {
    if (!isAuthorized) return
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await sellerApi.getDashboard()
      setDashboard(res)
      if (res.sellerProfile) {
        setShopName(res.sellerProfile.shop_name || '')
        setGstNumber(res.sellerProfile.gst_number || '')
      }
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setLoading(false)
    }
  }, [isAuthorized])

  useEffect(() => {
    if (!isAuthorized) return undefined
    let active = true
    Promise.resolve()
      .then(() => {
        if (active) setLoading(true)
        return sellerApi.getDashboard()
      })
      .then((res) => {
        if (!active) return
        setDashboard(res)
        if (res.sellerProfile) {
          setShopName(res.sellerProfile.shop_name || '')
          setGstNumber(res.sellerProfile.gst_number || '')
        }
      })
      .catch((err) => {
        if (active) setErrorMsg(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [isAuthorized])

  if (!user) {
    return <SellerAuthGate onLogin={login} onRegister={register} />
  }

  if (!isAuthorized) {
    return (
      <RestrictedAccessView
        title="Seller Studio Access Required"
        message="This workspace is reserved for verified Aangan vendor partners. Sign in with a seller account to manage inventory and fulfillment."
        currentRole={user.role}
        onLogout={logout}
      />
    )
  }

  const profile = dashboard?.sellerProfile
  const metrics = dashboard?.metrics || {}
  const sellerProducts = dashboard?.products || []
  const orderItems = dashboard?.orderItems || []
  const payouts = dashboard?.payouts || []
  const effectiveCategoryId = prodCategoryId || categories[0]?.id || ''

  const filteredOrderItems =
    orderFilter === 'all'
      ? orderItems
      : orderItems.filter((oi) => oi.status === orderFilter)

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    try {
      await sellerApi.upsertProfile({
        shop_name: shopName,
        gst_number: gstNumber,
        bank_account: bankAccount || undefined,
        ifsc: ifsc || undefined,
        kyc_doc_url: kycDocUrl || undefined,
      })
      setBankAccount('')
      setIfsc('')
      setStatusMsg('Shop profile & KYC preferences updated.')
      await loadDashboard()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleKycUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const res = await uploadApi.uploadFile('kyc', file)
      setKycDocUrl(res.url)
      setStatusMsg('KYC document uploaded. Save Shop Profile to attach it.')
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleProductImageUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const res = await uploadApi.uploadFile('products', file)
      setImageUrl(res.url)
      setStatusMsg('Product image uploaded.')
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleCreateProduct = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    try {
      await catalogApi.createProduct({
        name: prodName,
        description: prodDesc,
        category_id: effectiveCategoryId,
        images: [imageUrl],
        variants: [
          {
            sku,
            size,
            colour,
            price: Number(price),
            stock: Number(stock),
          },
        ],
      })
      setProdName('')
      setProdDesc('')
      setSku('')
      setSize('')
      setColour('')
      setPrice('')
      setShowCreateForm(false)
      setStatusMsg('Product published to your catalog.')
      await Promise.all([loadDashboard(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleToggleProductVisibility = async (prod) => {
    setErrorMsg('')
    const nextStatus = prod.status === 'approved' ? 'hidden' : 'approved'
    try {
      await catalogApi.updateProduct(prod._id, { status: nextStatus })
      setStatusMsg(`Updated "${prod.name}" visibility to ${nextStatus}.`)
      await Promise.all([loadDashboard(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleDeleteProduct = async (prod) => {
    setErrorMsg('')
    try {
      await catalogApi.deleteProduct(prod._id)
      setStatusMsg(`Deleted "${prod.name}".`)
      await Promise.all([loadDashboard(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleSaveVariant = async (variant) => {
    const draft = variantDrafts[variant._id] || {}
    setErrorMsg('')
    try {
      await catalogApi.updateVariant(variant._id, {
        stock: draft.stock !== undefined ? Number(draft.stock) : variant.stock,
        price: draft.price !== undefined ? Number(draft.price) : Number(variant.price),
      })
      setStatusMsg(`Updated variant ${variant.sku}.`)
      await Promise.all([loadDashboard(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleAddVariant = async (productId) => {
    const draft = newVariantByProduct[productId] || {}
    if (!draft.sku || !draft.price) {
      setErrorMsg('Enter SKU and Price for the new variant.')
      return
    }
    setErrorMsg('')
    try {
      await catalogApi.addVariant(productId, {
        sku: draft.sku,
        colour: draft.colour || null,
        size: draft.size || null,
        price: Number(draft.price),
        stock: Number(draft.stock || 0),
      })
      setNewVariantByProduct((prev) => ({ ...prev, [productId]: {} }))
      setStatusMsg('Added new variant.')
      await Promise.all([loadDashboard(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleUpdateFulfillment = async (itemId, nextStatus) => {
    setErrorMsg('')
    try {
      await sellerApi.updateFulfillment(itemId, {
        status: nextStatus,
        tracking_number: trackingByItem[itemId],
      })
      setStatusMsg(`Marked item as "${nextStatus}".`)
      await loadDashboard()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const navWithBadges = SELLER_NAV.map((item) => {
    if (item.id === 'orders') {
      return { ...item, badge: metrics.pendingOrdersCount || 0 }
    }
    if (item.id === 'catalog') {
      return { ...item, badge: sellerProducts.length }
    }
    return item
  })

  return (
    <PortalWorkspaceLayout
      portalTitle={profile?.shop_name || 'Seller Studio'}
      portalBadge={profile ? `KYC: ${profile.approval_status}` : 'Onboarding'}
      user={user}
      onLogout={logout}
      navItems={navWithBadges}
      activeNavId={activeTab}
      onSelectNav={setActiveTab}
    >
      <div className="space-y-6">
        <AlertBanner type="info" message={statusMsg} onDismiss={() => setStatusMsg('')} />
        <AlertBanner type="error" message={errorMsg} onDismiss={() => setErrorMsg('')} />

        {loading ? (
          <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-8 text-sm text-[#68594E]">
            Loading your Seller Studio...
          </div>
        ) : !profile ? (
          <div className="rounded-3xl border border-[#D4C3B0] bg-[#E8DED1] p-6 sm:p-8">
            <h1 className="font-serif text-2xl font-semibold text-[#2C241E]">
              Complete Your Shop &amp; KYC Profile
            </h1>
            <p className="mt-2 text-sm text-[#68594E]">
              Before listing home decor products on Aangan, register your shop details, GSTIN, and bank payout coordinates.
            </p>
            <form onSubmit={handleSaveProfile} className="mt-6 grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="Shop / Studio Name"
                className="rounded-xl border border-[#D4C3B0] bg-[#FBF9F5] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value)}
                placeholder="GSTIN (e.g. 24AABCA1234E1Z5)"
                className="rounded-xl border border-[#D4C3B0] bg-[#FBF9F5] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={bankAccount}
                onChange={(e) => setBankAccount(e.target.value)}
                placeholder="Bank Account Number"
                className="rounded-xl border border-[#D4C3B0] bg-[#FBF9F5] px-4 py-2.5 text-sm"
              />
              <input
                type="text"
                required
                value={ifsc}
                onChange={(e) => setIfsc(e.target.value)}
                placeholder="IFSC Code"
                className="rounded-xl border border-[#D4C3B0] bg-[#FBF9F5] px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                className="sm:col-span-2 cursor-pointer rounded-full bg-[#5E3C2A] px-6 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                Submit Shop Profile for Review
              </button>
            </form>
          </div>
        ) : (
          <>
            {profile.approval_status !== 'approved' && (
              <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-xs text-amber-900">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">
                    Shop Approval Status: {profile.approval_status.toUpperCase()}
                  </p>
                  <p className="mt-0.5">
                    You can prepare your product catalog now. Newly created listings stay pending until platform approval is granted.
                  </p>
                </div>
              </div>
            )}

            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
                    Welcome back, {profile.shop_name}
                  </h1>
                  <p className="mt-1 text-sm text-[#68594E]">
                    Live performance across your products, active orders, and settled earnings.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <StatCard
                    label="Gross Sales"
                    value={formatInr(metrics.grossSales || 0)}
                    hint={`Commission deducted: ${formatInr(metrics.totalCommission || 0)}`}
                    icon={TrendingUp}
                  />
                  <StatCard
                    label="Net Earnings"
                    value={formatInr(metrics.netEarnings || 0)}
                    hint={`Settled to bank: ${formatInr(metrics.settledPayouts || 0)}`}
                    icon={Banknote}
                  />
                  <StatCard
                    label="Pending Dispatch"
                    value={metrics.pendingOrdersCount || 0}
                    hint={`${metrics.lowStockCount || 0} low-stock SKU(s)`}
                    icon={Package}
                  />
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-xl font-semibold text-[#2C241E]">
                        Needs Dispatch
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('orders')}
                        className="cursor-pointer text-xs font-semibold text-[#5E3C2A] underline"
                      >
                        View all orders
                      </button>
                    </div>
                    <div className="mt-4 space-y-3">
                      {orderItems.filter((oi) => oi.status === 'pending').length === 0 ? (
                        <p className="text-xs text-[#68594E]">
                          All orders are currently shipped or delivered.
                        </p>
                      ) : (
                        orderItems
                          .filter((oi) => oi.status === 'pending')
                          .slice(0, 4)
                          .map((oi) => (
                            <div
                              key={oi._id}
                              className="flex items-center justify-between gap-3 rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] p-3.5 text-xs"
                            >
                              <div>
                                <p className="font-semibold text-[#2C241E]">
                                  {oi.productName} &times; {oi.quantity}
                                </p>
                                <p className="mt-0.5 text-[#68594E]">
                                  Ship to {oi.customerName} &middot; {oi.shipCity} ({oi.shipPincode})
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setActiveTab('orders')}
                                className="cursor-pointer rounded-full bg-[#5E3C2A] px-3 py-1.5 text-[11px] font-medium text-[#FBF9F5]"
                              >
                                Fulfill
                              </button>
                            </div>
                          ))
                      )}
                    </div>
                  </div>

                  <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-xl font-semibold text-[#2C241E]">
                        Low Stock Alerts
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('catalog')}
                        className="cursor-pointer text-xs font-semibold text-[#5E3C2A] underline"
                      >
                        Manage stock
                      </button>
                    </div>
                    <div className="mt-4 space-y-3">
                      {sellerProducts
                        .flatMap((p) =>
                          p.variants
                            .filter((v) => v.stock <= 5)
                            .map((v) => ({ productName: p.name, ...v }))
                        )
                        .slice(0, 4).length === 0 ? (
                        <p className="text-xs text-[#68594E]">
                          All product variants have healthy stock levels (&gt;5 units).
                        </p>
                      ) : (
                        sellerProducts
                          .flatMap((p) =>
                            p.variants
                              .filter((v) => v.stock <= 5)
                              .map((v) => ({ productName: p.name, ...v }))
                          )
                          .slice(0, 4)
                          .map((v) => (
                            <div
                              key={v._id}
                              className="flex items-center justify-between gap-3 rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] p-3.5 text-xs"
                            >
                              <div>
                                <p className="font-semibold text-[#2C241E]">{v.productName}</p>
                                <p className="mt-0.5 font-mono text-[11px] text-[#68594E]">
                                  {v.sku} &middot; {v.colour || v.size || 'Standard'}
                                </p>
                              </div>
                              <Badge variant="warning">{v.stock} left</Badge>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. CATALOG & INVENTORY */}
            {activeTab === 'catalog' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
                      Products &amp; Inventory ({sellerProducts.length})
                    </h1>
                    <p className="mt-1 text-sm text-[#68594E]">
                      Add new decor pieces, adjust variant prices and stock levels, or toggle storefront visibility.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#5E3C2A] px-5 py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#3E2A20]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>{showCreateForm ? 'Close Form' : 'Add New Product'}</span>
                  </button>
                </div>

                {showCreateForm && (
                  <form
                    onSubmit={handleCreateProduct}
                    className="rounded-3xl border border-[#D4C3B0] bg-[#FBF9F5] p-6"
                  >
                    <h2 className="font-serif text-xl font-semibold text-[#2C241E]">
                      New Product Listing
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        value={prodName}
                        onChange={(e) => setProdName(e.target.value)}
                        placeholder="Product Name"
                        className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                      />
                      <select
                        value={effectiveCategoryId}
                        onChange={(e) => setProdCategoryId(e.target.value)}
                        className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}{' '}
                            {cat.commission_percent !== undefined
                              ? `(${cat.commission_percent}% fee)`
                              : ''}
                          </option>
                        ))}
                      </select>
                      <textarea
                        required
                        rows={2}
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        placeholder="Description, dimensions, and craft materials..."
                        className="sm:col-span-2 rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                      />
                      <input
                        type="text"
                        required
                        value={sku}
                        onChange={(e) => setSku(e.target.value)}
                        placeholder="Initial SKU (e.g. AANG-VASE-01)"
                        className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                      />
                      <input
                        type="number"
                        required
                        min="1"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="Price (INR)"
                        className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                      />
                      <input
                        type="text"
                        value={size}
                        onChange={(e) => setSize(e.target.value)}
                        placeholder="Size / Dimensions (optional)"
                        className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                      />
                      <input
                        type="text"
                        value={colour}
                        onChange={(e) => setColour(e.target.value)}
                        placeholder="Colour / Finish (optional)"
                        className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                      />
                      <input
                        type="number"
                        required
                        min="0"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        placeholder="Initial Stock"
                        className="rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                      />
                      <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-xs text-[#68594E]">
                        <Upload className="h-4 w-4 text-[#8A6246]" />
                        <span className="truncate">{imageUrl ? 'Photo ready (click to replace)' : 'Upload Product Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProductImageUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="mt-5 cursor-pointer rounded-full bg-[#5E3C2A] px-6 py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#3E2A20]"
                    >
                      Save Product Listing
                    </button>
                  </form>
                )}

                <div className="space-y-4">
                  {sellerProducts.length === 0 ? (
                    <EmptyState
                      icon={Box}
                      title="No products listed yet"
                      description="Click Add New Product above to publish your first home decor piece."
                    />
                  ) : (
                    sellerProducts.map((prod) => {
                      const newVar = newVariantByProduct[prod._id] || {}
                      return (
                        <div
                          key={prod._id}
                          className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E3D8CB] pb-4">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-serif text-xl font-semibold text-[#2C241E]">
                                  {prod.name}
                                </h3>
                                <Badge
                                  variant={
                                    prod.status === 'approved'
                                      ? 'success'
                                      : prod.status === 'pending'
                                        ? 'warning'
                                        : 'neutral'
                                  }
                                >
                                  {prod.status}
                                </Badge>
                              </div>
                              <p className="mt-1 text-xs text-[#68594E]">
                                {prod.categoryName} &middot; Category fee: {prod.commissionPercent}% &middot;{' '}
                                {prod.variants.length} variant(s)
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {profile.approval_status === 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleProductVisibility(prod)}
                                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-1.5 text-xs font-medium text-[#2C241E] hover:bg-[#E8DED1]"
                                >
                                  {prod.status === 'approved' ? (
                                    <>
                                      <EyeOff className="h-3.5 w-3.5" />
                                      <span>Hide</span>
                                    </>
                                  ) : (
                                    <>
                                      <Eye className="h-3.5 w-3.5" />
                                      <span>Publish</span>
                                    </>
                                  )}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(prod)}
                                title="Delete unordered product"
                                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>

                          {/* Variants Stock & Price Table */}
                          <div className="mt-4 space-y-2.5">
                            {prod.variants.map((v) => {
                              const draft = variantDrafts[v._id] || {}
                              return (
                                <div
                                  key={v._id}
                                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] p-3 text-xs"
                                >
                                  <div className="min-w-[160px]">
                                    <p className="font-mono font-semibold text-[#2C241E]">
                                      {v.sku}
                                    </p>
                                    <p className="text-[#68594E]">
                                      {[v.colour, v.size].filter(Boolean).join(' · ') || 'Standard'}
                                    </p>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <label className="flex items-center gap-1.5 text-[#68594E]">
                                      <span>Price ₹</span>
                                      <input
                                        type="number"
                                        min="1"
                                        value={draft.price ?? Number(v.price)}
                                        onChange={(e) =>
                                          setVariantDrafts((prev) => ({
                                            ...prev,
                                            [v._id]: { ...prev[v._id], price: e.target.value },
                                          }))
                                        }
                                        className="w-24 rounded-lg border border-[#D4C3B0] bg-[#FBF9F5] px-2.5 py-1 text-xs text-[#2C241E]"
                                      />
                                    </label>
                                    <label className="flex items-center gap-1.5 text-[#68594E]">
                                      <span>Stock</span>
                                      <input
                                        type="number"
                                        min="0"
                                        value={draft.stock ?? v.stock}
                                        onChange={(e) =>
                                          setVariantDrafts((prev) => ({
                                            ...prev,
                                            [v._id]: { ...prev[v._id], stock: e.target.value },
                                          }))
                                        }
                                        className="w-20 rounded-lg border border-[#D4C3B0] bg-[#FBF9F5] px-2.5 py-1 text-xs text-[#2C241E]"
                                      />
                                    </label>
                                    <button
                                      type="button"
                                      onClick={() => handleSaveVariant(v)}
                                      className="cursor-pointer rounded-full bg-[#5E3C2A] px-3.5 py-1 text-[11px] font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                                    >
                                      Update
                                    </button>
                                  </div>
                                </div>
                              )
                            })}

                            {/* Quick Add Variant */}
                            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
                              <input
                                type="text"
                                value={newVar.sku || ''}
                                onChange={(e) =>
                                  setNewVariantByProduct((prev) => ({
                                    ...prev,
                                    [prod._id]: { ...prev[prod._id], sku: e.target.value },
                                  }))
                                }
                                placeholder="New SKU"
                                className="w-28 rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-1.5"
                              />
                              <input
                                type="text"
                                value={newVar.colour || ''}
                                onChange={(e) =>
                                  setNewVariantByProduct((prev) => ({
                                    ...prev,
                                    [prod._id]: { ...prev[prod._id], colour: e.target.value },
                                  }))
                                }
                                placeholder="Finish / Colour"
                                className="w-32 rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-1.5"
                              />
                              <input
                                type="number"
                                value={newVar.price || ''}
                                onChange={(e) =>
                                  setNewVariantByProduct((prev) => ({
                                    ...prev,
                                    [prod._id]: { ...prev[prod._id], price: e.target.value },
                                  }))
                                }
                                placeholder="Price ₹"
                                className="w-24 rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-1.5"
                              />
                              <input
                                type="number"
                                value={newVar.stock || ''}
                                onChange={(e) =>
                                  setNewVariantByProduct((prev) => ({
                                    ...prev,
                                    [prod._id]: { ...prev[prod._id], stock: e.target.value },
                                  }))
                                }
                                placeholder="Stock"
                                className="w-20 rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-1.5"
                              />
                              <button
                                type="button"
                                onClick={() => handleAddVariant(prod._id)}
                                className="cursor-pointer rounded-full border border-[#5E3C2A] px-3.5 py-1.5 font-semibold text-[#5E3C2A] hover:bg-[#E8DED1]"
                              >
                                + Add Variant
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>
              </div>
            )}

            {/* 3. ORDER FULFILLMENT */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
                      Order Fulfillment ({orderItems.length})
                    </h1>
                    <p className="mt-1 text-sm text-[#68594E]">
                      Shows only customer items belonging to your shop. Update tracking numbers and delivery milestones.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {['all', 'pending', 'shipped', 'delivered', 'returned'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderFilter(st)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                          orderFilter === st
                            ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                            : 'border border-[#D4C3B0] bg-[#FBF9F5] text-[#2C241E]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredOrderItems.length === 0 ? (
                  <EmptyState
                    icon={Package}
                    title="No matching order items"
                    description="Orders containing your products will appear here for dispatch."
                  />
                ) : (
                  <div className="space-y-3">
                    {filteredOrderItems.map((oi) => (
                      <div
                        key={oi._id}
                        className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-serif text-lg font-semibold text-[#2C241E]">
                                {oi.productName} &times; {oi.quantity}
                              </span>
                              <Badge
                                variant={
                                  oi.status === 'delivered'
                                    ? 'success'
                                    : oi.status === 'shipped'
                                      ? 'warm'
                                      : oi.status === 'returned'
                                        ? 'danger'
                                        : 'warning'
                                }
                              >
                                {oi.status}
                              </Badge>
                            </div>
                            <p className="mt-1 text-[#68594E]">
                              SKU: <span className="font-mono">{oi.sku}</span> &middot; Customer:{' '}
                              {oi.customerName} &middot; Dispatch to {oi.shipCity} ({oi.shipPincode})
                            </p>
                          </div>

                          <div className="text-right">
                            <p className="font-serif text-lg font-semibold text-[#2C241E]">
                              {formatInr(oi.grossAmount)}
                            </p>
                            <p className="text-[11px] text-[#68594E]">
                              Net after fee: {formatInr(oi.netAmount)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E3D8CB] pt-3">
                          <input
                            type="text"
                            value={trackingByItem[oi._id] ?? oi.tracking_number ?? ''}
                            onChange={(e) =>
                              setTrackingByItem((prev) => ({ ...prev, [oi._id]: e.target.value }))
                            }
                            placeholder="Courier Tracking #"
                            className="w-48 rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-1.5 text-xs"
                          />
                          {['shipped', 'delivered', 'returned'].map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleUpdateFulfillment(oi._id, st)}
                              className="cursor-pointer rounded-full bg-[#5E3C2A] px-3.5 py-1.5 text-[11px] font-medium capitalize text-[#FBF9F5] hover:bg-[#3E2A20]"
                            >
                              Mark {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 4. EARNINGS & PAYOUTS */}
            {activeTab === 'payouts' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
                    Earnings &amp; Payout Ledger
                  </h1>
                  <p className="mt-1 text-sm text-[#68594E]">
                    Transparent item-level breakdown of gross sales, platform fee, net earnings, and bank settlements.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <StatCard label="Gross Revenue" value={formatInr(metrics.grossSales || 0)} />
                  <StatCard
                    label="Platform Fee"
                    value={formatInr(metrics.totalCommission || 0)}
                  />
                  <StatCard
                    label="Settled Bank Payouts"
                    value={formatInr(metrics.settledPayouts || 0)}
                  />
                </div>

                <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                  <h2 className="font-serif text-xl font-semibold text-[#2C241E]">
                    Bank Settlement History ({payouts.length})
                  </h2>
                  <div className="mt-4 space-y-3">
                    {payouts.length === 0 ? (
                      <p className="text-xs text-[#68594E]">
                        No bank settlements recorded yet. Delivered items become eligible for payout settlement.
                      </p>
                    ) : (
                      payouts.map((pay) => (
                        <div
                          key={pay._id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] p-4 text-xs"
                        >
                          <div>
                            <p className="font-mono font-semibold text-[#2C241E]">
                              {pay.bank_ref || 'Pending Bank Reference'}
                            </p>
                            <p className="mt-0.5 capitalize text-[#68594E]">
                              Status: {pay.status}
                            </p>
                          </div>
                          <span className="font-serif text-lg font-semibold text-[#5E3C2A]">
                            {formatInr(Number(pay.amount))}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 5. SHOP & KYC */}
            {activeTab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h1 className="font-serif text-2xl font-semibold text-[#2C241E]">
                      Shop Profile &amp; Payout KYC
                    </h1>
                    <p className="mt-1 text-xs text-[#68594E]">
                      Bank account &amp; IFSC updates are encrypted on save. Leave blank to keep existing verified details.
                    </p>
                  </div>
                  <Badge variant={profile.approval_status === 'approved' ? 'success' : 'warning'}>
                    {profile.approval_status}
                  </Badge>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                      Shop Name
                    </label>
                    <input
                      type="text"
                      required
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                      GSTIN
                    </label>
                    <input
                      type="text"
                      required
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                      Update Bank Account (optional)
                    </label>
                    <input
                      type="text"
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                      placeholder="Enter new account number to replace"
                      className="mt-1.5 w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                      Update IFSC Code (optional)
                    </label>
                    <input
                      type="text"
                      value={ifsc}
                      onChange={(e) => setIfsc(e.target.value)}
                      placeholder="Enter new IFSC to replace"
                      className="mt-1.5 w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2.5 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-[#D4C3B0] bg-[#F7F3EC] px-4 py-3 text-xs text-[#68594E]">
                      <Upload className="h-4 w-4 text-[#8A6246]" />
                      <span>
                        {kycDocUrl ? 'New KYC document staged' : 'Upload updated GST / KYC document (optional)'}
                      </span>
                      <input
                        type="file"
                        onChange={handleKycUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-6 cursor-pointer rounded-full bg-[#5E3C2A] px-6 py-3 text-xs font-semibold text-[#FBF9F5] hover:bg-[#3E2A20]"
                >
                  Save Shop Details
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </PortalWorkspaceLayout>
  )
}

export default SellerPortalPage
