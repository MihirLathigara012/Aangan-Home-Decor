import { useState } from 'react'
import AppLink from './AppLink'
import { ArrowRightIcon, BrandLogo, SocialIcon } from './Icons'

const EXPLORE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'Interior Themes', to: '/themes' },
  { label: 'Room Visualizer', to: '/visualizer' },
  { label: 'Our Services', to: '/services' },
  { label: 'About Us', to: '/about' },
]

const SUPPORT_LINKS = [
  { label: 'Contact Us', to: '/contact' },
  { label: 'FAQs', to: '/contact?section=faqs' },
  { label: 'My Account', to: '/account' },
  { label: 'My Orders', to: '/account' },
  { label: 'Shipping Policy', to: '/about?policy=shipping' },
  { label: 'Returns & Refunds', to: '/about?policy=returns' },
]

const SOCIAL_LINKS = [
  { name: 'instagram', label: 'Instagram', to: '/about' },
  { name: 'pinterest', label: 'Pinterest', to: '/themes' },
  { name: 'facebook', label: 'Facebook', to: '/about' },
  { name: 'youtube', label: 'YouTube', to: '/services' },
]

/**
 * Espresso-brown footer linking directly to dedicated pages and supporting policies.
 */
function Footer() {
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)
  const currentYear = new Date().getFullYear()

  const handleSubscribe = (event) => {
    event.preventDefault()
    if (!email.trim()) return
    setSubscribed(true)
    setEmail('')
  }

  return (
    <footer className="bg-[#3E2A20] text-[#F7F3EC]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        {/* Newsletter Strip */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#8A6246]/35 pb-12 lg:flex-row lg:items-center">
          <div className="max-w-md">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C98F6B]">
              Newsletter
            </p>
            <h2 className="mt-2 font-serif text-2xl font-semibold text-[#F7F3EC] sm:text-3xl">
              Get inspired. Subscribe to our newsletter.
            </h2>
          </div>

          <div className="w-full max-w-md">
            {subscribed ? (
              <div className="flex items-center justify-between gap-4 rounded-full border border-[#8A6246]/50 bg-[#302923]/40 px-5 py-3 text-sm text-[#F7F3EC]">
                <span>Thank you for subscribing to Aangan inspiration.</span>
                <button
                  type="button"
                  onClick={() => setSubscribed(false)}
                  className="shrink-0 cursor-pointer text-xs font-semibold text-[#C98F6B] underline underline-offset-4 hover:text-[#F7F3EC]"
                >
                  Reset
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col gap-3 sm:flex-row"
              >
                <label htmlFor="footer-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="footer-newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 rounded-full border border-[#8A6246]/60 bg-[#FBF9F5]/10 px-5 py-3 text-sm text-[#F7F3EC] placeholder:text-[#D8C5B2]/75 focus:border-[#C98F6B] focus:outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B7855A] px-6 py-3 text-sm font-medium text-[#302923] transition-colors hover:bg-[#C98F6B]"
                >
                  <span>Subscribe</span>
                  <ArrowRightIcon />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* 4 Columns */}
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1 — Brand */}
          <div className="lg:col-span-4">
            <AppLink to="/" aria-label="Aangan Home Decor" className="inline-block">
              <BrandLogo variant="light" />
            </AppLink>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#D8C5B2]">
              Bringing inspiration, thoughtful design and beautiful home decor
              together to help you create spaces you love.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {SOCIAL_LINKS.map((social) => (
                <AppLink
                  key={social.name}
                  to={social.to}
                  aria-label={social.label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#8A6246]/50 text-[#F7F3EC] transition-colors hover:border-[#C98F6B] hover:bg-[#6B4632]"
                >
                  <SocialIcon name={social.name} />
                </AppLink>
              ))}
            </div>
          </div>

          {/* Column 2 — Explore */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C98F6B]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E8DED1]">
              {EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  <AppLink
                    to={link.to}
                    className="transition-colors hover:text-[#F7F3EC]"
                  >
                    {link.label}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Customer Support */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C98F6B]">
              Customer Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#E8DED1]">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.label}>
                  <AppLink
                    to={link.to}
                    className="transition-colors hover:text-[#F7F3EC]"
                  >
                    {link.label}
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Contact */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C98F6B]">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#E8DED1]">
              <li>
                <span className="block text-xs text-[#B7855A]">Email</span>
                <a
                  href="mailto:hello@aanganhomedecor.in"
                  className="transition-colors hover:text-[#F7F3EC]"
                >
                  hello@aanganhomedecor.in
                </a>
              </li>
              <li>
                <span className="block text-xs text-[#B7855A]">Phone</span>
                <a
                  href="tel:+919825000000"
                  className="transition-colors hover:text-[#F7F3EC]"
                >
                  +91 98250 00000
                </a>
              </li>
              <li>
                <span className="block text-xs text-[#B7855A]">Studio</span>
                <span>Studio 14, Courtyard Lane, Ahmedabad, India</span>
              </li>
              <li className="pt-1">
                <AppLink
                  to="/contact?subject=consultation"
                  className="inline-flex items-center gap-2 rounded-full border border-[#8A6246]/60 px-4 py-1.5 text-xs font-medium text-[#F7F3EC] transition-colors hover:border-[#C98F6B] hover:bg-[#6B4632]"
                >
                  <span>WhatsApp &amp; Studio Inquiry</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </AppLink>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col items-start justify-between gap-4 border-t border-[#8A6246]/35 pt-6 text-xs text-[#D8C5B2] sm:flex-row sm:items-center">
          <p>&copy; {currentYear} Aangan Home Decor. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <AppLink
              to="/about?policy=privacy"
              className="transition-colors hover:text-[#F7F3EC]"
            >
              Privacy Policy
            </AppLink>
            <AppLink
              to="/about?policy=terms"
              className="transition-colors hover:text-[#F7F3EC]"
            >
              Terms &amp; Conditions
            </AppLink>
            <AppLink
              to="/about?policy=shipping"
              className="transition-colors hover:text-[#F7F3EC]"
            >
              Shipping Policy
            </AppLink>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
