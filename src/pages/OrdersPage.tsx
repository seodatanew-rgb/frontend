import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Package, ChevronRight, Clock } from 'lucide-react'
import { orderAPI } from '../services/api'
import { Order } from '../utils/types'
import { formatPrice, formatDate, statusColor } from '../utils/helpers'

export default function OrdersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-orders'],
    queryFn: () => orderAPI.getMyOrders(),
  })

  const orders: Order[] = data?.data?.orders || []

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="h-8 bg-zinc-800 rounded-xl w-48 mb-8 animate-pulse" />
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card h-28 animate-pulse bg-zinc-800" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="font-display text-3xl font-bold text-white mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-24">
          <Package size={56} className="mx-auto text-zinc-700 mb-4" />
          <h3 className="font-display text-xl font-bold text-white mb-2">No orders yet</h3>
          <p className="text-zinc-500 mb-6">Your orders will appear here once you place them</p>
          <Link to="/products" className="btn-primary inline-flex">Browse Products</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order._id} to={`/orders/${order._id}`} className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:border-zinc-700 transition-colors group">
              {/* Image thumbnails */}
              <div className="flex -space-x-2 shrink-0">
                {order.orderItems.slice(0, 3).map((item, i) => (
                  <div key={i} className="w-12 h-12 rounded-xl overflow-hidden border-2 border-zinc-800 bg-zinc-800">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                ))}
                {order.orderItems.length > 3 && (
                  <div className="w-12 h-12 rounded-xl border-2 border-zinc-800 bg-zinc-700 flex items-center justify-center text-xs text-zinc-400 font-medium">
                    +{order.orderItems.length - 3}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-white font-medium text-sm">Order #{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-zinc-500 text-xs mt-0.5 flex items-center gap-1">
                      <Clock size={11} /> {formatDate(order.createdAt)} · {order.orderItems.length} item{order.orderItems.length > 1 ? 's' : ''}
                    </p>
                  </div>
                  <span className={statusColor(order.orderStatus)}>{order.orderStatus}</span>
                </div>

                <div className="flex items-center justify-between mt-2">
                  <p className="text-zinc-400 text-sm line-clamp-1">
                    {order.orderItems.map(i => i.name).join(', ')}
                  </p>
                  <p className="font-display font-bold text-white shrink-0 ml-4">{formatPrice(order.totalPrice)}</p>
                </div>
              </div>

              <ChevronRight size={16} className="text-zinc-600 group-hover:text-zinc-400 transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
