import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const slide = searchParams.get('slide')
  let query = supabase.from('words').select('word').order('created_at', { ascending: true })
  if (slide !== null) query = query.eq('slide_index', Number(slide))
  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ words: data?.map(r => r.word) || [] })
}

export async function POST(req: Request) {
  const { slide_index, word } = await req.json()
  const clean = word.trim().toLowerCase().replace(/[^a-záéíóúãõâêîôûàèìòùçüäëïöü\s-]/gi, '').slice(0, 30)
  if (!clean) return NextResponse.json({ error: 'palavra inválida' }, { status: 400 })
  const { error } = await supabase.from('words').insert({ slide_index, word: clean })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
