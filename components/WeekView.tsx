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
    <div className="grid grid-cols-7 gap-px h-full bg-[#2a2a2a] rounded-xl overflow-hidden border border-[#2a2a2a]">
      {weekDays.map((day) => {
        const dateStr = toDateStr(day)
        const dayIndex = day.getDay()
        const dayMeetings = meetings
          .filter(m => m.date === dateStr)
          .sort((a, b) => a.startTime.localeCompare(b.startTime))
        const isToday = dateStr === today
        const isPast = dateStr < today

        return (
          <div key={dateStr} className="flex flex-col h-full min-h-0 bg-[#111111]">
            <div
              className={`text-center py-3 border-b border-[#2a2a2a] flex-shrink-0 ${isToday ? 'bg-[#1a1a1a]' : ''}`}
            >
              <p className={`text-[10px] font-medium uppercase tracking-widest mb-1 ${isPast && !isToday ? 'text-[#444]' : 'text-[#666]'}`}>
                {DAYS[dayIndex]}
              </p>
              <div
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-semibold ${
                  isToday
                    ? 'bg-[#D1739B] text-white'
                    : isPast
                    ? 'text-[#444]'
                    : 'text-[#ccc]'
                }`}
              >
                {day.getDate()}
              </div>
            </div>

            <div
              onClick={() => onDayClick(dateStr)}
              className="flex-1 p-1.5 space-y-1 cursor-pointer overflow-y-auto hover:bg-[#161616] transition-colors"
            >
              {dayMeetings.length === 0 && (
                <div className="flex items-center justify-center h-16">
                  <span className="text-[11px] text-[#333] select-none">+</span>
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
