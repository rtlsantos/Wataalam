import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="font-display text-4xl font-bold text-ink">404</h1>
      <p className="mt-2 text-slate/60">This page doesn't exist.</p>
      <Link to="/" className="mt-6 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white">
        Back home
      </Link>
    </div>
  )
}
