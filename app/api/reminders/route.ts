import { NextRequest, NextResponse } from 'next/server'
import { getAllMeetings } from '@/lib/redis'

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
  })
}

export async function POST(req: NextRequest) {
  const { meetingId, reminderType } = await req.json()

  const meetings = await getAllMeetings()
  const meeting = meetings.find(m => m.id === meetingId)

  if (!meeting) {
    return NextResponse.json({ ok: false, reason: 'not found' })
  }

  const key = process.env.RESEND_API_KEY
  if (!key) {
    return NextResponse.json({ ok: false, reason: 'no resend key' })
  }

  const label = reminderType === '2h' ? 'через 2 часа' : 'через 30 минут'

  const html = `
    <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 32px;">
        <div style="width: 8px; height: 8px; border-radius: 50%; background: #6366f1;"></div>
        <span style="font-size: 14px; font-weight: 600; color: #111;">meetcal</span>
      </div>
      <p style="font-size: 13px; color: #6b7280; margin: 0 0 8px; text-transform: uppercase; letter-spacing: 0.05em;">Напоминание</p>
      <h2 style="font-size: 20px; font-weight: 600; color: #111; margin: 0 0 24px;">Встреча начнётся ${label}</h2>
      <div style="background: #f9f9f9; border-radius: 12px; padding: 20px; border-left: 3px solid ${meeting.color};">
        <p style="font-size: 16px; font-weight: 600; color: #111; margin: 0 0 12px;">${meeting.title}</p>
        <p style="font-size: 13px; color: #6b7280; margin: 4px 0;">📅 ${formatDate(meeting.date)}</p>
        <p style="font-size: 13px; color: #6b7280; margin: 4px 0;">🕐 ${meeting.startTime} — ${meeting.endTime}</p>
        <p style="font-size: 13px; color: #6b7280; margin: 4px 0;">👥 ${meeting.participants.join(', ')}</p>
      </div>
      <p style="font-size: 12px; color: #9ca3af; margin-top: 24px;">meetcal · внутренний инструмент</p>
    </div>
  `

  try {
    const { Resend } = await import('resend')
    const resend = new Resend(key)
    await resend.emails.send({
      from: 'meetcal <noreply@resend.dev>',
      to: meeting.createdBy.email,
      subject: `⏰ Напоминание: «${meeting.title}» — ${label}`,
      html,
    })
  } catch {
    return NextResponse.json({ ok: false, reason: 'email failed' })
  }

  return NextResponse.json({ ok: true })
}
