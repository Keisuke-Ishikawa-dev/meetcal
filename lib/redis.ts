import { Redis } from '@upstash/redis'
import type { Meeting, Note } from './types'

function getClient() {
  const url =
    process.env.KV_REST_API_URL ??
    process.env.UPSTASH_REDIS_REST_URL
  const token =
    process.env.KV_REST_API_TOKEN ??
    process.env.UPSTASH_REDIS_REST_TOKEN
  if (!url || !token) throw new Error('Redis env vars missing')
  return new Redis({ url, token })
}

const MEETINGS_KEY = 'meetcal:meetings'

export async function getAllMeetings(): Promise<Meeting[]> {
  const r = getClient()
  const data = await r.get<Meeting[]>(MEETINGS_KEY)
  return data ?? []
}

export async function addMeeting(meeting: Meeting): Promise<void> {
  const r = getClient()
  const existing = await getAllMeetings()
  await r.set(MEETINGS_KEY, [...existing, meeting])
}

export async function updateMeeting(id: string, patch: Partial<Meeting>): Promise<Meeting | null> {
  const r = getClient()
  const existing = await getAllMeetings()
  let updated: Meeting | null = null
  const next = existing.map(m => {
    if (m.id !== id) return m
    updated = { ...m, ...patch, id: m.id, createdBy: m.createdBy, createdAt: m.createdAt }
    return updated
  })
  if (updated) await r.set(MEETINGS_KEY, next)
  return updated
}

export async function deleteMeeting(id: string): Promise<void> {
  const r = getClient()
  const existing = await getAllMeetings()
  await r.set(MEETINGS_KEY, existing.filter(m => m.id !== id))
}

export function checkConflict(
  incoming: Pick<Meeting, 'date' | 'startTime' | 'endTime' | 'participants'> & {
    createdBy?: { name: string }
  },
  existing: Meeting[],
  excludeId?: string,
): Meeting | null {
  const toMins = (t: string) => {
    const [h, m] = t.split(':').map(Number)
    return h * 60 + m
  }

  const norm = (s: string) => s.trim().toLowerCase()

  const inStart = toMins(incoming.startTime)
  const inEnd = toMins(incoming.endTime)

  const inPeople = [
    ...incoming.participants,
    ...(incoming.createdBy ? [incoming.createdBy.name] : []),
  ].map(norm)

  for (const m of existing) {
    if (m.id === excludeId) continue
    if (m.date !== incoming.date) continue

    const timesOverlap = inStart < toMins(m.endTime) && inEnd > toMins(m.startTime)
    if (!timesOverlap) continue

    const existingPeople = [
      ...m.participants,
      ...(m.createdBy ? [m.createdBy.name] : []),
    ].map(norm)

    const hasCommonPerson = inPeople.some(p => existingPeople.includes(p))
    if (hasCommonPerson) return m
  }
  return null
}

const NOTES_KEY = 'meetcal:notes'

export async function getNotes(): Promise<Note[]> {
  const r = getClient()
  const data = await r.get<Note[]>(NOTES_KEY)
  return (data ?? []).sort((a, b) => b.createdAt - a.createdAt)
}

export async function addNote(note: Note): Promise<void> {
  const r = getClient()
  const existing = await getNotes()
  await r.set(NOTES_KEY, [note, ...existing].slice(0, 50))
}

export async function deleteNote(id: string): Promise<void> {
  const r = getClient()
  const existing = await getNotes()
  await r.set(NOTES_KEY, existing.filter(n => n.id !== id))
}
