import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-mist bg-white">
      <div className="kente-rule" />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <img src="/logo.png" alt="Wataalam" className="h-8 w-8 rounded-lg object-contain" />
              Wataalam
            </div>
            <p className="mt-3 max-w-xs text-sm text-slate/70">
              Connecting UK and African businesses for trade, partnership, and investment.
            </p>
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold text-ink">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate/70">
              <li><Link to="/directory" className="hover:text-ink">Company Directory</Link></li>
              <li><Link to="/signup" className="hover:text-ink">Register a company</Link></li>
              <li><Link to="/login" className="hover:text-ink">Sign in</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-display text-sm font-semibold text-ink">Legal</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate/70">
              <li>
                <a href="https://wataalam.com/privacy-policy/" target="_blank" rel="noreferrer" className="hover:text-ink">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="https://wataalam.com/terms-of-service/" target="_blank" rel="noreferrer" className="hover:text-ink">
                  Terms of Use
                </a>
              </li>
              <li>
                <a href="https://wataalam.com/privacy-policy/" target="_blank" rel="noreferrer" className="hover:text-ink">
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>
        </div>
        <p className="mt-10 text-xs text-slate/50">
          © {new Date().getFullYear()} Wataalam Directory. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
