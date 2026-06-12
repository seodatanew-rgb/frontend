import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Package, MapPin, CreditCard, CheckCircle, Clock, Truck, XCircle, RefreshCw } from 'lucide-react'
import { orderAPI } from '../services/api'
import { useAuthStore } from '../context/authStore'
import { formatPrice, formatDate, statusColor } from '../utils/helpers'
import toast from 'react-hot-toast'
import RazorpayCheckout from '../components/payment/RazorpayCheckout'
import StripeCheckout from '../components/payment/StripeCheckout'

const STATUS_STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered']

type RetryState = 'idle' | 'razorpay' | 'stripe'

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()
  const { user } = useAuthStore()
  const [retryState, setRetryState] = useState<RetryState>('idle')

  const { data, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => orderAPI.getOne(id!),
    enabled: !!id,
  })

  const cancelMutation = useMutation({
    mutationFn: () => orderAPI.cancel(id!),
    onSuccess: () => {
      toast.success('Order cancelled')
      queryClient.invalidateQueries({ queryKey: ['order', id] })
      queryClient.invalidateQueries({ queryKey: ['my-orders'] })
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to cancel'),
  })

  const order = data?.data?.order

  const handleRetryPaymentSuccess = () => {
    setRetryState('idle')
    queryClient.invalidateQueries({ queryKey: ['order', id] })
    toast.success('Payment successful! Order is now being processed.')
  }

  const handleRetryPaymentFailure = () => {
    setRetryState('idle')
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-pulse">
        <div className="h-8 bg-zinc-800 rounded-xl w-64 mb-8" />
        <div className="grid md:grid-cols-2 gap-6">
          <div className="card h-48 bg-zinc-800" />
          <div className="card h-48 bg-zinc-800" />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-24 text-center">
        <h2 className="font-display text-2xl font-bold text-white mb-4">Order not found</h2>
        <Link to="/orders" className="btn-primary inline-flex">Back to Orders</Link>
      </div>
    )
  }

  const currentStep = STATUS_STEPS.indexOf(order.orderStatus)
  const isCancelled = order.orderStatus === 'Cancelled'
  const canCancel = !['Shipped', 'Delivered', 'Cancelled', 'Refunded'].includes(order.orderStatus)

  // Show retry button when: order is pending, not paid, and payment method is online
  const canRetryPayment =
    !order.isPaid &&
    order.orderStatus === 'Pending' &&
    ['razorpay', 'stripe'].includes(order.paymentMethod)

  return (
    <>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <Link to="/orders" className="text-zinc-500 hover:text-zinc-300 text-sm mb-2 inline-flex items-center gap-1">
              ← My Orders
            </Link>
            <h1 className="font-display text-2xl font-bold text-white">
              Order #{order._id.slice(-8).toUpperCase()}
            </h1>
            <p className="text-zinc-500 text-sm mt-1">Placed on {formatDate(order.createdAt)}</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap justify-end">
            <span className={statusColor(order.orderStatus)}>{order.orderStatus}</span>
            {canRetryPayment && (
              <button
                onClick={() => setRetryState(order.paymentMethod as RetryState)}
                className="flex items-center gap-1.5 text-brand-400 hover:text-brand-300 text-sm border border-brand-700/50 hover:border-brand-600 px-3 py-1.5 rounded-xl transition-colors"
              >
                <RefreshCw size={13} /> Retry Payment
              </button>
            )}
            {canCancel && (
              <button
                onClick={() => { if (confirm('Cancel this order?')) cancelMutation.mutate() }}
                disabled={cancelMutation.isPending}
                className="text-red-400 hover:text-red-300 text-sm border border-red-800/50 hover:border-red-700 px-3 py-1.5 rounded-xl transition-colors"
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>

        {/* Unpaid online order notice */}
        {canRetryPayment && (
          <div className="card p-4 mb-6 border-amber-800/50 bg-amber-950/20 flex items-center gap-3">
            <span className="text-amber-400 text-xl">⏳</span>
            <div>
              <p className="text-amber-400 font-medium text-sm">Payment Pending</p>
              <p className="text-amber-400/60 text-xs">Your order is reserved. Complete the payment to confirm it.</p>
            </div>
            <button
              onClick={() => setRetryState(order.paymentMethod as RetryState)}
              className="ml-auto btn-primary text-sm px-4 py-2"
            >
              Pay Now
            </button>
          </div>
        )}

        {/* Progress Tracker */}
        {!isCancelled && (
          <div className="card p-6 mb-6">
            <div className="flex items-center justify-between relative">
              <div className="absolute top-5 left-8 right-8 h-0.5 bg-zinc-700" />
              <div
                className="absolute top-5 left-8 h-0.5 bg-brand-500 transition-all duration-500"
                style={{ width: `${(currentStep / (STATUS_STEPS.length - 1)) * 100}%`, right: 'auto' }}
              />
              {STATUS_STEPS.map((status, i) => (
                <div key={status} className="relative flex flex-col items-center gap-2 z-10">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${
                    i <= currentStep
                      ? 'bg-brand-600 border-brand-500 text-white'
                      : 'bg-zinc-800 border-zinc-700 text-zinc-600'
                  }`}>
                    {i < currentStep ? <CheckCircle size={18} /> : i === currentStep ? <Clock size={18} /> : <div className="w-2 h-2 rounded-full bg-current" />}
                  </div>
                  <p className={`text-xs font-medium text-center ${i <= currentStep ? 'text-white' : 'text-zinc-600'}`}>{status}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {isCancelled && (
          <div className="card p-5 mb-6 border-red-900/50 bg-red-950/20 flex items-center gap-3">
            <XCircle size={20} className="text-red-400 shrink-0" />
            <div>
              <p className="text-red-400 font-medium text-sm">Order Cancelled</p>
              <p className="text-red-400/60 text-xs">This order has been cancelled. Refund (if applicable) will be processed within 5–7 business days.</p>
            </div>
          </div>
        )}

        {order.trackingNumber && (
          <div className="card p-4 mb-6 flex items-center gap-3">
            <Truck size={18} className="text-brand-400" />
            <div>
              <p className="text-white text-sm font-medium">Tracking Number</p>
              <p className="text-brand-400 text-sm font-mono">{order.trackingNumber}</p>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Shipping Address */}
          <div className="card p-5">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2 text-sm">
              <MapPin size={15} className="text-brand-400" /> Shipping Address
            </h3>
            <p className="text-white text-sm font-medium">{order.shippingAddress.fullName}</p>
            <p className="text-zinc-400 text-sm">{order.shippingAddress.addressLine1}</p>
            {order.shippingAddress.addressLine2 && <p className="text-zinc-400 text-sm">{order.shippingAddress.addressLine2}</p>}
            <p className="text-zinc-400 text-sm">{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.postalCode}</p>
            <p className="text-zinc-500 text-sm mt-1">📞 {order.shippingAddress.phone}</p>
          </div>

          {/* Payment Info */}
          <div className="card p-5">
            <h3 className="font-semibold text-white mb-3 flex items-center gap-2 text-sm">
              <CreditCard size={15} className="text-brand-400" /> Payment
            </h3>
            <p className="text-zinc-300 text-sm capitalize">
              {order.paymentMethod === 'cod' ? '💵 Cash on Delivery'
                : order.paymentMethod === 'razorpay' ? '🔐 Razorpay'
                : '💳 Card (Stripe)'}
            </p>
            <p className={`text-sm mt-1 ${order.isPaid ? 'text-emerald-400' : 'text-amber-400'}`}>
              {order.isPaid ? `✓ Paid on ${formatDate(order.paidAt!)}` : '⏳ Payment Pending'}
            </p>
            {order.paymentResult?.id && (
              <p className="text-zinc-600 text-xs mt-1 font-mono truncate">Ref: {order.paymentResult.id}</p>
            )}
          </div>
        </div>

        {/* Order Items */}
        <div className="card p-5 mb-6">
          <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
            <Package size={16} className="text-brand-400" /> Order Items
          </h3>
          <div className="space-y-4">
            {order.orderItems.map((item: any, i: number) => (
              <div key={i} className="flex items-center gap-4 pb-4 border-b border-zinc-800 last:border-0 last:pb-0">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-zinc-800 shrink-0">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-zinc-200 text-sm font-medium line-clamp-1">{item.name}</p>
                  <p className="text-zinc-500 text-xs mt-0.5">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                </div>
                <p className="font-medium text-white text-sm shrink-0">{formatPrice(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="card p-5">
          <h3 className="font-semibold text-white mb-4">Price Breakdown</h3>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between text-zinc-400">
              <span>Items Total</span>
              <span>{formatPrice(order.itemsPrice)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount {order.couponCode && `(${order.couponCode})`}</span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-400">
              <span>Tax (GST)</span>
              <span>{formatPrice(order.taxPrice)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Shipping</span>
              <span>{order.shippingPrice === 0 ? <span className="text-emerald-400">Free</span> : formatPrice(order.shippingPrice)}</span>
            </div>
            <div className="flex justify-between font-bold text-white text-base pt-3 border-t border-zinc-800">
              <span>Total {order.isPaid ? 'Paid' : 'Due'}</span>
              <span className="font-display text-lg">{formatPrice(order.totalPrice)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Retry Payment Overlays ── */}
      {retryState === 'razorpay' && (
        <RazorpayCheckout
          orderId={order._id}
          orderTotal={order.totalPrice}
          userName={order.shippingAddress.fullName}
          userEmail={user?.email || ''}
          userPhone={order.shippingAddress.phone}
          onSuccess={handleRetryPaymentSuccess}
          onFailure={handleRetryPaymentFailure}
        />
      )}

      {retryState === 'stripe' && (
        <StripeCheckout
          orderId={order._id}
          orderTotal={order.totalPrice}
          onSuccess={handleRetryPaymentSuccess}
          onFailure={handleRetryPaymentFailure}
          onCancel={handleRetryPaymentFailure}
        />
      )}
    </>
  )
}
