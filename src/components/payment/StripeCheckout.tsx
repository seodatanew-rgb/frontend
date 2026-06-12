import { useState, useEffect, useRef } from 'react'
import { CreditCard, Lock, Loader2, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { paymentAPI } from '../../services/api'

declare global {
  interface Window {
    Stripe: any
  }
}

interface StripeCheckoutProps {
  orderId: string
  orderTotal: number
  onSuccess: () => void
  onFailure: () => void
  onCancel: () => void
}

function loadStripeScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Stripe) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://js.stripe.com/v3/'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function StripeCheckout({
  orderId,
  orderTotal,
  onSuccess,
  onFailure,
  onCancel,
}: StripeCheckoutProps) {
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [error, setError] = useState('')
  const [clientSecret, setClientSecret] = useState('')
  const [paymentIntentId, setPaymentIntentId] = useState('')
  const [stripeReady, setStripeReady] = useState(false)
  const stripeRef = useRef<any>(null)
  const elementsRef = useRef<any>(null)
  const cardRef = useRef<any>(null)
  const mountedRef = useRef(false)

  useEffect(() => {
    initStripe()
    return () => {
      if (cardRef.current) cardRef.current.destroy()
    }
  }, [])

  const initStripe = async () => {
    // Load Stripe.js
    const loaded = await loadStripeScript()
    if (!loaded) {
      setError('Failed to load Stripe. Please try again.')
      setLoading(false)
      return
    }

    // Get publishable key from meta tag or env
    const pk = (import.meta as any).env?.VITE_STRIPE_PUBLISHABLE_KEY || ''
    if (!pk) {
      setError('Stripe is not configured. Please contact support.')
      setLoading(false)
      return
    }

    // Create payment intent on backend
    try {
      const res = await paymentAPI.createStripeIntent(orderId)
      setClientSecret(res.data.clientSecret)
      setPaymentIntentId(res.data.paymentIntentId)

      // Mount Stripe Elements
      stripeRef.current = window.Stripe(pk)
      elementsRef.current = stripeRef.current.elements()

      const style = {
        base: {
          color: '#e4e4e7',
          fontFamily: '"Inter", system-ui, sans-serif',
          fontSize: '15px',
          '::placeholder': { color: '#71717a' },
          backgroundColor: 'transparent',
        },
        invalid: { color: '#f87171', iconColor: '#f87171' },
      }

      cardRef.current = elementsRef.current.create('card', { style, hidePostalCode: false })

      // Wait for DOM then mount
      setTimeout(() => {
        if (document.getElementById('stripe-card-element')) {
          cardRef.current.mount('#stripe-card-element')
          cardRef.current.on('ready', () => setStripeReady(true))
          cardRef.current.on('change', (event: any) => {
            setError(event.error ? event.error.message : '')
          })
          mountedRef.current = true
        }
        setLoading(false)
      }, 100)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to initialize payment')
      setLoading(false)
    }
  }

  const handleSubmit = async () => {
    if (!stripeRef.current || !cardRef.current || !clientSecret) return
    setProcessing(true)
    setError('')

    try {
      const result = await stripeRef.current.confirmCardPayment(clientSecret, {
        payment_method: { card: cardRef.current },
      })

      if (result.error) {
        setError(result.error.message)
        setProcessing(false)
        return
      }

      if (result.paymentIntent?.status === 'succeeded') {
        // Confirm on backend
        await paymentAPI.confirmStripe(paymentIntentId, orderId)
        toast.success('Payment successful!')
        onSuccess()
      } else {
        setError('Payment was not completed. Please try again.')
        setProcessing(false)
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Payment failed. Please try again.')
      setProcessing(false)
    }
  }

  const formatPrice = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl w-full max-w-md shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <CreditCard size={18} className="text-brand-400" />
            <h2 className="font-semibold text-white">Card Payment</h2>
          </div>
          <button onClick={onCancel} className="text-zinc-500 hover:text-zinc-300 text-xl leading-none">&times;</button>
        </div>

        <div className="p-5 space-y-5">
          {/* Amount */}
          <div className="bg-zinc-800/50 border border-zinc-700 rounded-xl p-4 flex items-center justify-between">
            <span className="text-zinc-400 text-sm">Amount to pay</span>
            <span className="font-display font-bold text-white text-lg">{formatPrice(orderTotal)}</span>
          </div>

          {/* Card element */}
          <div>
            <label className="block text-xs text-zinc-400 mb-2 font-medium uppercase tracking-wider">
              Card Details
            </label>
            {loading ? (
              <div className="h-12 bg-zinc-800 rounded-xl animate-pulse flex items-center justify-center">
                <Loader2 size={16} className="animate-spin text-zinc-500" />
              </div>
            ) : (
              <div
                id="stripe-card-element"
                className="input p-3.5 min-h-[46px]"
              />
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-950/30 border border-red-800/40 rounded-xl p-3 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Test card hint */}
          <div className="bg-zinc-800/40 border border-zinc-700/50 rounded-xl p-3 text-xs text-zinc-500">
            <p className="font-medium text-zinc-400 mb-1">Test card</p>
            <p>4242 4242 4242 4242 · Any future date · Any CVC</p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              disabled={processing}
              className="btn-secondary flex-1 py-3"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading || processing || !stripeReady}
              className="btn-primary flex-1 py-3 flex items-center justify-center gap-2"
            >
              {processing ? (
                <><Loader2 size={16} className="animate-spin" /> Processing...</>
              ) : (
                <><Lock size={14} /> Pay {formatPrice(orderTotal)}</>
              )}
            </button>
          </div>

          <p className="text-center text-xs text-zinc-600 flex items-center justify-center gap-1">
            <Lock size={10} /> Secured by Stripe
          </p>
        </div>
      </div>
    </div>
  )
}
