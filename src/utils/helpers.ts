export const formatPrice = (price: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)

export const formatDate = (dateString: string) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(dateString))

export const truncate = (str: string, n: number) => (str.length > n ? str.slice(0, n) + '...' : str)

export const getDiscountPercent = (price: number, discountPrice: number) =>
  Math.round(((price - discountPrice) / price) * 100)

export const statusColor = (status: string) => {
  const map: Record<string, string> = {
    Pending: 'tag-warning',
    Processing: 'tag-info',
    Shipped: 'tag-brand',
    Delivered: 'tag-success',
    Cancelled: 'tag-danger',
    Refunded: 'tag-muted',
  }
  return map[status] || 'tag-muted'
}

export const ratingStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => ({
    filled: i < Math.floor(rating),
    half: i === Math.floor(rating) && rating % 1 >= 0.5,
  }))
}
