import { useEffect, useState } from 'react'
import { StoreProvider } from './context/StoreContext'
import { getCurrentLocationPath, matchRoute } from './utils/routeUtils'
import Header from './Components/Header'
import Footer from './Components/Footer'
import SearchModal from './Components/SearchModal'
import Home from './Pages/Home'
import ShopPage from './Pages/ShopPage'
import ProductDetailPage from './Pages/ProductDetailPage'
import { ThemeDetailPage, ThemesPage } from './Pages/ThemesPages'
import { ServiceDetailPage, ServicesPage } from './Pages/ServicesPages'
import VisualizerPage from './Pages/VisualizerPage'
import DatabaseConsolePage from './Pages/DatabaseConsolePage'
import SellerPortalPage from './Pages/SellerPortalPage'
import AdminPortalPage from './Pages/AdminPortalPage'
import { AboutPage, ContactPage } from './Pages/CompanyPages'
import {
  AccountPage,
  CartPage,
  CheckoutPage,
  WishlistPage,
} from './Pages/AccountAndCartPages'

function AppContent() {
  const [routePath, setRoutePath] = useState(getCurrentLocationPath)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const syncRoute = () => {
      setRoutePath(getCurrentLocationPath())
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  const route = matchRoute(routePath)

  // Dedicated workspace portals render their own role-gated workspace layout without storefront chrome
  if (route.name === 'seller') {
    return <SellerPortalPage />
  }
  if (route.name === 'admin') {
    return <AdminPortalPage />
  }
  if (route.name === 'database') {
    return <DatabaseConsolePage />
  }

  const renderStorefrontPage = () => {
    switch (route.name) {
      case 'shop':
        return <ShopPage key={route.query.toString()} query={route.query} />
      case 'product':
        return <ProductDetailPage key={route.params.id} productId={route.params.id} />
      case 'themes':
        return <ThemesPage />
      case 'themeDetail':
        return <ThemeDetailPage key={route.params.id} themeId={route.params.id} />
      case 'services':
        return <ServicesPage />
      case 'serviceDetail':
        return <ServiceDetailPage key={route.params.id} serviceId={route.params.id} />
      case 'visualizer':
        return <VisualizerPage />
      case 'about':
        return <AboutPage query={route.query} />
      case 'contact':
        return <ContactPage key={route.query.toString()} query={route.query} />
      case 'wishlist':
        return <WishlistPage />
      case 'cart':
        return <CartPage />
      case 'checkout':
        return <CheckoutPage />
      case 'account':
        return <AccountPage />
      case 'home':
      default:
        return <Home />
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F3EC] text-[#2C241E]">
      <Header routeName={route.name} onOpenSearch={() => setSearchOpen(true)} />

      <div className="flex-1">{renderStorefrontPage()}</div>

      <Footer />

      <SearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}

function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  )
}

export default App
