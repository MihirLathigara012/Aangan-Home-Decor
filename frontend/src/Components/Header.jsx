import { useEffect, useState } from 'react'
import { ANNOUNCEMENT_TEXT } from '../data/catalog'
import { useStore } from '../context/useStore'
import AppLink from './AppLink'
import { BrandLogo } from './Icons'
import {
  Heart,
  LayoutDashboard,
  Menu,
  Search,
  ShoppingBag,
  Store,
  User,
  X,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'shop', label: 'Shop', to: '/shop' },
  { id: 'themes', label: 'Interior Themes', to: '/themes' },
  { id: 'services', label: 'Services', to: '/services' },
  { id: 'visualizer', label: 'AI Studio', to: '/visualizer' },
  { id: 'about', label: 'About', to: '/about' },
]

function isNavItemActive(itemId, routeName) {
  if (itemId === 'home') return routeName === 'home'
  if (itemId === 'shop') return routeName === 'shop' || routeName === 'product'
  if (itemId === 'themes') return routeName === 'themes' || routeName === 'themeDetail'
  if (itemId === 'services') return routeName === 'services' || routeName === 'serviceDetail'
  if (itemId === 'visualizer') return routeName === 'visualizer'
  if (itemId === 'about') return routeName === 'about'
  return false
}

/**
 * Editorial customer storefront header.
 * Strictly excludes Database Console and Admin shortcuts from customer navigation.
 */
