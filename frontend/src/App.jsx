import { useEffect, useState } from 'react'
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
import { AboutPage, ContactPage } from './Pages/CompanyPages'
import {
  AccountPage,
  CartPage,
  CheckoutPage,
  WishlistPage,
} from './Pages/AccountAndCartPages'

function App() {
  const [routePath, setRoutePath] = useState(getCurrentLocationPath)
  const [cartItems, setCartItems] = useState([])
  const [wishlistIds, setWishlistIds] = useState([])
  const [previewOrders, setPreviewOrders] = useState([])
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
  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0)

  const handleAddToCart = (product, qty = 1) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        )
      }
      return [...prev, { ...product, quantity: qty }]
    })
  }

  const handleUpdateQuantity = (productId, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  const handleRemoveCartItem = (productId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== productId))
  }

  const handleToggleWishlist = (productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    )
  }

  const handleCompletePreviewOrder = (order) => {
    setPreviewOrders((prev) => [order, ...prev])
    setCartItems([])
  }

  const renderPage = () => {
    switch (route.name) {
      case 'shop':
        return (
          <ShopPage
            key={route.query.toString()}
            query={route.query}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(p) => handleAddToCart(p, 1)}
          />
        )
      case 'product':
        return (
          <ProductDetailPage
            key={route.params.id}
            productId={route.params.id}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
          />
        )
      case 'themes':
        return <ThemesPage />
      case 'themeDetail':
        return (
          <ThemeDetailPage
            key={route.params.id}
            themeId={route.params.id}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(p) => handleAddToCart(p, 1)}
          />
        )
      case 'services':
        return <ServicesPage />
      case 'serviceDetail':
        return (
          <ServiceDetailPage
            key={route.params.id}
            serviceId={route.params.id}
          />
        )
      case 'visualizer':
        return <VisualizerPage />
      case 'about':
        return <AboutPage query={route.query} />
      case 'contact':
        return <ContactPage key={route.query.toString()} query={route.query} />
      case 'wishlist':
        return (
          <WishlistPage
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(p) => handleAddToCart(p, 1)}
          />
        )
      case 'cart':
        return (
          <CartPage
            items={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveCartItem}
          />
        )
      case 'checkout':
        return (
          <CheckoutPage
            items={cartItems}
            nextOrderCode={`AAG-${1001 + previewOrders.length}`}
            onCompletePreviewOrder={handleCompletePreviewOrder}
          />
        )
      case 'account':
        return (
          <AccountPage
            wishlistCount={wishlistIds.length}
            cartCount={cartCount}
            previewOrders={previewOrders}
          />
        )
      case 'home':
      default:
        return (
          <Home
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(p) => handleAddToCart(p, 1)}
          />
        )
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F3EC] text-[#302923]">
      <Header
        routeName={route.name}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <div className="flex-1">{renderPage()}</div>

      <Footer />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onAddToCart={(p) => handleAddToCart(p, 1)}
      />
    </div>
  )
}

export default App
