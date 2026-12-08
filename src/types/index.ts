export interface User {
  id: number
  name: string
  email: string
}

export interface AuthResponse {
  user: User
  token: string
}

export interface Calendar {
  id: number
  user_id: number
  name: string
  color: string | null
  created_at: string
  updated_at: string
}

export interface Member {
  id: number
  calendar_id: number
  name: string
  date_of_birth: string | null
  category: string | null
  color: string
  created_at: string
  updated_at: string
}

export interface Appointment {
  id: number
  calendar_id: number
  title: string
  description: string | null
  start_date_time: string
  // The API fills it with start + 30 min when it is not sent, so it is never null.
  end_date_time: string
  is_highlighted: boolean
  created_at: string
  updated_at: string
  members: Member[]
}
