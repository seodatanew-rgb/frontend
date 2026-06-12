import axios from 'axios'

const api = axios.create({
  baseURL: 'https://api.dailiuse.com/api',
  withCredentials: true,
})

// Attach token from localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
    return Promise.reject(err)
  }
)

export default api

// === Auth ===
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: any) => api.put('/auth/me', data),
  updatePassword: (data: any) => api.put('/auth/password', data),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) => api.put(`/auth/reset-password/${token}`, { password }),
  toggleWishlist: (productId: string) => api.post(`/auth/wishlist/${productId}`),
}

// === Products ===
export const productAPI = {
  getAll: (params?: any) => api.get('/products', { params }),
  getOne: (id: string) => api.get(`/products/${id}`),
  getRelated: (id: string) => api.get(`/products/${id}/related`),
  getCategories: () => api.get('/products/categories'),
  addReview: (id: string, data: any) => api.post(`/products/${id}/reviews`, data),
  create: (data: any) => api.post('/products', data),
  update: (id: string, data: any) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
}

// === Orders ===
export const orderAPI = {
  create: (data: any) => api.post('/orders', data),
  getMyOrders: (params?: any) => api.get('/orders/my', { params }),
  getOne: (id: string) => api.get(`/orders/${id}`),
  pay: (id: string, paymentResult: any) => api.put(`/orders/${id}/pay`, { paymentResult }),
  cancel: (id: string) => api.put(`/orders/${id}/cancel`),
  // Admin
  getAll: (params?: any) => api.get('/orders', { params }),
  updateStatus: (id: string, status: string, trackingNumber?: string) =>
    api.put(`/orders/${id}/status`, { status, trackingNumber }),
  getDashboardStats: () => api.get('/orders/admin/stats'),
}

// === Coupons ===
export const couponAPI = {
  validate: (code: string, orderValue: number) => api.post('/coupons/validate', { code, orderValue }),
  getAll: () => api.get('/coupons'),
  create: (data: any) => api.post('/coupons', data),
  delete: (id: string) => api.delete(`/coupons/${id}`),
}

// === Payment ===
export const paymentAPI = {
  // Razorpay
  createRazorpayOrder: (orderId: string) => api.post('/payment/razorpay/create-order', { orderId }),
  verifyRazorpay: (data: {
    razorpay_order_id: string
    razorpay_payment_id: string
    razorpay_signature: string
    orderId: string
  }) => api.post('/payment/razorpay/verify', data),
  // Stripe
  createStripeIntent: (orderId: string) => api.post('/payment/stripe/create-intent', { orderId }),
  confirmStripe: (paymentIntentId: string, orderId: string) =>
    api.post('/payment/stripe/confirm', { paymentIntentId, orderId }),
}
