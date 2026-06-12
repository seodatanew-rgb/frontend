import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { TrendingUp, ShoppingBag, Users, Clock, Package, BarChart3, Settings, Tag } from 'lucide-react'
import { orderAPI } from '../../services/api'
import { formatPrice } from '../../utils/helpers'

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => orderAPI.getDashboardStats(),
    refetchInterval: 30000,
  })

  const stats = data?.data?.stats

  const cards = [
    { label: 'Total Revenue', value: stats ? formatPrice(stats.totalRevenue) : '—', icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-900/30 border-emerald-800/50' },
    { label: 'Monthly Revenue', value: stats ? formatPrice(stats.monthRevenue) : '—', icon: BarChart3, color: 'text-brand-400', bg: 'bg-brand-900/30 border-brand-800/50' },
    { label: 'Total Orders', value: stats?.totalOrders ?? '—', icon: ShoppingBag, color: 'text-blue-400', bg: 'bg-blue-900/30 border-blue-800/50' },
    { label: 'Pending Orders', value: stats?.pendingOrders ?? '—', icon: Clock, color: 'text-amber-400', bg: 'bg-amber-900/30 border-amber-800/50' },
    { label: 'Total Users', value: stats?.totalUsers ?? '—', icon: Users, color: 'text-purple-400', bg: 'bg-purple-900/30 border-purple-800/50' },
  ]

  const adminLinks = [
    { label: 'Manage Products', desc: 'Add, edit, or remove products', icon: Package, to: '/admin/products' },
    { label: 'Manage Orders', desc: 'View and update order status', icon: ShoppingBag, to: '/admin/orders' },
    { label: 'Manage Coupons', desc: 'Create and manage discount codes', icon: Tag, to: '/admin/coupons' },
    { label: 'Site Settings', desc: 'Configure store settings', icon: Settings, to: '/admin/settings' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-zinc-500 mt-1">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
        {cards.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className={`card p-5 border ${bg}`}>
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon size={18} className={color} />
            </div>
            <div className={`font-display font-black text-2xl ${isLoading ? 'text-zinc-700 animate-pulse' : 'text-white'}`}>{value}</div>
            <div className="text-zinc-500 text-xs mt-1">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <div className="lg:col-span-1">
          <h2 className="font-display font-bold text-white text-lg mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {adminLinks.map(({ label, desc, icon: Icon, to }) => (
              <Link key={to} to={to} className="card p-4 flex items-center gap-3 hover:border-zinc-700 transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-zinc-800 group-hover:bg-brand-900/50 flex items-center justify-center transition-colors">
                  <Icon size={16} className="text-zinc-400 group-hover:text-brand-400 transition-colors" />
                </div>
                <div>
                  <p className="text-white text-sm font-medium group-hover:text-brand-300 transition-colors">{label}</p>
                  <p className="text-zinc-600 text-xs">{desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="lg:col-span-2">
          <h2 className="font-display font-bold text-white text-lg mb-4">Top Products by Revenue</h2>
          <div className="card divide-y divide-zinc-800">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4 animate-pulse">
                  <div className="w-6 h-4 bg-zinc-700 rounded" />
                  <div className="flex-1 h-4 bg-zinc-700 rounded" />
                  <div className="w-20 h-4 bg-zinc-700 rounded" />
                </div>
              ))
            ) : stats?.topProducts?.length > 0 ? (
              stats.topProducts.map((p: any, i: number) => (
                <div key={p._id} className="flex items-center gap-4 px-5 py-4">
                  <span className="text-zinc-600 text-sm font-mono w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-zinc-300 text-sm truncate">{p.name}</p>
                    <p className="text-zinc-600 text-xs">{p.sold} units sold</p>
                  </div>
                  <span className="font-display font-bold text-white text-sm">{formatPrice(p.revenue)}</span>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-zinc-600 text-sm">No data available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
