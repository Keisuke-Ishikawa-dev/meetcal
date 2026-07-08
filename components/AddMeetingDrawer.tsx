'use client'
import { useState, useRef, useEffect } from 'react'
import type { Meeting, User } from '@/lib/types'

interface Props {
  open: boolean
  defaultDate?: string
  currentUser: User
  onClose: () => void
  onCreated: (m: Meeting) => void
}

export default function AddMeetingDrawer({ open, defaultDate, currentUser, onClose, onCreated }: Props) {
  const [title, setTitle] = useState('')
  const [participantsRaw, setParticipantsRaw] = useState('')
  const [date, setDate] = useState(defaultDate ?? new Date().toISOString().split('T')[0])
  const [startTime, setStartTime] = useState('10:00')
  const [endTime, setEndTime] = useState('11:00')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setError('')
      setTimeout(() => titleRef.current?.focus(), 100)
    }
  }, [open])

  useEffect(() => {
    if (defaultDate) setDate(defaultDate)
  }, [defaultDate])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const participants = participantsRaw
      .split(',')
      .map(p => p.trim())
      .filter(Boolean)

    if (!participants.length) {
      setError('Добавьте хотя бы одного участника')
      setLoading(false)
      return
    }

    const res = await fetch('/api/meetings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        participants,
        date,
        startTime,
        endTime,
        createdBy: currentUser,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      const msg = data.message ?? data.error ?? 'Что-то пошло не так'
      setError(res.status === 409 ? `Конфликт: ${msg}` : msg)
      setShake(true)
      setTimeout(() => setShake(false), 600)
      setLoading(false)
      return
    }

    onCreated(data)
    setTitle('')
    setParticipantsRaw('')
    setStartTime('10:00')
    setEndTime('11:00')
    setLoading(false)
    onClose()
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-40" onClick={onClose} />
      )}

      <div
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Новая встреча</h2>
            <p className="text-xs text-gray-400 mt-0.5">от {currentUser.name}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors text-2xl leading-none">
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Тема встречи</label>
            <input
              ref={titleRef}
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              placeholder="Созвон по проекту, ревью, брейншторм..."
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-400 focus:bg-white transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Участники</label>
            <input
              value={participantsRaw}
              onChange={e => setParticipantsRaw(e.target.value)}
              required
              placeholder="Анна, Михаил, Даша"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-400 focus:bg-white transition-colors"
            />
            <p className="text-xs text-gray-400">Имена через запятую</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Дата</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              required
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:outline-none focus:border-indigo-400 focus:bg-white transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Начало</label>
              <input
                type="time"
                value={startTime}
                onChange={e => setStartTime(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:outline-none focus:border-indigo-400 focus:bg-white transition-colors"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Конец</label>
              <input
                type="time"
                value={endTime}
                onChange={e => setEndTime(e.target.value)}
                required
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 focus:outline-none focus:border-indigo-400 focus:bg-white transition-colors"
              />
            </div>
          </div>

          {error && (
            <div className={`rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600 ${shake ? 'animate-shake' : ''}`}>
              {error}
            </div>
          )}
        </form>

        <div className="px-6 py-4 border-t border-gray-100">
          <button
            onClick={handleSubmit as unknown as React.MouseEventHandler}
            disabled={loading}
            className="w-full bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg text-sm transition-colors"
          >
            {loading ? 'Проверяю...' : 'Запланировать встречу'}
          </button>
        </div>
      </div>
    </>
  )
}
