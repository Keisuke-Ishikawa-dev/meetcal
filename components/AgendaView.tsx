'use client'
import type { Meeting } from '@/lib/types'
import { toDateStr, formatTime, convertTime, tzShortLabel } from '@/lib/utils'

const DAYS_FULL = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота']

interface Props {
  weekDays: Date[]
  meetings: Meeting[]
  viewerTz: string
  onDayClick: (date: string) => void
  onOpenMeeting: (meeting: Meeting) => void
}

export default function AgendaView({ weekDays, meetings, viewerTz, onDayClick, onOpenMeeting }: Props) {
  const today = toDateStr(new Date())

  return (
    <div className="h-full overflow-y-auto space-y-3 pb-4">
      {weekDays.map((day) => {
        const dateStr = toDateStr(day)
        const dayIndex = day.getDay()
        const dayMeetings = meetings
          .filter(m => m.date === dateStr)
          .sort((a, b) => a.startTime.localeCompare(b.startTime))
        const isToday = dateStr === today
        const isPast = dateStr < today

        return (
          <div
            key={dateStr}
            className={`rounded-2xl border overflow-hidden ${isToday ? 'border-[#D1739B]/50 bg-black/40' : 'border-white/10 bg-black/30'}`}
          >
            <div
              onClick={() => onDayClick(dateStr)}
              className="flex items-center justify-between px-4 py-3 cursor-pointer active:bg-white/5"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-xl text-lg font-bold ${
                    isToday ? 'text-white' : isPast ? 'text-white/30' : 'text-white/85'
                  }`}
                  style={isToday ? { backgroundColor: '#D1739B' } : { backgroundColor: 'rgba(255,255,255,0.06)' }}
                >
                  {day.getDate()}
                </div>
                <div>
                  <p className={`text-sm font-bold ${isPast && !isToday ? 'text-white/40' : 'text-white'}`}>
                    {DAYS_FULL[dayIndex]}
                  </p>
                  <p className="text-xs text-white/40 font-medium">
                    {dayMeetings.length > 0 ? `${dayMeetings.length} встреч` : 'нет встреч'}
                  </p>
                </div>
              </div>
              <span className="text-white/25 text-xl leading-none">+</span>
            </div>

            {dayMeetings.length > 0 && (
              <div className="px-3 pb-3 space-y-2">
                {dayMeetings.map(m => {
                  const crossTz = m.timezone && m.timezone !== viewerTz
                  let timeLine = `${formatTime(m.startTime)} — ${formatTime(m.endTime)}`
                  let tzHint = ''
                  if (crossTz) {
                    const s = convertTime(m.date, m.startTime, m.timezone!, viewerTz)
                    const e = convertTime(m.date, m.endTime, m.timezone!, viewerTz)
                    timeLine = `${s.time} — ${e.time}`
                    tzHint = `ориг. ${m.startTime} ${tzShortLabel(m.timezone!)}`
                  }
                  return (
                    <div
                      key={m.id}
                      onClick={() => onOpenMeeting(m)}
                      className="rounded-xl px-4 py-3 cursor-pointer active:brightness-95 animate-slide-up"
                      style={{ backgroundColor: m.color }}
                    >
                      <p className="font-bold text-[15px] text-[#141414] leading-snug">{m.title}</p>
                      <p className="text-[13px] mt-1 font-bold text-[#141414]/80">{timeLine}</p>
                      {tzHint && <p className="text-[11px] font-semibold text-[#141414]/55">{tzHint}</p>}
                      <p className="text-[13px] mt-1 font-semibold text-[#141414]/70">
                        {m.participants.join(', ')}
                      </p>
                      {m.note && (
                        <p className="text-[12px] mt-1 font-medium text-[#141414]/55 leading-snug">{m.note}</p>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
