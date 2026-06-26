import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { createOrder, previewCheckout, verifyPortonePayment } from '../api/orders'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import CartIcon from '../components/CartIcon'
import { formatPrice } from '../utils/formatPrice'
import { isPortoneEnabled, requestPortonePayment } from '../utils/portone'

const SHIPPING_OPTIONS = [
  { id: 'standard', label: 'Standard Ground', fee: 9.99, days: '4 to 6 business days' },
  { id: 'express', label: 'Express', fee: 19.99, days: '2 to 3 business days' },
]

const PACKAGE_PROTECTION_FEE = 3.19

function CheckoutSection({ title, summary, open, onToggle, children }) {
  return (
    <div className={`co-section${open ? ' co-section--open' : ''}`}>
      <button type="button" className="co-section__head" onClick={onToggle}>
        <div className="co-section__head-text">
          <span className="co-section__label">{title}</span>
          {!open && summary ? <span className="co-section__summary">{summary}</span> : null}
        </div>
        <span className="co-section__chevron" aria-hidden="true">
          ›
        </span>
      </button>
      {open ? <div className="co-section__body">{children}</div> : null}
    </div>
  )
}

function Checkout() {
  const { user, loading: authLoading } = useAuth()
  const { syncCart } = useCart()
  const navigate = useNavigate()
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [discountCode, setDiscountCode] = useState('')
  const [packageProtection, setPackageProtection] = useState(true)
  const [paymentPlan, setPaymentPlan] = useState('now')
  const [shippingMethod, setShippingMethod] = useState('standard')
  const [openSection, setOpenSection] = useState('ship')
  const [form, setForm] = useState({
    recipientName: '',
    phone: '',
    postalCode: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: 'US',
    paymentMethod: 'card',
    customerNote: '',
  })

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    setForm((prev) => ({
      ...prev,
      recipientName: user.name || prev.recipientName,
      addressLine1: user.address || prev.addressLine1,
    }))

    previewCheckout({
      shippingMethod,
      packageProtection,
    })
      .then(setPreview)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user])

  useEffect(() => {
    if (!user || loading) return

    previewCheckout({
      shippingMethod,
      packageProtection,
    })
      .then(setPreview)
      .catch((err) => setError(err.message))
  }, [user, shippingMethod, packageProtection, loading])

  const shippingOption = SHIPPING_OPTIONS.find((o) => o.id === shippingMethod) || SHIPPING_OPTIONS[0]

  const pricing = useMemo(() => {
    if (!preview) return null

    return {
      subtotal: preview.subtotal,
      shippingFee: preview.shippingFee,
      protectionFee: preview.protectionFee ?? 0,
      estimatedTax: preview.tax ?? 0,
      itemCount: preview.itemCount,
      total: preview.total,
      portoneAmount: preview.portoneAmount,
    }
  }, [preview])

  const shipSummary = useMemo(() => {
    const parts = [
      form.recipientName,
      form.addressLine1,
      form.addressLine2,
      [form.city, form.state, form.postalCode].filter(Boolean).join(', '),
      form.country,
    ].filter(Boolean)
    return parts.join(', ') || 'Add your shipping address'
  }, [form])

  const toggleSection = (id) => {
    setOpenSection((current) => (current === id ? '' : id))
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const orderPayload = {
        shippingAddress: {
          recipientName: form.recipientName,
          phone: form.phone,
          postalCode: form.postalCode,
          addressLine1: form.addressLine1,
          addressLine2: form.addressLine2,
          city: form.city,
          country: form.country,
        },
        paymentMethod: form.paymentMethod,
        shippingMethod,
        packageProtection,
        shippingLabel: shippingOption.label,
        paymentPlan,
        customerNote: form.customerNote,
      }

      const result = await createOrder(orderPayload)

      if (result.portone) {
        if (!isPortoneEnabled()) {
          throw new Error('Portone payment is not configured on the client.')
        }

        let impUid = result.portone.imp_uid
        let merchantUid = result.portone.merchantUid

        if (!result.portone.skipPayment) {
          const paymentResponse = await requestPortonePayment({
            impCode: import.meta.env.VITE_PORTONE_IMP_CODE,
            payMethod: form.paymentMethod === 'paypal' ? 'paypal' : 'card',
            merchantUid: result.portone.merchantUid,
            name: result.portone.name,
            amount: result.portone.amount,
            buyerEmail: user.email,
            buyerName: form.recipientName,
            buyerTel: form.phone,
            buyerAddr: form.addressLine1,
            buyerPostcode: form.postalCode,
          })

          impUid = paymentResponse.imp_uid
          merchantUid = paymentResponse.merchant_uid
        }

        if (!merchantUid) {
          throw new Error('Payment reference is missing. Please try again.')
        }

        const order = await verifyPortonePayment({
          imp_uid: impUid,
          merchant_uid: merchantUid,
        })

        syncCart({ items: [] })
        navigate(`/orders/complete/${order._id}`, { replace: true })
        return
      }

      syncCart({ items: [] })
      navigate(`/orders/complete/${result.data._id}`, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (authLoading || loading) {
    return <p className="state co-loading">Loading checkout...</p>
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: '/checkout' }} replace />
  }

  if (!preview?.items?.length) {
    return (
      <div className="co-page">
        <header className="co-topbar">
          <Link to="/" className="co-topbar__brand">
            Shop Mall
          </Link>
          <Link to="/cart" className="co-topbar__bag" aria-label="Cart">
            <CartIcon size={20} />
          </Link>
        </header>
        <div className="co-page__empty">
          <p>Your cart is empty. Add items before checking out.</p>
          <Link to="/products" className="co-pay-btn co-pay-btn--inline">
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="co-page">
      <header className="co-topbar">
        <Link to="/" className="co-topbar__brand">
          Shop Mall
        </Link>
        <Link to="/cart" className="co-topbar__bag" aria-label="Cart">
          <CartIcon size={20} />
        </Link>
      </header>

      <div className="co-layout">
        <div className="co-main">
          <div className="co-main__identity">
            <span className="co-main__shop">shop</span>
            <span className="co-main__email">{user.email}</span>
          </div>

          {error ? <p className="co-alert co-alert--error">{error}</p> : null}

          <form className="co-form" onSubmit={handleSubmit}>
            <CheckoutSection
              title="Ship to"
              summary={shipSummary}
              open={openSection === 'ship'}
              onToggle={() => toggleSection('ship')}
            >
              <div className="co-fields">
                <label>
                  Full name
                  <input name="recipientName" value={form.recipientName} onChange={handleChange} required />
                </label>
                <label>
                  Phone
                  <input name="phone" type="tel" value={form.phone} onChange={handleChange} required />
                </label>
                <label>
                  Address
                  <input name="addressLine1" value={form.addressLine1} onChange={handleChange} required />
                </label>
                <label>
                  Apartment, suite, etc.
                  <input name="addressLine2" value={form.addressLine2} onChange={handleChange} />
                </label>
                <div className="co-fields__row">
                  <label>
                    City
                    <input name="city" value={form.city} onChange={handleChange} />
                  </label>
                  <label>
                    State
                    <input name="state" value={form.state} onChange={handleChange} />
                  </label>
                  <label>
                    ZIP code
                    <input name="postalCode" value={form.postalCode} onChange={handleChange} required />
                  </label>
                </div>
                <label>
                  Country
                  <input name="country" value={form.country} onChange={handleChange} />
                </label>
              </div>
            </CheckoutSection>

            <CheckoutSection
              title="Shipping"
              summary={
                pricing?.shippingFee === 0
                  ? `Standard Ground — Free · ${shippingOption.days}`
                  : `${shippingOption.label} — ${formatPrice(pricing?.shippingFee ?? 0)} · ${shippingOption.days}`
              }
              open={openSection === 'shipping'}
              onToggle={() => toggleSection('shipping')}
            >
              <div className="co-radio-list">
                {SHIPPING_OPTIONS.map((option) => {
                  const fee =
                    preview.shippingFee === 0 && option.id === 'standard'
                      ? 0
                      : option.fee
                  return (
                    <label key={option.id} className="co-radio-card">
                      <input
                        type="radio"
                        name="shippingMethod"
                        value={option.id}
                        checked={shippingMethod === option.id}
                        onChange={() => setShippingMethod(option.id)}
                      />
                      <span className="co-radio-card__content">
                        <strong>
                          {option.label} — {fee === 0 ? 'Free' : formatPrice(fee)}
                        </strong>
                        <span>{option.days}</span>
                      </span>
                    </label>
                  )
                })}
              </div>
            </CheckoutSection>

            <CheckoutSection
              title="Plan"
              summary={paymentPlan === 'now' ? 'Pay now' : 'Pay in installments'}
              open={openSection === 'plan'}
              onToggle={() => toggleSection('plan')}
            >
              <div className="co-radio-list">
                <label className="co-radio-card">
                  <input
                    type="radio"
                    name="paymentPlan"
                    value="now"
                    checked={paymentPlan === 'now'}
                    onChange={() => setPaymentPlan('now')}
                  />
                  <span className="co-radio-card__content">
                    <strong>Pay now</strong>
                    <span>Pay the entire amount today.</span>
                  </span>
                </label>
                <label className="co-radio-card">
                  <input
                    type="radio"
                    name="paymentPlan"
                    value="installments"
                    checked={paymentPlan === 'installments'}
                    onChange={() => setPaymentPlan('installments')}
                  />
                  <span className="co-radio-card__content">
                    <strong>Pay in installments</strong>
                    <span>
                      Starting at {formatPrice((pricing?.total ?? 0) / 4)} / 2 weeks with no interest.
                    </span>
                  </span>
                </label>
              </div>
            </CheckoutSection>

            <CheckoutSection
              title="Payment"
              summary={
                isPortoneEnabled()
                  ? 'Secured by Portone'
                  : 'Demo payment mode'
              }
              open={openSection === 'payment'}
              onToggle={() => toggleSection('payment')}
            >
              <div className="co-fields">
                <label>
                  Payment method
                  <select name="paymentMethod" value={form.paymentMethod} onChange={handleChange}>
                    <option value="card">Credit / Debit Card</option>
                    <option value="paypal">PayPal</option>
                    <option value="bank_transfer">Bank Transfer</option>
                  </select>
                </label>
                {isPortoneEnabled() ? (
                  <p className="co-demo-note">
                    Payment is processed via Portone (KG Inicis test). Charge amount:{' '}
                    <strong>{pricing?.portoneAmount?.toLocaleString('en-US')} KRW</strong>
                    {' '}(from {formatPrice(pricing?.total ?? 0)} USD). Test payments auto-cancel
                    daily around 23:00–23:50 KST.
                  </p>
                ) : (
                  <p className="co-demo-note">
                    Portone is not configured. Orders will be completed in demo mode without a real
                    charge.
                  </p>
                )}
              </div>
            </CheckoutSection>

            <label className="co-addon">
              <input
                type="checkbox"
                checked={packageProtection}
                onChange={(e) => setPackageProtection(e.target.checked)}
              />
              <span className="co-addon__icon" aria-hidden="true">
                📦
              </span>
              <span className="co-addon__text">
                <strong>Free Returns + Package Protection</strong>
                <span>for {formatPrice(PACKAGE_PROTECTION_FEE)}</span>
              </span>
            </label>

            <button type="submit" className="co-pay-btn" disabled={submitting}>
              {submitting ? 'Processing...' : paymentPlan === 'now' ? 'Pay now' : 'Continue with installments'}
            </button>

            <p className="co-guest">
              <Link to="/login">Check out as guest</Link>
            </p>

            <nav className="co-footer-links" aria-label="Policies">
              <a href="#refund">Refund policy</a>
              <a href="#shipping">Shipping</a>
              <a href="#privacy">Privacy policy</a>
              <a href="#terms">Terms of service</a>
              <a href="#contact">Contact</a>
            </nav>
          </form>
        </div>

        <aside className="co-sidebar">
          <ul className="co-sidebar__items">
            {packageProtection ? (
              <li className="co-sidebar__item">
                <div className="co-sidebar__thumb co-sidebar__thumb--addon">📦</div>
                <div className="co-sidebar__info">
                  <p className="co-sidebar__name">Free Returns + Package Protection</p>
                  <p className="co-sidebar__price">{formatPrice(PACKAGE_PROTECTION_FEE)}</p>
                </div>
                <span className="co-sidebar__qty">1</span>
              </li>
            ) : null}

            {preview.items.map((item) => (
              <li key={`${item.product}-${item.fit}-${item.color}`} className="co-sidebar__item">
                <div className="co-sidebar__thumb">
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <span>{item.name?.[0]}</span>
                  )}
                </div>
                <div className="co-sidebar__info">
                  <p className="co-sidebar__name">{item.name}</p>
                  <p className="co-sidebar__meta">
                    {[item.color, item.fit, item.neckSize, item.sleeveLength]
                      .filter(Boolean)
                      .join(' / ')}
                  </p>
                  <p className="co-sidebar__price">{formatPrice(item.lineTotal)}</p>
                </div>
                <span className="co-sidebar__qty">{item.quantity}</span>
              </li>
            ))}
          </ul>

          <div className="co-rewards">
            <span>✨</span>
            <p>You&apos;re 1,000 points away from a reward</p>
          </div>

          <div className="co-discount">
            <input
              type="text"
              placeholder="Discount code or gift card"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
            />
            <button type="button" disabled={!discountCode.trim()}>
              Apply
            </button>
          </div>

          <div className="co-totals">
            <div className="co-totals__row">
              <span>Subtotal · {pricing?.itemCount} items</span>
              <span>
                {formatPrice((pricing?.subtotal ?? 0) + (pricing?.protectionFee ?? 0))}
              </span>
            </div>
            <div className="co-totals__row">
              <span>
                Shipping
                <button type="button" className="co-info" aria-label="Shipping info">
                  ⓘ
                </button>
              </span>
              <span>
                {pricing?.shippingFee === 0 ? 'Free' : formatPrice(pricing?.shippingFee ?? 0)}
              </span>
            </div>
            <div className="co-totals__row">
              <span>
                Estimated taxes
                <button type="button" className="co-info" aria-label="Tax info">
                  ⓘ
                </button>
              </span>
              <span>{formatPrice(pricing?.estimatedTax ?? 0)}</span>
            </div>
            <div className="co-totals__row co-totals__row--total">
              <span>Total</span>
              <span>
                <small>USD</small> {formatPrice(pricing?.total ?? 0)}
              </span>
            </div>
            {isPortoneEnabled() && pricing?.portoneAmount ? (
              <p className="co-portone-amount">
                Portone charge: {pricing.portoneAmount.toLocaleString('en-US')} KRW
              </p>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  )
}

export default Checkout
