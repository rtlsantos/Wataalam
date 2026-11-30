import { useEffect, useState } from 'react'
import { Cookie } from 'lucide-react'

const STORAGE_KEY = 'wataalam_cookie_consent'

export default function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem(STORAGE_KEY)
    if (!consent) {
      // Small delay so it doesn't compete with the initial page paint.
      const t = setTimeout(() => setVisible(true), 600)
      return () => clearTimeout(t)
    }
  }, [])

  const respond = (value: 'accepted' | 'declined') => {
    localStorage.setItem(STORAGE_KEY, value)
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-50 animate-[slideUp_0.4s_ease-out]"
    >
      <div className="mx-auto max-w-4xl p-4">
        <div className="flex flex-col items-start gap-4 rounded-xl border border-mist bg-white p-5 shadow-2xl shadow-ink/10 sm:flex-row sm:items-center">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Cookie size={20} />
          </div>
          <p className="flex-1 text-sm text-slate/70">
            We use cookies to run this site and understand how it's used. By continuing, you agree to our{' '}
            <a
              href="https://wataalam.com/privacy-policy/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-ink underline"
            >
              Privacy Policy
            </a>.
          </p>
          <div className="flex w-full shrink-0 gap-2 sm:w-auto">
            <button
              onClick={() => respond('declined')}
              className="flex-1 rounded-full border border-mist px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink sm:flex-none"
            >
              Decline
            </button>
            <button
              onClick={() => respond('accepted')}
              className="flex-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-primary-dark sm:flex-none"
            >
              Accept
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes slideUp {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
      `}</style>
    </div>
  )
}
