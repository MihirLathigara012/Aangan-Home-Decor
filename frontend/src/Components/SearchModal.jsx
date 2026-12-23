import { useEffect, useState } from 'react'
import { formatInr } from '../data/catalog'
import { useStore } from '../context/useStore'
import { navigate } from '../utils/routeUtils'
import AppLink from './AppLink'
import { Search, X } from 'lucide-react'

/**
 * Spotlight search modal querying approved products and categories.
 */
function SearchModal({ isOpen, onClose }) {
  const { categories, products, addToCart } = useStore()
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
  const matchingCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(normalized)
  )
  const matchingProducts = products
    .filter(
      (product) =>
        product.name.toLowerCase().includes(normalized) ||
        product.categoryName.toLowerCase().includes(normalized) ||
        product.sellerName.toLowerCase().includes(normalized)
    )
    .slice(0, 6)

  const handleSubmit = (event) => {
    event.preventDefault()
    onClose()
    const trimmed = query.trim()
    navigate(trimmed ? `/shop?q=${encodeURIComponent(trimmed)}` : '/shop')
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#2C241E]/50 px-4 pt-20 backdrop-blur-xs"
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
          <Search className="h-5 w-5 text-[#8A6246]" />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search walnut furniture, limewash paints, brass lamps..."
            className="w-full bg-transparent text-base text-[#2C241E] placeholder:text-[#8A6246]/70 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#68594E] hover:bg-[#E8DED1]"
          >
            <X className="h-5 w-5" />
          </button>
        </form>

        <div className="mt-5 max-h-[60vh] space-y-6 overflow-y-auto pr-1">
          {matchingCategories.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                Categories
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {matchingCategories.map((cat) => (
                  <AppLink
                    key={cat.id}
                    to={`/shop?category=${encodeURIComponent(cat.name)}`}
                    onClick={onClose}
                    className="rounded-full border border-[#E3D8CB] bg-[#F7F3EC] px-4 py-1.5 text-xs font-medium text-[#2C241E] transition-colors hover:border-[#B7855A] hover:bg-[#E8DED1]"
                  >
                    {cat.name}
                  </AppLink>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                Curated Pieces
              </p>
              <AppLink
                to={query.trim() ? `/shop?q=${encodeURIComponent(query.trim())}` : '/shop'}
                onClick={onClose}
                className="text-xs font-semibold text-[#5E3C2A] underline underline-offset-4 hover:text-[#3E2A20]"
              >
                Browse full catalogue
              </AppLink>
            </div>

            {matchingProducts.length === 0 ? (
              <p className="mt-3 text-sm text-[#68594E]">
                {products.length === 0
                  ? 'No pieces available right now.'
                  : `No pieces matched "${query}".`}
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
                      className="group flex items-center gap-3.5"
                    >
                      <img
                        src={product.primaryImage || product.image}
                        alt={product.name}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-serif text-base font-medium text-[#2C241E] group-hover:text-[#5E3C2A]">
                          {product.name}
                        </p>
                        <p className="text-xs text-[#68594E]">
                          {product.categoryName} &middot; {formatInr(product.price)}
                        </p>
                      </div>
                    </AppLink>
                    <button
                      type="button"
                      onClick={() => addToCart(product, 1)}
                      className="shrink-0 cursor-pointer rounded-full bg-[#5E3C2A] px-4 py-1.5 text-xs font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
                    >
                      Add to Bag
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
