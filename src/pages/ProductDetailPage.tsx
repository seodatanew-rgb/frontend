import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ShoppingCart, Heart, Star, Package, Shield, RotateCcw, ChevronLeft, Plus, Minus, Check } from 'lucide-react'
import { productAPI } from '../services/api'
import { useCartStore } from '../context/cartStore'
import { useAuthStore } from '../context/authStore'
import { authAPI } from '../services/api'
import ProductCard from '../components/product/ProductCard'
import { formatPrice, formatDate } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [reviewText, setReviewText] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [addedToCart, setAddedToCart] = useState(false)

  const addItem = useCartStore((s) => s.addItem)
  const { user, setUser } = useAuthStore()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productAPI.getOne(id!),
    enabled: !!id,
  })

  const { data: relatedData } = useQuery({
    queryKey: ['related', id],
    queryFn: () => productAPI.getRelated(id!),
    enabled: !!id,
  })

  const product = data?.data?.product
  const related = relatedData?.data?.products || []

  const isWishlisted = user?.wishlist?.includes(product?._id as any)

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid md:grid-cols-2 gap-12 animate-pulse">
          <div className="aspect-square bg-zinc-800 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-8 bg-zinc-800 rounded-xl w-3/4" />
            <div className="h-6 bg-zinc-800 rounded-xl w-1/2" />
            <div className="h-4 bg-zinc-800 rounded-xl" />
            <div className="h-4 bg-zinc-800 rounded-xl w-5/6" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-24 text-center">
        <div className="text-5xl mb-4">🔍</div>
        <h2 className="text-2xl font-display font-bold text-white mb-2">Product Not Found</h2>
        <Link to="/products" className="btn-primary inline-flex mt-4">Browse Products</Link>
      </div>
    )
  }

  const displayPrice = product.discountPrice > 0 ? product.discountPrice : product.price
  const hasDiscount = product.discountPrice > 0 && product.discountPrice < product.price

  const handleAddToCart = () => {
    if (product.stock === 0) return
    for (let i = 0; i < quantity; i++) {
      addItem({
        _id: product._id,
        name: product.name,
        image: product.images[0]?.url || '',
        price: product.price,
        discountPrice: product.discountPrice,
        stock: product.stock,
      })
    }
    setAddedToCart(true)
    toast.success(`${quantity} item${quantity > 1 ? 's' : ''} added to cart`)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  const handleWishlist = async () => {
    if (!user) { toast.error('Please login'); return }
    try {
      const res = await authAPI.toggleWishlist(product._id)
      setUser({ ...user, wishlist: res.data.wishlist } as any)
      toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
    } catch { toast.error('Something went wrong') }
  }

  const handleSubmitReview = async () => {
    if (!user) { toast.error('Please login to review'); return }
    if (!reviewText.trim()) { toast.error('Please write a review'); return }
    try {
      await productAPI.addReview(product._id, { rating: reviewRating, comment: reviewText })
      toast.success('Review submitted!')
      setReviewText('')
      refetch()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit review')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-zinc-500 mb-8">
        <Link to="/" className="hover:text-zinc-300">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-zinc-300">Products</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`} className="hover:text-zinc-300">{product.category}</Link>
        <span>/</span>
        <span className="text-zinc-300 truncate max-w-40">{product.name}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-12 mb-16">
        {/* Images */}
        <div className="space-y-3">
          <div className="aspect-square rounded-2xl overflow-hidden bg-zinc-800">
            <img
              src={product.images[selectedImage]?.url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto">
              {product.images.map((img: any, i: number) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${i === selectedImage ? 'border-brand-500' : 'border-zinc-700 hover:border-zinc-500'}`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          {product.brand && <p className="text-brand-400 text-sm font-medium uppercase tracking-wider mb-1">{product.brand}</p>}
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3 leading-tight">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} size={15} className={i < Math.round(product.ratings) ? 'text-amber-400 fill-amber-400' : 'text-zinc-600'} />
              ))}
            </div>
            <span className="text-zinc-400 text-sm">{product.ratings?.toFixed(1)} ({product.numReviews} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-6 pb-6 border-b border-zinc-800">
            <span className="font-display text-4xl font-black text-white">{formatPrice(displayPrice)}</span>
            {hasDiscount && (
              <>
                <span className="text-zinc-500 line-through text-xl">{formatPrice(product.price)}</span>
                <span className="tag-success font-bold">-{product.discountPercent}%</span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-zinc-400 leading-relaxed mb-6">{product.description}</p>

          {/* Specifications */}
          {product.specifications?.length > 0 && (
            <div className="mb-6">
              <h3 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Specifications</h3>
              <div className="space-y-2">
                {product.specifications.map((spec: any, i: number) => (
                  <div key={i} className="flex justify-between text-sm py-2 border-b border-zinc-800 last:border-0">
                    <span className="text-zinc-500">{spec.key}</span>
                    <span className="text-zinc-300 font-medium">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Stock indicator */}
          <div className="flex items-center gap-2 mb-6 text-sm">
            {product.stock > 10 ? (
              <><div className="w-2 h-2 rounded-full bg-emerald-500" /><span className="text-emerald-400">In Stock ({product.stock} available)</span></>
            ) : product.stock > 0 ? (
              <><div className="w-2 h-2 rounded-full bg-amber-500" /><span className="text-amber-400">Low Stock — only {product.stock} left!</span></>
            ) : (
              <><div className="w-2 h-2 rounded-full bg-red-500" /><span className="text-red-400">Out of Stock</span></>
            )}
          </div>

          {/* Quantity + Cart */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center bg-zinc-800 border border-zinc-700 rounded-xl overflow-hidden">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-11 flex items-center justify-center hover:bg-zinc-700 transition-colors">
                <Minus size={15} />
              </button>
              <span className="w-12 text-center font-medium text-white">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="w-10 h-11 flex items-center justify-center hover:bg-zinc-700 transition-colors">
                <Plus size={15} />
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${addedToCart ? 'bg-emerald-600 text-white' : 'btn-primary'}`}
            >
              {addedToCart ? <><Check size={18} /> Added!</> : <><ShoppingCart size={18} /> Add to Cart</>}
            </button>

            <button onClick={handleWishlist} className={`w-11 h-11 flex items-center justify-center rounded-xl border transition-colors ${isWishlisted ? 'bg-red-500/20 border-red-500/50 text-red-400' : 'border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-white'}`}>
              <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Guarantees */}
          <div className="grid grid-cols-3 gap-3 mt-6">
            {[
              { icon: Package, text: 'Fast Delivery' },
              { icon: Shield, text: 'Secure Payment' },
              { icon: RotateCcw, text: '30-Day Return' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-zinc-800/50 text-center">
                <Icon size={16} className="text-brand-400" />
                <span className="text-zinc-400 text-xs">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mb-16">
        <h2 className="section-title mb-8">Customer Reviews</h2>
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Summary */}
          <div className="card p-6 text-center h-fit">
            <div className="font-display text-6xl font-black text-white mb-2">{product.ratings?.toFixed(1)}</div>
            <div className="flex justify-center gap-1 mb-2">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} size={18} className={i < Math.round(product.ratings) ? 'text-amber-400 fill-amber-400' : 'text-zinc-600'} />
              ))}
            </div>
            <p className="text-zinc-500 text-sm">{product.numReviews} reviews</p>
          </div>

          {/* Reviews List */}
          <div className="lg:col-span-2 space-y-4">
            {product.reviews?.length === 0 && (
              <div className="card p-8 text-center text-zinc-500">No reviews yet. Be the first!</div>
            )}
            {product.reviews?.map((review: any) => (
              <div key={review._id} className="card p-5">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-medium text-white text-sm">{review.name}</p>
                    <p className="text-zinc-600 text-xs">{formatDate(review.createdAt)}</p>
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star key={i} size={12} className={i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-700'} />
                    ))}
                  </div>
                </div>
                <p className="text-zinc-400 text-sm leading-relaxed">{review.comment}</p>
              </div>
            ))}

            {/* Add Review */}
            {user && (
              <div className="card p-5">
                <h3 className="font-semibold text-white mb-4">Write a Review</h3>
                <div className="flex items-center gap-2 mb-3">
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button key={r} onClick={() => setReviewRating(r)}>
                      <Star size={22} className={r <= reviewRating ? 'text-amber-400 fill-amber-400' : 'text-zinc-600 hover:text-amber-400'} />
                    </button>
                  ))}
                </div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share your experience with this product..."
                  rows={3}
                  className="input resize-none mb-3"
                />
                <button onClick={handleSubmitReview} className="btn-primary text-sm py-2">Submit Review</button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section>
          <h2 className="section-title mb-6">You May Also Like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {related.map((p: any) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  )
}
