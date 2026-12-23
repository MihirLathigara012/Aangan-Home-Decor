import {
  HERO_DATA,
  HOMEPAGE_THEME_IDS,
  INTERIOR_THEMES,
  ROOM_VISUALIZER_DATA,
  SERVICES,
} from '../data/catalog'
import { useStore } from '../context/useStore'
import AppLink from '../Components/AppLink'
import ProductCard from '../Components/ProductCard'
import { SectionHeading } from '../Components/ui/Primitives'
import { ArrowRight, Compass, Layers, Sparkles } from 'lucide-react'

const PREVIEW_THEMES = INTERIOR_THEMES.filter((theme) =>
  HOMEPAGE_THEME_IDS.includes(theme.id)
)

const CRAFT_PILLARS = [
  {
    icon: Layers,
    title: 'Natural & Honest Materials',
    text: 'Kiln-dried Indian walnut, hand-thrown terracotta, limewash pigments, and unbleached linen.',
  },
  {
    icon: Sparkles,
    title: 'AI Room Visualization',
    text: 'Preview room moods and shop every matched furniture and lighting piece directly from your concept.',
  },
  {
    icon: Compass,
    title: 'Studio Design Guidance',
    text: 'From wall shade daylight testing to full-room styling and supervised installation.',
  },
]

/**
 * Editorial luxury homepage for Aangan Home Decor customers.
 * Contains zero admin, seller-internal, or database console surfaces.
 */
