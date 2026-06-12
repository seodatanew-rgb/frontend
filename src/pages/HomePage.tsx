import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ArrowRight, Zap, Shield, RotateCcw, Headphones, ChevronRight } from 'lucide-react'
import { productAPI } from '../services/api'
import ProductCard from '../components/product/ProductCard'
import { Product } from '../utils/types'

const CATEGORY_ICONS: Record<string, string> = {
  Electronics: '💻',
  Clothing: '👗',
  Books: '📚',
  'Home & Garden': '🏡',
  Sports: '⚽',
  Toys: '🧸',
  Beauty: '💄',
  Automotive: '🚗',
  Food: '🍎',
  Other: '📦',
}

export default function HomePage() {
  const { data: featuredData } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => productAPI.getAll({ featured: 'true', limit: 8 }),
  })

  const { data: newData } = useQuery({
    queryKey: ['products', 'newest'],
    queryFn: () => productAPI.getAll({ sort: 'newest', limit: 8 }),
  })

  const { data: catData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => productAPI.getCategories(),
  })

  const featuredProducts: Product[] = featuredData?.data?.products || []
  const newProducts: Product[] = newData?.data?.products || []
  const categories: { _id: string; count: number }[] = catData?.data?.categories || []

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center px-4 sm:px-6 overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-brand-700/20 blur-3xl" />
          <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full bg-brand-500/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-brand-900/10 blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 tag-brand mb-6">
                <Zap size={13} />
                <span>New Collection 2025</span>
              </div>
              <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.05] mb-6">
                Shop the{' '}
                <span className="relative">
                  <span className="bg-gradient-to-r from-brand-400 to-brand-600 bg-clip-text text-transparent">
                    Future
                  </span>
                </span>
                <br />
                of Retail
              </h1>
              <p className="text-zinc-400 text-lg leading-relaxed mb-8 max-w-lg">
                Discover premium products across every category. Curated quality, unbeatable prices, and fast delivery right to your door.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link to="/products" className="btn-primary flex items-center gap-2 text-base py-3 px-6">
                  Explore Products
                  <ArrowRight size={18} />
                </Link>
                <Link to="/products?featured=true" className="btn-secondary text-base py-3 px-6">
                  Featured Picks
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-zinc-800">
                {[
                  { value: '10K+', label: 'Products' },
                  { value: '50K+', label: 'Happy Customers' },
                  { value: '4.9★', label: 'Avg Rating' },
                ].map((stat) => (
                  <div key={stat.label}>
                    <div className="font-display font-black text-2xl text-white">{stat.value}</div>
                    <div className="text-zinc-500 text-sm mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Image Grid */}
            <div className="hidden md:grid grid-cols-2 gap-3 animate-slide-up">
              {featuredProducts.slice(0, 4).map((product, i) => (
                <Link
                  key={product._id}
                  to={`/products/${product.slug || product._id}`}
                  className={`relative aspect-square rounded-2xl overflow-hidden group ${i === 0 ? 'col-span-2 aspect-video' : ''}`}
                >
                  <img
                    src={product.images[0]?.url}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-white text-sm font-medium line-clamp-1">{product.name}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Bar */}
      <section className="py-8 border-y border-zinc-800 bg-zinc-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Zap, title: 'Fast Delivery', desc: 'Same day dispatch' },
              { icon: Shield, title: 'Secure Payments', desc: 'Stripe & Razorpay' },
              { icon: RotateCcw, title: 'Easy Returns', desc: '30-day return policy' },
              { icon: Headphones, title: '24/7 Support', desc: 'We\'re always here' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-900/50 border border-brand-800/50 flex items-center justify-center shrink-0">
                  <Icon size={18} className="text-brand-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="text-xs text-zinc-500">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="section-title">Shop by Category</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/products?category=${cat._id}`}
                className="group p-4 card hover:border-brand-700/60 hover:bg-brand-950/20 transition-all duration-200 text-center"
              >
                <div className="text-3xl mb-2">{CATEGORY_ICONS[cat._id] || '📦'}</div>
                <p className="text-sm font-medium text-zinc-300 group-hover:text-white transition-colors">{cat._id}</p>
                <p className="text-xs text-zinc-600 mt-0.5">{cat.count} items</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="text-zinc-500 text-sm mt-1">Hand-picked by our team</p>
            </div>
            <Link to="/products?featured=true" className="flex items-center gap-1 text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors">
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Promo Banner */}
      <section className="py-8 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 border border-brand-700/30 p-8 sm:p-12 text-center">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(191,78,243,0.15),_transparent)]" />
          <div className="relative z-10">
            <span className="tag-brand mb-4 inline-flex">🎟️ Limited Time</span>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white mb-3">
              Use Code <span className="text-brand-300">WELCOME10</span>
            </h2>
            <p className="text-brand-200/80 mb-6">Get 10% off on your first order. No minimum order required!</p>
            <Link to="/products" className="inline-flex items-center gap-2 bg-white text-brand-700 font-bold px-8 py-3 rounded-2xl hover:bg-brand-50 transition-colors">
              Shop Now <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {newProducts.length > 0 && (
        <section className="py-16 px-4 sm:px-6 max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">New Arrivals</h2>
              <p className="text-zinc-500 text-sm mt-1">Fresh off the shelf</p>
            </div>
            <Link to="/products?sort=newest" className="flex items-center gap-1 text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors">
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {newProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
