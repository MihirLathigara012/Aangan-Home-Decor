import { useState } from 'react'
import { FAQS, HERO_DATA, SERVICES } from '../data/catalog'
import AppLink from '../Components/AppLink'
import PageHeader from '../Components/PageHeader'
import { ArrowRightIcon } from '../Components/Icons'

const VALUES = [
  {
    title: 'Honest Natural Materials',
    text: 'We work primarily with seasoned walnut and teak, mineral limewash, hand-thrown terracotta, and breathable handloom cotton.',
  },
  {
    title: 'Cohesive Warmth',
    text: 'Every shade, glaze, and weave across our catalogue shares an earthy brown and neutral spectrum so rooms layer effortlessly.',
  },
  {
    title: 'Design Guidance Included',
    text: 'From wall shade selection to spatial styling, we bridge the gap between buying individual pieces and creating a unified home.',
  },
]

/**
 * Brand story, philosophy, and store policies page (/about).
 */
export function AboutPage({ query }) {
  const highlightedPolicy = query.get('policy')

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Our Story"
        title="Thoughtful Interiors Rooted in Warmth."
        description="Aangan Home Decor brings together curated home furnishings, interior design themes, and hands-on consultation services for modern Indian living."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'About Us' }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-3">
              <img
                src={HERO_DATA.image}
                alt={HERO_DATA.imageAlt}
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
              The Meaning of Aangan
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#302923]">
              Inspired by Sunlit Courtyards
            </h2>
            <p className="text-base leading-relaxed text-[#68594E]">
              In Indian architecture, the <em>aangan</em> is the heart of the
              home—an open, sunlit courtyard where natural stone, timber, plants,
              and family life meet.
            </p>
            <p className="text-base leading-relaxed text-[#68594E]">
              We founded Aangan Home Decor to translate that calm warmth into
              modern apartments and houses: pairing tactile craftsmanship with
              clear interior themes and practical design services.
            </p>
            <div className="pt-2">
              <AppLink
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-[#6B4632] px-6 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                <span>Explore Our Collection</span>
                <ArrowRightIcon />
              </AppLink>
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {VALUES.map((val) => (
            <div
              key={val.title}
              className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-7"
            >
              <h3 className="font-serif text-xl font-semibold text-[#302923]">
                {val.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#68594E]">
                {val.text}
              </p>
            </div>
          ))}
        </div>

        {/* Policies Section */}
        <div
          id="policies"
          className="mt-16 grid gap-6 border-t border-[#E3D8CB] pt-14 md:grid-cols-2"
        >
          <div
            className={`rounded-2xl border p-6 ${
              highlightedPolicy === 'shipping'
                ? 'border-[#6B4632] bg-[#E8DED1]'
                : 'border-[#E3D8CB] bg-[#FBF9F5]'
            }`}
          >
            <h3 className="font-serif text-xl font-semibold text-[#302923]">
              Shipping Policy
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#68594E]">
              Decor accents, lighting, and textiles typically dispatch within
              3–5 business days across India. Solid walnut and teak furniture is
              delivered via scheduled white-glove transport in 10–14 business
              days.
            </p>
          </div>

          <div
            className={`rounded-2xl border p-6 ${
              highlightedPolicy === 'returns'
                ? 'border-[#6B4632] bg-[#E8DED1]'
                : 'border-[#E3D8CB] bg-[#FBF9F5]'
            }`}
          >
            <h3 className="font-serif text-xl font-semibold text-[#302923]">
              Returns &amp; Refunds
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#68594E]">
              Unused decor pieces in original packaging can be returned within 14
              days of delivery. Custom-tinted limewash paints and cut-to-order
              wallpaper rolls are non-returnable unless damaged in transit.
            </p>
          </div>

          <div
            className={`rounded-2xl border p-6 ${
              highlightedPolicy === 'privacy'
                ? 'border-[#6B4632] bg-[#E8DED1]'
                : 'border-[#E3D8CB] bg-[#FBF9F5]'
            }`}
          >
            <h3 className="font-serif text-xl font-semibold text-[#302923]">
              Privacy Policy
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#68594E]">
              Contact information submitted through consultation requests or
              newsletter forms is used solely for responding to your inquiry and
              sharing Aangan lookbook updates.
            </p>
          </div>

          <div
            className={`rounded-2xl border p-6 ${
              highlightedPolicy === 'terms'
                ? 'border-[#6B4632] bg-[#E8DED1]'
                : 'border-[#E3D8CB] bg-[#FBF9F5]'
            }`}
          >
            <h3 className="font-serif text-xl font-semibold text-[#302923]">
              Terms &amp; Conditions
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#68594E]">
              Natural wood grain variations, handmade ceramic glaze speckles,
              and handloom weave slubs are inherent hallmarks of artisanal work
              and differ subtly from piece to piece.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}

/**
 * Contact & Book a Consultation page (/contact).
 */
export function ContactPage({ query }) {
  const initialService = query.get('service') || SERVICES[0].id
  const isConsultation = query.get('subject') === 'consultation' || Boolean(query.get('service'))

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [serviceChoice, setServiceChoice] = useState(initialService)
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!name.trim() || !email.trim()) return
    setSubmitted(true)
  }

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Get in Touch"
        title={
          isConsultation
            ? 'Book a Design Consultation'
            : 'Contact Aangan Home Decor'
        }
        description="Have a question about wall colors, wallpapers, furniture sizing, or full-room styling? Share your details below."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact' }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Consultation / Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-10">
              {submitted ? (
                <div className="py-8 text-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
                    Inquiry Recorded
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-semibold text-[#302923]">
                    Thank you, {name}
                  </h2>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#68594E]">
                    Your consultation request has been noted for{' '}
                    <strong className="text-[#2C241E]">{email}</strong>. Our studio
                    team responds within one business day, or you may reach us
                    directly at hello@aanganhomedecor.in.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false)
                      setName('')
                      setEmail('')
                      setMessage('')
                    }}
                    className="mt-6 cursor-pointer rounded-full bg-[#6B4632] px-6 py-2.5 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
                  >
                    Send Another Note
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6246]"
                      >
                        Full Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="mt-2 w-full rounded-xl border border-[#D8C5B2] bg-[#F7F3EC] px-4 py-3 text-sm text-[#302923] focus:border-[#6B4632] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6246]"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-2 w-full rounded-xl border border-[#D8C5B2] bg-[#F7F3EC] px-4 py-3 text-sm text-[#302923] focus:border-[#6B4632] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <p className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6246]">
                      Area of Interest
                    </p>
                    <div
                      role="group"
                      aria-label="Area of Interest"
                      className="mt-2.5 grid gap-2 sm:grid-cols-2"
                    >
                      {[
                        ...SERVICES.map((svc) => ({
                          id: svc.id,
                          label: svc.title,
                        })),
                        {
                          id: 'product-inquiry',
                          label: 'Product or Custom Order Inquiry',
                        },
                      ].map((opt) => {
                        const selected = serviceChoice === opt.id
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setServiceChoice(opt.id)}
                            aria-pressed={selected}
                            className={`cursor-pointer rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                              selected
                                ? 'border-[#6B4632] bg-[#6B4632] text-[#FBF9F5]'
                                : 'border-[#D8C5B2] bg-[#F7F3EC] text-[#302923] hover:border-[#8A6246]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-notes"
                      className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6246]"
                    >
                      Project Notes
                    </label>
                    <textarea
                      id="contact-notes"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your room, city, or preferred theme..."
                      className="mt-2 w-full rounded-xl border border-[#D8C5B2] bg-[#F7F3EC] px-4 py-3 text-sm text-[#302923] focus:border-[#6B4632] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#6B4632] px-7 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
                  >
                    <span>Submit Request</span>
                    <ArrowRightIcon />
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Studio Details & FAQs */}
          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#E3D8CB] bg-[#E8DED1] p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                Studio Contact
              </p>
              <dl className="mt-4 space-y-4 text-sm">
                <div>
                  <dt className="text-xs text-[#68594E]">Email</dt>
                  <dd className="mt-0.5 font-medium text-[#302923]">
                    hello@aanganhomedecor.in
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#68594E]">Phone / WhatsApp</dt>
                  <dd className="mt-0.5 font-medium text-[#302923]">
                    +91 98250 00000
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#68594E]">Design Studio</dt>
                  <dd className="mt-0.5 font-medium text-[#302923]">
                    Studio 14, Courtyard Lane, Ahmedabad, Gujarat
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#68594E]">Hours</dt>
                  <dd className="mt-0.5 font-medium text-[#302923]">
                    Mon – Sat · 10:00 AM to 7:00 PM IST
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
                Quick FAQs
              </p>
              <div className="mt-4 space-y-4">
                {FAQS.map((faq) => (
                  <div key={faq.q}>
                    <h3 className="font-serif text-base font-semibold text-[#302923]">
                      {faq.q}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#68594E]">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
