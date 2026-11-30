import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import { Loader2, UploadCloud } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { SECTORS, type Company, type CompanyFormInput } from '../types/database'

const schema = z.object({
  company_name: z.string().min(2, 'Company name is required'),
  country: z.string().min(2, 'Country is required'),
  sector: z.string().min(1, 'Please choose a sector'),
  company_overview: z.string().min(20, 'Give a short overview (20+ characters)').max(600),
  business_objectives: z.string().optional(),
  current_markets: z.string().optional(),
  products_services: z.string().optional(),
  investment_interests: z.string().optional(),
  seeking_investment: z.boolean(),
  contact_email: z.string().email('Enter a valid email'),
  contact_phone: z.string().optional(),
  website: z.string().url('Include https://').optional().or(z.literal('')),
  linkedin: z.string().url('Include https://').optional().or(z.literal('')),
  twitter: z.string().url('Include https://').optional().or(z.literal('')),
  status: z.enum(['draft', 'published']),
})

type FormValues = z.infer<typeof schema>

interface Props {
  existingCompany?: Company | null
  onSaved: (company: Company) => void
}

export default function CompanyForm({ existingCompany, onSaved }: Props) {
  const { user } = useAuth()
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(existingCompany?.logo_url ?? null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      company_name: existingCompany?.company_name ?? '',
      country: existingCompany?.country ?? '',
      sector: existingCompany?.sector ?? '',
      company_overview: existingCompany?.company_overview ?? '',
      business_objectives: existingCompany?.business_objectives ?? '',
      current_markets: existingCompany?.current_markets ?? '',
      products_services: existingCompany?.products_services ?? '',
      investment_interests: existingCompany?.investment_interests ?? '',
      seeking_investment: existingCompany?.seeking_investment ?? false,
      contact_email: existingCompany?.contact_email ?? user?.email ?? '',
      contact_phone: existingCompany?.contact_phone ?? '',
      website: existingCompany?.website ?? '',
      linkedin: existingCompany?.linkedin ?? '',
      twitter: existingCompany?.twitter ?? '',
      status: existingCompany?.status ?? 'published',
    },
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  const onSubmit = async (values: FormValues) => {
    if (!user) return
    setSubmitError(null)

    try {
      let logo_url = existingCompany?.logo_url ?? null

      if (logoFile) {
        const path = `${user.id}/${Date.now()}-${logoFile.name}`
        const { error: uploadError } = await supabase.storage
          .from('company-logos')
          .upload(path, logoFile, { upsert: true })
        if (uploadError) throw uploadError
        const { data: publicUrl } = supabase.storage.from('company-logos').getPublicUrl(path)
        logo_url = publicUrl.publicUrl
      }

      const payload: Partial<CompanyFormInput> & { owner_id: string; logo_url: string | null } = {
        ...values,
        website: values.website || null,
        linkedin: values.linkedin || null,
        twitter: values.twitter || null,
        logo_url,
        owner_id: user.id,
      }

      if (existingCompany) {
        // RLS guarantees this only succeeds because owner_id = auth.uid().
        const { data, error } = await supabase
          .from('companies')
          .update(payload)
          .eq('id', existingCompany.id)
          .select()
          .single()
        if (error) throw error
        onSaved(data as Company)
      } else {
        const { data, error } = await supabase.from('companies').insert(payload).select().single()
        if (error) throw error
        onSaved(data as Company)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.'
      setSubmitError(
        message.includes('one_company_per_owner')
          ? 'Your account already has a registered company. You can edit it from your dashboard.'
          : message
      )
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      <section className="rounded-xl border border-mist bg-white p-6">
        <h3 className="font-display text-lg font-bold text-ink">Basic info</h3>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Company name" error={errors.company_name?.message}>
            <input {...register('company_name')} className={inputClass} placeholder="Acme Trading Ltd" />
          </Field>
          <Field label="Country" error={errors.country?.message}>
            <input {...register('country')} className={inputClass} placeholder="Kenya" />
          </Field>
          <Field label="Sector" error={errors.sector?.message}>
            <select {...register('sector')} className={inputClass}>
              <option value="">Select a sector</option>
              {SECTORS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </Field>
          <Field label="Listing visibility">
            <select {...register('status')} className={inputClass}>
              <option value="published">Published — visible in the public directory</option>
              <option value="draft">Draft — only visible to you</option>
            </select>
          </Field>
        </div>

        <div className="mt-5">
          <label className="mb-1.5 block text-sm font-medium text-ink">Company logo</label>
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border border-dashed border-mist bg-paper">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo preview" className="h-full w-full object-cover" />
              ) : (
                <UploadCloud size={20} className="text-slate/40" />
              )}
            </div>
            <input type="file" accept="image/*" onChange={handleFileChange} className="text-sm" />
          </div>
        </div>

        <div className="mt-5">
          <Field label="Company overview" error={errors.company_overview?.message}>
            <textarea {...register('company_overview')} rows={4} className={inputClass} placeholder="What does your company do?" />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-mist bg-white p-6">
        <h3 className="font-display text-lg font-bold text-ink">Business detail</h3>
        <div className="mt-4 grid gap-5">
          <Field label="Business objectives">
            <textarea {...register('business_objectives')} rows={2} className={inputClass} />
          </Field>
          <Field label="Current markets">
            <textarea {...register('current_markets')} rows={2} className={inputClass} />
          </Field>
          <Field label="Products & services">
            <textarea {...register('products_services')} rows={2} className={inputClass} />
          </Field>
          <Field label="Investment interests">
            <textarea {...register('investment_interests')} rows={2} className={inputClass} />
          </Field>
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input type="checkbox" {...register('seeking_investment')} className="h-4 w-4 rounded border-mist" />
            We are actively seeking investment
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-mist bg-white p-6">
        <h3 className="font-display text-lg font-bold text-ink">Contact & links</h3>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Contact email" error={errors.contact_email?.message}>
            <input {...register('contact_email')} className={inputClass} />
          </Field>
          <Field label="Contact phone">
            <input {...register('contact_phone')} className={inputClass} />
          </Field>
          <Field label="Website" error={errors.website?.message}>
            <input {...register('website')} className={inputClass} placeholder="https://" />
          </Field>
          <Field label="LinkedIn" error={errors.linkedin?.message}>
            <input {...register('linkedin')} className={inputClass} placeholder="https://" />
          </Field>
          <Field label="Twitter / X" error={errors.twitter?.message}>
            <input {...register('twitter')} className={inputClass} placeholder="https://" />
          </Field>
        </div>
      </section>

      {submitError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-white transition-transform hover:-translate-y-0.5 hover:bg-primary-dark disabled:opacity-60"
      >
        {isSubmitting && <Loader2 size={16} className="animate-spin" />}
        {existingCompany ? 'Save changes' : 'Create company profile'}
      </button>
    </form>
  )
}

const inputClass =
  'w-full rounded-lg border border-mist bg-paper px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-gold focus:ring-2 focus:ring-gold/20'

function Field({
  label,
  error,
  children,
}: {
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
