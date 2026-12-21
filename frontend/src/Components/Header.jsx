import { useEffect, useState } from 'react'
import { ANNOUNCEMENT_TEXT } from '../data/catalog'
import AppLink from './AppLink'
import {
  BagIcon,
  BrandLogo,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SearchIcon,
  UserIcon,
} from './Icons'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'shop', label: 'Shop', to: '/shop' },
  { id: 'themes', label: 'Interior Themes', to: '/themes' },
  { id: 'services', label: 'Services', to: '/services' },
  { id: 'visualizer', label: 'Room Visualizer', to: '/visualizer' },
  { id: 'about', label: 'About Us', to: '/about' },
]

function isNavItemActive(itemId, routeName) {
  if (itemId === 'home') return routeName === 'home'
  if (itemId === 'shop') return routeName === 'shop' || routeName === 'product'
  if (itemId === 'themes') {
    return routeName === 'themes' || routeName === 'themeDetail'
  }
  if (itemId === 'services') {
    return routeName === 'services' || routeName === 'serviceDetail'
  }
  if (itemId === 'visualizer') return routeName === 'visualizer'
  if (itemId === 'about') return routeName === 'about'
  return false
}

/**
 * Announcement bar + clean sticky single-level navbar without dropdown boxes.
 */
function Header({ routeName, cartCount, wishlistCount, onOpenSearch }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  const closeMenu = () => setMobileOpen(false)

  return (
    <header className="sticky top-0 z-40">
      {/* Slim Announcement Bar */}
      <div className="bg-[#3E2A20] px-4 py-2 text-center text-xs tracking-wide text-[#F7F3EC] sm:text-[13px]">
        <p className="mx-auto max-w-7xl">{ANNOUNCEMENT_TEXT}</p>
      </div>

      {/* Main Navigation Bar */}
      <div
        className={`border-b border-[#E3D8CB] transition-all duration-300 ${
          scrolled
            ? 'bg-[#FBF9F5]/95 shadow-[0_8px_24px_-12px_rgba(48,41,35,0.16)] backdrop-blur-md'
            : 'bg-[#FBF9F5]'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Left: Logo & Brand Name */}
          <AppLink
            to="/"
            onClick={closeMenu}
            aria-label="Aangan Home Decor Home"
            className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6B4632]"
          >
            <BrandLogo variant="dark" compact />
          </AppLink>

          {/* Center: Clean Direct Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-5 lg:flex xl:gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item.id, routeName)
              return (
                <AppLink
                  key={item.id}
                  to={item.to}
                  onClick={closeMenu}
                  className={`relative whitespace-nowrap py-1 text-[13px] font-medium transition-colors xl:text-sm ${
                    active
                      ? 'text-[#3E2A20]'
                      : 'text-[#68594E] hover:text-[#302923]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#B7855A]" />
                  )}
                </AppLink>
              )
            })}
          </nav>

          {/* Right: Desktop Utility Icons & Book a Consultation CTA */}
          <div className="hidden items-center gap-1 lg:flex xl:gap-1.5">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#302923] transition-colors hover:bg-[#E8DED1]/70"
            >
              <SearchIcon className="h-[18px] w-[18px]" />
            </button>

            <AppLink
              to="/wishlist"
              onClick={closeMenu}
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#302923] transition-colors hover:bg-[#E8DED1]/70"
            >
              <HeartIcon className="h-[18px] w-[18px]" />
              {wishlistCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B7855A] px-1 text-[10px] font-semibold text-[#FBF9F5]">
                  {wishlistCount}
                </span>
              )}
            </AppLink>

            <AppLink
              to="/account"
              onClick={closeMenu}
              aria-label="Customer account"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#302923] transition-colors hover:bg-[#E8DED1]/70"
            >
              <UserIcon className="h-[18px] w-[18px]" />
            </AppLink>

            <AppLink
              to="/cart"
              onClick={closeMenu}
              aria-label={`Shopping cart (${cartCount} items)`}
              className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E3D8CB] bg-[#F7F3EC] px-3 text-xs font-semibold text-[#302923] transition-colors hover:border-[#B7855A] hover:bg-[#E8DED1]/70"
            >
              <BagIcon className="h-[17px] w-[17px] text-[#6B4632]" />
              <span className="rounded-full bg-[#6B4632] px-1.5 py-0.5 text-[10px] leading-none text-[#FBF9F5]">
                {cartCount}
              </span>
            </AppLink>

            <AppLink
              to="/contact?subject=consultation"
              onClick={closeMenu}
              className="ml-1.5 whitespace-nowrap rounded-full bg-[#6B4632] px-4 py-2 text-xs font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20] xl:px-5 xl:text-sm"
            >
              Book a Consultation
            </AppLink>
          </div>

          {/* Right: Mobile Navbar (Search, Cart, Hamburger) */}
          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#302923] transition-colors hover:bg-[#E8DED1]/70"
            >
              <SearchIcon className="h-5 w-5" />
            </button>

            <AppLink
              to="/cart"
              onClick={closeMenu}
              aria-label={`Shopping cart (${cartCount} items)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#302923] transition-colors hover:bg-[#E8DED1]/70"
            >
              <BagIcon className="h-5 w-5" />
              <span className="absolute right-0.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#6B4632] px-1 text-[10px] font-semibold text-[#FBF9F5]">
                {cartCount}
              </span>
            </AppLink>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E3D8CB] bg-[#F7F3EC] text-[#302923] transition-colors hover:bg-[#E8DED1]"
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="max-h-[calc(100vh-110px)] overflow-y-auto border-t border-[#E3D8CB] bg-[#FBF9F5] px-4 py-4 lg:hidden"
          >
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <AppLink
                    to={item.to}
                    onClick={closeMenu}
                    className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isNavItemActive(item.id, routeName)
                        ? 'bg-[#E8DED1]/75 text-[#3E2A20]'
                        : 'text-[#302923] hover:bg-[#F7F3EC]'
                    }`}
                  >
                    {item.label}
                  </AppLink>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-3 border-t border-[#E3D8CB] pt-4">
              <div className="grid grid-cols-2 gap-2.5">
                <AppLink
                  to="/wishlist"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-full border border-[#E3D8CB] bg-[#F7F3EC] px-4 py-2.5 text-sm font-medium text-[#302923]"
                >
                  <HeartIcon className="h-4 w-4 text-[#6B4632]" />
                  <span>Wishlist ({wishlistCount})</span>
                </AppLink>
                <AppLink
                  to="/account"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-full border border-[#E3D8CB] bg-[#F7F3EC] px-4 py-2.5 text-sm font-medium text-[#302923]"
                >
                  <UserIcon className="h-4 w-4 text-[#6B4632]" />
                  <span>Account</span>
                </AppLink>
              </div>
              <AppLink
                to="/contact?subject=consultation"
                onClick={closeMenu}
                className="block w-full rounded-full bg-[#6B4632] px-5 py-3 text-center text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                Book a Consultation
              </AppLink>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}

export default Header
