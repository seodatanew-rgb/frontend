import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useCartStore } from '../context/cartStore'
import { useAuthStore } from '../context/authStore'
import { orderAPI } from '../services/api'
import { formatPrice } from '../utils/helpers'
import { MapPin, CreditCard, Truck, ChevronRight, Lock } from 'lucide-react'
import toast from 'react-hot-toast'
import RazorpayCheckout from '../components/payment/RazorpayCheckout'
import StripeCheckout from '../components/payment/StripeCheckout'

const STEPS = ['Address', 'Payment', 'Review']

const INDIAN_STATES = [
  'Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat',
  'Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh',
  'Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab',
  'Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh',
  'Uttarakhand','West Bengal','Delhi','Jammu and Kashmir','Ladakh',
]

type PaymentState = 'idle' | 'razorpay' | 'stripe'

export default function CheckoutPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { items, clearCart } = useCartStore()
  const { user } = useAuthStore()

  const { couponCode, discount = 0 } = (location.state as any) || {}

  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [createdOrderId, setCreatedOrderId] = useState<string | null>(null)
  const [paymentState, setPaymentState] = useState<PaymentState>('idle')

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  })
  const [paymentMethod, setPaymentMethod] = useState('cod')

  const subtotal = items.reduce((sum, item) => {
    const price = item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price
    return sum + price * item.quantity
  }, 0)
  const tax = Math.round((subtotal - discount) * 0.18)
  const shipping = subtotal > 500 ? 0 : 49
  const total = subtotal - discount + tax + shipping

  const handleAddressNext = (e: React.FormEvent) => {
    e.preventDefault()
    const required = ['fullName', 'phone', 'addressLine1', 'city', 'state', 'postalCode']
    for (const field of required) {
      if (!address[field as keyof typeof address]) {
        toast.error(`Please fill in ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`)
        return
      }
    }
    setStep(1)
  }

  // Step 1: Create the order in DB, then route to payment gateway
  const handlePlaceOrder = async () => {
    setLoading(true)
    try {
      const orderItems = items.map((item) => ({
        product: item._id,
        name: item.name,
        image: item.image,
        price: item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price,
        quantity: item.quantity,
      }))

      const res = await orderAPI.create({
        orderItems,
        shippingAddress: address,
        paymentMethod,
        couponCode,
      })

      const order = res.data.order
      setCreatedOrderId(order._id)

      if (paymentMethod === 'cod') {
        clearCart()
        toast.success('Order placed successfully!')
        navigate(`/orders/${order._id}`, { replace: true })
      } else if (paymentMethod === 'razorpay') {
        setPaymentState('razorpay')
      } else if (paymentMethod === 'stripe') {
        setPaymentState('stripe')
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to place order')
    } finally {
      setLoading(false)
    }
  }

  // Called when any gateway payment succeeds
  const handlePaymentSuccess = () => {
    clearCart()
    navigate(`/orders/${createdOrderId}`, { replace: true })
  }

  // Called when payment is cancelled / fails
  const handlePaymentFailure = () => {
    setPaymentState('idle')
    // Keep the order in DB (Pending) — user can retry from OrderDetailPage
    if (createdOrderId) {
      navigate(`/orders/${createdOrderId}`, { replace: true })
    }
  }

  if (items.length === 0 && !createdOrderId) {
    navigate('/cart')
    return null
  }

  return (
    <>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="font-display text-3xl font-bold text-white mb-8">Checkout</h1>

        {/* Step Indicator */}
        <div className="flex items-center gap-2 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                i === step ? 'bg-brand-600 text-white' : i < step ? 'bg-brand-900/50 text-brand-400' : 'bg-zinc-800 text-zinc-500'
              }`}>
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${
                  i < step ? 'bg-brand-500 text-white' : i === step ? 'bg-white text-brand-700' : 'bg-zinc-700 text-zinc-400'
                }`}>
                  {i < step ? '✓' : i + 1}
                </span>
                {s}
              </div>
              {i < STEPS.length - 1 && <ChevronRight size={16} className="text-zinc-700" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Step 0: Address */}
            {step === 0 && (
              <form onSubmit={handleAddressNext} className="card p-6 space-y-4 animate-fade-in">
                <h2 className="font-display font-bold text-white text-lg flex items-center gap-2">
                  <MapPin size={18} className="text-brand-400" /> Shipping Address
                </h2>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Full Name *</label>
                    <input className="input" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} placeholder="John Doe" />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Phone *</label>
                    <input className="input" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} placeholder="+91 98765 43210" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Address Line 1 *</label>
                  <input className="input" value={address.addressLine1} onChange={(e) => setAddress({ ...address, addressLine1: e.target.value })} placeholder="House/Flat No., Street" />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Address Line 2</label>
                  <input className="input" value={address.addressLine2} onChange={(e) => setAddress({ ...address, addressLine2: e.target.value })} placeholder="Area, Landmark (optional)" />
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">City *</label>
                    <input className="input" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} placeholder="Kolkata" />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">State *</label>
                    <select className="input" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })}>
                      <option value="">Select State</option>
                      {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Pincode *</label>
                    <input className="input" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} placeholder="700001" maxLength={6} />
                  </div>
                </div>
                <button type="submit" className="btn-primary w-full py-3 flex items-center justify-center gap-2 mt-2">
                  Continue to Payment <ChevronRight size={16} />
                </button>
              </form>
            )}

            {/* Step 1: Payment */}
            {step === 1 && (
              <div className="card p-6 animate-fade-in">
                <h2 className="font-display font-bold text-white text-lg flex items-center gap-2 mb-5">
                  <CreditCard size={18} className="text-brand-400" /> Payment Method
                </h2>
                <div className="space-y-3">
                  {[
                    { value: 'cod', label: 'Cash on Delivery', desc: 'Pay when your order arrives', icon: '💵' },
                    { value: 'razorpay', label: 'Razorpay', desc: 'UPI, Netbanking, Cards, Wallets & more', icon: '🔐' },
                    { value: 'stripe', label: 'Credit / Debit Card', desc: 'Powered by Stripe — all cards accepted', icon: '💳' },
                  ].map((opt) => (
                    <label key={opt.value} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${paymentMethod === opt.value ? 'border-brand-500 bg-brand-950/30' : 'border-zinc-700 hover:border-zinc-600'}`}>
                      <input type="radio" name="payment" value={opt.value} checked={paymentMethod === opt.value} onChange={() => setPaymentMethod(opt.value)} className="accent-brand-500" />
                      <span className="text-2xl">{opt.icon}</span>
                      <div>
                        <p className="font-medium text-white text-sm">{opt.label}</p>
                        <p className="text-zinc-500 text-xs">{opt.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>

                {paymentMethod === 'razorpay' && (
                  <div className="mt-4 p-4 bg-zinc-800/50 rounded-xl text-sm text-zinc-400 border border-zinc-700 space-y-1">
                    <p>✅ Supports UPI (GPay, PhonePe, Paytm), Netbanking, Credit/Debit Cards, and Wallets.</p>
                    <p>⚡ Instant payment confirmation with signature verification.</p>
                  </div>
                )}

                {paymentMethod === 'stripe' && (
                  <div className="mt-4 p-4 bg-zinc-800/50 rounded-xl text-sm text-zinc-400 border border-zinc-700 space-y-1">
                    <p>🔒 Your card details are encrypted end-to-end by Stripe. We never store card numbers.</p>
                    <p>💳 Accepts Visa, Mastercard, Amex, and Rupay.</p>
                  </div>
                )}

                <div className="flex gap-3 mt-6">
                  <button onClick={() => setStep(0)} className="btn-secondary flex-1 py-3">← Back</button>
                  <button onClick={() => setStep(2)} className="btn-primary flex-1 py-3 flex items-center justify-center gap-2">
                    Review Order <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Review */}
            {step === 2 && (
              <div className="space-y-4 animate-fade-in">
                {/* Address Review */}
                <div className="card p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold text-white flex items-center gap-2 text-sm"><MapPin size={15} className="text-brand-400" /> Delivering to</h3>
                    <button onClick={() => setStep(0)} className="text-xs text-brand-400 hover:text-brand-300">Edit</button>
                  </div>
                  <p className="text-white text-sm font-medium">{address.fullName}</p>
                  <p className="text-zinc-400 text-sm">{address.addressLine1}{address.addressLine2 ? `, ${address.addressLine2}` : ''}</p>
                  <p className="text-zinc-400 text-sm">{address.city}, {address.state} — {address.postalCode}</p>
                  <p className="text-zinc-400 text-sm">📞 {address.phone}</p>
                </div>

                {/* Payment Review */}
                <div className="card p-5">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-white flex items-center gap-2 text-sm"><CreditCard size={15} className="text-brand-400" /> Payment</h3>
                    <button onClick={() => setStep(1)} className="text-xs text-brand-400 hover:text-brand-300">Edit</button>
                  </div>
                  <p className="text-zinc-300 text-sm capitalize">
                    {paymentMethod === 'cod' ? '💵 Cash on Delivery'
                      : paymentMethod === 'razorpay' ? '🔐 Razorpay (UPI / Netbanking / Cards)'
                      : '💳 Credit / Debit Card (Stripe)'}
                  </p>
                </div>

                {/* Items Review */}
                <div className="card p-5">
                  <h3 className="font-semibold text-white text-sm mb-3 flex items-center gap-2"><Truck size={15} className="text-brand-400" /> Order Items ({items.length})</h3>
                  <div className="space-y-3">
                    {items.map((item) => {
                      const price = item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price
                      return (
                        <div key={item._id} className="flex items-center gap-3">
                          <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-zinc-800" />
                          <div className="flex-1 min-w-0">
                            <p className="text-zinc-300 text-xs line-clamp-1">{item.name}</p>
                            <p className="text-zinc-500 text-xs">Qty: {item.quantity}</p>
                          </div>
                          <p className="text-white text-sm font-medium shrink-0">{formatPrice(price * item.quantity)}</p>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="btn-primary w-full py-3.5 flex items-center justify-center gap-2 text-base"
                >
                  <Lock size={16} />
                  {loading
                    ? 'Processing...'
                    : paymentMethod === 'cod'
                      ? `Place Order — ${formatPrice(total)}`
                      : `Proceed to Pay — ${formatPrice(total)}`}
                </button>
                <p className="text-center text-xs text-zinc-600">By placing an order you agree to our Terms & Conditions</p>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="card p-5 h-fit">
            <h3 className="font-semibold text-white mb-4">Price Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Coupon Discount</span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>GST (18%)</span>
                <span>{formatPrice(tax)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Shipping</span>
                <span>{shipping === 0 ? <span className="text-emerald-400">Free</span> : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between font-bold text-white text-base pt-3 border-t border-zinc-800">
                <span>Total</span>
                <span className="font-display text-lg">{formatPrice(total)}</span>
              </div>
            </div>
            <div className="mt-4 p-3 bg-emerald-900/20 border border-emerald-800/40 rounded-xl flex items-center gap-2 text-xs text-emerald-400">
              🔒 100% Secure Checkout
            </div>
          </div>
        </div>
      </div>

      {/* ── Payment Overlays ── */}
      {paymentState === 'razorpay' && createdOrderId && (
        <RazorpayCheckout
          orderId={createdOrderId}
          orderTotal={total}
          userName={user?.name || address.fullName}
          userEmail={user?.email || ''}
          userPhone={address.phone}
          onSuccess={handlePaymentSuccess}
          onFailure={handlePaymentFailure}
        />
      )}

      {paymentState === 'stripe' && createdOrderId && (
        <StripeCheckout
          orderId={createdOrderId}
          orderTotal={total}
          onSuccess={handlePaymentSuccess}
          onFailure={handlePaymentFailure}
          onCancel={handlePaymentFailure}
        />
      )}
    </>
  )
}
