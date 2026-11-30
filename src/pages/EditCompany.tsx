import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import type { Company } from '../types/database'
import CompanyForm from '../components/CompanyForm'
import LoadingSpinner from '../components/LoadingSpinner'

export default function EditCompany() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const load = async () => {
      if (!user) return
      // Fetching by owner_id (rather than trusting any id passed around) means
      // a user can only ever load their own company into this form.
      const { data } = await supabase.from('companies').select('*').eq('owner_id', user.id).maybeSingle()
      setCompany(data as Company | null)
      setLoading(false)
    }
    load()
  }, [user])

  if (loading) return <LoadingSpinner label="Loading your company…" />

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-2xl font-bold text-ink">
        {company ? 'Edit Profile Details' : 'Register Your Company'}
      </h1>
      <p className="mt-1 text-sm text-slate/60">
        {company
          ? 'These changes are visible in the public directory once saved.'
          : 'Add your company details to appear in the public directory.'}
      </p>

      {saved && (
        <div className="mt-5 flex items-center gap-2 rounded-lg bg-palm/10 px-4 py-3 text-sm font-medium text-palm">
          <CheckCircle2 size={16} /> Profile Updated
        </div>
      )}

      <div className="mt-6">
        <CompanyForm
          existingCompany={company}
          onSaved={(c) => {
            setCompany(c)
            setSaved(true)
            setTimeout(() => navigate('/dashboard'), 900)
          }}
        />
      </div>
    </div>
  )
}
