'use client'

import { useState } from 'react'
import { createClient } from '@/app/lib/supabase'
import type { Job } from '@/types/job'

type Props = {
    job: Job
    borderColor: string
    onDeleted: (id: string) => void
    onMoved: (id: string, status: Job['status']) => void
}

const STATUSES: Job['status'][] = ['applied', 'screening', 'interview', 'offer', 'rejected']

const LOCATION_COLORS: Record<string, string> = {
    remote: 'bg-green-900 text-green-300',
    onsite: 'bg-blue-900 text-blue-300',
    hybrid: 'bg-purple-900 text-purple-300',
}

export default function JobCard({ job, borderColor, onDeleted, onMoved }: Props) {
    const supabase = createClient()
    const [showMenu, setShowMenu] = useState(false)
    const [loading, setLoading] = useState(false)

    async function handleDelete() {
        setLoading(true)
        const { error } = await supabase.from('jobs').delete().eq('id', job.id)
        if (error) { console.error(error); setLoading(false); return }
        onDeleted(job.id)
    }

    async function handleMove(status: Job['status']) {
        setShowMenu(false)
        const { error } = await supabase.from('jobs').update({ status }).eq('id', job.id)
        if (error) { console.error(error); return }
        onMoved(job.id, status)
    }

    return (
        <div
            className="bg-gray-800 rounded-lg p-3 border-l-2 relative"
            style={{ borderLeftColor: borderColor }}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{job.company}</div>
                    <div className="text-xs text-gray-400 mb-2 truncate">{job.role}</div>
                </div>
                <button
                    onClick={() => setShowMenu(p => !p)}
                    className="text-gray-500 hover:text-white text-xl leading-none shrink-0 w-7 h-7 flex items-center justify-center rounded hover:bg-gray-700 transition-colors"
                >
                    ⋮
                </button>
            </div>

            {/* Dropdown */}
            {showMenu && (
                <>
                    {/* backdrop to close on outside tap — important on mobile */}
                    <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
                    <div className="absolute right-2 top-9 bg-gray-700 rounded-lg border border-gray-600 z-20 min-w-36 overflow-hidden shadow-xl">
                        <div className="text-xs text-gray-500 px-3 py-2 border-b border-gray-600">Move to</div>
                        {STATUSES.filter(s => s !== job.status).map(s => (
                            <button
                                key={s}
                                onClick={() => handleMove(s)}
                                className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-600 capitalize transition-colors"
                            >
                                {s}
                            </button>
                        ))}
                        <div className="border-t border-gray-600">
                            <button
                                onClick={handleDelete}
                                disabled={loading}
                                className="w-full text-left px-3 py-2.5 text-sm text-red-400 hover:bg-gray-600 transition-colors disabled:opacity-50"
                            >
                                {loading ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </>
            )}

            <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-gray-600 shrink-0">{job.applied_at}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${LOCATION_COLORS[job.location_type]}`}>
                    {job.location_type}
                </span>
            </div>

            {job.notes && (
                <div className="text-xs text-gray-500 mt-2 pt-2 border-t border-gray-700 line-clamp-2">
                    {job.notes}
                </div>
            )}
        </div>
    )
}