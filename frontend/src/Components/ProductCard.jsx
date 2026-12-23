import { useState } from 'react'
import { formatInr } from '../data/catalog'
import AppLink from './AppLink'
import { Check, Heart, Plus, Star } from 'lucide-react'

/**
 * Editorial luxury product card with secondary image hover preview,
 * tactile variant cues, stock badge, and clean vendor attribution.
 */
function ProductCard({ product, isWishlisted, onToggleWishlist, onAddToCart }) {
  const [justAdded, setJustAdded] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const totalStock = Number(product.totalStock ?? product.defaultVariant?.stock ?? 1)
  const outOfStock = totalStock <= 0
  const lowStock = totalStock > 0 && totalStock <= 5

  const primaryImg = product.primaryImage || product.image
  const secondaryImg = product.images?.[1]?.resolvedUrl || null

  const handleAdd = async () => {
    if (outOfStock) return
    setErrorMsg('')
    try {
      await onAddToCart(product)
      setJustAdded(true)
      window.setTimeout(() => setJustAdded(false), 1400)
    } catch (err) {
      setErrorMsg(err.message || 'Could not add to bag')
    }
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#D4C3B0] hover:shadow-[0_22px_40px_-22px_rgba(44,36,30,0.22)]">
      <div className="relative aspect-[4/4.2] overflow-hidden bg-[#E8DED1]">
        <AppLink to={`/product/${product.id}`} className="block h-full w-full">
          <img
            src={primaryImg}
            alt={product.alt || product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-all duration-700 ${
              secondaryImg
                ? 'group-hover:scale-105 group-hover:opacity-0'
                : 'group-hover:scale-105'
            }`}
          />
          {secondaryImg && (
            <img
              src={secondaryImg}
              alt=""
              loading="lazy"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition-all duration-700 group-hover:scale-100 group-hover:opacity-100"
            />
          )}
        </AppLink>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {outOfStock ? (
            <span className="rounded-full bg-[#2C241E]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#F7F3EC] backdrop-blur-xs">
              Sold Out
            </span>
          ) : lowStock ? (
            <span className="rounded-full bg-[#B7855A]/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#2C241E] backdrop-blur-xs">
              Only {totalStock} Left
            </span>
          ) : (
            product.variants?.length > 1 && (
              <span className="rounded-full bg-[#FBF9F5]/90 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#5E3C2A] backdrop-blur-xs">
                {product.variants.length} Finishes
              </span>
            )
          )}
        </div>

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-pressed={isWishlisted}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          className={`absolute right-3 top-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-xs transition-all ${
            isWishlisted
              ? 'border-[#C98F6B] bg-[#FBF9F5] text-[#C98F6B] shadow-xs'
              : 'border-[#E3D8CB]/80 bg-[#FBF9F5]/85 text-[#68594E] hover:bg-[#FBF9F5] hover:text-[#2C241E]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A6246]">
              {product.categoryName || product.category}
            </p>
            {product.reviewCount > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-[#5E3C2A]">
                <Star className="h-3 w-3 fill-[#B7855A] text-[#B7855A]" />
                {product.ratingAvg}
              </span>
            )}
          </div>
          <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-[#2C241E]">
            <AppLink
              to={`/product/${product.id}`}
              className="transition-colors hover:text-[#5E3C2A]"
            >
              {product.name}
            </AppLink>
          </h3>
          {product.sellerName && (
            <p className="mt-1 text-xs text-[#68594E]">by {product.sellerName}</p>
          )}
        </div>

        <div className="mt-4 border-t border-[#E3D8CB]/80 pt-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-serif text-lg font-semibold text-[#2C241E]">
              {formatInr(product.price)}
            </span>
            {product.defaultVariant?.size && (
              <span className="truncate text-[11px] text-[#8A6246]">
                {product.defaultVariant.size}
              </span>
            )}
          </div>

          {errorMsg && <p className="mt-2 text-xs text-red-700">{errorMsg}</p>}

          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className={`mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold tracking-wide transition-colors ${
              outOfStock
                ? 'cursor-not-allowed bg-[#E8DED1] text-[#8A6246]'
                : justAdded
                  ? 'cursor-pointer bg-[#3E2A20] text-[#F7F3EC]'
                  : 'cursor-pointer bg-[#5E3C2A] text-[#FBF9F5] hover:bg-[#3E2A20]'
            }`}
          >
            {outOfStock ? (
              'Out of Stock'
            ) : justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Added to Bag</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Add to Bag</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}

export default ProductCard
