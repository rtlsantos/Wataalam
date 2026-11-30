import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, LayoutDashboard, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navLink = ({ isActive }: { isActive: boolean }) =>
  `text-sm font-medium transition-colors ${
    isActive ? 'text-ink' : 'text-slate/70 hover:text-ink'
  }`

export default function Navbar() {
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    setOpen(false)
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-mist bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 font-display text-lg font-bold text-ink">
          <img src="/logo.png" alt="Wataalam" className="h-9 w-9 rounded-lg object-contain" />
          Wataalam
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          <NavLink to="/directory" className={navLink}>Directory</NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" className={navLink}>Dashboard</NavLink>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 rounded-full border border-mist px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-primary"
              >
                <LogOut size={14} /> Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLink}>Sign in</NavLink>
              <Link
                to="/signup"
                className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-primary-dark"
              >
                Register your company
              </Link>
            </>
          )}
        </nav>

        <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-mist bg-paper px-4 py-4 md:hidden">
          <div className="flex flex-col gap-4">
            <NavLink to="/directory" onClick={() => setOpen(false)} className={navLink}>Directory</NavLink>
            {user ? (
              <>
                <NavLink to="/dashboard" onClick={() => setOpen(false)} className={navLink}>
                  <span className="flex items-center gap-1.5"><LayoutDashboard size={15}/> Dashboard</span>
                </NavLink>
                <button onClick={handleSignOut} className="text-left text-sm font-semibold text-ink">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={() => setOpen(false)} className={navLink}>Sign in</NavLink>
                <Link
                  to="/signup"
                  onClick={() => setOpen(false)}
                  className="rounded-full bg-primary px-4 py-2 text-center text-sm font-semibold text-white"
                >
                  Register your company
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
