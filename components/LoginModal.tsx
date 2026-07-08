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
    <div className="fixed inset-0 bg-[#f8f7f4] flex items-center justify-center z-50 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-2 h-2 rounded-full bg-indigo-500" />
            <span className="text-lg font-semibold text-gray-900 tracking-tight">meetcal</span>
          </div>
          <h1 className="text-xl font-semibold text-gray-900 mb-1">Добро пожаловать</h1>
          <p className="text-sm text-gray-500">Укажите своё имя и email, чтобы начать</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Ваше имя</label>
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Анна Иванова"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-400 focus:bg-white transition-colors"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-gray-500 uppercase tracking-wide">Email</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="anna@company.ru"
              className="w-full px-3 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-400 focus:bg-white transition-colors"
            />
            <p className="text-xs text-gray-400">На этот адрес придут уведомления о встречах</p>
          </div>

          {error && (
            <p className="text-xs text-red-500">{error}</p>
          )}

          <button
            type="submit"
            className="w-full bg-gray-900 hover:bg-gray-800 text-white font-medium py-2.5 rounded-lg text-sm transition-colors"
          >
            Войти
          </button>
        </form>

        <p className="text-center text-xs text-gray-400 mt-4">
          Данные хранятся только в вашем браузере
        </p>
      </div>
    </div>
  )
}
