'use client'
import { useState } from 'react'
import type { Meeting } from '@/lib/types'
import { formatTime } from '@/lib/utils'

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
      className="group relative rounded-lg px-2.5 py-2 transition-all duration-150 animate-slide-up cursor-default select-none"
      style={{ backgroundColor: meeting.color }}
    >
      <div className="flex items-start justify-between gap-1">
        <div className="min-w-0 flex-1">
          <p className="font-bold text-xs leading-snug truncate text-[#141414]">
            {meeting.title}
          </p>
          <p className="text-[10px] mt-0.5 font-semibold text-[#141414]/75">
            {formatTime(meeting.startTime)} — {formatTime(meeting.endTime)}
          </p>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="opacity-0 group-hover:opacity-70 hover:!opacity-100 transition-opacity text-sm leading-none mt-0.5 flex-shrink-0 text-[#141414]"
        >
          ×
        </button>
      </div>

      <p className="text-[10px] mt-1 truncate font-medium text-[#141414]/65">
        {meeting.participants.join(', ')}
      </p>
    </div>
  )
}
