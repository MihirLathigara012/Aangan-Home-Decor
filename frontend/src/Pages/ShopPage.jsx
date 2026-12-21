import { useState } from 'react'
import { PRODUCTS, SHOP_CATEGORIES } from '../data/catalog'
import { navigate } from '../utils/routeUtils'
import PageHeader from '../Components/PageHeader'
import ProductCard from '../Components/ProductCard'
import { SearchIcon } from '../Components/Icons'

const ALL_CATEGORIES = ['All', ...SHOP_CATEGORIES.map((c) => c.name)]

/**
 * Complete product catalogue and all six decor categories (/shop).
 */
function ShopPage({ query, wishlistIds, onToggleWishlist, onAddToCart }) {
  const activeCategory = query.get('category') || 'All'
  const initialSearch = query.get('q') || ''
  const [searchTerm, setSearchTerm] = useState(initialSearch)
  const [sortBy, setSortBy] = useState('featured')

  const selectCategory = (categoryName) => {
    const params = new URLSearchParams()
    if (categoryName !== 'All') params.set('category', categoryName)
    if (searchTerm.trim()) params.set('q', searchTerm.trim())
    const suffix = params.toString() ? `?${params.toString()}` : ''
    navigate(`/shop${suffix}`)
  }

  const normalizedSearch = searchTerm.trim().toLowerCase()
  const filteredProducts = PRODUCTS.filter((product) => {
    const matchesCategory =
      activeCategory === 'All' || product.category === activeCategory
    const matchesQuery =
      !normalizedSearch ||
      product.name.toLowerCase().includes(normalizedSearch) ||
      product.category.toLowerCase().includes(normalizedSearch) ||
      product.material.toLowerCase().includes(normalizedSearch)
    return matchesCategory && matchesQuery
  }).sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price
    if (sortBy === 'price-desc') return b.price - a.price
    return 0
  })

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Complete Catalogue"
        title="Shop Aangan Home Decor"
        description="Browse all six home decor categories—from breathable mineral wall finishes and botanical wallpapers to solid walnut furniture and woven textiles."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Shop' }]}
      />

      {/* All 6 Categories Strip */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {SHOP_CATEGORIES.map((category) => {
            const isSelected = activeCategory === category.name
            return (
              <button
                key={category.id}
                type="button"
                onClick={() =>
                  selectCategory(isSelected ? 'All' : category.name)
                }
                className={`group flex cursor-pointer items-center gap-3 rounded-2xl border p-2.5 text-left transition-all lg:flex-col lg:items-stretch lg:p-3 ${
                  isSelected
                    ? 'border-[#6B4632] bg-[#E8DED1]'
                    : 'border-[#E3D8CB] bg-[#FBF9F5] hover:border-[#B7855A]'
                }`}
              >
                <img
                  src={category.image}
                  alt={category.alt}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover lg:aspect-[4/3] lg:h-auto lg:w-full"
                />
                <div className="min-w-0">
                  <p className="font-serif text-sm font-semibold text-[#302923]">
                    {category.name}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] text-[#68594E]">
                    {category.subtitle}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      {/* Filter Bar & Full Product Grid */}
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => selectCategory(cat)}
                className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  activeCategory === cat
                    ? 'bg-[#6B4632] text-[#FBF9F5]'
                    : 'border border-[#E3D8CB] bg-[#F7F3EC] text-[#68594E] hover:text-[#302923]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-52">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A6246]" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Filter pieces..."
                className="w-full rounded-full border border-[#E3D8CB] bg-[#F7F3EC] py-2 pl-9 pr-4 text-xs text-[#302923] placeholder:text-[#8A6246]/70 focus:border-[#6B4632] focus:outline-none"
              />
            </div>

            <div
              role="group"
              aria-label="Sort products"
              className="flex items-center gap-1.5 rounded-full border border-[#E3D8CB] bg-[#F7F3EC] p-1"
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
                      ? 'bg-[#6B4632] text-[#FBF9F5]'
                      : 'text-[#68594E] hover:text-[#302923]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 text-xs text-[#68594E]">
          Showing {filteredProducts.length} of {PRODUCTS.length} pieces
          {activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
        </p>

        {filteredProducts.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-12 text-center">
            <p className="font-serif text-2xl text-[#302923]">
              No matching pieces found
            </p>
            <p className="mt-2 text-sm text-[#68594E]">
              Reset your filters to explore the entire Aangan catalogue.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('')
                navigate('/shop')
              }}
              className="mt-5 cursor-pointer rounded-full bg-[#6B4632] px-6 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
            >
              View All Products
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default ShopPage
