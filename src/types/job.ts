export type Job = {
  id: string
  user_id: string
  company: string
  role: string
  status: 'applied' | 'screening' | 'interview' | 'offer' | 'rejected'
  location_type: 'remote' | 'onsite' | 'hybrid'
  notes: string | null
  applied_at: string
  created_at: string
}