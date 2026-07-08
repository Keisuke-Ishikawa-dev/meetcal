'use client'
import type { Meeting } from '@/lib/types'
import { formatTime, convertTime, tzShortLabel } from '@/lib/utils'

interface Props {
  meeting: Meeting
  viewerTz: string
  onOpen: (meeting: Meeting) => void
}

export default function MeetingCard({ meeting, viewerTz, onOpen }: Props) {
  const crossTz = meeting.timezone && meeting.timezone !== viewerTz

  let timeLine = `${formatTime(meeting.startTime)} — ${formatTime(meeting.endTime)}`
  let tzHint = ''

  if (crossTz) {
    const start = convertTime(meeting.date, meeting.startTime, meeting.timezone!, viewerTz)
    const end = convertTime(meeting.date, meeting.endTime, meeting.timezone!, viewerTz)
    timeLine = `${start.time} — ${end.time}`
    tzHint = `${meeting.startTime} ${tzShortLabel(meeting.timezone!)}`
  }

  return (
    <div
      onClick={(e) => { e.stopPropagation(); onOpen(meeting) }}
      className="group relative rounded-lg px-3 py-2.5 transition-all duration-150 animate-slide-up cursor-pointer select-none hover:brightness-105 hover:shadow-lg"
      style={{ backgroundColor: meeting.color }}
    >
      <p className="font-bold text-[13px] leading-snug text-[#141414] break-words">
        {meeting.title}
      </p>
      <p className="text-[12px] mt-1 font-bold text-[#141414]/80">
        {timeLine}
      </p>
      {tzHint && (
        <p className="text-[10px] font-semibold text-[#141414]/55">
          ориг. {tzHint}
        </p>
      )}
      <p className="text-[12px] mt-1.5 font-semibold text-[#141414]/70 break-words leading-snug">
        {meeting.participants.join(', ')}
      </p>
      {meeting.note && (
        <p className="text-[11px] mt-1 font-medium text-[#141414]/55 leading-snug line-clamp-2">
          {meeting.note}
        </p>
      )}
    </div>
  )
}
