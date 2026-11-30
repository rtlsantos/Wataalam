export interface Company {
  id: number
  owner_id: string
  company_name: string
  slug: string | null
  logo_url: string | null
  country: string | null
  sector: string | null
  company_overview: string | null
  business_objectives: string | null
  current_markets: string | null
  products_services: string | null
  investment_interests: string | null
  seeking_investment: boolean
  contact_email: string | null
  contact_phone: string | null
  website: string | null
  linkedin: string | null
  twitter: string | null
  verified: boolean
  status: 'draft' | 'published'
  view_count: number
  created_at: string
  updated_at: string
}

export type CompanyFormInput = Omit<
  Company,
  'id' | 'owner_id' | 'slug' | 'verified' | 'view_count' | 'created_at' | 'updated_at'
>

export interface MatchmakingRequest {
  id: number
  company_id: number
  requester_name: string
  requester_email: string
  message: string | null
  created_at: string
}

export const SECTORS = [
  'Agribusiness',
  'Automotive',
  'Construction',
  'Education',
  'Energy & Renewables',
  'Financial Services & Fintech',
  'Healthcare & Pharmaceuticals',
  'Infrastructure',
  'Logistics & Supply Chain',
  'Manufacturing',
  'Mining & Minerals',
  'Real Estate & Construction',
  'Retail & Consumer Goods',
  'Technology',
  'Telecommunications',
  'Tourism & Hospitality',
] as const
