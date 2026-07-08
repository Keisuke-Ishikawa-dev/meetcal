'use client'
import { toDateStr } from '@/lib/utils'
import type { Meeting } from '@/lib/types'

const MONTH_RU = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']
const DOW = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс']

interface Props {
  year: number
  month: number
  meetings: Meeting[]
  onDayClick?: (date: string) => void
}

export default function MiniCalendar({ year, month, meetings, onDayClick }: Props) {
  const today = toDateStr(new Date())

  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startDow = (firstDay.getDay() + 6) % 7

  const meetingDates = new Set(meetings.map(m => m.date))

  const days: (number | null)[] = Array(startDow).fill(null)
  for (let d = 1; d <= lastDay.getDate(); d++) days.push(d)
  while (days.length % 7 !== 0) days.push(null)

  return (
    <div>
      <p className="text-xs font-semibold text-white/80 mb-2 tracking-wide">
        {MONTH_RU[month]} {year}
      </p>
      <div className="grid grid-cols-7 gap-px mb-1">
        {DOW.map(d => (
          <div key={d} className="text-center text-[9px] text-white/30 font-medium">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px">
        {days.map((d, i) => {
          if (!d) return <div key={i} />
          const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(d).padStart(2,'0')}`
          const isToday = dateStr === today
          const hasMeeting = meetingDates.has(dateStr)
          const isPast = dateStr < today

          return (
            <button
              key={i}
              onClick={() => onDayClick?.(dateStr)}
              className={`relative flex flex-col items-center justify-center w-full aspect-square rounded text-[10px] font-medium transition-colors ${
                isToday
                  ? 'bg-[#D1739B] text-white'
                  : isPast
                  ? 'text-white/20 hover:text-white/40'
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
            >
              {d}
              {hasMeeting && !isToday && (
                <span className="absolute bottom-0.5 w-1 h-1 rounded-full bg-[#D8DD80]" />
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
