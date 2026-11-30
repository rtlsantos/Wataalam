import { Link } from 'react-router-dom'
import { Building2, MapPin, BadgeCheck, TrendingUp } from 'lucide-react'
import type { Company } from '../types/database'

export default function CompanyCard({ company }: { company: Company }) {
  return (
    <Link
      to={`/directory/${company.id}`}
      className="group flex flex-col rounded-xl border border-mist bg-white p-5 transition-all duration-200 hover:-translate-y-1 hover:border-gold hover:shadow-lg hover:shadow-ink/5"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-paper text-ink">
          {company.logo_url ? (
            <img src={company.logo_url} alt={`${company.company_name} logo`} className="h-full w-full object-cover" />
          ) : (
            <Building2 size={22} />
          )}
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-display text-base font-bold text-ink" title={company.company_name}>
            {company.company_name}
          </h3>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-slate/60">
            <MapPin size={12} /> {company.country || 'Location not set'}
          </div>
        </div>
        {company.verified && (
          <BadgeCheck size={18} className="ml-auto shrink-0 text-palm" aria-label="Verified" />
        )}
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-slate/70">
        {company.company_overview || 'No company overview provided yet.'}
      </p>

      <div className="mt-4 flex items-center justify-between">
        {company.sector && (
          <span className="rounded-full bg-primary/5 px-2.5 py-1 text-xs font-medium text-ink">
            {company.sector}
          </span>
        )}
        {company.seeking_investment && (
          <span className="flex items-center gap-1 text-xs font-semibold text-gold">
            <TrendingUp size={13} /> Seeking investment
          </span>
        )}
      </div>
    </Link>
  )
}
