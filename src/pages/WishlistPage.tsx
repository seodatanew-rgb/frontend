import { useQuery } from '@tanstack/react-query'
import { authAPI } from '../services/api'
import { useAuthStore } from '../context/authStore'
import ProductCard from '../components/product/ProductCard'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'

export default function WishlistPage() {
  const { user } = useAuthStore()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['wishlist'],
    queryFn: () => authAPI.getMe(),
    enabled: !!user,
  })

  const wishlist = data?.data?.user?.wishlist || []

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <p className="text-zinc-500 mb-4">Please login to view your wishlist</p>
        <Link to="/login" className="btn-primary inline-flex">Sign In</Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display text-3xl font-bold text-white mb-8 flex items-center gap-3">
        <Heart size={28} className="text-red-400" /> Wishlist
        {wishlist.length > 0 && <span className="text-zinc-600 text-xl font-normal">({wishlist.length})</span>}
      </h1>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="card aspect-[3/4] animate-pulse bg-zinc-800" />)}
        </div>
      ) : wishlist.length === 0 ? (
        <div className="text-center py-24">
          <Heart size={56} className="mx-auto text-zinc-700 mb-4" />
          <h3 className="font-display text-xl font-bold text-white mb-2">Your wishlist is empty</h3>
          <p className="text-zinc-500 mb-6">Save items you love for later</p>
          <Link to="/products" className="btn-primary inline-flex">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {wishlist.map((product: any) => (
            <ProductCard key={product._id} product={product} onWishlistToggle={refetch} />
          ))}
        </div>
      )}
    </div>
  )
}
