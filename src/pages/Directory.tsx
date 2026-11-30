import { useEffect, useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Company } from '../types/database'
import { SECTORS } from '../types/database'
import CompanyCard from '../components/CompanyCard'
import LoadingSpinner from '../components/LoadingSpinner'

export default function Directory() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [sector, setSector] = useState('')
  const [country, setCountry] = useState('')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const { data } = await supabase
        .from('companies')
        .select('*')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
      setCompanies((data as Company[]) ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const countries = useMemo(
    () => Array.from(new Set(companies.map((c) => c.country).filter(Boolean))).sort() as string[],
    [companies]
  )

  const filtered = companies.filter((c) => {
    const matchesQuery =
      !query ||
      c.company_name.toLowerCase().includes(query.toLowerCase()) ||
      (c.company_overview ?? '').toLowerCase().includes(query.toLowerCase())
    const matchesSector = !sector || c.sector === sector
    const matchesCountry = !country || c.country === country
    return matchesQuery && matchesSector && matchesCountry
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-ink">Company Directory</h1>
      <p className="mt-1 text-slate/60">Browse verified companies across the UK and Africa.</p>

      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-mist bg-white p-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-mist px-3 py-2">
          <Search size={16} className="text-slate/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search companies…"
            className="w-full text-sm outline-none"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="hidden text-slate/40 sm:block" />
          <select
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            className="rounded-lg border border-mist px-3 py-2 text-sm outline-none"
          >
            <option value="">All Sectors</option>
            {SECTORS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="rounded-lg border border-mist px-3 py-2 text-sm outline-none"
          >
            <option value="">All Countries</option>
            {countries.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          {(query || sector || country) && (
            <button
              onClick={() => { setQuery(''); setSector(''); setCountry('') }}
              className="text-sm font-medium text-ink underline"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <p className="mt-4 text-sm text-slate/50">{filtered.length} companies found</p>

      {loading ? (
        <LoadingSpinner label="Loading directory…" />
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-xl border border-dashed border-mist py-20 text-center">
          <p className="font-display font-semibold text-ink">No companies found</p>
          <p className="mt-1 text-sm text-slate/60">Try a different search term or clear your filters.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <CompanyCard key={c.id} company={c} />
          ))}
        </div>
      )}
    </div>
  )
}
