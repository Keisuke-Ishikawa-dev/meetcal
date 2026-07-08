import { Client } from '@upstash/qstash'
import type { Meeting } from './types'

function getQStash() {
  const token = process.env.QSTASH_TOKEN
  if (!token) return null
  return new Client({ token })
}

function dateTimeToMs(date: string, time: string): number {
  const [y, m, d] = date.split('-').map(Number)
  const [h, min] = time.split(':').map(Number)
  return new Date(y, m - 1, d, h, min, 0).getTime()
}

export async function scheduleReminders(meeting: Meeting, baseUrl: string) {
  const qstash = getQStash()
  if (!qstash) return

  const meetingMs = dateTimeToMs(meeting.date, meeting.startTime)
  const now = Date.now()

  const reminders = [
    { minutesBefore: 120, label: '2h' },
    { minutesBefore: 30, label: '30m' },
  ]

  for (const r of reminders) {
    const sendAt = meetingMs - r.minutesBefore * 60 * 1000
    if (sendAt <= now) continue

    const delaySeconds = Math.floor((sendAt - now) / 1000)

    await qstash.publishJSON({
      url: `${baseUrl}/api/reminders`,
      delay: delaySeconds,
      body: {
        meetingId: meeting.id,
        reminderType: r.label,
      },
    })
  }
}
