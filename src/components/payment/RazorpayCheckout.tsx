import { useEffect, useRef } from 'react'
import toast from 'react-hot-toast'
import { paymentAPI } from '../../services/api'

declare global {
  interface Window {
    Razorpay: any
  }
}

interface RazorpayCheckoutProps {
  orderId: string
  orderTotal: number
  userName: string
  userEmail: string
  userPhone?: string
  onSuccess: () => void
  onFailure: () => void
}

// Dynamically load Razorpay SDK
function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export default function RazorpayCheckout({
  orderId,
  orderTotal,
  userName,
  userEmail,
  userPhone,
  onSuccess,
  onFailure,
}: RazorpayCheckoutProps) {
  const launchedRef = useRef(false)

  useEffect(() => {
    if (launchedRef.current) return
    launchedRef.current = true
    handlePayment()
  }, [])

  const handlePayment = async () => {
    const scriptLoaded = await loadRazorpayScript()
    if (!scriptLoaded) {
      toast.error('Failed to load Razorpay. Please check your connection.')
      onFailure()
      return
    }

    let razorpayOrderData: any
    try {
      const res = await paymentAPI.createRazorpayOrder(orderId)
      razorpayOrderData = res.data
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to initiate payment')
      onFailure()
      return
    }

    const options = {
      key: razorpayOrderData.key,
      amount: razorpayOrderData.amount,
      currency: razorpayOrderData.currency,
      name: 'ShopVerse',
      description: `Order #${orderId.slice(-8).toUpperCase()}`,
      order_id: razorpayOrderData.razorpayOrderId,
      prefill: {
        name: userName,
        email: userEmail,
        contact: userPhone || '',
      },
      theme: { color: '#7c3aed' },
      modal: {
        ondismiss: () => {
          toast.error('Payment cancelled')
          onFailure()
        },
      },
      handler: async (response: any) => {
        try {
          await paymentAPI.verifyRazorpay({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            orderId,
          })
          toast.success('Payment successful!')
          onSuccess()
        } catch (err: any) {
          toast.error(err.response?.data?.message || 'Payment verification failed')
          onFailure()
        }
      },
    }

    const rzp = new window.Razorpay(options)
    rzp.on('payment.failed', (response: any) => {
      toast.error(`Payment failed: ${response.error.description}`)
      onFailure()
    })
    rzp.open()
  }

  return null // Razorpay renders its own modal
}
