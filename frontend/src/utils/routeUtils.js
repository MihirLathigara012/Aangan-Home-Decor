/**
 * Lightweight zero-dependency hash + pathname router tailored for static SPA & GitHub Pages.
 */

const ROUTE_PATTERNS = [
  { pattern: '/', name: 'home' },
  { pattern: '/shop', name: 'shop' },
  { pattern: '/product/:id', name: 'product' },
  { pattern: '/themes', name: 'themes' },
  { pattern: '/themes/:id', name: 'themeDetail' },
  { pattern: '/services', name: 'services' },
  { pattern: '/services/:id', name: 'serviceDetail' },
  { pattern: '/visualizer', name: 'visualizer' },
  { pattern: '/about', name: 'about' },
  { pattern: '/contact', name: 'contact' },
  { pattern: '/wishlist', name: 'wishlist' },
  { pattern: '/cart', name: 'cart' },
  { pattern: '/checkout', name: 'checkout' },
  { pattern: '/account', name: 'account' },
  { pattern: '/seller', name: 'seller' },
  { pattern: '/admin', name: 'admin' },
  { pattern: '/admin/database', name: 'database' },
  { pattern: '/database', name: 'database' },
]

export function normalizeRoutePath(raw = '/') {
  if (!raw) return '/'
  const [pathOnly] = raw.split('?')
  const cleaned = pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}`
  return cleaned.length > 1 && cleaned.endsWith('/')
    ? cleaned.slice(0, -1)
    : cleaned
}

export function getCurrentLocationPath() {
  const hash = window.location.hash
  if (hash && hash.startsWith('#/')) {
    return hash.slice(1)
  }

  const base = import.meta.env.BASE_URL || '/'
  let pathname = window.location.pathname || '/'
  if (base !== '/' && pathname.startsWith(base)) {
    pathname = '/' + pathname.slice(base.length)
  }
  const search = window.location.search || ''
  return `${normalizeRoutePath(pathname)}${search}`
}

export function matchRoute(fullPath) {
  const [rawPath, rawQuery = ''] = fullPath.split('?')
  const path = normalizeRoutePath(rawPath)
  const query = new URLSearchParams(rawQuery)
  const segments = path.split('/').filter(Boolean)

  for (const route of ROUTE_PATTERNS) {
    const patternSegments = route.pattern.split('/').filter(Boolean)
    if (patternSegments.length !== segments.length) continue

    const params = {}
    let matched = true
    for (let i = 0; i < patternSegments.length; i += 1) {
      if (patternSegments[i].startsWith(':')) {
        params[patternSegments[i].slice(1)] = decodeURIComponent(segments[i])
      } else if (patternSegments[i] !== segments[i]) {
        matched = false
        break
      }
    }

    if (matched) {
      return { name: route.name, path, params, query }
    }
  }

  return { name: 'home', path: '/', params: {}, query }
}

export function toHashHref(to) {
  if (!to) return '#/'
  return to.startsWith('#') ? to : `#${to.startsWith('/') ? to : `/${to}`}`
}

export function navigate(to) {
  const nextHash = toHashHref(to)
  if (window.location.hash === nextHash) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    return
  }
  window.location.hash = nextHash
}
