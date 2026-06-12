export interface Product {
  _id: string
  name: string
  slug: string
  description: string
  shortDescription?: string
  price: number
  discountPrice: number
  discountPercent: number
  category: string
  subcategory?: string
  brand?: string
  images: { public_id: string; url: string }[]
  stock: number
  sold: number
  reviews: Review[]
  ratings: number
  numReviews: number
  featured: boolean
  tags: string[]
  specifications: { key: string; value: string }[]
  isActive: boolean
  createdAt: string
}

export interface Review {
  _id: string
  user: { _id: string; name: string; avatar?: { url: string } }
  name: string
  rating: number
  comment: string
  createdAt: string
}

export interface Order {
  _id: string
  user: { _id: string; name: string; email: string }
  orderItems: OrderItem[]
  shippingAddress: ShippingAddress
  paymentMethod: string
  paymentResult?: any
  itemsPrice: number
  taxPrice: number
  shippingPrice: number
  totalPrice: number
  discount: number
  couponCode?: string
  orderStatus: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled' | 'Refunded'
  statusHistory: { status: string; timestamp: string; note?: string }[]
  isPaid: boolean
  paidAt?: string
  isDelivered: boolean
  deliveredAt?: string
  trackingNumber?: string
  createdAt: string
}

export interface OrderItem {
  product: string
  name: string
  image: string
  price: number
  quantity: number
}

export interface ShippingAddress {
  fullName: string
  phone: string
  addressLine1: string
  addressLine2?: string
  city: string
  state: string
  postalCode: string
  country: string
}

export interface User {
  _id: string
  name: string
  email: string
  role: 'user' | 'admin'
  avatar?: { public_id: string; url: string }
  addresses: ShippingAddress[]
  wishlist: string[] | Product[]
  createdAt: string
}

export interface PaginationData {
  page: number
  limit: number
  total: number
  pages: number
}
