import { useState } from 'react'
import { X } from 'lucide-react'
import { productAPI } from '../../services/api'
import { Product } from '../../utils/types'
import toast from 'react-hot-toast'

const CATEGORIES = ['Electronics', 'Clothing', 'Books', 'Home & Garden', 'Sports', 'Toys', 'Beauty', 'Automotive', 'Food', 'Other']

interface Props {
  product: Product | null
  onClose: () => void
  onSuccess: () => void
}

export default function ProductFormModal({ product, onClose, onSuccess }: Props) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    shortDescription: product?.shortDescription || '',
    price: product?.price || '',
    discountPrice: product?.discountPrice || '',
    category: product?.category || 'Electronics',
    brand: product?.brand || '',
    stock: product?.stock || '',
    featured: product?.featured || false,
    tags: product?.tags?.join(', ') || '',
    images: product?.images || [{ public_id: 'placeholder', url: '' }],
  })

  const set = (key: string, value: any) => setForm((f) => ({ ...f, [key]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPrice: Number(form.discountPrice),
        stock: Number(form.stock),
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        images: form.images.filter((img) => img.url),
      }

      if (payload.images.length === 0) {
        payload.images = [{ public_id: 'placeholder', url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500' }]
      }

      if (product) {
        await productAPI.update(product._id, payload)
        toast.success('Product updated!')
      } else {
        await productAPI.create(payload)
        toast.success('Product created!')
      }
      onSuccess()
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save product')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm overflow-y-auto py-8 px-4">
      <div className="w-full max-w-2xl card p-6 animate-slide-up my-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-xl font-bold text-white">{product ? 'Edit Product' : 'Add New Product'}</h2>
          <button onClick={onClose} className="btn-ghost p-2 rounded-xl"><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Product Name *</label>
            <input className="input" value={form.name} onChange={(e) => set('name', e.target.value)} required placeholder="Sony WH-1000XM5" />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Category *</label>
              <select className="input" value={form.category} onChange={(e) => set('category', e.target.value)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Brand</label>
              <input className="input" value={form.brand} onChange={(e) => set('brand', e.target.value)} placeholder="Sony" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Short Description</label>
            <input className="input" value={form.shortDescription} onChange={(e) => set('shortDescription', e.target.value)} placeholder="One-line tagline" />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Description *</label>
            <textarea className="input resize-none" rows={3} value={form.description} onChange={(e) => set('description', e.target.value)} required placeholder="Detailed product description..." />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Price (₹) *</label>
              <input className="input" type="number" min="0" value={form.price} onChange={(e) => set('price', e.target.value)} required placeholder="9999" />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Discount Price (₹)</label>
              <input className="input" type="number" min="0" value={form.discountPrice} onChange={(e) => set('discountPrice', e.target.value)} placeholder="7999" />
            </div>
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Stock *</label>
              <input className="input" type="number" min="0" value={form.stock} onChange={(e) => set('stock', e.target.value)} required placeholder="100" />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Image URL</label>
            <input
              className="input"
              value={form.images[0]?.url || ''}
              onChange={(e) => set('images', [{ public_id: 'img_0', url: e.target.value }])}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5 font-medium uppercase tracking-wider">Tags (comma separated)</label>
            <input className="input" value={form.tags} onChange={(e) => set('tags', e.target.value)} placeholder="wireless, noise-canceling, premium" />
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} className="w-4 h-4 rounded accent-brand-500" />
            <span className="text-zinc-300 text-sm">Mark as Featured Product</span>
          </label>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 py-3">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 py-3">
              {loading ? 'Saving...' : product ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
