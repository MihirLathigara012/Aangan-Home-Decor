import {
  HERO_DATA,
  HOMEPAGE_CATEGORY_IDS,
  HOMEPAGE_FEATURED_IDS,
  HOMEPAGE_THEME_IDS,
  INTERIOR_THEMES,
  PRODUCTS,
  ROOM_VISUALIZER_DATA,
  SERVICES,
  SHOP_CATEGORIES,
} from '../data/catalog'
import AppLink from '../Components/AppLink'
import ProductCard from '../Components/ProductCard'
import { ArrowRightIcon } from '../Components/Icons'

const PREVIEW_CATEGORIES = SHOP_CATEGORIES.filter((cat) =>
  HOMEPAGE_CATEGORY_IDS.includes(cat.id)
)
const PREVIEW_THEMES = INTERIOR_THEMES.filter((theme) =>
  HOMEPAGE_THEME_IDS.includes(theme.id)
)
const FEATURED_PRODUCTS = PRODUCTS.filter((product) =>
  HOMEPAGE_FEATURED_IDS.includes(product.id)
)

/**
 * Curated homepage overview introducing Aangan Home Decor and guiding users to dedicated pages.
 */
function Home({ wishlistIds, onToggleWishlist, onAddToCart }) {
  return (
    <main>
      {/* 1. Hero Section */}
      <section className="bg-[#F7F3EC] py-12 sm:py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-[#8A6246]">
              {HERO_DATA.eyebrow}
            </p>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-[#302923] sm:text-5xl xl:text-[56px]">
              {HERO_DATA.heading}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#68594E] sm:text-lg">
              {HERO_DATA.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <AppLink
                to="/themes"
                className="inline-flex items-center gap-2 rounded-full bg-[#6B4632] px-7 py-3.5 text-sm font-medium text-[#F7F3EC] transition-colors hover:bg-[#3E2A20]"
              >
                <span>Explore Interior Themes</span>
                <ArrowRightIcon />
              </AppLink>
              <AppLink
                to="/shop"
                className="inline-flex items-center rounded-full border border-[#D8C5B2] bg-[#FBF9F5] px-7 py-3.5 text-sm font-medium text-[#302923] transition-colors hover:border-[#8A6246] hover:bg-[#E8DED1]"
              >
                Shop Home Decor
              </AppLink>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[28px] border border-[#E3D8CB] bg-[#FBF9F5] p-2.5 shadow-[0_26px_54px_-22px_rgba(48,41,35,0.22)]">
              <img
                src={HERO_DATA.image}
                alt={HERO_DATA.imageAlt}
                className="aspect-[4/3] w-full rounded-[20px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Shop by Category Preview (4 of 6 categories) */}
      <section className="border-t border-[#E3D8CB] bg-[#F7F3EC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6246]">
                Shop by Category
              </p>
              <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#302923] sm:text-4xl">
                Discover Something for Every Corner
              </h2>
            </div>
            <AppLink
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B4632] transition-colors hover:text-[#3E2A20]"
            >
              <span>View All Categories</span>
              <ArrowRightIcon />
            </AppLink>
          </div>

          {/* Inline Category Quick Options */}
          <div className="mt-6 flex flex-wrap gap-2">
            {SHOP_CATEGORIES.map((category) => (
              <AppLink
                key={category.id}
                to={`/shop?category=${encodeURIComponent(category.name)}`}
                className="rounded-full border border-[#E3D8CB] bg-[#FBF9F5] px-4 py-1.5 text-xs font-medium text-[#302923] transition-colors hover:border-[#6B4632] hover:bg-[#E8DED1]"
              >
                {category.name}
              </AppLink>
            ))}
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PREVIEW_CATEGORIES.map((category) => (
              <AppLink
                key={category.id}
                to={`/shop?category=${encodeURIComponent(category.name)}`}
                className="group overflow-hidden rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] transition-all duration-300 hover:-translate-y-1 hover:border-[#D8C5B2] hover:shadow-[0_18px_36px_-18px_rgba(48,41,35,0.22)]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#E8DED1]">
                  <img
                    src={category.image}
                    alt={category.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 p-5">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#302923]">
                      {category.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#68594E]">
                      {category.subtitle}
                    </p>
                  </div>
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E3D8CB] bg-[#F7F3EC] text-[#6B4632] transition-colors group-hover:bg-[#6B4632] group-hover:text-[#FBF9F5]">
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </span>
                </div>
              </AppLink>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interior Themes Preview (3 featured themes) */}
      <section className="border-y border-[#E3D8CB] bg-[#E8DED1] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6246]">
                Interior Themes
              </p>
              <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#302923] sm:text-4xl">
                Find Inspiration for Your Space
              </h2>
            </div>
            <AppLink
              to="/themes"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B4632] transition-colors hover:text-[#3E2A20]"
            >
              <span>Explore All Themes</span>
              <ArrowRightIcon />
            </AppLink>
          </div>

          {/* Inline Theme Quick Options */}
          <div className="mt-6 flex flex-wrap gap-2">
            {INTERIOR_THEMES.map((theme) => (
              <AppLink
                key={theme.id}
                to={`/themes/${theme.id}`}
                className="rounded-full border border-[#D8C5B2] bg-[#FBF9F5] px-4 py-1.5 text-xs font-medium text-[#302923] transition-colors hover:border-[#6B4632] hover:bg-[#F7F3EC]"
              >
                {theme.name}
              </AppLink>
            ))}
          </div>

          <div className="mt-8 grid gap-7 md:grid-cols-3">
            {PREVIEW_THEMES.map((theme) => (
              <article
                key={theme.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#D8C5B2] bg-[#FBF9F5] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(48,41,35,0.22)]"
              >
                <AppLink
                  to={`/themes/${theme.id}`}
                  className="block aspect-[4/3] overflow-hidden bg-[#E8DED1]"
                >
                  <img
                    src={theme.image}
                    alt={theme.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </AppLink>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center gap-1.5">
                      {theme.palette.map((hex) => (
                        <span
                          key={hex}
                          className="h-3 w-3 rounded-full border border-[#D8C5B2]"
                          style={{ backgroundColor: hex }}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <h3 className="mt-3 font-serif text-xl font-semibold text-[#302923]">
                      <AppLink
                        to={`/themes/${theme.id}`}
                        className="transition-colors hover:text-[#6B4632]"
                      >
                        {theme.name}
                      </AppLink>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#68594E]">
                      {theme.description}
                    </p>
                  </div>

                  <AppLink
                    to={`/themes/${theme.id}`}
                    className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#6B4632] transition-colors hover:text-[#3E2A20]"
                  >
                    <span>Explore Theme</span>
                    <ArrowRightIcon />
                  </AppLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Products Preview (4 selected pieces) */}
      <section className="bg-[#F7F3EC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6246]">
                Featured Pieces
              </p>
              <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#302923] sm:text-4xl">
                Pieces That Make a Home
              </h2>
            </div>

            <AppLink
              to="/shop"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B4632] transition-colors hover:text-[#3E2A20]"
            >
              <span>View All Products</span>
              <ArrowRightIcon />
            </AppLink>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_PRODUCTS.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Our Services Preview */}
      <section className="border-y border-[#E3D8CB] bg-[#E8DED1] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#8A6246]">
                Our Services
              </p>
              <h2 className="mt-2.5 font-serif text-3xl font-semibold tracking-tight text-[#302923] sm:text-4xl">
                More Than Decor. A Complete Design Experience.
              </h2>
            </div>
            <AppLink
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6B4632] transition-colors hover:text-[#3E2A20]"
            >
              <span>Explore All Services</span>
              <ArrowRightIcon />
            </AppLink>
          </div>

          <div className="mt-10 grid gap-7 md:grid-cols-3">
            {SERVICES.map((service) => (
              <article
                key={service.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#D8C5B2] bg-[#FBF9F5] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_-18px_rgba(48,41,35,0.22)]"
              >
                <AppLink
                  to={`/services/${service.id}`}
                  className="block aspect-[4/3] overflow-hidden bg-[#E8DED1]"
                >
                  <img
                    src={service.image}
                    alt={service.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </AppLink>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <h3 className="font-serif text-xl font-semibold leading-snug text-[#302923]">
                      <AppLink
                        to={`/services/${service.id}`}
                        className="transition-colors hover:text-[#6B4632]"
                      >
                        {service.title}
                      </AppLink>
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#68594E]">
                      {service.shortDesc}
                    </p>
                  </div>
                  <AppLink
                    to={`/services/${service.id}`}
                    className="mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#6B4632] transition-colors hover:text-[#3E2A20]"
                  >
                    <span>Learn More</span>
                    <ArrowRightIcon />
                  </AppLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Room Visualizer Promotion */}
      <section className="bg-[#F7F3EC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 overflow-hidden rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center rounded-full border border-[#D8C5B2] bg-[#F7F3EC] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                {ROOM_VISUALIZER_DATA.eyebrow}
              </span>
              <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight text-[#302923] sm:text-4xl">
                {ROOM_VISUALIZER_DATA.heading}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#68594E]">
                {ROOM_VISUALIZER_DATA.description}
              </p>

              <AppLink
                to="/visualizer"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#6B4632] px-7 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
              >
                <span>Explore Room Visualizer</span>
                <ArrowRightIcon />
              </AppLink>
            </div>

            <div className="lg:col-span-7">
              <AppLink
                to="/visualizer"
                className="block overflow-hidden rounded-2xl border border-[#E3D8CB]"
              >
                <img
                  src={ROOM_VISUALIZER_DATA.image}
                  alt={ROOM_VISUALIZER_DATA.imageAlt}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              </AppLink>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Final Promotional CTA */}
      <section className="bg-[#F7F3EC] pb-16 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#D8C5B2] bg-[#E8DED1] px-6 py-14 text-center sm:px-12 sm:py-16">
            <h2 className="mx-auto max-w-2xl font-serif text-3xl font-semibold leading-tight tracking-tight text-[#302923] sm:text-5xl">
              Let&apos;s Make Your House Feel Like Home.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#68594E] sm:text-lg">
              Discover beautiful ideas, find matching products and create spaces
              that reflect your style.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <AppLink
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#6B4632] px-8 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
              >
                <span>Start Exploring</span>
                <ArrowRightIcon />
              </AppLink>
              <AppLink
                to="/contact?subject=consultation"
                className="inline-flex items-center rounded-full border border-[#8A6246]/40 bg-[#FBF9F5] px-8 py-3.5 text-sm font-medium text-[#302923] transition-colors hover:bg-[#F7F3EC]"
              >
                Book a Consultation
              </AppLink>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Home
