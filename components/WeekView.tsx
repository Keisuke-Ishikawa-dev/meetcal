'use client'
import type { Meeting } from '@/lib/types'
import MeetingCard from './MeetingCard'
import { toDateStr } from '@/lib/utils'

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

interface Props {
  weekDays: Date[]
  meetings: Meeting[]
  onDayClick: (date: string) => void
  onDelete: (id: string) => void
}

export default function WeekView({ weekDays, meetings, onDayClick, onDelete }: Props) {
  const today = toDateStr(new Date())

  return (
    <div className="grid grid-cols-7 gap-2 h-full">
      {weekDays.map((day, i) => {
        const dateStr = toDateStr(day)
        const dayMeetings = meetings
          .filter(m => m.date === dateStr)
          .sort((a, b) => a.startTime.localeCompare(b.startTime))
        const isToday = dateStr === today
        const isPast = dateStr < today

        return (
          <div key={dateStr} className="flex flex-col h-full min-h-0">
            <div className="mb-2 text-center flex-shrink-0">
              <p className={`text-[10px] font-medium uppercase tracking-widest mb-1 ${isPast && !isToday ? 'text-gray-300' : 'text-gray-400'}`}>
                {DAYS[i]}
              </p>
              <div
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-sm font-semibold transition-all ${
                  isToday
                    ? 'bg-gray-900 text-white'
                    : isPast
                    ? 'text-gray-300'
                    : 'text-gray-700'
                }`}
              >
                {day.getDate()}
              </div>
            </div>

            <div
              onClick={() => onDayClick(dateStr)}
              className={`flex-1 rounded-xl border-2 border-dashed transition-colors duration-200 p-2 cursor-pointer overflow-y-auto ${
                isToday
                  ? 'border-indigo-200 bg-indigo-50/40'
                  : 'border-gray-100 hover:border-gray-200 bg-white/60 hover:bg-white'
              }`}
              style={{ maxHeight: '100%' }}
            >
              {dayMeetings.length === 0 ? (
                <div className="flex items-center justify-center h-16 group-hover:opacity-100">
                  <span className="text-[11px] text-gray-200 select-none">нет встреч</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {dayMeetings.map(m => (
                    <MeetingCard key={m.id} meeting={m} onDelete={onDelete} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
