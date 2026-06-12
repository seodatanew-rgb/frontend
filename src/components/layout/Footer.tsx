import { Link } from 'react-router-dom'
import { Github, Twitter, Instagram, Mail, Phone, MapPin, Zap } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                <span className="text-white font-display font-black text-sm">S</span>
              </div>
              <span className="font-display font-bold text-xl text-white">ShopVerse</span>
            </Link>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              Your one-stop destination for premium products. Curated quality, delivered fast.
            </p>
            <div className="flex items-center gap-3">
              {[Twitter, Instagram, Github].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-xl bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400 hover:text-white transition-colors">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-display font-semibold text-white mb-4">Shop</h4>
            <ul className="space-y-3">
              {['Electronics', 'Clothing', 'Books', 'Sports', 'Home & Garden', 'Beauty'].map((cat) => (
                <li key={cat}>
                  <Link to={`/products?category=${cat}`} className="text-zinc-400 hover:text-white text-sm transition-colors">{cat}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-white mb-4">Account</h4>
            <ul className="space-y-3">
              {[
                { label: 'My Account', to: '/profile' },
                { label: 'My Orders', to: '/orders' },
                { label: 'Wishlist', to: '/wishlist' },
                { label: 'Cart', to: '/cart' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-zinc-400 hover:text-white text-sm transition-colors">{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display font-semibold text-white mb-4">Contact</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2.5 text-sm text-zinc-400">
                <Mail size={15} className="mt-0.5 shrink-0 text-brand-500" />
                support@shopverse.com
              </li>
              <li className="flex items-start gap-2.5 text-sm text-zinc-400">
                <Phone size={15} className="mt-0.5 shrink-0 text-brand-500" />
                +91 98765 43210
              </li>
              <li className="flex items-start gap-2.5 text-sm text-zinc-400">
                <MapPin size={15} className="mt-0.5 shrink-0 text-brand-500" />
                Mumbai, India 400001
              </li>
            </ul>
            <div className="mt-6 p-3 rounded-xl bg-brand-950/50 border border-brand-900/50 flex items-center gap-2.5">
              <Zap size={15} className="text-brand-400 shrink-0" />
              <span className="text-xs text-brand-300">Free shipping on orders over ₹500</span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-zinc-500 text-xs">
          <p>© 2025 ShopVerse. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-zinc-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-zinc-300 transition-colors">Refund Policy</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
