'use client'
import { useEffect, useState } from 'react'
import type { Meeting, User } from '@/lib/types'
import { getWeekDays, toDateStr, initials } from '@/lib/utils'
import WeekView from '@/components/WeekView'
import AddMeetingDrawer from '@/components/AddMeetingDrawer'
import LoginModal from '@/components/LoginModal'

const MONTH_NAMES = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
]

export default function Page() {
  const [user, setUser] = useState<User | null>(null)
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [anchor, setAnchor] = useState(new Date())
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<string>()
  const [loading, setLoading] = useState(true)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('meetcal_user')
    if (stored) {
      try { setUser(JSON.parse(stored)) } catch { localStorage.removeItem('meetcal_user') }
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!user) return
    fetch('/api/meetings')
      .then(r => r.json())
      .then(data => {
        setMeetings(Array.isArray(data) ? data : [])
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [user])

  const weekDays = getWeekDays(anchor)

  const weekLabel = (() => {
    const first = weekDays[0]
    const last = weekDays[6]
    if (first.getMonth() === last.getMonth()) {
      return `${MONTH_NAMES[first.getMonth()]} ${first.getFullYear()}`
    }
    return `${MONTH_NAMES[first.getMonth()]} — ${MONTH_NAMES[last.getMonth()]} ${last.getFullYear()}`
  })()

  function prevWeek() {
    const d = new Date(anchor)
    d.setDate(d.getDate() - 7)
    setAnchor(d)
  }

  function nextWeek() {
    const d = new Date(anchor)
    d.setDate(d.getDate() + 7)
    setAnchor(d)
  }

  const weekMeetings = meetings.filter(m =>
    weekDays.some(d => toDateStr(d) === m.date),
  )

  if (!hydrated) return null
  if (!user) return <LoginModal onLogin={setUser} />

  return (
    <div className="h-screen flex flex-col bg-[#111111] overflow-hidden">
      <header className="flex items-center justify-between px-6 py-3 border-b border-[#2a2a2a] flex-shrink-0">
        <div className="flex items-center gap-5">
          <span className="text-base font-semibold text-white tracking-tight">meetcal</span>

          <div className="flex items-center gap-0.5">
            <button
              onClick={prevWeek}
              className="w-7 h-7 flex items-center justify-center rounded-md text-[#555] hover:text-white hover:bg-[#222] transition-colors"
            >
              ‹
            </button>
            <button
              onClick={nextWeek}
              className="w-7 h-7 flex items-center justify-center rounded-md text-[#555] hover:text-white hover:bg-[#222] transition-colors"
            >
              ›
            </button>
          </div>

          <span className="text-sm text-[#aaa]">{weekLabel}</span>

          <button
            onClick={() => setAnchor(new Date())}
            className="text-xs text-[#555] hover:text-[#aaa] border border-[#2a2a2a] hover:border-[#444] rounded-md px-2.5 py-1 transition-all"
          >
            Сегодня
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-[#444] hidden sm:block">
            {weekMeetings.length} встреч
          </span>

          <button
            onClick={() => {
              setSelectedDate(toDateStr(new Date()))
              setDrawerOpen(true)
            }}
            className="flex items-center gap-1.5 bg-[#D1739B] hover:bg-[#c4638b] text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors"
          >
            <span className="text-sm leading-none">+</span>
            Новая встреча
          </button>

          <button
            onClick={() => {
              localStorage.removeItem('meetcal_user')
              setUser(null)
            }}
            title={user.name}
            className="flex items-center justify-center w-7 h-7 rounded-full text-[#111] text-[10px] font-bold flex-shrink-0 transition-opacity hover:opacity-80"
            style={{ backgroundColor: '#D8DD80' }}
          >
            {initials(user.name)}
          </button>
        </div>
      </header>

      <main className="flex-1 p-4 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex gap-1.5">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-[#333]"
                  style={{ animation: `bounce 1.2s ${i * 0.15}s infinite ease-in-out` }}
                />
              ))}
            </div>
          </div>
        ) : (
          <WeekView
            weekDays={weekDays}
            meetings={meetings}
            onDayClick={date => {
              setSelectedDate(date)
              setDrawerOpen(true)
            }}
            onDelete={id => setMeetings(prev => prev.filter(m => m.id !== id))}
          />
        )}
      </main>

      <AddMeetingDrawer
        open={drawerOpen}
        defaultDate={selectedDate}
        currentUser={user}
        onClose={() => setDrawerOpen(false)}
        onCreated={m => setMeetings(prev => [...prev, m])}
      />
    </div>
  )
}
