import { NextRequest, NextResponse } from 'next/server'
import { getAllMeetings, addMeeting, updateMeeting, deleteMeeting, checkConflict } from '@/lib/redis'
import { pickColor, uid } from '@/lib/utils'
import { scheduleReminders } from '@/lib/scheduler'
import { z } from 'zod'

const schema = z.object({
  title: z.string().min(1),
  participants: z.array(z.string().min(1)).min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  timezone: z.string().optional(),
  note: z.string().max(1000).optional(),
  createdBy: z.object({ name: z.string(), email: z.string().email() }),
})

async function sendNotification(
  to: string,
  subject: string,
  html: string,
) {
  const key = process.env.RESEND_API_KEY
  if (!key) return

  try {
    const { Resend } = await import('resend')
    const resend = new Resend(key)
    await resend.emails.send({
      from: 'meetcal <noreply@resend.dev>',
      to,
      subject,
      html,
    })
  } catch {
    // silent — notifications are non-critical
  }
}

function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
}

export async function GET() {
  const meetings = await getAllMeetings()
  return NextResponse.json(meetings)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = schema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: 'Неверные данные' }, { status: 400 })
  }

  const { title, participants, date, startTime, endTime, timezone, note, createdBy } = parsed.data

  if (startTime >= endTime) {
    return NextResponse.json({ error: 'Время окончания должно быть позже начала' }, { status: 400 })
  }

  const existing = await getAllMeetings()
  const conflict = checkConflict({ date, startTime, endTime, participants, createdBy }, existing)

  if (conflict) {
    const who = conflict.participants.find(p => participants.includes(p))
    return NextResponse.json(
      {
        error: 'conflict',
        message: `У участника «${who}» уже есть встреча «${conflict.title}» в это время`,
        conflictId: conflict.id,
      },
      { status: 409 },
    )
  }

  const meeting = {
    id: uid(),
    title,
    participants,
    date,
    startTime,
    endTime,
    timezone: timezone || undefined,
    note: note || undefined,
    color: pickColor(title),
    createdAt: Date.now(),
    createdBy,
  }

  await addMeeting(meeting)

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ??
    req.nextUrl.origin

  await scheduleReminders(meeting, baseUrl).catch(() => {})

  const dateFormatted = formatDate(date)
  const html = `
    <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px;">
      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 32px;">
        <div style="width: 8px; height: 8px; border-radius: 50%; background: #6366f1;"></div>
        <span style="font-size: 14px; font-weight: 600; color: #111;">meetcal</span>
      </div>
      <h2 style="font-size: 18px; font-weight: 600; color: #111; margin: 0 0 8px;">Встреча запланирована</h2>
      <p style="color: #6b7280; font-size: 14px; margin: 0 0 24px;">Вы создали новую встречу</p>
      <div style="background: #f9f9f9; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
        <p style="font-size: 16px; font-weight: 600; color: #111; margin: 0 0 12px;">${title}</p>
        <p style="font-size: 13px; color: #6b7280; margin: 4px 0;">📅 ${dateFormatted}</p>
        <p style="font-size: 13px; color: #6b7280; margin: 4px 0;">🕐 ${startTime} — ${endTime}</p>
        <p style="font-size: 13px; color: #6b7280; margin: 4px 0;">👥 ${participants.join(', ')}</p>
      </div>
      <p style="font-size: 12px; color: #9ca3af;">meetcal · внутренний инструмент</p>
    </div>
  `

  await sendNotification(
    createdBy.email,
    `✓ Встреча запланирована: ${title}`,
    html,
  )

  return NextResponse.json(meeting, { status: 201 })
}

const updateSchema = schema.extend({ id: z.string().min(1) })

export async function PUT(req: NextRequest) {
  const body = await req.json()
  const parsed = updateSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: 'Неверные данные' }, { status: 400 })
  }

  const { id, title, participants, date, startTime, endTime, timezone, note, createdBy } = parsed.data

  if (startTime >= endTime) {
    return NextResponse.json({ error: 'Время окончания должно быть позже начала' }, { status: 400 })
  }

  const existing = await getAllMeetings()
  const conflict = checkConflict({ date, startTime, endTime, participants, createdBy }, existing, id)

  if (conflict) {
    const who = conflict.participants.find(p => participants.includes(p))
    return NextResponse.json(
      {
        error: 'conflict',
        message: `У участника «${who}» уже есть встреча «${conflict.title}» в это время`,
      },
      { status: 409 },
    )
  }

  const updated = await updateMeeting(id, {
    title,
    participants,
    date,
    startTime,
    endTime,
    timezone: timezone || undefined,
    note: note || undefined,
    color: pickColor(title),
  })

  if (!updated) return NextResponse.json({ error: 'Встреча не найдена' }, { status: 404 })

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin
  await scheduleReminders(updated, baseUrl).catch(() => {})

  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json()
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
  await deleteMeeting(id)
  return NextResponse.json({ ok: true })
}
