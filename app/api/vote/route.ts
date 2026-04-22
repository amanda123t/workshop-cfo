import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const slide = searchParams.get('slide')
  let query = supabase.from('votes').select('option_index')
  if (slide !== null) query = query.eq('slide_index', Number(slide))
  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const counts: Record<number, number> = {}
  data?.forEach(({ option_index }) => {
    counts[option_index] = (counts[option_index] || 0) + 1
  })
  return NextResponse.json({ counts, total: data?.length || 0 })
}

export async function POST(req: Request) {
  const { slide_index, option_index } = await req.json()
  const { error } = await supabase
    .from('votes')
    .insert({ slide_index, option_index })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
