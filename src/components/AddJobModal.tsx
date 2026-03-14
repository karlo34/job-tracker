'use client'

import { useState } from 'react'
import { createClient } from '@/app/lib/supabase'
import type { Job } from '@/types/job'

type Props = {
    onClose: () => void
    onAdded: (job: Job) => void
}

export default function AddJobModal({ onClose, onAdded }: Props) {
    const supabase = createClient()
    const [loading, setLoading] = useState(false)
    const [form, setForm] = useState({
        company: '',
        role: '',
        status: 'applied',
        location_type: 'onsite',
        notes: '',
        applied_at: new Date().toISOString().split('T')[0],
    })

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!form.company || !form.role) return
        setLoading(true)

        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return

        const { data, error } = await supabase
            .from('jobs')
            .insert({ ...form, user_id: user.id })
            .select()
            .single()

        if (error) {
            console.error(error)
            setLoading(false)
            return
        }

        onAdded(data)
        onClose()
    }

    return (
        <div
            className="fixed inset-0 bg-black/70 flex items-end md:items-center justify-center z-50 p-0 md:p-4"
            onClick={onClose}
        >
            <div
                className="bg-gray-900 w-full md:max-w-md md:rounded-2xl rounded-t-2xl p-6 border border-gray-800 max-h-[90vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
            >
                {/* Mobile drag handle */}
                <div className="w-10 h-1 bg-gray-700 rounded-full mx-auto mb-5 md:hidden" />

                <h2 className="text-lg font-bold mb-5">Add application</h2>

                <form onSubmit={handleSubmit} className="flex flex-col gap-4">

                    <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wide mb-1 block">Company</label>
                        <input
                            name="company"
                            value={form.company}
                            onChange={handleChange}
                            placeholder="e.g. Rimac"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors"
                        />
                    </div>

                    <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wide mb-1 block">Role</label>
                        <input
                            name="role"
                            value={form.role}
                            onChange={handleChange}
                            placeholder="e.g. Frontend Intern"
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs text-gray-400 uppercase tracking-wide mb-1 block">Status</label>
                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors"
                            >
                                <option value="applied">Applied</option>
                                <option value="screening">Screening</option>
                                <option value="interview">Interview</option>
                                <option value="offer">Offer</option>
                                <option value="rejected">Rejected</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 uppercase tracking-wide mb-1 block">Location</label>
                            <select
                                name="location_type"
                                value={form.location_type}
                                onChange={handleChange}
                                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors"
                            >
                                <option value="onsite">On-site</option>
                                <option value="remote">Remote</option>
                                <option value="hybrid">Hybrid</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wide mb-1 block">Date applied</label>
                        <input
                            type="date"
                            name="applied_at"
                            value={form.applied_at}
                            onChange={handleChange}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors"
                        />
                    </div>

                    <div>
                        <label className="text-xs text-gray-400 uppercase tracking-wide mb-1 block">Notes</label>
                        <textarea
                            name="notes"
                            value={form.notes}
                            onChange={handleChange}
                            placeholder="e.g. HR call scheduled for Monday"
                            rows={3}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-blue-500 transition-colors resize-none"
                        />
                    </div>

                    <div className="flex gap-3 mt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2.5 rounded-lg border border-gray-700 text-sm text-gray-400 hover:text-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !form.company || !form.role}
                            className="flex-1 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm font-medium transition-colors disabled:opacity-40"
                        >
                            {loading ? 'Adding...' : 'Add job'}
                        </button>
                    </div>

                </form>
            </div>
        </div>
    )
}