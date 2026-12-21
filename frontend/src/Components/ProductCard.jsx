import { useState } from 'react'
import { formatInr } from '../data/catalog'
import AppLink from './AppLink'
import { HeartIcon } from './Icons'

/**
 * Reusable editorial product card navigating to /product/:id with cart & wishlist actions.
 */
function ProductCard({ product, isWishlisted, onToggleWishlist, onAddToCart }) {
  const [justAdded, setJustAdded] = useState(false)

  const handleAdd = () => {
    onAddToCart(product)
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1200)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] transition-all duration-300 hover:border-[#D8C5B2] hover:shadow-[0_18px_36px_-18px_rgba(48,41,35,0.2)]">
      <div className="relative aspect-square overflow-hidden bg-[#E8DED1]">
        <AppLink to={`/product/${product.id}`} className="block h-full w-full">
          <img
            src={product.image}
            alt={product.alt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </AppLink>

        {product.badge && (
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-[#3E2A20]/90 px-3 py-1 text-[11px] font-medium text-[#F7F3EC]">
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-pressed={isWishlisted}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute right-3 top-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors ${
            isWishlisted
              ? 'border-[#C98F6B] bg-[#FBF9F5] text-[#C98F6B]'
              : 'border-[#E3D8CB] bg-[#FBF9F5]/90 text-[#68594E] hover:text-[#302923]'
          }`}
        >
          <HeartIcon filled={isWishlisted} className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A6246]">
            {product.category}
          </p>
          <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-[#302923]">
            <AppLink
              to={`/product/${product.id}`}
              className="transition-colors hover:text-[#6B4632]"
            >
              {product.name}
            </AppLink>
          </h3>
        </div>

        <div className="mt-4">
          <div className="flex items-baseline gap-2.5">
            <span className="text-base font-semibold text-[#302923]">
              {formatInr(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-[#8A6246] line-through">
                {formatInr(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`mt-4 w-full cursor-pointer rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
              justAdded
                ? 'bg-[#3E2A20] text-[#F7F3EC]'
                : 'bg-[#6B4632] text-[#FBF9F5] hover:bg-[#3E2A20]'
            }`}
          >
            {justAdded ? 'Added to Cart' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