function Header({ routeName, onOpenSearch }) {
  const { user, cartItems, wishlistIds } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)
  const wishlistCount = wishlistIds.length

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
      <div className="bg-[#3E2A20] px-4 py-2 text-center text-[11px] font-medium tracking-[0.14em] text-[#F7F3EC] uppercase sm:text-xs">
        <p className="mx-auto max-w-7xl">{ANNOUNCEMENT_TEXT}</p>
      </div>

      <div
        className={`border-b border-[#E3D8CB] transition-all duration-300 ${
          scrolled
            ? 'bg-[#FBF9F5]/92 shadow-[0_12px_32px_-16px_rgba(44,36,30,0.18)] backdrop-blur-md'
            : 'bg-[#FBF9F5]'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <AppLink
            to="/"
            onClick={closeMenu}
            aria-label="Aangan Home Decor Home"
            className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5E3C2A]"
          >
            <BrandLogo variant="dark" compact />
          </AppLink>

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
                  className={`relative whitespace-nowrap py-1 text-[13px] font-medium tracking-wide transition-colors xl:text-sm ${
                    active ? 'text-[#2C241E]' : 'text-[#68594E] hover:text-[#2C241E]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#B7855A]" />
                  )}
                </AppLink>
              )
            })}
          </nav>

          <div className="hidden items-center gap-1.5 lg:flex">
            {user?.role === 'seller' && (
              <AppLink
                to="/seller"
                className="mr-1 inline-flex items-center gap-1.5 rounded-full border border-[#D4C3B0] bg-[#E8DED1]/80 px-3.5 py-1.5 text-xs font-semibold text-[#5E3C2A] transition-colors hover:bg-[#E8DED1]"
              >
                <Store className="h-3.5 w-3.5" />
                <span>Seller Studio</span>
              </AppLink>
            )}
            {user?.role === 'admin' && (
              <AppLink
                to="/admin"
                className="mr-1 inline-flex items-center gap-1.5 rounded-full border border-[#3E2A20] bg-[#3E2A20] px-3.5 py-1.5 text-xs font-semibold text-[#FBF9F5] transition-colors hover:bg-[#5E3C2A]"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Admin Console</span>
              </AppLink>
            )}

            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search catalog"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[#2C241E] transition-colors hover:bg-[#E8DED1]/70"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
            </button>

            <AppLink
              to="/wishlist"
              onClick={closeMenu}
              aria-label={`Wishlist (${wishlistCount} saved)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#2C241E] transition-colors hover:bg-[#E8DED1]/70"
            >
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.75} />
              {wishlistCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B7855A] px-1 text-[10px] font-semibold text-[#FBF9F5]">
                  {wishlistCount}
                </span>
              )}
            </AppLink>

            <AppLink
              to="/account"
              onClick={closeMenu}
              aria-label="My Account"
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium text-[#2C241E] transition-colors hover:bg-[#E8DED1]/70"
            >
              <User className="h-[18px] w-[18px]" strokeWidth={1.75} />
              {user && (
                <span className="hidden max-w-[84px] truncate xl:inline">
                  {user.name.split(' ')[0]}
                </span>
              )}
            </AppLink>

            <AppLink
              to="/cart"
              onClick={closeMenu}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex h-9 items-center gap-1.5 rounded-full border border-[#E3D8CB] bg-[#F7F3EC] px-3 text-xs font-semibold text-[#2C241E] transition-colors hover:border-[#B7855A] hover:bg-[#E8DED1]/70"
            >
              <ShoppingBag className="h-4 w-4 text-[#5E3C2A]" strokeWidth={1.8} />
              <span className="rounded-full bg-[#5E3C2A] px-1.5 py-0.5 text-[10px] leading-none text-[#FBF9F5]">
                {cartCount}
              </span>
            </AppLink>

            <AppLink
              to="/contact?subject=consultation"
              onClick={closeMenu}
              className="ml-1.5 whitespace-nowrap rounded-full bg-[#5E3C2A] px-4.5 py-2 text-xs font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20] xl:px-5 xl:text-sm"
            >
              Book Consultation
            </AppLink>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#2C241E] transition-colors hover:bg-[#E8DED1]/70"
            >
              <Search className="h-5 w-5" />
            </button>

            <AppLink
              to="/cart"
              onClick={closeMenu}
              aria-label={`Shopping bag (${cartCount} items)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#2C241E] transition-colors hover:bg-[#E8DED1]/70"
            >
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute right-0.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#5E3C2A] px-1 text-[10px] font-semibold text-[#FBF9F5]">
                {cartCount}
              </span>
            </AppLink>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E3D8CB] bg-[#F7F3EC] text-[#2C241E] transition-colors hover:bg-[#E8DED1]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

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
                        ? 'bg-[#E8DED1]/80 text-[#2C241E]'
                        : 'text-[#68594E] hover:bg-[#F7F3EC] hover:text-[#2C241E]'
                    }`}
                  >
                    {item.label}
                  </AppLink>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-3 border-t border-[#E3D8CB] pt-4">
              {user?.role === 'seller' && (
                <AppLink
                  to="/seller"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-full border border-[#D4C3B0] bg-[#E8DED1] px-4 py-2.5 text-sm font-semibold text-[#5E3C2A]"
                >
                  <Store className="h-4 w-4" />
                  <span>Open Seller Studio</span>
                </AppLink>
              )}
              {user?.role === 'admin' && (
                <AppLink
                  to="/admin"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-full bg-[#3E2A20] px-4 py-2.5 text-sm font-semibold text-[#FBF9F5]"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Open Admin Console</span>
                </AppLink>
              )}
              <div className="grid grid-cols-2 gap-2.5">
                <AppLink
                  to="/wishlist"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-full border border-[#E3D8CB] bg-[#F7F3EC] px-4 py-2.5 text-sm font-medium text-[#2C241E]"
                >
                  <Heart className="h-4 w-4 text-[#5E3C2A]" />
                  <span>Wishlist ({wishlistCount})</span>
                </AppLink>
                <AppLink
                  to="/account"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-full border border-[#E3D8CB] bg-[#F7F3EC] px-4 py-2.5 text-sm font-medium text-[#2C241E]"
                >
                  <User className="h-4 w-4 text-[#5E3C2A]" />
                  <span>{user ? user.name.split(' ')[0] : 'Account'}</span>
                </AppLink>
              </div>
              <AppLink
                to="/contact?subject=consultation"
                onClick={closeMenu}
                className="block w-full rounded-full bg-[#5E3C2A] px-5 py-3 text-center text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                Book Consultation
              </AppLink>
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}

export default Header
