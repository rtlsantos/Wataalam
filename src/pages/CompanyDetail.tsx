import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  Building2, MapPin, Globe, Mail, Phone, Link2, AtSign,
  BadgeCheck, TrendingUp, PenSquare, Loader2, CheckCircle2,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Company } from '../types/database'
import LoadingSpinner from '../components/LoadingSpinner'

export default function CompanyDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const { data, error } = await supabase.from('companies').select('*').eq('id', id).single()
      if (error || !data) {
        setNotFound(true)
      } else {
        setCompany(data as Company)
        supabase.rpc('increment_company_views', { company_id: data.id })
      }
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) return <LoadingSpinner label="Loading profile…" />

  if (notFound || !company) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-display text-2xl font-bold text-ink">Company Not Found</h1>
        <p className="mt-2 text-slate/60">This profile may be a draft, or may not exist.</p>
        <Link to="/directory" className="mt-6 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white">
          Return to Directory
        </Link>
      </div>
    )
  }

  const isOwner = user?.id === company.owner_id

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col items-start gap-6 rounded-xl border border-mist bg-white p-6 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-paper text-ink">
          {company.logo_url ? (
            <img src={company.logo_url} alt={`${company.company_name} logo`} className="h-full w-full object-cover" />
          ) : (
            <Building2 size={32} />
          )}
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold text-ink sm:text-3xl">{company.company_name}</h1>
            {company.verified && (
              <span className="flex items-center gap-1 rounded-full bg-palm/10 px-2.5 py-1 text-xs font-semibold text-palm">
                <BadgeCheck size={13} /> Verified Profile
              </span>
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate/60">
            <span className="flex items-center gap-1"><MapPin size={14} /> {company.country || 'Not specified'}</span>
            {company.sector && <span className="rounded-full bg-primary/5 px-2.5 py-0.5 text-xs font-medium text-ink">{company.sector}</span>}
            {company.seeking_investment && (
              <span className="flex items-center gap-1 text-xs font-semibold text-gold"><TrendingUp size={13} /> Seeking Investment</span>
            )}
          </div>
        </div>
        {isOwner && (
          <Link
            to="/dashboard/edit-company"
            className="flex items-center gap-2 self-start rounded-full border border-primary px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-primary hover:text-white"
          >
            <PenSquare size={14} /> Edit Profile Details
          </Link>
        )}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Section title="Company Overview" content={company.company_overview} />
          <Section title="Business Objectives" content={company.business_objectives} />
          <Section title="Current Markets" content={company.current_markets} />
          <Section title="Products & Services" content={company.products_services} />
          <Section title="Investment Interests" content={company.investment_interests} />
        </div>

        <div className="space-y-6">
          <div className="rounded-xl border border-mist bg-white p-5">
            <h3 className="font-display font-bold text-ink">Contact</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate/70">
              {company.contact_email && (
                <li className="flex items-center gap-2"><Mail size={14} /> {company.contact_email}</li>
              )}
              {company.contact_phone && (
                <li className="flex items-center gap-2"><Phone size={14} /> {company.contact_phone}</li>
              )}
              {company.website && (
                <li className="flex items-center gap-2">
                  <Globe size={14} />
                  <a href={company.website} target="_blank" rel="noreferrer" className="truncate text-ink hover:underline">
                    {company.website.replace(/^https?:\/\//, '')}
                  </a>
                </li>
              )}
              {company.linkedin && (
                <li className="flex items-center gap-2">
                  <Link2 size={14} /> <a href={company.linkedin} target="_blank" rel="noreferrer" className="text-ink hover:underline">LinkedIn</a>
                </li>
              )}
              {company.twitter && (
                <li className="flex items-center gap-2">
                  <AtSign size={14} /> <a href={company.twitter} target="_blank" rel="noreferrer" className="text-ink hover:underline">Twitter / X</a>
                </li>
              )}
            </ul>
          </div>

          {!isOwner && <MatchmakingForm company={company} />}
        </div>
      </div>
    </div>
  )
}

function Section({ title, content }: { title: string; content: string | null }) {
  if (!content) return null
  return (
    <div className="rounded-xl border border-mist bg-white p-5">
      <h3 className="font-display font-bold text-ink">{title}</h3>
      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate/70">{content}</p>
    </div>
  )
}

function MatchmakingForm({ company }: { company: Company }) {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState(user?.email ?? '')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    setError(null)
    const { error } = await supabase.from('matchmaking_requests').insert({
      company_id: company.id,
      requester_name: name,
      requester_email: email,
      message,
    })
    setSending(false)
    if (error) return setError('Could not send your request. Please try again.')
    setSent(true)
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-palm/30 bg-palm/5 p-5 text-center">
        <CheckCircle2 className="mx-auto text-palm" size={28} />
        <p className="mt-2 font-display font-bold text-ink">Matchmaking Request Sent</p>
        <p className="mt-1 text-sm text-slate/60">{company.company_name} will receive your inquiry directly.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-mist bg-white p-5">
      <h3 className="font-display font-bold text-ink">Request Matchmaking</h3>
      <p className="mt-1 text-xs text-slate/60">
        Send a formal partnership or investment inquiry to {company.company_name}.
      </p>
      <div className="mt-4 space-y-3">
        <input required placeholder="Your Name" value={name} onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-mist px-3 py-2 text-sm outline-none focus:border-gold" />
        <input required type="email" placeholder="Your Email" value={email} onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-lg border border-mist px-3 py-2 text-sm outline-none focus:border-gold" />
        <textarea required placeholder="Message" rows={3} value={message} onChange={(e) => setMessage(e.target.value)}
          className="w-full rounded-lg border border-mist px-3 py-2 text-sm outline-none focus:border-gold" />
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={sending}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gold py-2.5 text-sm font-semibold text-ink transition-transform hover:-translate-y-0.5 disabled:opacity-60"
        >
          {sending && <Loader2 size={14} className="animate-spin" />}
          Contact Company
        </button>
      </div>
    </form>
  )
}
