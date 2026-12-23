import { INTERIOR_THEMES } from '../data/catalog'
import { useStore } from '../context/useStore'
import AppLink from '../Components/AppLink'
import PageHeader from '../Components/PageHeader'
import ProductCard from '../Components/ProductCard'
import { ArrowRightIcon } from '../Components/Icons'

/**
 * Curated interior themes index page (/themes).
 */
export function ThemesPage() {
  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Curated Inspiration"
        title="Interior Themes by Aangan"
        description="Explore all signature interior moods—each thoughtfully paired with warm earthy palettes, natural materials, and coordinated decor pieces."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Interior Themes' }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          {INTERIOR_THEMES.map((theme) => (
            <article
              key={theme.id}
              className="flex flex-col overflow-hidden rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_-20px_rgba(48,41,35,0.22)]"
            >
              <AppLink
                to={`/themes/${theme.id}`}
                className="block aspect-[16/10] overflow-hidden bg-[#E8DED1]"
              >
                <img
                  src={theme.image}
                  alt={theme.alt}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
              </AppLink>

              <div className="flex flex-1 flex-col justify-between p-7">
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                      {theme.tagline}
                    </p>
                    <div className="flex items-center gap-1.5">
                      {theme.palette.map((hex) => (
                        <span
                          key={hex}
                          className="h-3.5 w-3.5 rounded-full border border-[#D8C5B2]"
                          style={{ backgroundColor: hex }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>
                  <h2 className="mt-2 font-serif text-2xl font-semibold text-[#302923] sm:text-3xl">
                    <AppLink
                      to={`/themes/${theme.id}`}
                      className="transition-colors hover:text-[#6B4632]"
                    >
                      {theme.name}
                    </AppLink>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#68594E] sm:text-base">
                    {theme.story}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {theme.materials.map((mat) => (
                      <span
                        key={mat}
                        className="rounded-full border border-[#E3D8CB] bg-[#F7F3EC] px-3 py-1 text-xs text-[#302923]"
                      >
                        {mat}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <AppLink
                    to={`/themes/${theme.id}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#6B4632] px-6 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
                  >
                    <span>Explore {theme.name}</span>
                    <ArrowRightIcon />
                  </AppLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

/**
 * Detailed interior theme page matched dynamically to live MongoDB products (/themes/:id).
 */
export function ThemeDetailPage({ themeId }) {
  const { products, wishlistIds, toggleWishlist, addToCart } = useStore()
  const theme = INTERIOR_THEMES.find((item) => item.id === themeId) || INTERIOR_THEMES[0]

  const keywords = theme.materials
    .join(' ')
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 3)

  const coordinatedProducts = products
    .filter((p) =>
      keywords.some((kw) => `${p.name} ${p.description} ${p.categoryName}`.toLowerCase().includes(kw))
    )
    .slice(0, 6)

  const fallbackProducts = coordinatedProducts.length ? coordinatedProducts : products.slice(0, 3)

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Interior Theme Guide"
        title={theme.name}
        description={theme.story}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Interior Themes', to: '/themes' },
          { label: theme.name },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-3">
              <img
                src={theme.image}
                alt={theme.alt}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                Theme Palette
              </p>
              <div className="mt-4 grid grid-cols-4 gap-3">
                {theme.palette.map((hex) => (
                  <div key={hex} className="text-center">
                    <span
                      className="block h-12 w-full rounded-xl border border-[#D8C5B2]"
                      style={{ backgroundColor: hex }}
                    />
                    <span className="mt-1.5 block text-[11px] text-[#68594E]">{hex}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                Signature Materials
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {theme.materials.map((mat) => (
                  <span
                    key={mat}
                    className="rounded-full border border-[#E3D8CB] bg-[#F7F3EC] px-3.5 py-1.5 text-xs font-medium text-[#302923]"
                  >
                    {mat}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                Styling Notes
              </p>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#68594E]">
                {theme.tips.map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B7855A]" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-[#E3D8CB] pt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
                Shop This Look
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#302923] sm:text-3xl">
                Coordinated Pieces for {theme.name}
              </h2>
            </div>
            <AppLink
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B4632] hover:text-[#3E2A20]"
            >
              <span>Browse Full Shop</span>
              <ArrowRightIcon />
            </AppLink>
          </div>

          {fallbackProducts.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {fallbackProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={toggleWishlist}
                  onAddToCart={(p) => addToCart(p, 1)}
                />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-8 text-center">
              <p className="text-sm text-[#68594E]">
                Connect the backend server to load coordinated {theme.name} pieces.
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
