import { useState } from 'react'
import { useStore } from '../context/useStore'
import { navigate } from '../utils/routeUtils'
import PageHeader from '../Components/PageHeader'
import ProductCard from '../Components/ProductCard'
import { EmptyState } from '../Components/ui/Primitives'
import { Search, SlidersHorizontal } from 'lucide-react'

/**
 * Editorial customer catalogue and category browser (/shop).
 */
function ShopPage({ query }) {
  const {
    categories,
    products,
    catalogLoading,
    catalogError,
    wishlistIds,
    toggleWishlist,
    addToCart,
    refreshCatalog,
  } = useStore()

  const activeCategory = query.get('category') || 'All'
  const initialSearch = query.get('q') || ''
  const [searchTerm, setSearchTerm] = useState(initialSearch)
  const [sortBy, setSortBy] = useState('featured')
  const [inStockOnly, setInStockOnly] = useState(false)

  const allCategoryNames = ['All', ...categories.map((c) => c.name)]

  const selectCategory = (categoryName) => {
    const params = new URLSearchParams()
    if (categoryName !== 'All') params.set('category', categoryName)
    if (searchTerm.trim()) params.set('q', searchTerm.trim())
    const suffix = params.toString() ? `?${params.toString()}` : ''
    navigate(`/shop${suffix}`)
  }

  const normalizedSearch = searchTerm.trim().toLowerCase()
  const filteredProducts = products
    .filter((product) => {
      const matchesCategory =
        activeCategory === 'All' || product.categoryName === activeCategory
      const matchesStock =
        !inStockOnly ||
        Number(product.totalStock ?? product.defaultVariant?.stock ?? 0) > 0
      const matchesQuery =
        !normalizedSearch ||
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.categoryName.toLowerCase().includes(normalizedSearch) ||
        product.description.toLowerCase().includes(normalizedSearch) ||
        product.sellerName.toLowerCase().includes(normalizedSearch)
      return matchesCategory && matchesStock && matchesQuery
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price
      if (sortBy === 'price-desc') return b.price - a.price
      return 0
    })

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Curated Collection"
        title="Shop Aangan Home Decor"
        description="Handcrafted solid timber furniture, mineral limewash paints, botanical wallpapers, woven lighting, and timeless accents."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Shop' }]}
      />

      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-6">
            {categories.map((category) => {
              const isSelected = activeCategory === category.name
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => selectCategory(isSelected ? 'All' : category.name)}
                  className={`group flex cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition-all lg:flex-col lg:items-stretch lg:p-3 ${
                    isSelected
                      ? 'border-[#5E3C2A] bg-[#E8DED1] shadow-xs'
                      : 'border-[#E3D8CB] bg-[#FBF9F5] hover:border-[#B7855A]'
                  }`}
                >
                  <img
                    src={category.image}
                    alt={category.alt}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover lg:aspect-[4/3] lg:h-auto lg:w-full"
                  />
                  <div className="min-w-0">
                    <p className="font-serif text-sm font-semibold text-[#2C241E]">
                      {category.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#68594E]">
                      {category.productCount} piece{category.productCount === 1 ? '' : 's'}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {catalogError ? (
          <EmptyState
            icon={SlidersHorizontal}
            title="Collection temporarily unavailable"
            description={catalogError}
            action={
              <button
                type="button"
                onClick={refreshCatalog}
                className="cursor-pointer rounded-full bg-[#5E3C2A] px-6 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                Retry Loading
              </button>
            }
          />
        ) : catalogLoading && products.length === 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5]"
              />
            ))}
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-4 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                {allCategoryNames.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => selectCategory(cat)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                      activeCategory === cat
                        ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                        : 'border border-[#E3D8CB] bg-[#F7F3EC] text-[#68594E] hover:text-[#2C241E]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setInStockOnly((v) => !v)}
                  className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    inStockOnly
                      ? 'border-[#5E3C2A] bg-[#E8DED1] text-[#5E3C2A]'
                      : 'border-[#E3D8CB] bg-[#F7F3EC] text-[#68594E] hover:text-[#2C241E]'
                  }`}
                >
                  In Stock Only
                </button>

                <div className="relative flex-1 sm:w-52">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8A6246]" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Filter pieces or studios..."
                    className="w-full rounded-full border border-[#E3D8CB] bg-[#F7F3EC] py-2 pl-9 pr-4 text-xs text-[#2C241E] placeholder:text-[#8A6246]/70 focus:border-[#5E3C2A] focus:outline-none"
                  />
                </div>

                <div
                  role="group"
                  aria-label="Sort products"
                  className="flex items-center gap-1 rounded-full border border-[#E3D8CB] bg-[#F7F3EC] p-1"
                >
                  {[
                    { id: 'featured', label: 'Featured' },
                    { id: 'price-asc', label: 'Low–High' },
                    { id: 'price-desc', label: 'High–Low' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortBy(opt.id)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                        sortBy === opt.id
                          ? 'bg-[#5E3C2A] text-[#FBF9F5]'
                          : 'text-[#68594E] hover:text-[#2C241E]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <p className="mt-6 text-xs font-medium text-[#68594E]">
              Showing {filteredProducts.length} of {products.length} piece
              {products.length === 1 ? '' : 's'}
              {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
            </p>

            {filteredProducts.length === 0 ? (
              <div className="mt-8">
                <EmptyState
                  icon={Search}
                  title="No matching pieces found"
                  description="Reset your category or search filters to explore our full curated collection."
                  action={
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm('')
                        setInStockOnly(false)
                        navigate('/shop')
                      }}
                      className="cursor-pointer rounded-full bg-[#5E3C2A] px-6 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                    >
                      View All Pieces
                    </button>
                  }
                />
              </div>
            ) : (
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={toggleWishlist}
                    onAddToCart={(p) => addToCart(p, 1)}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}

export default ShopPage
