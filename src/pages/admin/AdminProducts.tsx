import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { productAPI } from '../../services/api'
import { formatPrice } from '../../utils/helpers'
import { Product } from '../../utils/types'
import { Link } from 'react-router-dom'
import { Plus, Edit, Trash2, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import ProductFormModal from '../../components/admin/ProductFormModal'

export default function AdminProducts() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState<Product | null>(null)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-products', search, page],
    queryFn: () => productAPI.getAll({ search, page, limit: 15 }),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => productAPI.delete(id),
    onSuccess: () => {
      toast.success('Product removed')
      queryClient.invalidateQueries({ queryKey: ['admin-products'] })
    },
    onError: () => toast.error('Failed to delete product'),
  })

  const products: Product[] = data?.data?.products || []
  const pagination = data?.data?.pagination

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Remove "${name}"? This action cannot be undone.`)) {
      deleteMutation.mutate(id)
    }
  }

  const handleEdit = (product: Product) => {
    setEditProduct(product)
    setShowModal(true)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link to="/admin" className="text-zinc-500 hover:text-zinc-300 text-sm mb-1 inline-block">← Dashboard</Link>
          <h1 className="font-display text-3xl font-bold text-white">Manage Products</h1>
        </div>
        <button
          onClick={() => { setEditProduct(null); setShowModal(true) }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search products..."
          className="input pl-9"
        />
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-left">
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Product</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Category</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Price</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Stock</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Rating</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-zinc-800 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-12 text-center text-zinc-600">No products found</td></tr>
              ) : (
                products.map((product) => (
                  <tr key={product._id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl overflow-hidden bg-zinc-800 shrink-0">
                          <img src={product.images[0]?.url} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-zinc-200 text-xs font-medium line-clamp-1 max-w-48">{product.name}</p>
                          {product.brand && <p className="text-zinc-600 text-xs">{product.brand}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-zinc-400 text-xs">{product.category}</td>
                    <td className="px-5 py-4">
                      <p className="text-white text-xs font-bold">{formatPrice(product.discountPrice > 0 ? product.discountPrice : product.price)}</p>
                      {product.discountPrice > 0 && <p className="text-zinc-600 text-xs line-through">{formatPrice(product.price)}</p>}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-medium ${product.stock === 0 ? 'text-red-400' : product.stock < 10 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-zinc-400 text-xs">⭐ {product.ratings?.toFixed(1)} ({product.numReviews})</td>
                    <td className="px-5 py-4">
                      <span className={product.isActive ? 'tag-success' : 'tag-danger'}>
                        {product.isActive ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleEdit(product)} className="p-1.5 rounded-lg hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors">
                          <Edit size={14} />
                        </button>
                        <button onClick={() => handleDelete(product._id, product.name)} className="p-1.5 rounded-lg hover:bg-red-900/30 text-zinc-600 hover:text-red-400 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination?.pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${p === page ? 'bg-brand-600 text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'}`}>{p}</button>
          ))}
        </div>
      )}

      {/* Product Form Modal */}
      {showModal && (
        <ProductFormModal
          product={editProduct}
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false)
            queryClient.invalidateQueries({ queryKey: ['admin-products'] })
          }}
        />
      )}
    </div>
  )
}
