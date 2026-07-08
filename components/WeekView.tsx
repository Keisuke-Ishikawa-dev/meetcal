'use client'
import type { Meeting } from '@/lib/types'
import MeetingCard from './MeetingCard'
import { toDateStr } from '@/lib/utils'

const DAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб']

interface Props {
  weekDays: Date[]
  meetings: Meeting[]
  onDayClick: (date: string) => void
  onDelete: (id: string) => void
}

export default function WeekView({ weekDays, meetings, onDayClick, onDelete }: Props) {
  const today = toDateStr(new Date())

  return (
    <div className="grid grid-cols-7 gap-px h-full bg-black/30 rounded-2xl overflow-hidden border border-white/10 backdrop-blur-sm">
      {weekDays.map((day) => {
        const dateStr = toDateStr(day)
        const dayIndex = day.getDay()
        const dayMeetings = meetings
          .filter(m => m.date === dateStr)
          .sort((a, b) => a.startTime.localeCompare(b.startTime))
        const isToday = dateStr === today
        const isPast = dateStr < today

        return (
          <div key={dateStr} className="flex flex-col h-full min-h-0 bg-black/40">
            <div className={`text-center py-3 border-b border-white/10 flex-shrink-0 ${isToday ? 'bg-white/5' : ''}`}>
              <p className={`text-[10px] font-semibold uppercase tracking-widest mb-1 ${isPast && !isToday ? 'text-white/25' : 'text-white/50'}`}>
                {DAYS[dayIndex]}
              </p>
              <div
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-bold ${
                  isToday
                    ? 'text-white'
                    : isPast
                    ? 'text-white/25'
                    : 'text-white/85'
                }`}
                style={isToday ? { backgroundColor: '#D1739B' } : undefined}
              >
                {day.getDate()}
              </div>
            </div>

            <div
              onClick={() => onDayClick(dateStr)}
              className="flex-1 p-1.5 space-y-1 cursor-pointer overflow-y-auto hover:bg-white/[0.03] transition-colors"
            >
              {dayMeetings.length === 0 && (
                <div className="flex items-center justify-center h-16">
                  <span className="text-base text-white/15 select-none">+</span>
                </div>
              )}
              {dayMeetings.map(m => (
                <MeetingCard key={m.id} meeting={m} onDelete={onDelete} />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
