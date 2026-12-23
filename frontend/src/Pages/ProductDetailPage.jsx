import { useEffect, useState } from 'react'
import { catalogApi, normalizeProduct } from '../api/client'
import { formatInr } from '../data/catalog'
import { useStore } from '../context/useStore'
import AppLink from '../Components/AppLink'
import ProductCard from '../Components/ProductCard'
import { ArrowRight, Check, Heart, ShieldCheck, Star, Truck } from 'lucide-react'

/**
 * 50/50 split-screen luxury Product Detail Page (/product/:id).
 * Displays clean vendor storefront attribution (shop_name only) and verified reviews.
 */
function ProductDetailPage({ productId }) {
  const { products, wishlistIds, toggleWishlist, addToCart } = useStore()

  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [selectedVariantId, setSelectedVariantId] = useState('')
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [addedFeedback, setAddedFeedback] = useState(false)
  const [cartError, setCartError] = useState('')

  useEffect(() => {
    let active = true

    catalogApi
      .getProduct(productId)
      .then((res) => {
        if (!active) return
        const normalized = normalizeProduct(res.product)
        setProduct(normalized)
        setReviews(res.reviews || [])
        setSelectedVariantId(String(normalized.variants?.[0]?._id || ''))
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Piece could not be loaded.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [productId])

  if (loading) {
    return (
      <main className="bg-[#F7F3EC] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="aspect-square animate-pulse rounded-3xl bg-[#E8DED1] lg:col-span-6" />
            <div className="space-y-4 lg:col-span-6">
              <div className="h-8 w-40 animate-pulse rounded bg-[#E8DED1]" />
              <div className="h-12 w-3/4 animate-pulse rounded bg-[#E8DED1]" />
              <div className="h-32 w-full animate-pulse rounded bg-[#E8DED1]" />
            </div>
          </div>
        </div>
      </main>
    )
  }

  if (error || !product) {
    return (
      <main className="bg-[#F7F3EC] py-20">
        <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
          <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-10 sm:p-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
              Curated Catalogue
            </p>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-[#2C241E]">
              Piece Not Available
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#68594E]">
              {error || 'The requested decor piece could not be found in our active collection.'}
            </p>
            <div className="mt-7 flex justify-center">
              <AppLink
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#5E3C2A] px-6 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                <span>Back to Shop</span>
                <ArrowRight className="h-4 w-4" />
              </AppLink>
            </div>
          </div>
        </div>
      </main>
    )
  }

  const activeVariant =
    product.variants?.find((v) => String(v._id) === String(selectedVariantId)) ||
    product.variants?.[0] ||
    null
  const activePrice = Number(activeVariant?.price ?? product.price ?? 0)
  const availableStock = Number(activeVariant?.stock ?? 0)
  const isWishlisted = wishlistIds.includes(product.id)
  const gallery = product.images?.length
    ? product.images
    : [{ _id: 'fallback', resolvedUrl: product.primaryImage }]
  const activeImageUrl = gallery[activeImageIdx]?.resolvedUrl || product.primaryImage

  const relatedProducts = products
    .filter((item) => item.id !== product.id && item.categoryName === product.categoryName)
    .concat(
      products.filter(
        (item) => item.id !== product.id && item.categoryName !== product.categoryName
      )
    )
    .slice(0, 4)

  const handleAddMultiple = async () => {
    if (!activeVariant || availableStock < 1) return
    setCartError('')
    try {
      await addToCart(product, quantity, activeVariant._id)
      setAddedFeedback(true)
      window.setTimeout(() => setAddedFeedback(false), 1500)
    } catch (err) {
      setCartError(err.message || 'Could not add item to bag.')
    }
  }

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-[#68594E]"
        >
          <AppLink to="/" className="hover:text-[#2C241E]">
            Home
          </AppLink>
          <span>/</span>
          <AppLink to="/shop" className="hover:text-[#2C241E]">
            Shop
          </AppLink>
          <span>/</span>
          <AppLink
            to={`/shop?category=${encodeURIComponent(product.categoryName)}`}
            className="hover:text-[#2C241E]"
          >
            {product.categoryName}
          </AppLink>
          <span>/</span>
          <span className="font-medium text-[#2C241E]">{product.name}</span>
        </nav>

        <section className="mt-8 grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Gallery */}
          <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-6">
            <div className="overflow-hidden rounded-[28px] border border-[#E3D8CB] bg-[#FBF9F5] p-3">
              <img
                src={activeImageUrl}
                alt={product.name}
                className="aspect-[4/4.1] w-full rounded-[20px] object-cover"
              />
            </div>

            {gallery.length > 1 && (
              <div className="flex flex-wrap gap-3">
                {gallery.map((img, idx) => (
                  <button
                    key={img._id || idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`h-20 w-20 cursor-pointer overflow-hidden rounded-2xl border-2 p-1 transition-all ${
                      idx === activeImageIdx
                        ? 'border-[#5E3C2A] bg-[#E8DED1]'
                        : 'border-[#E3D8CB] bg-[#FBF9F5] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.resolvedUrl}
                      alt={`${product.name} angle ${idx + 1}`}
                      className="h-full w-full rounded-xl object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Editorial Info & Configurator */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
                {product.categoryName}
              </span>
              <span className="rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-3 py-0.5 text-[11px] font-medium text-[#5E3C2A]">
                Crafted &amp; Fulfilled by {product.sellerName}
              </span>
              {reviews.length > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#3E2A20] px-3 py-0.5 text-[11px] font-medium text-[#F7F3EC]">
                  <Star className="h-3 w-3 fill-[#C98F6B] text-[#C98F6B]" />
                  {product.ratingAvg} ({reviews.length})
                </span>
              )}
            </div>

            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#2C241E] sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="font-serif text-3xl font-semibold text-[#3E2A20]">
                {formatInr(activePrice)}
              </span>
              <span
                className={`text-xs font-medium ${
                  availableStock === 0
                    ? 'text-red-700'
                    : availableStock <= 5
                      ? 'text-[#B7855A]'
                      : 'text-[#68594E]'
                }`}
              >
                {availableStock > 5
                  ? 'In Stock · Ready to Dispatch'
                  : availableStock > 0
                    ? `Only ${availableStock} left in studio stock`
                    : 'Currently Sold Out'}
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[#68594E] sm:text-base">
              {product.description}
            </p>

            {product.variants?.length > 0 && (
              <div className="mt-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                  Finish &amp; Size Options
                </p>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {product.variants.map((variant) => {
                    const selected = String(variant._id) === String(activeVariant?._id)
                    return (
                      <button
                        key={variant._id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(String(variant._id))
                          setQuantity(1)
                        }}
                        className={`cursor-pointer rounded-2xl border p-3.5 text-left transition-all ${
                          selected
                            ? 'border-[#5E3C2A] bg-[#E8DED1] shadow-xs'
                            : 'border-[#E3D8CB] bg-[#FBF9F5] hover:border-[#B7855A]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-[#2C241E]">
                            {variant.colour || variant.size || variant.sku}
                          </span>
                          <span className="text-sm font-semibold text-[#5E3C2A]">
                            {formatInr(Number(variant.price))}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#68594E]">
                          {[variant.size, variant.stock > 0 ? `${variant.stock} available` : 'Out of stock']
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[#D4C3B0] bg-[#FBF9F5]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="cursor-pointer px-4 py-3 text-sm font-semibold text-[#2C241E]"
                >
                  &minus;
                </button>
                <span className="px-2 text-sm font-semibold text-[#2C241E]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))}
                  aria-label="Increase quantity"
                  className="cursor-pointer px-4 py-3 text-sm font-semibold text-[#2C241E]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={availableStock < 1}
                onClick={handleAddMultiple}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium transition-colors sm:flex-none ${
                  availableStock < 1
                    ? 'cursor-not-allowed bg-[#E8DED1] text-[#8A6246]'
                    : 'cursor-pointer bg-[#5E3C2A] text-[#FBF9F5] hover:bg-[#3E2A20]'
                }`}
              >
                {availableStock < 1 ? (
                  'Sold Out'
                ) : addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  'Add to Shopping Bag'
                )}
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-pressed={isWishlisted}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-medium transition-colors ${
                  isWishlisted
                    ? 'border-[#C98F6B] bg-[#FBF9F5] text-[#5E3C2A]'
                    : 'border-[#D4C3B0] bg-[#FBF9F5] text-[#2C241E] hover:bg-[#E8DED1]'
                }`}
              >
                <Heart
                  className={`h-4 w-4 text-[#C98F6B] ${isWishlisted ? 'fill-current' : ''}`}
                />
                <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
              </button>
            </div>

            {cartError && <p className="mt-3 text-xs font-medium text-red-700">{cartError}</p>}

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-4">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6246]" />
                <div>
                  <p className="text-xs font-semibold text-[#2C241E]">
                    Protected Delivery
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#68594E]">
                    Dispatched by {product.sellerName} with protective crating.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-4">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8A6246]" />
                <div>
                  <p className="text-xs font-semibold text-[#2C241E]">
                    Verified Craft Studio
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#68594E]">
                    Authentic materials inspected to Aangan standards.
                  </p>
                </div>
              </div>
            </div>

            <dl className="mt-6 divide-y divide-[#E3D8CB] rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] px-5">
              <div className="grid grid-cols-3 gap-4 py-3.5 text-sm">
                <dt className="font-medium text-[#8A6246]">Reference SKU</dt>
                <dd className="col-span-2 font-mono text-xs text-[#2C241E]">
                  {activeVariant?.sku || '—'}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-3.5 text-sm">
                <dt className="font-medium text-[#8A6246]">Dimensions / Size</dt>
                <dd className="col-span-2 text-[#2C241E]">{activeVariant?.size || 'Standard'}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-3.5 text-sm">
                <dt className="font-medium text-[#8A6246]">Finish / Shade</dt>
                <dd className="col-span-2 text-[#2C241E]">{activeVariant?.colour || 'Natural'}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-3.5 text-sm">
                <dt className="font-medium text-[#8A6246]">Craft Studio</dt>
                <dd className="col-span-2 text-[#2C241E]">{product.sellerName}</dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Verified Reviews */}
        <section className="mt-16 border-t border-[#E3D8CB] pt-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
            Client Impressions
          </p>
          <h2 className="mt-2 font-serif text-2xl font-semibold text-[#2C241E]">
            Verified Buyer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 text-sm text-[#68594E]">
              No reviews yet. Customers who purchase this piece can share feedback from My Account → Orders.
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {reviews.map((rev) => (
                <article
                  key={rev._id}
                  className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold text-[#2C241E]">{rev.authorName}</p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E8DED1] px-3 py-1 text-xs font-semibold text-[#5E3C2A]">
                      <Star className="h-3 w-3 fill-[#B7855A] text-[#B7855A]" />
                      {rev.rating}/5
                    </span>
                  </div>
                  {rev.comment && (
                    <p className="mt-3 text-sm leading-relaxed text-[#68594E]">{rev.comment}</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-[#E3D8CB] pt-14">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
                  Curated Pairings
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#2C241E] sm:text-3xl">
                  You May Also Like
                </h2>
              </div>
              <AppLink
                to="/shop"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5E3C2A] hover:text-[#3E2A20]"
              >
                <span>Shop All</span>
                <ArrowRight className="h-4 w-4" />
              </AppLink>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  isWishlisted={wishlistIds.includes(item.id)}
                  onToggleWishlist={toggleWishlist}
                  onAddToCart={(p) => addToCart(p, 1)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default ProductDetailPage
