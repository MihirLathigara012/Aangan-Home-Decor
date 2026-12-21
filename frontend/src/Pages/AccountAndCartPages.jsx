import { useState } from 'react'
import { PRODUCTS, formatInr } from '../data/catalog'
import { navigate } from '../utils/routeUtils'
import AppLink from '../Components/AppLink'
import PageHeader from '../Components/PageHeader'
import ProductCard from '../Components/ProductCard'
import { ArrowRightIcon } from '../Components/Icons'

/**
 * Saved Wishlist page (/wishlist).
 */
export function WishlistPage({ wishlistIds, onToggleWishlist, onAddToCart }) {
  const savedProducts = PRODUCTS.filter((p) => wishlistIds.includes(p.id))

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Saved Inspiration"
        title="Your Wishlist"
        description="Pieces you have saved while exploring Aangan themes and collections."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {savedProducts.length === 0 ? (
          <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-12 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#302923]">
              Your wishlist is empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#68594E]">
              Save wooden accents, lighting, ceramics, or wallpapers from our
              shop to revisit them anytime.
            </p>
            <AppLink
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#6B4632] px-7 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
            >
              <span>Explore Shop</span>
              <ArrowRightIcon />
            </AppLink>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {savedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted
                onToggleWishlist={onToggleWishlist}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

/**
 * Dedicated Shopping Cart page (/cart).
 */
export function CartPage({ items, onUpdateQuantity, onRemoveItem }) {
  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Shopping Bag"
        title="Your Shopping Cart"
        description="Review your selected home decor pieces before proceeding to checkout."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Cart' }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-12 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#302923]">
              Your shopping cart is empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#68594E]">
              Browse our curated collections to add furniture, lighting,
              wallpapers, or handmade ceramics.
            </p>
            <AppLink
              to="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#6B4632] px-7 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
            >
              <span>Shop Home Decor</span>
              <ArrowRightIcon />
            </AppLink>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <AppLink
                    to={`/product/${item.id}`}
                    className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[#E8DED1]"
                  >
                    <img
                      src={item.image}
                      alt={item.alt}
                      className="h-full w-full object-cover"
                    />
                  </AppLink>

                  <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8A6246]">
                        {item.category}
                      </p>
                      <h2 className="mt-0.5 font-serif text-lg font-semibold text-[#302923]">
                        <AppLink
                          to={`/product/${item.id}`}
                          className="hover:text-[#6B4632]"
                        >
                          {item.name}
                        </AppLink>
                      </h2>
                      <p className="mt-1 text-sm text-[#68594E]">
                        {formatInr(item.price)} each
                      </p>
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="inline-flex items-center rounded-full border border-[#D8C5B2] bg-[#F7F3EC]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, -1)}
                          aria-label="Decrease quantity"
                          className="cursor-pointer px-3 py-1.5 text-sm text-[#302923]"
                        >
                          &minus;
                        </button>
                        <span className="px-2 text-xs font-semibold text-[#302923]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.id, 1)}
                          aria-label="Increase quantity"
                          className="cursor-pointer px-3 py-1.5 text-sm text-[#302923]"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold text-[#302923]">
                          {formatInr(item.price * item.quantity)}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          className="mt-1 cursor-pointer text-xs text-[#8A6246] underline underline-offset-2 hover:text-[#3E2A20]"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="lg:col-span-4">
              <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                <h2 className="font-serif text-xl font-semibold text-[#302923]">
                  Order Summary
                </h2>
                <dl className="mt-5 space-y-3 border-b border-[#E3D8CB] pb-4 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-[#68594E]">Subtotal</dt>
                    <dd className="font-medium text-[#302923]">
                      {formatInr(subtotal)}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[#68594E]">Shipping</dt>
                    <dd className="font-medium text-[#302923]">
                      Complimentary over ₹5,000
                    </dd>
                  </div>
                </dl>
                <div className="mt-4 flex items-baseline justify-between">
                  <span className="text-sm font-medium text-[#302923]">
                    Estimated Total
                  </span>
                  <span className="font-serif text-2xl font-semibold text-[#3E2A20]">
                    {formatInr(subtotal)}
                  </span>
                </div>

                <AppLink
                  to="/checkout"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#6B4632] px-6 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRightIcon />
                </AppLink>
              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  )
}

/**
 * Checkout preview workflow page (/checkout).
 */
export function CheckoutPage({
  items,
  nextOrderCode,
  onCompletePreviewOrder,
}) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!fullName.trim() || !email.trim() || items.length === 0) return
    const order = {
      id: nextOrderCode,
      customerName: fullName.trim(),
      city: city.trim() || 'India',
      total: subtotal,
      itemCount: items.reduce((n, i) => n + i.quantity, 0),
    }
    onCompletePreviewOrder(order)
    setConfirmedOrder(order)
  }

  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Order Preview"
        title="Checkout"
        description="Complete your delivery details below to preview your Aangan order request (no online payment is charged)."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Cart', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        {confirmedOrder ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-8 text-center sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8A6246]">
              Preview Order Logged · {confirmedOrder.id}
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-[#302923]">
              Thank you, {confirmedOrder.customerName}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#68594E]">
              Your {confirmedOrder.itemCount}-item order preview totaling{' '}
              <strong className="text-[#302923]">
                {formatInr(confirmedOrder.total)}
              </strong>{' '}
              has been saved to your Customer Account preview for this session.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <AppLink
                to="/account"
                className="rounded-full bg-[#6B4632] px-6 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
              >
                View in My Account
              </AppLink>
              <AppLink
                to="/shop"
                className="rounded-full border border-[#D8C5B2] bg-[#F7F3EC] px-6 py-3 text-sm font-medium text-[#302923] hover:bg-[#E8DED1]"
              >
                Continue Shopping
              </AppLink>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-12 text-center">
            <h2 className="font-serif text-2xl font-semibold text-[#302923]">
              No items in checkout
            </h2>
            <p className="mt-2 text-sm text-[#68594E]">
              Add decor pieces to your bag before checking out.
            </p>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="mt-6 cursor-pointer rounded-full bg-[#6B4632] px-7 py-3 text-sm font-medium text-[#FBF9F5] hover:bg-[#3E2A20]"
            >
              Browse Shop
            </button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-8 lg:col-span-7"
            >
              <h2 className="font-serif text-2xl font-semibold text-[#302923]">
                Delivery Details
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6246]"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#D8C5B2] bg-[#F7F3EC] px-4 py-3 text-sm text-[#302923] focus:border-[#6B4632] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6246]"
                  >
                    Email
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#D8C5B2] bg-[#F7F3EC] px-4 py-3 text-sm text-[#302923] focus:border-[#6B4632] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6246]"
                >
                  Street Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#D8C5B2] bg-[#F7F3EC] px-4 py-3 text-sm text-[#302923] focus:border-[#6B4632] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="checkout-city"
                  className="block text-xs font-semibold uppercase tracking-[0.16em] text-[#8A6246]"
                >
                  City &amp; Pin Code
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-[#D8C5B2] bg-[#F7F3EC] px-4 py-3 text-sm text-[#302923] focus:border-[#6B4632] focus:outline-none"
                />
              </div>

              <div className="rounded-2xl border border-[#D8C5B2] bg-[#E8DED1]/70 p-4 text-xs leading-relaxed text-[#68594E]">
                Preview Notice: Payment gateway integration is not active in
                this frontend milestone. Submitting creates a local session
                order summary only.
              </div>

              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[#6B4632] px-6 py-3.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E2A20]"
              >
                Place Order Preview ({formatInr(subtotal)})
              </button>
            </form>

            <aside className="lg:col-span-5">
              <div className="rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
                <h2 className="font-serif text-xl font-semibold text-[#302923]">
                  Items ({items.length})
                </h2>
                <ul className="mt-4 divide-y divide-[#E3D8CB]">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#302923]">
                          {item.name}
                        </p>
                        <p className="text-xs text-[#68594E]">
                          Qty {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold text-[#302923]">
                        {formatInr(item.price * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex justify-between border-t border-[#E3D8CB] pt-4">
                  <span className="text-sm font-medium text-[#302923]">
                    Total
                  </span>
                  <span className="font-serif text-2xl font-semibold text-[#3E2A20]">
                    {formatInr(subtotal)}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </section>
    </main>
  )
}

/**
 * Customer Account overview page (/account).
 */
export function AccountPage({ wishlistCount, cartCount, previewOrders }) {
  return (
    <main className="bg-[#F7F3EC] pb-20">
      <PageHeader
        eyebrow="Customer Portal"
        title="My Aangan Account"
        description="View your saved wishlist items, shopping bag, and recent session order previews."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Account' }]}
      />

      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          <AppLink
            to="/wishlist"
            className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 transition-all hover:border-[#B7855A]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
              Wishlist
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#302923]">
              {wishlistCount}
            </p>
            <p className="mt-1 text-sm text-[#68594E]">
              Saved pieces ready to revisit
            </p>
          </AppLink>

          <AppLink
            to="/cart"
            className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 transition-all hover:border-[#B7855A]"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
              Shopping Bag
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#302923]">
              {cartCount}
            </p>
            <p className="mt-1 text-sm text-[#68594E]">
              Items currently in your cart
            </p>
          </AppLink>

          <div className="rounded-2xl border border-[#E3D8CB] bg-[#FBF9F5] p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8A6246]">
              Session Orders
            </p>
            <p className="mt-2 font-serif text-3xl font-semibold text-[#302923]">
              {previewOrders.length}
            </p>
            <p className="mt-1 text-sm text-[#68594E]">
              Preview requests placed this session
            </p>
          </div>
        </div>

        <div className="mt-10 rounded-3xl border border-[#E3D8CB] bg-[#FBF9F5] p-6 sm:p-8">
          <h2 className="font-serif text-2xl font-semibold text-[#302923]">
            Recent Preview Orders
          </h2>
          {previewOrders.length === 0 ? (
            <p className="mt-3 text-sm text-[#68594E]">
              No preview orders yet. Full customer sign-in and persistent order
              history require backend authentication in a later milestone.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-[#E3D8CB]">
              {previewOrders.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#302923]">{order.id}</p>
                    <p className="text-xs text-[#68594E]">
                      {order.customerName} &middot; {order.city} &middot;{' '}
                      {order.itemCount} items
                    </p>
                  </div>
                  <span className="font-serif text-lg font-semibold text-[#6B4632]">
                    {formatInr(order.total)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  )
}
