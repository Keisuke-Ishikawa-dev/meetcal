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

  function openDrawer(date?: string) {
    setSelectedDate(date)
    setDrawerOpen(true)
  }

  function logout() {
    localStorage.removeItem('meetcal_user')
    setUser(null)
    setMeetings([])
    setLoading(true)
  }

  const weekMeetings = meetings.filter(m =>
    weekDays.some(d => toDateStr(d) === m.date),
  )

  if (!hydrated) return null

  if (!user) {
    return <LoginModal onLogin={setUser} />
  }

  return (
    <div className="h-screen flex flex-col bg-[#f8f7f4] overflow-hidden">
      <header className="flex items-center justify-between px-6 py-3.5 bg-white border-b border-gray-100 flex-shrink-0">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500" />
            <span className="text-sm font-semibold text-gray-900 tracking-tight">meetcal</span>
          </div>

          <div className="flex items-center gap-0.5">
            <button
              onClick={prevWeek}
              className="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              ‹
            </button>
            <button
              onClick={nextWeek}
              className="w-7 h-7 flex items-center justify-center rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
            >
              ›
            </button>
          </div>

          <span className="text-sm font-medium text-gray-700">{weekLabel}</span>

          <button
            onClick={() => setAnchor(new Date())}
            className="text-xs text-gray-400 hover:text-gray-700 border border-gray-200 hover:border-gray-300 rounded-md px-2.5 py-1 transition-all"
          >
            Сегодня
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 hidden sm:block">
            {weekMeetings.length} встреч на неделе
          </span>

          <button
            onClick={() => openDrawer(toDateStr(new Date()))}
            className="flex items-center gap-1.5 bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition-colors"
          >
            <span className="text-sm leading-none">+</span>
            Новая встреча
          </button>

          <button
            onClick={logout}
            title="Выйти"
            className="flex items-center justify-center w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 text-[11px] font-semibold hover:bg-indigo-200 transition-colors flex-shrink-0"
          >
            {initials(user.name)}
          </button>
        </div>
      </header>

      <main className="flex-1 px-6 py-4 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <div className="flex gap-1.5">
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        ) : (
          <WeekView
            weekDays={weekDays}
            meetings={meetings}
            onDayClick={date => openDrawer(date)}
            onDelete={id => setMeetings(prev => prev.filter(m => m.id !== id))}
          />
        )}
      </main>

      {user && (
        <AddMeetingDrawer
          open={drawerOpen}
          defaultDate={selectedDate}
          currentUser={user}
          onClose={() => setDrawerOpen(false)}
          onCreated={m => setMeetings(prev => [...prev, m])}
        />
      )}
    </div>
  )
}
