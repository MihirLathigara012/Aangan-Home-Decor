import { useState } from 'react'
import { INTERIOR_THEMES, PRODUCTS, formatInr } from '../data/catalog'
import AppLink from '../Components/AppLink'
import ProductCard from '../Components/ProductCard'
import { ArrowRightIcon, HeartIcon } from '../Components/Icons'

/**
 * Full product details page (/product/:id).
 */
function ProductDetailPage({
  productId,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1)
  const [addedFeedback, setAddedFeedback] = useState(false)

  const product = PRODUCTS.find((item) => item.id === productId) || PRODUCTS[0]
  const theme = INTERIOR_THEMES.find((t) => t.id === product.themeId)
  const isWishlisted = wishlistIds.includes(product.id)

  const relatedProducts = PRODUCTS.filter(
    (item) => item.id !== product.id && item.category === product.category
  )
    .concat(
      PRODUCTS.filter(
        (item) => item.id !== product.id && item.category !== product.category
      )
    )
    .slice(0, 4)

  const handleAddMultiple = () => {
    onAddToCart(product, quantity)
    setAddedFeedback(true)
    window.setTimeout(() => setAddedFeedback(false), 1400)
  }

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-[#68594E]"
        >
          <AppLink to="/" className="hover:text-[#302923]">
            Home
          </AppLink>
          <span>/</span>
          <AppLink to="/shop" className="hover:text-[#302923]">
            Shop
          </AppLink>
          <span>/</span>
          <AppLink
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:text-[#302923]"
          >
            {product.category}
          </AppLink>
          <span>/</span>
          <span className="font-medium text-[#302923]">{product.name}</span>
        </nav>

        {/* Product Hero Split */}
        <section className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-3">
              <img
                src={product.image}
                alt={product.alt}
                className="aspect-square w-full rounded-2xl object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
                {product.category}
              </span>
              {product.badge && (
                <span className="rounded-full bg-[#3E2A20] px-3 py-0.5 text-[11px] font-medium text-[#F7F3EC]">
                  {product.badge}
                </span>
              )}
            </div>

            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#302923] sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-serif text-3xl font-semibold text-[#3E2A20]">
                {formatInr(product.price)}
              </span>
              {product.originalPrice && (
                <span className="text-base text-[#8A6246] line-through">
                  {formatInr(product.originalPrice)}
                </span>
              )}
              <span className="text-xs text-[#68594E]">Incl. taxes</span>
            </div>

            <p className="mt-5 text-base leading-relaxed text-[#68594E]">
              {product.description}
            </p>

            {/* Quantity & Actions */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <div className="inline-flex items-center rounded-full border border-[#D8C5B2] bg-[#FBF9F5]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="cursor-pointer px-4 py-3 text-sm font-semibold text-[#302923]"
                >
                  &minus;
                </button>
                <span className="px-2 text-sm font-semibold text-[#302923]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="cursor-pointer px-4 py-3 text-sm font-semibold text-[#302923]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddMultiple}
                className="flex-1 cursor-pointer rounded-full bg-[#6B4632] px-7 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20] sm:flex-none"
              >
                {addedFeedback ? 'Added to Cart' : 'Add to Cart'}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-pressed={isWishlisted}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-medium transition-colors ${
                  isWishlisted
                    ? 'border-[#C98F6B] bg-[#FBF9F5] text-[#6B4632]'
                    : 'border-[#D8C5B2] bg-[#FBF9F5] text-[#302923] hover:bg-[#E8DED1]'
                }`}
              >
                <HeartIcon filled={isWishlisted} className="h-4 w-4 text-[#C98F6B]" />
                <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
              </button>
            </div>

            {/* Specifications Table */}
            <dl className="mt-8 divide-y divide-[#E3D8CB] rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] px-5">
              <div className="grid grid-cols-3 gap-4 py-3.5 text-sm">
                <dt className="font-medium text-[#8A6246]">Material</dt>
                <dd className="col-span-2 text-[#302923]">{product.material}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-3.5 text-sm">
                <dt className="font-medium text-[#8A6246]">Dimensions</dt>
                <dd className="col-span-2 text-[#302923]">
                  {product.dimensions}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-3.5 text-sm">
                <dt className="font-medium text-[#8A6246]">Finish</dt>
                <dd className="col-span-2 text-[#302923]">{product.finish}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-3.5 text-sm">
                <dt className="font-medium text-[#8A6246]">Care</dt>
                <dd className="col-span-2 text-[#68594E]">{product.care}</dd>
              </div>
            </dl>

            {theme && (
              <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-[#E3D8CB] bg-[#E8DED1]/70 p-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8A6246]">
                    Pairs Well With Theme
                  </p>
                  <p className="mt-0.5 font-serif text-lg font-semibold text-[#302923]">
                    {theme.name}
                  </p>
                </div>
                <AppLink
                  to={`/themes/${theme.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B4632] hover:text-[#3E2A20]"
                >
                  <span>Explore Theme</span>
                  <ArrowRightIcon />
                </AppLink>
              </div>
            )}
          </div>
        </section>

        {/* Related Products */}
        <section className="mt-20 border-t border-[#E3D8CB] pt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
                Curated Pairings
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#302923] sm:text-3xl">
                You May Also Like
              </h2>
            </div>
            <AppLink
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B4632] hover:text-[#3E2A20]"
            >
              <span>Shop All</span>
              <ArrowRightIcon />
            </AppLink>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                isWishlisted={wishlistIds.includes(item.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={(p) => onAddToCart(p, 1)}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  )
}

export default ProductDetailPage
