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
