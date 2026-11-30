import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Building2, Eye, MessageSquareText, PenSquare, PlusCircle,
  BadgeCheck, Globe, ExternalLink, Sparkles,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Company, MatchmakingRequest } from '../types/database'
import LoadingSpinner from '../components/LoadingSpinner'

const PROFILE_FIELDS: (keyof Company)[] = [
  'logo_url', 'country', 'sector', 'company_overview', 'business_objectives',
  'current_markets', 'products_services', 'contact_email', 'contact_phone', 'website',
]

export default function Dashboard() {
  const { user } = useAuth()
  const [company, setCompany] = useState<Company | null>(null)
  const [leads, setLeads] = useState<MatchmakingRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      if (!user) return
      setLoading(true)
      const { data: companyData } = await supabase
        .from('companies')
        .select('*')
        .eq('owner_id', user.id)
        .maybeSingle()
      setCompany(companyData as Company | null)

      if (companyData) {
        const { data: leadData } = await supabase
          .from('matchmaking_requests')
          .select('*')
          .eq('company_id', companyData.id)
          .order('created_at', { ascending: false })
          .limit(5)
        setLeads((leadData as MatchmakingRequest[]) ?? [])
      }
      setLoading(false)
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner label="Loading your dashboard…" />

  const completeness = company
    ? Math.round((PROFILE_FIELDS.filter((f) => Boolean(company[f])).length / PROFILE_FIELDS.length) * 100)
    : 0

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-ink">
        Welcome back{user?.user_metadata?.full_name ? `, ${user.user_metadata.full_name.split(' ')[0]}` : ''}
      </h1>
      <p className="mt-1 text-slate/60">Here's what's happening with your company profile.</p>

      {!company ? (
        <div className="mt-8 rounded-2xl border border-dashed border-gold/50 bg-gold/5 p-10 text-center">
          <Sparkles className="mx-auto text-gold" size={30} />
          <h2 className="mt-3 font-display text-xl font-bold text-ink">Register your company</h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate/60">
            You haven't created a company profile yet. Add your details to appear in the public directory.
          </p>
          <Link
            to="/dashboard/edit-company"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
          >
            <PlusCircle size={16} /> Create company profile
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <StatCard icon={<Eye size={18} />} label="Profile views" value={company.view_count} />
            <StatCard icon={<MessageSquareText size={18} />} label="Matchmaking requests" value={leads.length} />
            <StatCard icon={<BadgeCheck size={18} />} label="Profile completeness" value={`${completeness}%`} />
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-mist bg-white p-6 lg:col-span-2">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg bg-paper text-ink">
                    {company.logo_url ? (
                      <img src={company.logo_url} alt="Logo" className="h-full w-full object-cover" />
                    ) : <Building2 size={22} />}
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink">{company.company_name}</h3>
                    <span
                      className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${
                        company.status === 'published' ? 'bg-palm/10 text-palm' : 'bg-mist text-slate/60'
                      }`}
                    >
                      {company.status === 'published' ? 'Live in directory' : 'Draft — not public yet'}
                    </span>
                  </div>
                </div>
                <Link
                  to="/dashboard/edit-company"
                  className="flex items-center gap-1.5 rounded-full border border-mist px-3.5 py-2 text-xs font-semibold text-ink hover:border-primary"
                >
                  <PenSquare size={13} /> Edit
                </Link>
              </div>

              <p className="mt-4 line-clamp-3 text-sm text-slate/70">{company.company_overview}</p>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to={`/directory/${company.id}`}
                  className="flex items-center gap-1.5 text-sm font-semibold text-ink hover:underline"
                >
                  <ExternalLink size={14} /> View public profile
                </Link>
                {company.website && (
                  <a href={company.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm text-slate/60 hover:underline">
                    <Globe size={14} /> Website
                  </a>
                )}
              </div>

              {completeness < 100 && (
                <div className="mt-5 rounded-lg bg-paper p-3">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-mist">
                    <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${completeness}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs text-slate/50">Complete your profile to attract more partners.</p>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-mist bg-white p-6">
              <h3 className="font-display font-bold text-ink">Recent inquiries</h3>
              {leads.length === 0 ? (
                <p className="mt-3 text-sm text-slate/50">No matchmaking requests yet.</p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {leads.map((lead) => (
                    <li key={lead.id} className="rounded-lg bg-paper p-3">
                      <p className="text-sm font-semibold text-ink">{lead.requester_name}</p>
                      <p className="text-xs text-slate/50">{lead.requester_email}</p>
                      {lead.message && <p className="mt-1 line-clamp-2 text-xs text-slate/60">{lead.message}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-mist bg-white p-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/5 text-ink">{icon}</div>
      <div className="mt-3 font-display text-2xl font-bold text-ink">{value}</div>
      <div className="text-xs text-slate/50">{label}</div>
    </div>
  )
}
