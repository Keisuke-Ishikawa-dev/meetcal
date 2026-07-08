'use client'
import { useEffect, useState, useRef } from 'react'
import type { Meeting, User } from '@/lib/types'
import { getWeekDays, toDateStr, initials, TIMEZONES, detectTimezone } from '@/lib/utils'
import WeekView from '@/components/WeekView'
import AgendaView from '@/components/AgendaView'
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
  const [editMeeting, setEditMeeting] = useState<Meeting | null>(null)
  const [loading, setLoading] = useState(true)
  const [hydrated, setHydrated] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [sidebarOffset, setSidebarOffset] = useState(0)
  const [personFilter, setPersonFilter] = useState('')
  const [viewerTz, setViewerTz] = useState(detectTimezone())
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stored = localStorage.getItem('meetcal_user')
    if (stored) {
      try { setUser(JSON.parse(stored)) } catch { localStorage.removeItem('meetcal_user') }
    }
    const tz = localStorage.getItem('meetcal_tz')
    if (tz) setViewerTz(tz)
    setHydrated(true)
  }, [])

  function changeTz(tz: string) {
    setViewerTz(tz)
    localStorage.setItem('meetcal_tz', tz)
  }

  useEffect(() => {
    if (!user) return
    fetch('/api/meetings')
      .then(r => r.json())
      .then(data => { setMeetings(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [user])

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const weekDays = getWeekDays(anchor)

  const weekLabel = (() => {
    const first = weekDays[0]
    const last = weekDays[6]
    if (first.getMonth() === last.getMonth()) return `${MONTH_NAMES[first.getMonth()]} ${first.getFullYear()}`
    return `${MONTH_NAMES[first.getMonth()]} — ${MONTH_NAMES[last.getMonth()]} ${last.getFullYear()}`
  })()

  function prevWeek() { const d = new Date(anchor); d.setDate(d.getDate() - 7); setAnchor(d) }
  function nextWeek() { const d = new Date(anchor); d.setDate(d.getDate() + 7); setAnchor(d) }

  const people = Array.from(
    new Set(
      meetings.flatMap(m => [...m.participants.map(p => p.trim()), m.createdBy.name.trim()]),
    ),
  ).filter(Boolean).sort((a, b) => a.localeCompare(b, 'ru'))

  const visibleMeetings = personFilter
    ? meetings.filter(m =>
        [...m.participants, m.createdBy.name].some(
          p => p.trim().toLowerCase() === personFilter.toLowerCase(),
        ),
      )
    : meetings

  function openCreate(date: string) { setEditMeeting(null); setSelectedDate(date); setDrawerOpen(true) }
  function openEdit(meeting: Meeting) { setEditMeeting(meeting); setDrawerOpen(true) }

  function goToDate(dateStr: string) {
    const [y, m, d] = dateStr.split('-').map(Number)
    setAnchor(new Date(y, m - 1, d))
  }

  const now = new Date()
  function monthAt(offset: number) {
    const base = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    return { year: base.getFullYear(), month: base.getMonth() }
  }
  const miniMonths = [monthAt(sidebarOffset), monthAt(sidebarOffset + 1)]
  const sidebarLabel = `${MONTH_NAMES[miniMonths[0].month]} ${miniMonths[0].year}`

  if (!hydrated) return null
  if (!user) return <LoginModal onLogin={setUser} />

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <header className="flex items-center justify-between px-3 sm:px-5 py-3 border-b border-white/10 flex-shrink-0 gap-2">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <span className="text-base font-bold text-white tracking-tight hidden sm:inline">meetcal</span>

          <div className="flex items-center gap-0.5">
            <button onClick={prevWeek} className="w-8 h-8 flex items-center justify-center rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-colors text-xl">‹</button>
            <button onClick={nextWeek} className="w-8 h-8 flex items-center justify-center rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-colors text-xl">›</button>
          </div>

          <span className="text-sm font-semibold text-white/70 truncate">{weekLabel}</span>

          <button
            onClick={() => setAnchor(new Date())}
            className="text-xs text-white/40 hover:text-white/70 border border-white/10 hover:border-white/20 rounded-md px-2.5 py-1 transition-all hidden sm:inline-block"
          >
            Сегодня
          </button>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => openCreate(toDateStr(new Date()))}
            className="flex items-center gap-1.5 text-[#111] text-xs font-bold px-3 py-2 rounded-lg transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#D1739B' }}
          >
            <span className="text-sm leading-none">+</span>
            <span className="hidden sm:inline">Новая встреча</span>
          </button>

          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenuOpen(o => !o)}
              className="flex items-center justify-center w-8 h-8 rounded-full text-[#111] text-[11px] font-bold flex-shrink-0 transition-opacity hover:opacity-80"
              style={{ backgroundColor: '#D8DD80' }}
            >
              {initials(user.name)}
            </button>

            {menuOpen && (
              <div className="absolute right-0 top-10 w-56 bg-[#1c1c1c] border border-white/10 rounded-xl shadow-2xl z-50 overflow-hidden animate-fade-in">
                <div className="px-4 py-3 border-b border-white/10">
                  <p className="text-sm font-bold text-white truncate">{user.name}</p>
                  <p className="text-xs text-white/45 truncate mt-0.5">{user.email}</p>
                </div>
                <button
                  onClick={() => { localStorage.removeItem('meetcal_user'); setUser(null); setMenuOpen(false) }}
                  className="w-full text-left px-4 py-3 text-sm font-medium text-[#BD5D5E] hover:bg-white/5 transition-colors"
                >
                  Выйти из аккаунта
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="flex items-center gap-2 px-3 sm:px-5 py-2 border-b border-white/10 flex-shrink-0 overflow-x-auto">
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-[11px] text-white/35 font-medium">Сотрудник</span>
          <select
            value={personFilter}
            onChange={e => setPersonFilter(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-md px-2 py-1 text-xs text-white focus:outline-none focus:border-white/25 appearance-none max-w-40"
          >
            <option value="" className="bg-[#1c1c1c]">Все ({meetings.length})</option>
            {people.map(p => (
              <option key={p} value={p} className="bg-[#1c1c1c]">{p}</option>
            ))}
          </select>
          {personFilter && (
            <button
              onClick={() => setPersonFilter('')}
              className="text-white/40 hover:text-white text-xs px-1.5"
            >
              сбросить
            </button>
          )}
        </div>

        <div className="w-px h-4 bg-white/10 flex-shrink-0" />

        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-[11px] text-white/35 font-medium">Показывать время в поясе</span>
          <select
            value={viewerTz}
            onChange={e => changeTz(e.target.value)}
            className="bg-white/5 border border-white/10 rounded-md px-2 py-1 text-xs text-white focus:outline-none focus:border-white/25 appearance-none max-w-48"
          >
            {TIMEZONES.map(tz => (
              <option key={tz.id} value={tz.id} className="bg-[#1c1c1c]">{tz.label}</option>
            ))}
            {!TIMEZONES.some(t => t.id === viewerTz) && (
              <option value={viewerTz} className="bg-[#1c1c1c]">{viewerTz}</option>
            )}
          </select>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <aside className="w-52 flex-shrink-0 border-r border-white/10 hidden lg:flex flex-col gap-4 p-4 overflow-y-auto">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOffset(o => o - 1)}
              className="w-6 h-6 flex items-center justify-center rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-colors text-base"
            >‹</button>
            <button
              onClick={() => setSidebarOffset(0)}
              className="text-[11px] font-semibold text-white/50 hover:text-white/80 transition-colors"
            >
              {sidebarOffset === 0 ? 'Ближайшие месяцы' : sidebarLabel}
            </button>
            <button
              onClick={() => setSidebarOffset(o => o + 1)}
              className="w-6 h-6 flex items-center justify-center rounded-md text-white/40 hover:text-white hover:bg-white/10 transition-colors text-base"
            >›</button>
          </div>

          {miniMonths.map(({ year, month }) => (
            <MiniCalendar key={`${year}-${month}`} year={year} month={month} meetings={meetings} onDayClick={goToDate} />
          ))}
          <div className="border-t border-white/10 pt-4">
            <Notes currentUser={user} />
          </div>
        </aside>

        <main className="flex-1 p-3 sm:p-4 overflow-hidden">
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
            <>
              <div className="hidden lg:block h-full">
                <WeekView weekDays={weekDays} meetings={visibleMeetings} viewerTz={viewerTz} onDayClick={openCreate} onOpenMeeting={openEdit} />
              </div>
              <div className="lg:hidden h-full">
                <AgendaView weekDays={weekDays} meetings={visibleMeetings} viewerTz={viewerTz} onDayClick={openCreate} onOpenMeeting={openEdit} />
              </div>
            </>
          )}
        </main>
      </div>

      <AddMeetingDrawer
        open={drawerOpen}
        defaultDate={selectedDate}
        editMeeting={editMeeting}
        currentUser={user}
        onClose={() => setDrawerOpen(false)}
        onCreated={m => setMeetings(prev => [...prev, m])}
        onUpdated={m => setMeetings(prev => prev.map(x => x.id === m.id ? m : x))}
        onDeleted={id => setMeetings(prev => prev.filter(m => m.id !== id))}
      />
    </div>
  )
}
