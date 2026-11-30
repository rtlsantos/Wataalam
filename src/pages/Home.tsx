import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Globe2, Handshake, ShieldCheck, UserPlus, Search } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Company } from '../types/database'
import CompanyCard from '../components/CompanyCard'

export default function Home() {
  const [featured, setFeatured] = useState<Company[]>([])
  const [stats, setStats] = useState({ companies: 0, countries: 0, sectors: 0 })

  useEffect(() => {
    const load = async () => {
      const { data: companies } = await supabase
        .from('companies')
        .select('*')
        .eq('status', 'published')
        .order('verified', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(3)
      setFeatured((companies as Company[]) ?? [])

      const { data: all } = await supabase.from('companies').select('country, sector').eq('status', 'published')
      if (all) {
        setStats({
          companies: all.length,
          countries: new Set(all.map((c) => c.country).filter(Boolean)).size,
          sectors: new Set(all.map((c) => c.sector).filter(Boolean)).size,
        })
      }
    }
    load()
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-primary">
        <div className="kente-rule" />
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold">
              UK ↔ Africa Business Matchmaking
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight text-white sm:text-5xl">
              Where UK & African businesses find each other.
            </h1>
            <p className="mt-5 max-w-lg text-white/70">
              A verified directory connecting companies across sectors for trade, partnership, and investment —
              built to make cross-border matchmaking simple and trustworthy.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/directory"
                className="flex items-center gap-2 rounded-full bg-gold px-6 py-3 font-semibold text-ink transition-transform hover:-translate-y-0.5"
              >
                Browse the directory <ArrowRight size={16} />
              </Link>
              <Link
                to="/signup"
                className="flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10"
              >
                Register your company
              </Link>
            </div>

            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-6">
              <Stat label="Companies" value={stats.companies} />
              <Stat label="Countries" value={stats.countries} />
              <Stat label="Sectors" value={stats.sectors} />
            </dl>
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-gold/20 via-transparent to-palm/30" />
            <div className="relative grid h-full grid-cols-2 gap-4 p-6">
              <FeatureTile icon={<Handshake size={20} />} title="Direct matchmaking" desc="Send a partnership inquiry straight to a company." />
              <FeatureTile icon={<ShieldCheck size={20} />} title="Owner-verified profiles" desc="Only a company's real owner can edit its listing." className="mt-8" />
              <FeatureTile icon={<Globe2 size={20} />} title="Cross-border reach" desc="Discover companies across the UK and Africa." />
              <FeatureTile icon={<Building2 size={20} />} title="Rich company profiles" desc="Sector, markets, objectives, and investment interests." className="mt-8" />
            </div>
          </div>
        </div>
      </section>

      {/* Featured companies */}
      {featured.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-ink">Featured companies</h2>
              <p className="mt-1 text-sm text-slate/60">Recently registered and verified profiles.</p>
            </div>
            <Link to="/directory" className="hidden text-sm font-semibold text-ink hover:underline sm:block">
              View full directory →
            </Link>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((c) => (
              <CompanyCard key={c.id} company={c} />
            ))}
          </div>
        </section>
      )}

      {/* How it works */}
      <section id="how-it-works" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-2xl font-bold text-ink">How matchmaking works</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-3">
            <Step icon={<UserPlus size={20} />} title="Create your account" desc="Sign up with email or Google in seconds." />
            <Step icon={<Building2 size={20} />} title="Claim your profile" desc="Add your company's details — only you can edit it." />
            <Step icon={<Search size={20} />} title="Get discovered" desc="Partners and investors browse the directory and reach out directly." />
          </div>
        </div>
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="font-display text-2xl font-bold text-white">{value}+</div>
      <div className="text-xs text-white/60">{label}</div>
    </div>
  )
}

function FeatureTile({
  icon,
  title,
  desc,
  className = '',
}: {
  icon: React.ReactNode
  title: string
  desc: string
  className?: string
}) {
  return (
    <div className={`rounded-xl bg-white/95 p-4 shadow-lg backdrop-blur ${className}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-gold">{icon}</div>
      <h3 className="mt-3 font-display text-sm font-bold text-ink">{title}</h3>
      <p className="mt-1 text-xs text-slate/60">{desc}</p>
    </div>
  )
}

function Step({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/5 text-ink">{icon}</div>
      <h3 className="mt-4 font-display font-bold text-ink">{title}</h3>
      <p className="mt-1.5 text-sm text-slate/60">{desc}</p>
    </div>
  )
}
