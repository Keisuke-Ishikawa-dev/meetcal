export interface Meeting {
  id: string
  title: string
  participants: string[]
  date: string
  startTime: string
  endTime: string
  timezone?: string
  note?: string
  color: string
  createdAt: number
  createdBy: { name: string; email: string }
}

export interface User {
  name: string
  email: string
}

export interface Note {
  id: string
  text: string
  author: { name: string; email: string }
  createdAt: number
}
