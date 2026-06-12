import { Link } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, X } from 'lucide-react'
import { useState } from 'react'
import { useCartStore } from '../context/cartStore'
import { couponAPI } from '../services/api'
import { formatPrice } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart } = useCartStore()
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null)
  const [couponLoading, setCouponLoading] = useState(false)

  const subtotal = items.reduce((sum, item) => {
    const price = item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price
    return sum + price * item.quantity
  }, 0)

  const discount = appliedCoupon?.discount || 0
  const shipping = subtotal > 500 ? 0 : 49
  const tax = Math.round((subtotal - discount) * 0.18)
  const total = subtotal - discount + tax + shipping

  const handleCoupon = async () => {
    if (!couponInput.trim()) return
    setCouponLoading(true)
    try {
      const res = await couponAPI.validate(couponInput, subtotal)
      setAppliedCoupon({ code: couponInput.toUpperCase(), discount: res.data.discount })
      toast.success(`Coupon applied! Saved ${formatPrice(res.data.discount)}`)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Invalid coupon')
    } finally {
      setCouponLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-24 text-center">
        <div className="text-6xl mb-6">🛒</div>
        <h2 className="font-display text-3xl font-bold text-white mb-3">Your cart is empty</h2>
        <p className="text-zinc-500 mb-8">Add some products to get started!</p>
        <Link to="/products" className="btn-primary inline-flex items-center gap-2 py-3 px-8 text-base">
          <ShoppingBag size={18} /> Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-3xl font-bold text-white">Your Cart ({items.length})</h1>
        <button onClick={clearCart} className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1.5 transition-colors">
          <Trash2 size={14} /> Clear All
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => {
            const price = item.discountPrice && item.discountPrice > 0 ? item.discountPrice : item.price
            return (
              <div key={item._id} className="card p-4 flex gap-4">
                <Link to={`/products/${item._id}`} className="shrink-0 w-24 h-24 rounded-xl overflow-hidden bg-zinc-800">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/products/${item._id}`} className="font-medium text-white hover:text-brand-300 transition-colors line-clamp-2 text-sm leading-snug">
                    {item.name}
                  </Link>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-display font-bold text-white">{formatPrice(price)}</span>
                    {item.discountPrice && item.discountPrice > 0 && item.discountPrice < item.price && (
                      <span className="text-zinc-600 line-through text-sm">{formatPrice(item.price)}</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center bg-zinc-800 border border-zinc-700 rounded-lg overflow-hidden">
                      <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="w-8 h-8 flex items-center justify-center hover:bg-zinc-700 transition-colors text-zinc-400 hover:text-white">
                        <Minus size={13} />
                      </button>
                      <span className="w-10 text-center text-sm font-medium text-white">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item._id, Math.min(item.stock, item.quantity + 1))} className="w-8 h-8 flex items-center justify-center hover:bg-zinc-700 transition-colors text-zinc-400 hover:text-white">
                        <Plus size={13} />
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-medium text-white text-sm">{formatPrice(price * item.quantity)}</span>
                      <button onClick={() => removeItem(item._id)} className="text-zinc-600 hover:text-red-400 transition-colors">
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="card p-5">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2"><Tag size={16} className="text-brand-400" /> Apply Coupon</h3>
            {appliedCoupon ? (
              <div className="flex items-center justify-between p-3 bg-emerald-900/30 border border-emerald-800/50 rounded-xl">
                <div>
                  <p className="text-emerald-400 text-sm font-medium">{appliedCoupon.code}</p>
                  <p className="text-emerald-400/70 text-xs">Saved {formatPrice(appliedCoupon.discount)}</p>
                </div>
                <button onClick={() => { setAppliedCoupon(null); setCouponInput('') }} className="text-emerald-400 hover:text-emerald-300">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)} placeholder="Enter code" className="input flex-1 py-2.5 text-sm" onKeyDown={(e) => e.key === 'Enter' && handleCoupon()} />
                <button onClick={handleCoupon} disabled={couponLoading} className="btn-primary py-2 px-4 text-sm">
                  {couponLoading ? '...' : 'Apply'}
                </button>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="card p-5">
            <h3 className="font-semibold text-white mb-4">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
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
              {subtotal <= 500 && (
                <p className="text-xs text-zinc-600">Add {formatPrice(500 - subtotal)} more for free shipping</p>
              )}
              <div className="flex justify-between font-bold text-white text-base pt-3 border-t border-zinc-800">
                <span>Total</span>
                <span className="font-display text-lg">{formatPrice(total)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              state={{ couponCode: appliedCoupon?.code, discount, total }}
              className="btn-primary w-full text-center flex items-center justify-center gap-2 mt-5 py-3"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </Link>
          </div>

          <div className="text-center text-xs text-zinc-600">🔒 Secure checkout powered by Stripe</div>
        </div>
      </div>
    </div>
  )
}
