'use client'
import { useState } from 'react'
import type { Meeting } from '@/lib/types'
import { formatTime, initials } from '@/lib/utils'

interface Props {
  meeting: Meeting
  onDelete: (id: string) => void
}

export default function MeetingCard({ meeting, onDelete }: Props) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete(e: React.MouseEvent) {
    e.stopPropagation()
    setDeleting(true)
    await fetch('/api/meetings', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: meeting.id }),
    })
    onDelete(meeting.id)
  }

  return (
    <div
      className="group relative rounded-xl bg-white border border-gray-100 px-3 py-2.5 shadow-sm hover:shadow-md transition-all duration-200 animate-slide-up"
      style={{ borderLeftColor: meeting.color, borderLeftWidth: 3 }}
    >
      <div className="flex items-start justify-between gap-1">
        <div className="min-w-0 flex-1">
          <p className="font-medium text-gray-900 text-xs leading-snug truncate">{meeting.title}</p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            {formatTime(meeting.startTime)} — {formatTime(meeting.endTime)}
          </p>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-400 text-base leading-none mt-0.5 flex-shrink-0"
        >
          ×
        </button>
      </div>

      <div className="flex items-center gap-1 mt-1.5 flex-wrap">
        {meeting.participants.slice(0, 4).map((p) => (
          <span
            key={p}
            title={p}
            className="inline-flex items-center justify-center w-5 h-5 rounded-full text-white text-[9px] font-semibold flex-shrink-0"
            style={{ backgroundColor: meeting.color + 'cc' }}
          >
            {initials(p)}
          </span>
        ))}
        {meeting.participants.length > 4 && (
          <span className="text-[10px] text-gray-400">+{meeting.participants.length - 4}</span>
        )}
      </div>

      {meeting.createdBy && (
        <p className="text-[10px] text-gray-300 mt-1 truncate">
          от {meeting.createdBy.name}
        </p>
      )}
    </div>
  )
}
