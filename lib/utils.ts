export const COLORS = [
  '#D1739B', '#D8DD80', '#DA95AA', '#E0E5A2',
  '#BD5D5E', '#E3E38D', '#C596A6', '#A2AD61',
]

export function pickColor(title: string): string {
  let hash = 0
  for (let i = 0; i < title.length; i++) {
    hash = (hash << 5) - hash + title.charCodeAt(i)
    hash |= 0
  }
  return COLORS[Math.abs(hash) % COLORS.length]
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map(w => w[0]?.toUpperCase() ?? '')
    .slice(0, 2)
    .join('')
}

export function formatTime(t: string): string {
  return t
}

export const TIMEZONES: { id: string; label: string }[] = [
  { id: 'Europe/Kaliningrad', label: 'Калининград (МСК−1)' },
  { id: 'Europe/Moscow', label: 'Москва (МСК)' },
  { id: 'Europe/Samara', label: 'Самара (МСК+1)' },
  { id: 'Asia/Yekaterinburg', label: 'Екатеринбург (МСК+2)' },
  { id: 'Asia/Omsk', label: 'Омск (МСК+3)' },
  { id: 'Asia/Novosibirsk', label: 'Новосибирск (МСК+4)' },
  { id: 'Asia/Krasnoyarsk', label: 'Красноярск (МСК+4)' },
  { id: 'Asia/Irkutsk', label: 'Иркутск (МСК+5)' },
  { id: 'Asia/Yakutsk', label: 'Якутск (МСК+6)' },
  { id: 'Asia/Vladivostok', label: 'Владивосток (МСК+7)' },
  { id: 'Asia/Kamchatka', label: 'Камчатка (МСК+9)' },
]

export function detectTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Moscow'
  } catch {
    return 'Europe/Moscow'
  }
}

function tzOffsetMs(tz: string, date: Date): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(date)
  const get = (t: string) => Number(parts.find(p => p.type === t)!.value)
  const asUTC = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'))
  return asUTC - date.getTime()
}

export function convertTime(
  date: string,
  time: string,
  fromTz: string,
  toTz: string,
): { time: string; dayShift: number } {
  const [y, m, d] = date.split('-').map(Number)
  const [hh, mm] = time.split(':').map(Number)
  const utcGuess = Date.UTC(y, m - 1, d, hh, mm)
  const offset = tzOffsetMs(fromTz, new Date(utcGuess))
  const instant = new Date(utcGuess - offset)

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: toTz, hourCycle: 'h23',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).formatToParts(instant)
  const get = (t: string) => parts.find(p => p.type === t)!.value

  const outTime = `${get('hour')}:${get('minute')}`
  const outDate = `${get('year')}-${get('month')}-${get('day')}`

  const dayShift = outDate < date ? -1 : outDate > date ? 1 : 0
  return { time: outTime, dayShift }
}

export function tzShortLabel(tz: string): string {
  const found = TIMEZONES.find(t => t.id === tz)
  if (found) return found.label.replace(/\s*\(.*\)/, '')
  return tz.split('/').pop()?.replace('_', ' ') ?? tz
}

export function getWeekDays(anchor: Date): Date[] {
  const day = anchor.getDay()
  const monday = new Date(anchor)
  monday.setDate(anchor.getDate() - ((day + 6) % 7))
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
}

export function toDateStr(d: Date): string {
  return d.toISOString().split('T')[0]
}

export function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}
