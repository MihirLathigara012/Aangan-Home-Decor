import { SERVICES } from '../data/catalog'
import AppLink from '../Components/AppLink'
import PageHeader from '../Components/PageHeader'
import { ArrowRightIcon } from '../Components/Icons'

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Discovery & Daylight Assessment',
    text: 'Share your room dimensions, natural light direction, and inspiration so we understand how the space lives.',
  },
  {
    step: '02',
    title: 'Material & Shade Sampling',
    text: 'Review curated paint patches, textured wallpaper swatches, and timber/fabric pairings directly in your room.',
  },
  {
    step: '03',
    title: 'Supervised Execution',
    text: 'Our trained painters, wallpaper installers, and stylists execute cleanly on schedule with mindful surface care.',
  },
]

/**
 * Complete services overview page (/services).
 */
export function ServicesPage() {
  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Design & Execution"
        title="More Than Decor. A Complete Design Experience."
        description="Whether you need mineral wall shade guidance, precision wallpaper installation, or holistic room styling, our studio guides every detail."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Services' }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {SERVICES.map((service, index) => (
            <article
              key={service.id}
              className="grid items-center gap-8 overflow-hidden rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-8 lg:grid-cols-12"
            >
              <div
                className={`lg:col-span-5 ${
                  index % 2 === 1 ? 'lg:order-2' : ''
                }`}
              >
                <AppLink
                  to={`/services/${service.id}`}
                  className="block overflow-hidden rounded-2xl border border-[#E3D8CB]"
                >
                  <img
                    src={service.image}
                    alt={service.alt}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </AppLink>
              </div>

              <div className="lg:col-span-7">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                  {service.timeline}
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#302923] sm:text-3xl">
                  <AppLink
                    to={`/services/${service.id}`}
                    className="hover:text-[#6B4632]"
                  >
                    {service.title}
                  </AppLink>
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#68594E]">
                  {service.description}
                </p>

                <ul className="mt-5 space-y-2 text-sm text-[#302923]">
                  {service.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B7855A]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3">
                  <AppLink
                    to={`/services/${service.id}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#6B4632] px-6 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
                  >
                    <span>View Service Details</span>
                    <ArrowRightIcon />
                  </AppLink>
                  <AppLink
                    to={`/contact?service=${encodeURIComponent(service.id)}`}
                    className="inline-flex items-center rounded-full border border-[#D8C5B2] bg-[#F7F3EC] px-6 py-2.5 text-sm font-medium text-[#302923] hover:bg-[#E8DED1]"
                  >
                    Book Consultation
                  </AppLink>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* How We Work */}
        <div className="mt-16 rounded-3xl border border-[#D8C5B2] bg-[#E8DED1] p-8 sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
            Studio Process
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold text-[#302923]">
            How an Aangan Consultation Works
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#D8C5B2] bg-[#FBF9F5] p-6"
              >
                <span className="font-serif text-2xl font-semibold text-[#B7855A]">
                  {item.step}
                </span>
                <h3 className="mt-2 font-serif text-xl font-semibold text-[#302923]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#68594E]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

/**
 * Individual service detail page (/services/:id).
 */
export function ServiceDetailPage({ serviceId }) {
  const service = SERVICES.find((item) => item.id === serviceId) || SERVICES[0]
  const otherServices = SERVICES.filter((item) => item.id !== service.id)

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow={service.timeline}
        title={service.title}
        description={service.description}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Services', to: '/services' },
          { label: service.title },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-3">
              <img
                src={service.image}
                alt={service.alt}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-7 sm:p-9">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
                Scope &amp; Deliverables
              </p>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-[#302923]">
                What Is Included
              </h2>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-[#302923] sm:text-base">
                {service.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#B7855A]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-[#E3D8CB] pt-6">
                <AppLink
                  to={`/contact?service=${encodeURIComponent(service.id)}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#6B4632] px-7 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                >
                  <span>Book This Service</span>
                  <ArrowRightIcon />
                </AppLink>
                <AppLink
                  to="/services"
                  className="inline-flex items-center rounded-full border border-[#D8C5B2] bg-[#F7F3EC] px-6 py-3 text-sm font-medium text-[#302923] hover:bg-[#E8DED1]"
                >
                  All Services
                </AppLink>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-[#E3D8CB] pt-12">
          <h2 className="font-serif text-2xl font-semibold text-[#302923]">
            Explore Other Design Services
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {otherServices.map((other) => (
              <AppLink
                key={other.id}
                to={`/services/${other.id}`}
                className="flex items-center gap-5 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-4 transition-all hover:border-[#B7855A]"
              >
                <img
                  src={other.image}
                  alt={other.alt}
                  className="h-24 w-28 shrink-0 rounded-xl object-cover"
                />
                <div>
                  <h3 className="font-serif text-lg font-semibold text-[#302923]">
                    {other.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#68594E]">
                    {other.shortDesc}
                  </p>
                </div>
              </AppLink>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