function Home() {
  const { categories, products, catalogLoading, wishlistIds, toggleWishlist, addToCart } =
    useStore()

  const previewCategories = categories.slice(0, 4)
  const featuredProducts = products.slice(0, 4)

  return (
    <main className="bg-[#F7F3EC]">
      {/* 1. Editorial Hero */}
      <section className="relative overflow-hidden py-12 sm:py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <div className="animate-fade-up lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
              {HERO_DATA.eyebrow}
            </span>
            <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.06] tracking-tight text-[#2C241E] sm:text-5xl xl:text-[58px]">
              {HERO_DATA.heading}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#68594E] sm:text-lg">
              {HERO_DATA.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <AppLink
                to="/shop"
                className="group inline-flex items-center gap-2 rounded-full bg-[#5E3C2A] px-7 py-3.5 text-sm font-medium text-[#FBF9F5] shadow-[0_12px_28px_-12px_rgba(62,42,32,0.55)] transition-all hover:bg-[#3E2A20]"
              >
                <span>Explore Collection</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </AppLink>
              <AppLink
                to="/visualizer"
                className="inline-flex items-center gap-2 rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-7 py-3.5 text-sm font-medium text-[#2C241E] transition-colors hover:border-[#8A6246] hover:bg-[#E8DED1]"
              >
                <Sparkles className="h-4 w-4 text-[#8A6246]" />
                <span>AI Room Studio</span>
              </AppLink>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E3D8CB] pt-6">
              <div>
                <p className="font-serif text-xl font-semibold text-[#2C241E] sm:text-2xl">
                  100%
                </p>
                <p className="mt-0.5 text-xs text-[#68594E]">Curated Indian Craft</p>
              </div>
              <div>
                <p className="font-serif text-xl font-semibold text-[#2C241E] sm:text-2xl">
                  Low-VOC
                </p>
                <p className="mt-0.5 text-xs text-[#68594E]">Mineral Wall Shades</p>
              </div>
              <div>
                <p className="font-serif text-xl font-semibold text-[#2C241E] sm:text-2xl">
                  4 Themes
                </p>
                <p className="mt-0.5 text-xs text-[#68594E]">Guided Room Palettes</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative rounded-[32px] border border-[#E3D8CB] bg-[#FBF9F5] p-3 shadow-[0_32px_64px_-28px_rgba(44,36,30,0.28)]">
              <img
                src={HERO_DATA.image}
                alt={HERO_DATA.imageAlt}
                className="aspect-[4/3] w-full rounded-[24px] object-cover"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F3EC] px-5 py-3.5 sm:absolute sm:bottom-7 sm:left-7 sm:right-7 sm:mt-0 sm:border sm:border-[#E3D8CB]/80 sm:bg-[#FBF9F5]/92 sm:backdrop-blur-md">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                    Signature Living Palette
                  </p>
                  <p className="mt-0.5 font-serif text-base font-semibold text-[#2C241E]">
                    Seasoned Walnut, Terracotta &amp; Raw Linen
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {['#FBF9F5', '#D8C5B2', '#B7855A', '#5E3C2A'].map((hex) => (
                    <span
                      key={hex}
                      className="h-5 w-5 rounded-full border border-[#D4C3B0]"
                      style={{ backgroundColor: hex }}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Architectural Craft Pillars */}
      <section className="border-y border-[#E3D8CB] bg-[#FBF9F5] py-10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          {CRAFT_PILLARS.map((pillar) => {
            const Icon = pillar.icon
            return (
              <div key={pillar.title} className="flex items-start gap-4">
                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#E3D8CB] bg-[#F7F3EC] text-[#5E3C2A]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <div>
                  <h2 className="font-serif text-lg font-semibold text-[#2C241E]">
                    {pillar.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#68594E] sm:text-sm">
                    {pillar.text}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* 3. Shop by Category */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Shop by Category"
            title="Discover Something for Every Corner"
            description="Thoughtful furnishings, architectural lighting, mineral wall colours, and tactile accents designed to layer together."
            actionLabel="View All Categories"
            actionTo="/shop"
          />

          {catalogLoading && categories.length === 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-72 animate-pulse rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5]"
                />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <>
              <div className="mt-6 flex flex-wrap gap-2">
                {categories.map((category) => (
                  <AppLink
                    key={category.id}
                    to={`/shop?category=${encodeURIComponent(category.name)}`}
                    className="rounded-full border border-[#E3D8CB] bg-[#FBF9F5] px-4 py-1.5 text-xs font-medium text-[#2C241E] transition-colors hover:border-[#5E3C2A] hover:bg-[#E8DED1]"
                  >
                    {category.name}
                  </AppLink>
                ))}
              </div>

              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {previewCategories.map((category) => (
                  <AppLink
                    key={category.id}
                    to={`/shop?category=${encodeURIComponent(category.name)}`}
                    className="group overflow-hidden rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] transition-all duration-300 hover:-translate-y-1 hover:border-[#D4C3B0] hover:shadow-[0_20px_38px_-18px_rgba(44,36,30,0.22)]"
                  >
                    <div className="aspect-[4/3.6] overflow-hidden bg-[#E8DED1]">
                      <img
                        src={category.image}
                        alt={category.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3 p-5">
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-[#2C241E]">
                          {category.name}
                        </h3>
                        <p className="mt-1 text-xs text-[#68594E]">
                          {category.subtitle}
                        </p>
                      </div>
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E3D8CB] bg-[#F7F3EC] text-[#5E3C2A] transition-colors group-hover:bg-[#5E3C2A] group-hover:text-[#FBF9F5]">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </AppLink>
                ))}
              </div>
            </>
          ) : (
            <div className="mt-8 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-8 text-center">
              <p className="font-serif text-xl font-semibold text-[#2C241E]">
                Curated Categories Loading Soon
              </p>
              <p className="mt-2 text-sm text-[#68594E]">
                Explore our Interior Themes or book a personalized design consultation while our catalogue refreshes.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4. Interior Themes Lookbook */}
      <section className="border-y border-[#E3D8CB] bg-[#E8DED1] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Interior Themes"
            title="Find Inspiration for Your Space"
            description="Every theme brings together a distinct material mood, room palette, and coordinated furniture pairing."
            actionLabel="Explore All Themes"
            actionTo="/themes"
          />

          <div className="mt-6 flex flex-wrap gap-2">
            {INTERIOR_THEMES.map((theme) => (
              <AppLink
                key={theme.id}
                to={`/themes/${theme.id}`}
                className="rounded-full border border-[#D4C3B0] bg-[#FBF9F5] px-4 py-1.5 text-xs font-medium text-[#2C241E] transition-colors hover:border-[#5E3C2A] hover:bg-[#F7F3EC]"
              >
                {theme.name}
              </AppLink>
            ))}
          </div>

          <div className="mt-8 grid gap-7 md:grid-cols-3">
            {PREVIEW_THEMES.map((theme) => (
              <article
                key={theme.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#D4C3B0] bg-[#FBF9F5] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_-20px_rgba(44,36,30,0.22)]"
              >
                <AppLink
                  to={`/themes/${theme.id}`}
                  className="block aspect-[4/3] overflow-hidden bg-[#E8DED1]"
                >
                  <img
                    src={theme.image}
                    alt={theme.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </AppLink>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A6246]">
                        {theme.tagline}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {theme.palette.map((hex) => (
                          <span
                            key={hex}
                            className="h-3 w-3 rounded-full border border-[#D4C3B0]"
                            style={{ backgroundColor: hex }}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </div>
                    <h3 className="mt-2.5 font-serif text-xl font-semibold text-[#2C241E]">
                      <AppLink
                        to={`/themes/${theme.id}`}
                        className="transition-colors hover:text-[#5E3C2A]"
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
                    className="group mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#5E3C2A] transition-colors hover:text-[#3E2A20]"
                  >
                    <span>Explore Theme</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </AppLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Featured Pieces */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Featured Pieces"
            title="Objects That Make a Home"
            actionLabel="View All Pieces"
            actionTo="/shop"
          />

          {catalogLoading && featuredProducts.length === 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5]"
                />
              ))}
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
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
            <div className="mt-10 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-10 text-center">
              <h3 className="font-serif text-2xl font-semibold text-[#2C241E]">
                New Collection Arriving Shortly
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#68594E]">
                Explore our Interior Themes or book a custom colour and room consultation with our studio team.
              </p>
              <AppLink
                to="/themes"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#5E3C2A] px-6 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                <span>Explore Themes</span>
                <ArrowRight className="h-4 w-4" />
              </AppLink>
            </div>
          )}
        </div>
      </section>

      {/* 6. AI Room Design Studio Spotlight */}
      <section className="py-6 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 overflow-hidden rounded-[32px] border border-[#8A6246]/30 bg-[#3E2A20] p-7 text-[#F7F3EC] sm:p-10 lg:grid-cols-12 lg:p-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#8A6246]/60 bg-[#5E3C2A]/60 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#E8DED1]">
                <Sparkles className="h-3.5 w-3.5 text-[#C98F6B]" />
                AI Room Design Studio
              </span>
              <h2 className="mt-4 font-serif text-3xl font-semibold leading-tight tracking-tight text-[#F7F3EC] sm:text-4xl">
                {ROOM_VISUALIZER_DATA.heading}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#D8C5B2] sm:text-base">
                Upload a photo of your room, compare mineral wall shades, generate tailored room concepts, and add matched furniture directly to your bag.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <AppLink
                  to="/visualizer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#B7855A] px-7 py-3.5 text-sm font-semibold text-[#2C241E] transition-colors hover:bg-[#C98F6B]"
                >
                  <span>Launch AI Studio</span>
                  <ArrowRight className="h-4 w-4" />
                </AppLink>
              </div>
            </div>

            <div className="lg:col-span-7">
              <AppLink
                to="/visualizer"
                className="block overflow-hidden rounded-2xl border border-[#8A6246]/40"
              >
                <img
                  src={ROOM_VISUALIZER_DATA.image}
                  alt={ROOM_VISUALIZER_DATA.imageAlt}
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                />
              </AppLink>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Design Services */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Studio Services"
            title="More Than Decor. A Complete Design Experience."
            actionLabel="Explore All Services"
            actionTo="/services"
          />

          <div className="mt-10 grid gap-7 md:grid-cols-3">
            {SERVICES.map((service) => (
              <article
                key={service.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_38px_-18px_rgba(44,36,30,0.22)]"
              >
                <AppLink
                  to={`/services/${service.id}`}
                  className="block aspect-[4/3] overflow-hidden bg-[#E8DED1]"
                >
                  <img
                    src={service.image}
                    alt={service.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </AppLink>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A6246]">
                      {service.timeline}
                    </p>
                    <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-[#2C241E]">
                      <AppLink
                        to={`/services/${service.id}`}
                        className="transition-colors hover:text-[#5E3C2A]"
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
                    className="group mt-5 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-[#5E3C2A] transition-colors hover:text-[#3E2A20]"
                  >
                    <span>Learn More</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </AppLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Closing Editorial CTA */}
      <section className="pb-16 sm:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[32px] border border-[#D4C3B0] bg-[#E8DED1] px-6 py-14 text-center sm:px-12 sm:py-16">
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6246]">
              Begin Your Space
            </p>
            <h2 className="mx-auto mt-2.5 max-w-2xl font-serif text-3xl font-semibold leading-tight tracking-tight text-[#2C241E] sm:text-5xl">
              Let&apos;s Make Your House Feel Like Home.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#68594E] sm:text-base">
              Discover crafted objects, explore guided room palettes, or schedule a studio consultation tailored to your home&apos;s natural light.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3.5">
              <AppLink
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#5E3C2A] px-8 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
              >
                <span>Start Shopping</span>
                <ArrowRight className="h-4 w-4" />
              </AppLink>
              <AppLink
                to="/contact?subject=consultation"
                className="inline-flex items-center rounded-full border border-[#8A6246]/40 bg-[#FBF9F5] px-8 py-3.5 text-sm font-medium text-[#2C241E] transition-colors hover:bg-[#F7F3EC]"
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
