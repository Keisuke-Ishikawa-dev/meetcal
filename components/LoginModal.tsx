'use client'
import { useState } from 'react'
import type { User } from '@/lib/types'

interface Props {
  onLogin: (user: User) => void
}

export default function LoginModal({ onLogin }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !email.trim()) {
      setError('Заполните все поля')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Введите корректный email')
      return
    }
    const user: User = { name: name.trim(), email: email.trim().toLowerCase() }
    localStorage.setItem('meetcal_user', JSON.stringify(user))
    onLogin(user)
  }

  return (
    <div className="fixed inset-0 bg-[#111] flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-white mb-1 tracking-tight">meetcal</h1>
          <p className="text-sm text-[#555]">Укажите имя и email чтобы начать</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#222] bg-[#181818] p-6 space-y-4"
        >
          <div className="space-y-1.5">
            <label className="text-[10px] font-medium text-[#555] uppercase tracking-widest">Ваше имя</label>
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Анна Иванова"
              className="w-full px-3 py-2.5 rounded-lg border border-[#2a2a2a] bg-[#111] text-sm text-white placeholder-[#333] focus:outline-none focus:border-[#D1739B] transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-medium text-[#555] uppercase tracking-widest">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="anna@company.ru"
              className="w-full px-3 py-2.5 rounded-lg border border-[#2a2a2a] bg-[#111] text-sm text-white placeholder-[#333] focus:outline-none focus:border-[#D1739B] transition-colors"
            />
            <p className="text-[11px] text-[#444]">На этот адрес придут напоминания о встречах</p>
          </div>

          {error && <p className="text-xs text-[#BD5D5E]">{error}</p>}

          <button
            type="submit"
            className="w-full font-medium py-2.5 rounded-lg text-sm transition-colors text-[#111]"
            style={{ backgroundColor: '#D8DD80' }}
          >
            Войти
          </button>
        </form>
      </div>
    </div>
  )
}
