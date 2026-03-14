'use client'

import { createClient } from '@/app/lib/supabase'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { Job } from '@/types/job'
import AddJobModal from '@/components/AddJobModal'
import JobCard from '@/components/JobCard'

const COLUMNS = [
  { id: 'applied', label: 'Applied', color: '#888780' },
  { id: 'screening', label: 'Screening', color: '#378ADD' },
  { id: 'interview', label: 'Interview', color: '#7F77DD' },
  { id: 'offer', label: 'Offer', color: '#639922' },
  { id: 'rejected', label: 'Rejected', color: '#E24B4A' },
]

export default function Home() {
  const supabase = createClient()
  const router = useRouter()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [activeCol, setActiveCol] = useState('applied')

  useEffect(() => { fetchJobs() }, [])

  async function fetchJobs() {
    const { data, error } = await supabase
      .from('jobs')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) console.error(error)
    else setJobs(data || [])
    setLoading(false)
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  function handleDeleted(id: string) {
    setJobs(prev => prev.filter(j => j.id !== id))
  }

  function handleMoved(id: string, status: Job['status']) {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, status } : j))
  }

  const jobsByStatus = (status: string) => jobs.filter(j => j.status === status)

  const replyRate = jobs.length === 0 ? 0 : Math.round(
    (jobs.filter(j => ['screening', 'interview', 'offer'].includes(j.status)).length / jobs.length) * 100
  )

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">

      {/* Topbar */}
      <div className="h-14 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-4 md:px-6 shrink-0">
        <span className="font-bold text-lg">job<span className="text-blue-400">track</span></span>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
          >
            + Add job
          </button>
          <button
            onClick={handleSignOut}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-2 px-4 md:px-6 py-3 border-b border-gray-800 overflow-x-auto md:overflow-x-visible shrink-0 scrollbar-none">
        <div className="flex items-center gap-2 w-full md:justify-between">
          {COLUMNS.map(col => (
            <div key={col.id} className="bg-gray-900 rounded-lg px-3 md:px-4 py-2 text-center shrink-0 md:flex-1">
              <div className="text-base font-semibold" style={{ color: col.color }}>
                {jobsByStatus(col.id).length}
              </div>
              <div className="text-xs text-gray-500 whitespace-nowrap">{col.label}</div>
            </div>
          ))}
          <div className="h-8 w-px bg-gray-800 shrink-0" />
          <div className="bg-gray-900 rounded-lg px-3 md:px-4 py-2 text-center shrink-0 md:flex-1">
            <div className="text-base font-semibold text-blue-400">{replyRate}%</div>
            <div className="text-xs text-gray-500">reply rate</div>
          </div>
          <div className="bg-gray-900 rounded-lg px-3 md:px-4 py-2 text-center shrink-0 md:flex-1">
            <div className="text-base font-semibold text-purple-400">{jobs.length}</div>
            <div className="text-xs text-gray-500">total</div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center flex-1 text-gray-600">Loading...</div>
      ) : (
        <>
          {/* ── DESKTOP: 5-column kanban ── */}
          <div className="hidden md:grid md:grid-cols-5 gap-4 px-6 py-4 flex-1 overflow-y-auto">
            {COLUMNS.map(col => (
              <div key={col.id} className="flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-3 shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background: col.color }} />
                    <span className="text-sm font-medium text-gray-300">{col.label}</span>
                  </div>
                  <span className="text-xs text-gray-600 bg-gray-800 rounded-full px-2 py-0.5">
                    {jobsByStatus(col.id).length}
                  </span>
                </div>
                <div className="flex flex-col gap-2 bg-gray-900 rounded-xl p-2 flex-1 overflow-y-auto">
                  {jobsByStatus(col.id).length === 0 ? (
                    <p className="text-xs text-gray-700 text-center mt-8">No applications</p>
                  ) : (
                    jobsByStatus(col.id).map(job => (
                      <JobCard
                        key={job.id}
                        job={job}
                        borderColor={col.color}
                        onDeleted={handleDeleted}
                        onMoved={handleMoved}
                      />
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* ── MOBILE: tab-based single column ── */}
          <div className="flex flex-col flex-1 md:hidden overflow-hidden">

            {/* Column tabs */}
            <div className="flex border-b border-gray-800 overflow-x-auto shrink-0 scrollbar-none">
              {COLUMNS.map(col => (
                <button
                  key={col.id}
                  onClick={() => setActiveCol(col.id)}
                  className={`flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors shrink-0 ${activeCol === col.id
                    ? 'border-blue-500 text-white'
                    : 'border-transparent text-gray-500'
                    }`}
                >
                  <div className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: col.color }} />
                  {col.label}
                  <span className="bg-gray-800 text-gray-400 text-xs rounded-full px-1.5 py-0.5 ml-0.5">
                    {jobsByStatus(col.id).length}
                  </span>
                </button>
              ))}
            </div>

            {/* Active column cards */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
              {jobsByStatus(activeCol).length === 0 ? (
                <div className="flex flex-col items-center justify-center flex-1 gap-2 text-gray-700 pt-16">
                  <div className="text-4xl">📋</div>
                  <p className="text-sm">No applications here</p>
                  <button
                    onClick={() => setShowModal(true)}
                    className="text-sm text-blue-500 hover:text-blue-400 mt-1"
                  >
                    + Add one
                  </button>
                </div>
              ) : (
                jobsByStatus(activeCol).map(job => (
                  <JobCard
                    key={job.id}
                    job={job}
                    borderColor={COLUMNS.find(c => c.id === activeCol)?.color || '#888780'}
                    onDeleted={handleDeleted}
                    onMoved={(id, status) => {
                      handleMoved(id, status)
                      setActiveCol(status)
                    }}
                  />
                ))
              )}
            </div>
          </div>
        </>
      )}

      {showModal && (
        <AddJobModal
          onClose={() => setShowModal(false)}
          onAdded={(job) => {
            setJobs(prev => [job, ...prev])
            setActiveCol(job.status)
          }}
        />
      )}

    </div>
  )
}