'use client'
import { useEffect, useState } from 'react'
import type { Meeting, User } from '@/lib/types'
import { getWeekDays, toDateStr, initials } from '@/lib/utils'
import WeekView from '@/components/WeekView'
import AddMeetingDrawer from '@/components/AddMeetingDrawer'
import LoginModal from '@/components/LoginModal'
import MiniCalendar from '@/components/MiniCalendar'
import Notes from '@/components/Notes'

const MONTH_NAMES = [
  'Январь','Февраль','Март','Апрель','Май','Июнь',
  'Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь',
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
      .then(data => { setMeetings(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [user])

  const weekDays = getWeekDays(anchor)

  const weekLabel = (() => {
    const first = weekDays[0]
    const last = weekDays[6]
    if (first.getMonth() === last.getMonth()) return `${MONTH_NAMES[first.getMonth()]} ${first.getFullYear()}`
    return `${MONTH_NAMES[first.getMonth()]} — ${MONTH_NAMES[last.getMonth()]} ${last.getFullYear()}`
  })()

  function prevWeek() { const d = new Date(anchor); d.setDate(d.getDate() - 7); setAnchor(d) }
  function nextWeek() { const d = new Date(anchor); d.setDate(d.getDate() + 7); setAnchor(d) }

  function openDrawer(date: string) { setSelectedDate(date); setDrawerOpen(true) }

  const now = new Date()
  const miniMonths = [
    { year: now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear(), month: now.getMonth() },
    { year: now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear(), month: (now.getMonth() + 1) % 12 },
  ]

  if (!hydrated) return null
  if (!user) return <LoginModal onLogin={setUser} />

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <header className="flex items-center justify-between px-5 py-3 border-b border-white/10 flex-shrink-0">
        <div className="flex items-center gap-4">
          <span className="text-base font-bold text-white tracking-tight">meetcal</span>

          <div className="flex items-center gap-0.5">
            <button onClick={prevWeek} className="w-7 h-7 flex items-center justify-center rounded-md text-white/30 hover:text-white hover:bg-white/10 transition-colors text-lg">‹</button>
            <button onClick={nextWeek} className="w-7 h-7 flex items-center justify-center rounded-md text-white/30 hover:text-white hover:bg-white/10 transition-colors text-lg">›</button>
          </div>

          <span className="text-sm font-semibold text-white/70">{weekLabel}</span>

          <button
            onClick={() => setAnchor(new Date())}
            className="text-xs text-white/40 hover:text-white/70 border border-white/10 hover:border-white/20 rounded-md px-2.5 py-1 transition-all"
          >
            Сегодня
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs text-white/30 hidden sm:block">
            {meetings.filter(m => weekDays.some(d => toDateStr(d) === m.date)).length} встреч на неделе
          </span>
          <button
            onClick={() => openDrawer(toDateStr(new Date()))}
            className="flex items-center gap-1.5 text-[#111] text-xs font-bold px-3.5 py-2 rounded-lg transition-colors hover:opacity-90"
            style={{ backgroundColor: '#D1739B' }}
          >
            <span className="text-sm leading-none">+</span>
            Новая встреча
          </button>
          <button
            onClick={() => { localStorage.removeItem('meetcal_user'); setUser(null) }}
            title={`${user.name} · выйти`}
            className="flex items-center justify-center w-7 h-7 rounded-full text-[#111] text-[10px] font-bold flex-shrink-0 transition-opacity hover:opacity-80"
            style={{ backgroundColor: '#D8DD80' }}
          >
            {initials(user.name)}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-52 flex-shrink-0 border-r border-white/10 flex flex-col gap-5 p-4 overflow-y-auto">
          {miniMonths.map(({ year, month }) => (
            <MiniCalendar
              key={`${year}-${month}`}
              year={year}
              month={month}
              meetings={meetings}
              onDayClick={openDrawer}
            />
          ))}

          <div className="border-t border-white/10 pt-4">
            <Notes currentUser={user} />
          </div>
        </aside>

        <main className="flex-1 p-4 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex gap-1.5">
                {[0,1,2].map(i => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-white/20"
                    style={{ animation: `bounce 1.2s ${i * 0.15}s infinite ease-in-out` }} />
                ))}
              </div>
            </div>
          ) : (
            <WeekView
              weekDays={weekDays}
              meetings={meetings}
              onDayClick={openDrawer}
              onDelete={id => setMeetings(prev => prev.filter(m => m.id !== id))}
            />
          )}
        </main>
      </div>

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
