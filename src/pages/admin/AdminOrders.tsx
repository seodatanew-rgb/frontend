import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { orderAPI } from '../../services/api'
import { formatPrice, formatDate, statusColor } from '../../utils/helpers'
import { Order } from '../../utils/types'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'Refunded']

export default function AdminOrders() {
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['admin-orders', statusFilter, page],
    queryFn: () => orderAPI.getAll({ status: statusFilter || undefined, page }),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, status, trackingNumber }: { id: string; status: string; trackingNumber?: string }) =>
      orderAPI.updateStatus(id, status, trackingNumber),
    onSuccess: () => {
      toast.success('Order updated')
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] })
    },
    onError: () => toast.error('Update failed'),
  })

  const orders: Order[] = data?.data?.orders || []
  const pagination = data?.data?.pagination

  const handleStatusChange = (orderId: string, status: string) => {
    let trackingNumber
    if (status === 'Shipped') {
      trackingNumber = prompt('Enter tracking number (optional):') || undefined
    }
    updateMutation.mutate({ id: orderId, status, trackingNumber })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <Link to="/admin" className="text-zinc-500 hover:text-zinc-300 text-sm mb-1 inline-block">← Dashboard</Link>
          <h1 className="font-display text-3xl font-bold text-white">Manage Orders</h1>
        </div>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['', ...STATUSES].map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s); setPage(1) }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${statusFilter === s ? 'bg-brand-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700'}`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800 text-left">
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Order</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Customer</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Items</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Total</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Payment</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Date</th>
                <th className="px-5 py-3.5 text-xs font-medium text-zinc-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-zinc-800 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : orders.length === 0 ? (
                <tr><td colSpan={8} className="px-5 py-12 text-center text-zinc-600">No orders found</td></tr>
              ) : (
                orders.map((order) => (
                  <tr key={order._id} className="hover:bg-zinc-800/30 transition-colors">
                    <td className="px-5 py-4">
                      <Link to={`/orders/${order._id}`} className="text-brand-400 hover:text-brand-300 font-mono text-xs">
                        #{order._id.slice(-8).toUpperCase()}
                      </Link>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-zinc-300 text-xs">{(order.user as any)?.name || 'N/A'}</p>
                      <p className="text-zinc-600 text-xs">{(order.user as any)?.email}</p>
                    </td>
                    <td className="px-5 py-4 text-zinc-400 text-xs">{order.orderItems.length} item{order.orderItems.length > 1 ? 's' : ''}</td>
                    <td className="px-5 py-4 font-display font-bold text-white text-xs">{formatPrice(order.totalPrice)}</td>
                    <td className="px-5 py-4">
                      <span className={order.isPaid ? 'text-emerald-400' : 'text-amber-400'} style={{ fontSize: '11px' }}>
                        {order.isPaid ? '✓ Paid' : '⏳ Pending'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={statusColor(order.orderStatus)}>{order.orderStatus}</span>
                    </td>
                    <td className="px-5 py-4 text-zinc-500 text-xs">{formatDate(order.createdAt)}</td>
                    <td className="px-5 py-4">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className="bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs rounded-lg px-2 py-1.5 outline-none focus:border-brand-500"
                        disabled={updateMutation.isPending}
                      >
                        {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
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
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-xl text-sm font-medium transition-all ${p === page ? 'bg-brand-600 text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
