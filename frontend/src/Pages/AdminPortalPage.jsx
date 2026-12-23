import { useCallback, useEffect, useState } from 'react'
import { adminApi, catalogApi } from '../api/client'
import { formatInr } from '../data/catalog'
import { useStore } from '../context/useStore'
import AppLink from '../Components/AppLink'
import { BrandLogo } from '../Components/Icons'
import {
  PortalWorkspaceLayout,
  RestrictedAccessView,
} from '../Components/PortalShell'
import { AlertBanner, Badge, StatCard } from '../Components/ui/Primitives'
import {
  ArrowLeft,
  Banknote,
  Box,
  Database,
  FolderTree,
  LayoutDashboard,
  Lock,
  ShoppingBag,
  Store,
  TrendingUp,
  Users,
} from 'lucide-react'

const ADMIN_NAV = [
  { id: 'overview', label: 'Platform Overview', icon: LayoutDashboard },
  { id: 'sellers', label: 'Sellers & KYC', icon: Store },
  { id: 'products', label: 'Product Moderation', icon: Box },
  { id: 'categories', label: 'Categories & Fees', icon: FolderTree },
  { id: 'orders', label: 'Orders & Payouts', icon: ShoppingBag },
  { id: 'users', label: 'User Governance', icon: Users },
  { id: 'database', label: 'System Database', icon: Database, to: '/admin/database' },
]

