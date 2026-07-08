'use client'
import { useState, useRef, useEffect } from 'react'
import type { Meeting, User } from '@/lib/types'
import { formatTime, TIMEZONES, detectTimezone } from '@/lib/utils'

interface Props {
  open: boolean
  defaultDate?: string
  editMeeting?: Meeting | null
  currentUser: User
  onClose: () => void
  onCreated: (m: Meeting) => void
  onUpdated: (m: Meeting) => void
  onDeleted: (id: string) => void
}

export default function AddMeetingDrawer({
  open, defaultDate, editMeeting, currentUser, onClose, onCreated, onUpdated, onDeleted,
}: Props) {
  const isEdit = !!editMeeting

  const [title, setTitle] = useState('')
  const [participantsRaw, setParticipantsRaw] = useState('')
  const [date, setDate] = useState(defaultDate ?? new Date().toISOString().split('T')[0])
  const [startTime, setStartTime] = useState('10:00')
  const [endTime, setEndTime] = useState('11:00')
  const [timezone, setTimezone] = useState(detectTimezone())
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setError('')
    setConfirmDelete(false)
    if (editMeeting) {
      setTitle(editMeeting.title)
      setParticipantsRaw(editMeeting.participants.join(', '))
      setDate(editMeeting.date)
      setStartTime(editMeeting.startTime)
      setEndTime(editMeeting.endTime)
      setTimezone(editMeeting.timezone ?? detectTimezone())
      setNote(editMeeting.note ?? '')
    } else {
      setTitle('')
      setParticipantsRaw('')
      setDate(defaultDate ?? new Date().toISOString().split('T')[0])
      setStartTime('10:00')
      setEndTime('11:00')
      setTimezone(detectTimezone())
      setNote('')
      setTimeout(() => titleRef.current?.focus(), 100)
    }
  }, [open, editMeeting, defaultDate])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const participants = participantsRaw.split(',').map(p => p.trim()).filter(Boolean)
    if (!participants.length) {
      setError('Добавьте хотя бы одного участника')
      setLoading(false)
      return
    }

    const payload = { title, participants, date, startTime, endTime, timezone, note: note.trim(), createdBy: currentUser }
    const res = await fetch('/api/meetings', {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(isEdit ? { ...payload, id: editMeeting!.id } : payload),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.message ?? data.error ?? 'Что-то пошло не так')
      setShake(true)
      setTimeout(() => setShake(false), 600)
      setLoading(false)
      return
    }

    if (isEdit) onUpdated(data)
    else onCreated(data)
    setLoading(false)
    onClose()
  }

  async function handleDelete() {
    if (!editMeeting) return
    setLoading(true)
    await fetch('/api/meetings', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editMeeting.id }),
    })
    onDeleted(editMeeting.id)
    setLoading(false)
    onClose()
  }

  const inputClass = "w-full px-3 py-2.5 rounded-lg border border-white/10 bg-black/30 text-[15px] text-white placeholder-white/25 focus:outline-none focus:border-[#D1739B] transition-colors"
  const labelClass = "text-[11px] font-semibold text-white/45 uppercase tracking-widest"

  return (
    <>
      {open && <div className="fixed inset-0 bg-black/50 z-40" onClick={onClose} />}

      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-[#1c1c1c] border-l border-white/10 z-50 flex flex-col transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            {isEdit && (
              <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: editMeeting!.color }} />
            )}
            <div>
              <h2 className="text-[15px] font-bold text-white">
                {isEdit ? 'Редактирование встречи' : 'Новая встреча'}
              </h2>
              <p className="text-[11px] text-white/35 mt-0.5">
                {isEdit ? `Создал: ${editMeeting!.createdBy.name}` : currentUser.name}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/35 hover:text-white transition-colors text-2xl leading-none">×</button>
        </div>

        {isEdit && (
          <div className="px-6 pt-4">
            <div className="rounded-xl px-4 py-3" style={{ backgroundColor: editMeeting!.color + '22', border: `1px solid ${editMeeting!.color}44` }}>
              <p className="text-sm font-bold text-white">{editMeeting!.title}</p>
              <p className="text-xs text-white/60 mt-1 font-medium">
                {formatTime(editMeeting!.startTime)} — {formatTime(editMeeting!.endTime)} · {editMeeting!.participants.length} участ.
              </p>
              {editMeeting!.note && (
                <p className="text-xs text-white/50 mt-2 leading-relaxed whitespace-pre-wrap">{editMeeting!.note}</p>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <div className="space-y-1.5">
            <label className={labelClass}>Тема</label>
            <input ref={titleRef} value={title} onChange={e => setTitle(e.target.value)} required placeholder="Созвон, ревью, брейншторм..." className={inputClass} />
          </div>

          <div className="space-y-1.5">
            <label className={labelClass}>Участники</label>
            <input value={participantsRaw} onChange={e => setParticipantsRaw(e.target.value)} required placeholder="Анна, Михаил, Даша" className={inputClass} />
            <p className="text-[11px] text-white/30">Имена через запятую</p>
          </div>

          <div className="space-y-1.5">
            <label className={labelClass}>Дата</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} required className={inputClass} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className={labelClass}>Начало</label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required className={inputClass} />
            </div>
            <div className="space-y-1.5">
              <label className={labelClass}>Конец</label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required className={inputClass} />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={labelClass}>Часовой пояс</label>
            <select
              value={timezone}
              onChange={e => setTimezone(e.target.value)}
              className={`${inputClass} appearance-none`}
            >
              {TIMEZONES.map(tz => (
                <option key={tz.id} value={tz.id} className="bg-[#1c1c1c]">{tz.label}</option>
              ))}
              {!TIMEZONES.some(t => t.id === timezone) && (
                <option value={timezone} className="bg-[#1c1c1c]">{timezone}</option>
              )}
            </select>
            <p className="text-[11px] text-white/30">Время встречи указано в этом поясе</p>
          </div>

          <div className="space-y-1.5">
            <label className={labelClass}>Заметка</label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Повестка, ссылка на созвон, детали..."
              className={`${inputClass} resize-none`}
            />
          </div>

          {error && (
            <div className={`rounded-lg bg-[#2a1515] border border-[#BD5D5E]/40 px-4 py-3 text-sm text-[#e88] ${shake ? 'animate-shake' : ''}`}>
              {error}
            </div>
          )}
        </form>

        <div className="px-6 py-4 border-t border-white/10 space-y-2.5">
          <button
            onClick={handleSubmit as unknown as React.MouseEventHandler}
            disabled={loading}
            className="w-full font-bold py-2.5 rounded-lg text-sm transition-opacity disabled:opacity-40 text-[#111] hover:opacity-90"
            style={{ backgroundColor: '#D8DD80' }}
          >
            {loading ? 'Сохраняю...' : isEdit ? 'Сохранить изменения' : 'Запланировать'}
          </button>

          {isEdit && (
            confirmDelete ? (
              <div className="flex gap-2">
                <button
                  onClick={handleDelete}
                  disabled={loading}
                  className="flex-1 font-bold py-2.5 rounded-lg text-sm bg-[#BD5D5E] text-white hover:bg-[#a84f50] transition-colors"
                >
                  Точно удалить
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="px-4 py-2.5 rounded-lg text-sm font-semibold text-white/60 hover:text-white border border-white/10 transition-colors"
                >
                  Отмена
                </button>
              </div>
            ) : (
              <button
                onClick={() => setConfirmDelete(true)}
                className="w-full font-semibold py-2.5 rounded-lg text-sm text-[#BD5D5E] hover:bg-[#BD5D5E]/10 transition-colors"
              >
                Удалить встречу
              </button>
            )
          )}
        </div>
      </div>
    </>
  )
}
