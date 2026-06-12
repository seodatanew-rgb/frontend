import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { SlidersHorizontal, X, ChevronDown, Search } from 'lucide-react'
import { productAPI } from '../services/api'
import ProductCard from '../components/product/ProductCard'
import { Product, PaginationData } from '../utils/types'

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Beauty', 'Automotive', 'Food', 'Other']
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
]

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)

  const category = searchParams.get('category') || ''
  const search = searchParams.get('search') || ''
  const sort = searchParams.get('sort') || 'newest'
  const page = parseInt(searchParams.get('page') || '1')
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const rating = searchParams.get('rating') || ''

  const { data, isLoading } = useQuery({
    queryKey: ['products', { category, search, sort, page, minPrice, maxPrice, rating }],
    queryFn: () => productAPI.getAll({ category, search, sort, page, limit: 12, minPrice, maxPrice, rating }),
  })

  const products: Product[] = data?.data?.products || []
  const pagination: PaginationData = data?.data?.pagination || { page: 1, pages: 1, total: 0, limit: 12 }

  const setParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    params.delete('page')
    setSearchParams(params)
  }

  const clearFilters = () => {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    setSearchParams(params)
  }

  const hasFilters = category || minPrice || maxPrice || rating

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white">
          {search ? `Results for "${search}"` : category || 'All Products'}
        </h1>
        {pagination.total > 0 && (
          <p className="text-zinc-500 text-sm mt-1">{pagination.total} products found</p>
        )}
      </div>

      <div className="flex gap-8">
        {/* Sidebar Filters (Desktop) */}
        <aside className="hidden lg:block w-64 shrink-0 space-y-6">
          <FilterPanel
            category={category}
            setCategory={(v) => setParam('category', v)}
            minPrice={minPrice}
            setMinPrice={(v) => setParam('minPrice', v)}
            maxPrice={maxPrice}
            setMaxPrice={(v) => setParam('maxPrice', v)}
            rating={rating}
            setRating={(v) => setParam('rating', v)}
            onClear={clearFilters}
            hasFilters={!!hasFilters}
          />
        </aside>

        <div className="flex-1">
          {/* Toolbar */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden btn-secondary flex items-center gap-2 py-2 text-sm"
            >
              <SlidersHorizontal size={15} />
              Filters
              {hasFilters && <span className="w-2 h-2 rounded-full bg-brand-500" />}
            </button>

            <div className="flex items-center gap-2 ml-auto">
              <span className="text-zinc-500 text-sm hidden sm:block">Sort:</span>
              <select
                value={sort}
                onChange={(e) => setParam('sort', e.target.value)}
                className="bg-zinc-800 border border-zinc-700 text-zinc-200 text-sm rounded-xl px-3 py-2 outline-none focus:border-brand-500"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Mobile Filters */}
          {showFilters && (
            <div className="lg:hidden mb-6 p-5 card">
              <FilterPanel
                category={category}
                setCategory={(v) => setParam('category', v)}
                minPrice={minPrice}
                setMinPrice={(v) => setParam('minPrice', v)}
                maxPrice={maxPrice}
                setMaxPrice={(v) => setParam('maxPrice', v)}
                rating={rating}
                setRating={(v) => setParam('rating', v)}
                onClear={clearFilters}
                hasFilters={!!hasFilters}
              />
            </div>
          )}

          {/* Active Filters */}
          {hasFilters && (
            <div className="flex flex-wrap gap-2 mb-5">
              {category && <FilterChip label={`Category: ${category}`} onRemove={() => setParam('category', '')} />}
              {minPrice && <FilterChip label={`Min: ₹${minPrice}`} onRemove={() => setParam('minPrice', '')} />}
              {maxPrice && <FilterChip label={`Max: ₹${maxPrice}`} onRemove={() => setParam('maxPrice', '')} />}
              {rating && <FilterChip label={`${rating}+ Stars`} onRemove={() => setParam('rating', '')} />}
            </div>
          )}

          {/* Products Grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="card aspect-[3/4] animate-pulse bg-zinc-800" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-xl font-display font-bold text-white mb-2">No products found</h3>
              <p className="text-zinc-500 mb-6">Try adjusting your filters or search query</p>
              <button onClick={clearFilters} className="btn-secondary">Clear Filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 animate-fade-in">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    const params = new URLSearchParams(searchParams)
                    params.set('page', String(p))
                    setSearchParams(params)
                  }}
                  className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${
                    p === page
                      ? 'bg-brand-600 text-white'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function FilterPanel({ category, setCategory, minPrice, setMinPrice, maxPrice, setMaxPrice, rating, setRating, onClear, hasFilters }: any) {
  return (
    <div className="space-y-6">
      {hasFilters && (
        <button onClick={onClear} className="text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1">
          <X size={13} /> Clear all filters
        </button>
      )}

      {/* Category */}
      <div>
        <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Category</h4>
        <div className="space-y-1.5">
          <button
            onClick={() => setCategory('')}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${!category ? 'bg-brand-700/30 text-brand-300 font-medium' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${category === cat ? 'bg-brand-700/30 text-brand-300 font-medium' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Price Range</h4>
        <div className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Min"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="input py-2 px-3 text-sm w-full"
          />
          <span className="text-zinc-600 shrink-0">—</span>
          <input
            type="number"
            placeholder="Max"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="input py-2 px-3 text-sm w-full"
          />
        </div>
      </div>

      {/* Rating */}
      <div>
        <h4 className="font-semibold text-white mb-3 text-sm uppercase tracking-wider">Min Rating</h4>
        <div className="space-y-1.5">
          {['', '4', '3', '2'].map((r) => (
            <button
              key={r}
              onClick={() => setRating(r)}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors ${rating === r ? 'bg-brand-700/30 text-brand-300 font-medium' : 'text-zinc-400 hover:text-white hover:bg-zinc-800'}`}
            >
              {r ? `${r}★ & Above` : 'Any Rating'}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-1.5 tag-brand text-xs py-1.5 px-3">
      {label}
      <button onClick={onRemove} className="hover:text-white">
        <X size={12} />
      </button>
    </span>
  )
}
