import { useEffect, useState } from 'react'
import { PRODUCTS, SHOP_CATEGORIES, formatInr } from '../data/catalog'
import { navigate } from '../utils/routeUtils'
import AppLink from './AppLink'
import { CloseIcon, SearchIcon } from './Icons'

/**
 * Search overlay navigating directly to dedicated /product/:id and /shop routes.
 */
function SearchModal({ isOpen, onClose, onAddToCart }) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!isOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const normalized = query.trim().toLowerCase()
  const matchingCategories = SHOP_CATEGORIES.filter((cat) =>
    cat.name.toLowerCase().includes(normalized)
  )
  const matchingProducts = PRODUCTS.filter(
    (product) =>
      product.name.toLowerCase().includes(normalized) ||
      product.category.toLowerCase().includes(normalized)
  ).slice(0, 6)

  const handleSubmit = (event) => {
    event.preventDefault()
    onClose()
    const trimmed = query.trim()
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#302923]/45 px-4 pt-20 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Search Aangan Home Decor"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-b border-[#E3D8CB] pb-4"
        >
          <SearchIcon className="h-5 w-5 text-[#8A6246]" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search lighting, furniture, wallpapers, ceramics..."
            className="w-full bg-transparent text-base text-[#302923] placeholder:text-[#8A6246]/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#68594E] hover:bg-[#E8DED1]"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </form>

        <div className="mt-5 max-h-[60vh] space-y-6 overflow-y-auto pr-1">
          {matchingCategories.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                Categories
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {matchingCategories.map((cat) => (
                  <AppLink
                    key={cat.id}
                    to={`/shop?category=${encodeURIComponent(cat.name)}`}
                    onClick={onClose}
                    className="rounded-full border border-[#E3D8CB] bg-[#F7F3EC] px-4 py-1.5 text-sm text-[#302923] transition-colors hover:border-[#B7855A] hover:bg-[#E8DED1]"
                  >
                    {cat.name}
                  </AppLink>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                Products
              </p>
              <AppLink
                to={query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : '/shop'}
                onClick={onClose}
                className="text-xs font-semibold text-[#6B4632] underline underline-offset-4 hover:text-[#3E2A20]"
              >
                View all in Shop
              </AppLink>
            </div>

            {matchingProducts.length === 0 ? (
              <p className="mt-3 text-sm text-[#68594E]">
                No pieces matched &ldquo;{query}&rdquo;. Try walnut, lamp,
                ceramic, or wallpaper.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[#E3D8CB]">
                {matchingProducts.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <AppLink
                      to={`/product/${product.id}`}
                      onClick={onClose}
                      className="flex items-center gap-3.5 group"
                    >
                      <img
                        src={product.image}
                        alt={product.alt}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-serif text-base font-medium text-[#302923] group-hover:text-[#6B4632]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#68594E]">
                          {product.category} &middot; {formatInr(product.price)}
                        </p>
                      </div>
                    </AppLink>
                    <button
                      type="button"
                      onClick={() => onAddToCart(product)}
                      className="shrink-0 cursor-pointer rounded-full bg-[#6B4632] px-4 py-1.5 text-xs font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
                    >
                      Add to Cart
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default SearchModal
