import { Link } from 'react-router-dom'
import { ShoppingCart, Heart, Star } from 'lucide-react'
import { Product } from '../../utils/types'
import { formatPrice } from '../../utils/helpers'
import { useCartStore } from '../../context/cartStore'
import { useAuthStore } from '../../context/authStore'
import { authAPI } from '../../services/api'
import toast from 'react-hot-toast'

interface Props {
  product: Product
  onWishlistToggle?: () => void
}

export default function ProductCard({ product, onWishlistToggle }: Props) {
  const addItem = useCartStore((s) => s.addItem)
  const { user, setUser } = useAuthStore()

  const isWishlisted = user?.wishlist?.includes(product._id as any)

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (product.stock === 0) return
    addItem({
      _id: product._id,
      name: product.name,
      image: product.images[0]?.url || '',
      price: product.price,
      discountPrice: product.discountPrice,
      stock: product.stock,
    })
    toast.success('Added to cart')
  }

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      toast.error('Please login to add to wishlist')
      return
    }
    try {
      const res = await authAPI.toggleWishlist(product._id)
      setUser({ ...user, wishlist: res.data.wishlist } as any)
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
      onWishlistToggle?.()
    } catch {
      toast.error('Something went wrong')
    }
  }

  const displayPrice = product.discountPrice > 0 ? product.discountPrice : product.price
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price

  return (
    <Link to={`/products/${product.slug || product._id}`} className="group block">
      <div className="card hover:border-zinc-700 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/30">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-zinc-800">
          <img
            src={product.images[0]?.url || 'https://via.placeholder.com/400'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {hasDiscount && (
              <span className="tag-success text-xs font-bold">
                -{product.discountPercent || Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
              </span>
            )}
            {product.stock === 0 && <span className="tag-danger">Out of Stock</span>}
            {product.featured && <span className="tag-brand">Featured</span>}
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={`absolute top-3 right-3 w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
              isWishlisted ? 'bg-red-500 text-white' : 'bg-zinc-900/80 text-zinc-400 hover:text-red-400 opacity-0 group-hover:opacity-100'
            }`}
          >
            <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Info */}
        <div className="p-4">
          {product.brand && (
            <p className="text-xs text-brand-400 font-medium mb-1 uppercase tracking-wider">{product.brand}</p>
          )}
          <h3 className="text-sm font-medium text-zinc-200 line-clamp-2 mb-2 group-hover:text-white transition-colors leading-snug">
            {product.name}
          </h3>

          {/* Rating */}
          {product.numReviews > 0 && (
            <div className="flex items-center gap-1.5 mb-3">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    size={11}
                    className={i < Math.round(product.ratings) ? 'text-amber-400 fill-amber-400' : 'text-zinc-600'}
                  />
                ))}
              </div>
              <span className="text-xs text-zinc-500">({product.numReviews})</span>
            </div>
          )}

          {/* Price + Cart */}
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="price-tag text-base">{formatPrice(displayPrice)}</div>
              {hasDiscount && <div className="price-old">{formatPrice(product.price)}</div>}
            </div>
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="flex items-center gap-1.5 bg-brand-700/30 hover:bg-brand-600 border border-brand-700/50 hover:border-brand-500 text-brand-300 hover:text-white text-xs font-medium px-3 py-2 rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingCart size={13} />
              Add
            </button>
          </div>
        </div>
      </div>
    </Link>
  )
}
