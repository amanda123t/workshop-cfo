import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Session = {
  id: number
  slide_index: number
  is_revealed: boolean
  updated_at: string
}

export type Vote = {
  id: string
  slide_index: number
  option_index: number
  created_at: string
}

export type Word = {
  id: string
  slide_index: number
  word: string
  created_at: string
}
