export interface Meeting {
  id: string
  title: string
  participants: string[]
  date: string
  startTime: string
  endTime: string
  color: string
  createdAt: number
  createdBy: { name: string; email: string }
}

export interface User {
  name: string
  email: string
}