function AdminAuthGate({ onLogin }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSubmitting(true)
    try {
      await onLogin({ identifier, password })
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F3EC] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <AppLink to="/">
            <BrandLogo variant="dark" compact />
          </AppLink>
          <AppLink
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#2C241E] hover:bg-[#E8DED1]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Storefront</span>
          </AppLink>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-8 shadow-[0_24px_48px_-24px_rgba(44,36,30,0.18)]"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#3E2A20] text-[#FBF9F5]">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
            Restricted Operations
          </p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-[#2C241E]">
            Aangan Admin Sign In
          </h1>
          <p className="mt-1.5 text-xs text-[#68594E]">
            Authorized administrator credentials required to access governance, payouts, and system records.
          </p>

          {errorMsg && (
            <div className="mt-4">
              <AlertBanner type="error" message={errorMsg} />
            </div>
          )}

          <div className="mt-5 space-y-4">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                Admin Email
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@aangan.in"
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

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full cursor-pointer rounded-full bg-[#3E2A20] px-6 py-3.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#5E3C2A] disabled:opacity-60"
          >
            {submitting ? 'Verifying...' : 'Sign In to Admin Console'}
          </button>
        </form>
      </div>
    </div>
  )
}

/**
 * Dedicated Admin Control Center (/admin).
 * Strictly gated to role === 'admin'.
 */
export function AdminPortalPage() {
  const { user, login, logout, refreshCatalog } = useStore()
  const [activeTab, setActiveTab] = useState('overview')
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  // Filters & drafts
  const [sellerFilter, setSellerFilter] = useState('all')
  const [productFilter, setProductFilter] = useState('all')
  const [userSearch, setUserSearch] = useState('')
  const [catName, setCatName] = useState('')
  const [catCommission, setCatCommission] = useState('12.00')
  const [catDrafts, setCatDrafts] = useState({})

  const isAdmin = user?.role === 'admin'

  const loadOverview = useCallback(async () => {
    if (!isAdmin) return
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await adminApi.getOverview()
      setOverview(res)
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setLoading(false)
    }
  }, [isAdmin])

  useEffect(() => {
    if (!isAdmin) return undefined
    let active = true
    Promise.resolve()
      .then(() => {
        if (active) setLoading(true)
        return adminApi.getOverview()
      })
      .then((res) => {
        if (active) setOverview(res)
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
  }, [isAdmin])

  if (!user) {
    return <AdminAuthGate onLogin={login} />
  }

  if (!isAdmin) {
    return (
      <RestrictedAccessView
        title="Administrator Access Required"
        message="This control center is strictly limited to Aangan platform administrators."
        currentRole={user.role}
        onLogout={logout}
      />
    )
  }

  const metrics = overview?.metrics || {}
  const sellers = overview?.sellers || []
  const products = overview?.products || []
  const categories = overview?.categories || []
  const orders = overview?.orders || []
  const payouts = overview?.payouts || []
  const users = overview?.users || []
  const unsettledBySeller = overview?.unsettledBySeller || {}

  const filteredSellers =
    sellerFilter === 'all'
      ? sellers
      : sellers.filter((s) => s.approval_status === sellerFilter)

  const filteredProducts =
    productFilter === 'all'
      ? products
      : products.filter((p) => p.status === productFilter)

  const filteredUsers = users.filter((u) => {
    const q = userSearch.trim().toLowerCase()
    if (!q) return true
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    )
  })

  const handleSellerApproval = async (sellerId, approval_status) => {
    setErrorMsg('')
    try {
      await adminApi.updateSellerApproval(sellerId, approval_status)
      setStatusMsg(`Seller updated to "${approval_status}".`)
      await loadOverview()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleProductStatus = async (productId, status) => {
    setErrorMsg('')
    try {
      await adminApi.updateProductStatus(productId, status)
      setStatusMsg(`Product status set to "${status}".`)
      await Promise.all([loadOverview(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleUserStatus = async (userId, status) => {
    setErrorMsg('')
    try {
      await adminApi.updateUserStatus(userId, status)
      setStatusMsg(`User account marked "${status}".`)
      await loadOverview()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleCreateCategory = async (e) => {
    e.preventDefault()
    if (!catName.trim()) return
    setErrorMsg('')
    try {
      await catalogApi.createCategory({
        name: catName.trim(),
        commission_percent: catCommission,
      })
      setCatName('')
      setStatusMsg('Added new category and commission rule.')
      await Promise.all([loadOverview(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleUpdateCategory = async (cat) => {
    const rate = catDrafts[cat._id] ?? cat.commission_percent
    setErrorMsg('')
    try {
      await adminApi.updateCategory(cat._id, { commission_percent: rate })
      setStatusMsg(`Updated ${cat.name} commission to ${rate}%.`)
      await Promise.all([loadOverview(), refreshCatalog()])
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const handleSettlePayout = async (sellerId) => {
    setErrorMsg('')
    try {
      const res = await adminApi.settlePayout(sellerId)
      setStatusMsg(
        `Settled payout of ${formatInr(Number(res.payout.amount))} (${res.settledCount} item(s)) · Ref ${res.payout.bank_ref}`
      )
      await loadOverview()
    } catch (err) {
      setErrorMsg(err.message)
    }
  }

  const navWithBadges = ADMIN_NAV.map((item) => {
    if (item.id === 'sellers') return { ...item, badge: metrics.pendingSellers || 0 }
    if (item.id === 'products') return { ...item, badge: metrics.pendingProducts || 0 }
    return item
  })

  return (
    <PortalWorkspaceLayout
      portalTitle="Admin Control Center"
      portalBadge="Platform Admin"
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
            Loading platform governance overview...
          </div>
        ) : (
          <>
            {/* 1. OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
                    Platform Operations Overview
                  </h1>
                  <p className="mt-1 text-sm text-[#68594E]">
                    Monitor marketplace GMV, confirmed commissions, seller KYC approvals, and pending payout liabilities.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <StatCard
                    label="Platform GMV"
                    value={formatInr(Number(metrics.totalGmv || 0))}
                    hint={`${metrics.totalOrders || 0} total orders`}
                    icon={TrendingUp}
                  />
                  <StatCard
                    label="Commission Revenue"
                    value={formatInr(Number(metrics.confirmedCommissionRevenue || 0))}
                    hint="Confirmed platform earnings"
                    icon={Banknote}
                  />
                  <StatCard
                    label="Payout Liability"
                    value={formatInr(Number(metrics.pendingPayoutLiability || 0))}
                    hint="Unsettled seller balances"
                    icon={Store}
                  />
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-xl font-semibold text-[#2C241E]">
                        Triage Queue
                      </h2>
                    </div>
                    <div className="mt-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] p-4">
                        <div>
                          <p className="font-semibold text-[#2C241E]">
                            Pending Seller KYC Approvals
                          </p>
                          <p className="mt-0.5 text-[#68594E]">
                            Sellers awaiting GST &amp; bank verification
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSellerFilter('pending')
                            setActiveTab('sellers')
                          }}
                          className="cursor-pointer rounded-full bg-[#5E3C2A] px-3.5 py-1.5 font-semibold text-[#FBF9F5]"
                        >
                          {metrics.pendingSellers || 0} Review
                        </button>
                      </div>

                      <div className="flex items-center justify-between rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] p-4">
                        <div>
                          <p className="font-semibold text-[#2C241E]">
                            Pending Product Moderation
                          </p>
                          <p className="mt-0.5 text-[#68594E]">
                            New vendor listings queued for approval
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setProductFilter('pending')
                            setActiveTab('products')
                          }}
                          className="cursor-pointer rounded-full bg-[#5E3C2A] px-3.5 py-1.5 font-semibold text-[#FBF9F5]"
                        >
                          {metrics.pendingProducts || 0} Review
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-[#D4C3B0] bg-[#E8DED1] p-6">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                      Restricted Diagnostics
                    </p>
                    <h2 className="mt-1 font-serif text-xl font-semibold text-[#2C241E]">
                      20-Collection Database Explorer
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#68594E]">
                      Inspect live row counts, field schemas, and raw documents across all 20 MongoDB collections from the admin workspace.
                    </p>
                    <AppLink
                      to="/admin/database"
                      className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#3E2A20] px-5 py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#5E3C2A]"
                    >
                      <Database className="h-3.5 w-3.5" />
                      <span>Open System Database</span>
                    </AppLink>
                  </div>
                </div>
              </div>
            )}

            {/* 2. SELLERS & KYC */}
            {activeTab === 'sellers' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
                    Sellers &amp; KYC Governance ({sellers.length})
                  </h1>
                  <div className="flex flex-wrap gap-1.5">
                    {['all', 'pending', 'approved', 'rejected'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSellerFilter(st)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                          sellerFilter === st
                            ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                            : 'border border-[#D4C3B0] bg-[#FBF9F5] text-[#2C241E]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredSellers.map((seller) => {
                    const due = unsettledBySeller[seller._id] || 0
                    return (
                      <div
                        key={seller._id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-5 text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif text-lg font-semibold text-[#2C241E]">
                              {seller.shop_name}
                            </span>
                            <Badge
                              variant={
                                seller.approval_status === 'approved'
                                  ? 'success'
                                  : seller.approval_status === 'rejected'
                                    ? 'danger'
                                    : 'warning'
                              }
                            >
                              {seller.approval_status}
                            </Badge>
                          </div>
                          <p className="mt-1 text-[#68594E]">
                            Owner: {seller.user_id?.name} ({seller.user_id?.email}) &middot; GSTIN:{' '}
                            <span className="font-mono">{seller.gst_number}</span>
                          </p>
                          <p className="mt-1 font-medium text-[#5E3C2A]">
                            Unsettled delivered balance: {formatInr(due)}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {seller.approval_status !== 'approved' && (
                            <button
                              type="button"
                              onClick={() => handleSellerApproval(seller._id, 'approved')}
                              className="cursor-pointer rounded-full bg-[#5E3C2A] px-3.5 py-1.5 font-medium text-[#FBF9F5]"
                            >
                              Approve
                            </button>
                          )}
                          {seller.approval_status !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => handleSellerApproval(seller._id, 'rejected')}
                              className="cursor-pointer rounded-full border border-red-200 bg-red-50 px-3.5 py-1.5 font-medium text-red-700"
                            >
                              Reject
                            </button>
                          )}
                          {due > 0 && (
                            <button
                              type="button"
                              onClick={() => handleSettlePayout(seller._id)}
                              className="cursor-pointer rounded-full border border-[#5E3C2A] bg-[#E8DED1] px-4 py-1.5 font-semibold text-[#5E3C2A] hover:bg-[#D4C3B0]"
                            >
                              Settle {formatInr(due)}
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* 3. PRODUCT MODERATION */}
            {activeTab === 'products' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
                    Catalog Moderation ({products.length})
                  </h1>
                  <div className="flex flex-wrap gap-1.5">
                    {['all', 'pending', 'approved', 'hidden'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setProductFilter(st)}
                        className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                          productFilter === st
                            ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                            : 'border border-[#D4C3B0] bg-[#FBF9F5] text-[#2C241E]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {filteredProducts.map((prod) => (
                    <div
                      key={prod._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-4 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-serif text-base font-semibold text-[#2C241E]">
                            {prod.name}
                          </span>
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
                        <p className="mt-0.5 text-[#68594E]">
                          {prod.seller_id?.shop_name || 'Seller'} &middot;{' '}
                          {prod.category_id?.name || 'Category'}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {prod.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => handleProductStatus(prod._id, 'approved')}
                            className="cursor-pointer rounded-full bg-[#5E3C2A] px-3.5 py-1.5 font-medium text-[#FBF9F5]"
                          >
                            Approve
                          </button>
                        )}
                        {prod.status !== 'hidden' && (
                          <button
                            type="button"
                            onClick={() => handleProductStatus(prod._id, 'hidden')}
                            className="cursor-pointer rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-1.5 font-medium text-[#2C241E]"
                          >
                            Hide
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. CATEGORIES & COMMISSIONS */}
            {activeTab === 'categories' && (
              <div className="space-y-6">
                <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
                  Categories &amp; Commission Rules
                </h1>

                <form
                  onSubmit={handleCreateCategory}
                  className="flex flex-wrap items-end gap-3 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6"
                >
                  <div className="min-w-[200px] flex-1">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                      New Category Name
                    </label>
                    <input
                      type="text"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      placeholder="e.g. Mirrors & Wall Art"
                      className="mt-1.5 w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-4 py-2 text-sm"
                    />
                  </div>
                  <div className="w-40">
                    <label className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                      Commission %
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={catCommission}
                      onChange={(e) => setCatCommission(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#D4C3B0] bg-[#F7F3EC] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-full bg-[#5E3C2A] px-5 py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#3E2A20]"
                  >
                    + Add Category
                  </button>
                </form>

                <div className="space-y-2.5">
                  {categories.map((cat) => (
                    <div
                      key={cat._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-4 text-xs"
                    >
                      <span className="font-serif text-base font-semibold text-[#2C241E]">
                        {cat.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-1.5 text-[#68594E]">
                          <span>Fee %</span>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.5"
                            value={catDrafts[cat._id] ?? cat.commission_percent}
                            onChange={(e) =>
                              setCatDrafts((prev) => ({ ...prev, [cat._id]: e.target.value }))
                            }
                            className="w-20 rounded-lg border border-[#D4C3B0] bg-[#F7F3EC] px-2.5 py-1 text-xs text-[#2C241E]"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => handleUpdateCategory(cat)}
                          className="cursor-pointer rounded-full bg-[#5E3C2A] px-3.5 py-1.5 text-[11px] font-medium text-[#FBF9F5]"
                        >
                          Save Rate
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. ORDERS & PAYOUTS */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
                  Platform Orders &amp; Settled Payouts
                </h1>

                <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                  <h2 className="font-serif text-xl font-semibold text-[#2C241E]">
                    Recent Orders ({orders.length})
                  </h2>
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#E3D8CB] text-[#8A6246]">
                          <th className="px-3 py-2.5 font-semibold">Order</th>
                          <th className="px-3 py-2.5 font-semibold">Customer</th>
                          <th className="px-3 py-2.5 font-semibold">Destination</th>
                          <th className="px-3 py-2.5 font-semibold">Payment</th>
                          <th className="px-3 py-2.5 font-semibold">Total</th>
                          <th className="px-3 py-2.5 font-semibold">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E3D8CB]">
                        {orders.map((ord) => (
                          <tr key={ord.id}>
                            <td className="px-3 py-2.5 font-mono font-semibold text-[#2C241E]">
                              #{ord.id.slice(-6).toUpperCase()}
                            </td>
                            <td className="px-3 py-2.5 text-[#2C241E]">
                              {ord.customer_id?.name || 'Customer'}
                            </td>
                            <td className="px-3 py-2.5 text-[#68594E]">
                              {ord.ship_city} ({ord.ship_pincode})
                            </td>
                            <td className="px-3 py-2.5 text-[#68594E]">
                              {ord.payment?.method} ({ord.payment?.status})
                            </td>
                            <td className="px-3 py-2.5 font-semibold text-[#2C241E]">
                              {formatInr(Number(ord.total_amount))}
                            </td>
                            <td className="px-3 py-2.5">
                              <Badge
                                variant={
                                  ord.status === 'completed'
                                    ? 'success'
                                    : ord.status === 'cancelled'
                                      ? 'danger'
                                      : 'warm'
                                }
                              >
                                {ord.status}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                  <h2 className="font-serif text-xl font-semibold text-[#2C241E]">
                    Payout Settlement Log ({payouts.length})
                  </h2>
                  <div className="mt-4 space-y-2.5">
                    {payouts.map((pay) => (
                      <div
                        key={pay._id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] p-4 text-xs"
                      >
                        <div>
                          <p className="font-semibold text-[#2C241E]">
                            {pay.seller_id?.shop_name || 'Seller'} &middot;{' '}
                            <span className="font-mono">{pay.bank_ref}</span>
                          </p>
                          <p className="mt-0.5 capitalize text-[#68594E]">
                            Status: {pay.status}
                          </p>
                        </div>
                        <span className="font-serif text-lg font-semibold text-[#5E3C2A]">
                          {formatInr(Number(pay.amount))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. USERS */}
            {activeTab === 'users' && (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <h1 className="font-serif text-3xl font-semibold text-[#2C241E]">
                    User Governance ({users.length})
                  </h1>
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Filter by name, email, or role..."
                    className="w-64 rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-4 py-2 text-xs"
                  />
                </div>

                <div className="space-y-2.5">
                  {filteredUsers.map((u) => (
                    <div
                      key={u._id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-4 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#2C241E]">{u.name}</span>
                          <Badge variant={u.role === 'admin' ? 'dark' : 'warm'}>
                            {u.role}
                          </Badge>
                          <Badge variant={u.status === 'active' ? 'success' : 'danger'}>
                            {u.status}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-[#68594E]">
                          {u.email} &middot; {u.phone}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          handleUserStatus(u._id, u.status === 'active' ? 'blocked' : 'active')
                        }
                        className="cursor-pointer rounded-full border border-[#D4C3B0] bg-[#F7F3EC] px-3.5 py-1.5 font-medium text-[#2C241E] hover:bg-[#E8DED1]"
                      >
                        {u.status === 'active' ? 'Block Account' : 'Restore Access'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </PortalWorkspaceLayout>
  )
}

export default AdminPortalPage
