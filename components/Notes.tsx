'use client'
import { useState, useEffect } from 'react'
import type { Note, User } from '@/lib/types'
import { initials } from '@/lib/utils'

interface Props {
  currentUser: User
}

export default function Notes({ currentUser }: Props) {
  const [notes, setNotes] = useState<Note[]>([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    fetch('/api/notes').then(r => r.json()).then(d => setNotes(Array.isArray(d) ? d : []))
  }, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!text.trim() || sending) return
    setSending(true)
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: text.trim(), author: currentUser }),
    })
    const note = await res.json()
    setNotes(prev => [note, ...prev])
    setText('')
    setSending(false)
  }

  async function remove(id: string) {
    await fetch('/api/notes', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setNotes(prev => prev.filter(n => n.id !== id))
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest">Заметки</p>

      <form onSubmit={submit} className="flex gap-1.5">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Добавить заметку..."
          maxLength={300}
          className="flex-1 min-w-0 bg-white/5 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-white placeholder-white/20 focus:outline-none focus:border-white/20 transition-colors"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-[#111] disabled:opacity-30 transition-opacity flex-shrink-0"
          style={{ backgroundColor: '#D8DD80' }}
        >
          +
        </button>
      </form>

      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
        {notes.length === 0 && (
          <p className="text-[10px] text-white/20 text-center py-3">Пока нет заметок</p>
        )}
        {notes.map(n => (
          <div
            key={n.id}
            className="group bg-white/5 border border-white/8 rounded-lg px-3 py-2 animate-slide-up"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] text-white/80 leading-snug font-medium flex-1">{n.text}</p>
              <button
                onClick={() => remove(n.id)}
                className="opacity-0 group-hover:opacity-100 text-white/20 hover:text-white/60 transition-all text-sm leading-none flex-shrink-0 mt-0.5"
              >
                ×
              </button>
            </div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span
                className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[#111] text-[8px] font-bold flex-shrink-0"
                style={{ backgroundColor: '#DA95AA' }}
              >
                {initials(n.author.name)}
              </span>
              <span className="text-[9px] text-white/30">{n.author.name}</span>
              <span className="text-[9px] text-white/20 ml-auto">
                {new Date(n.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
