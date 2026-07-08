import { NextRequest, NextResponse } from 'next/server'
import { getNotes, addNote, deleteNote } from '@/lib/redis'
import { z } from 'zod'

const schema = z.object({
  text: z.string().min(1).max(500),
  author: z.object({ name: z.string(), email: z.string().email() }),
})

export async function GET() {
  const notes = await getNotes()
  return NextResponse.json(notes)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid' }, { status: 400 })

  const note = {
    id: Math.random().toString(36).slice(2) + Date.now().toString(36),
    text: parsed.data.text,
    author: parsed.data.author,
    createdAt: Date.now(),
  }
  await addNote(note)
  return NextResponse.json(note, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json()
  await deleteNote(id)
  return NextResponse.json({ ok: true })
}
