import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0]

  const { data, error } = await supabase
    .from('diary_entries')
    .select('*')
    .eq('patient_id', user.id)
    .gte('logged_at', `${date}T00:00:00`)
    .lte('logged_at', `${date}T23:59:59`)
    .order('logged_at')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ entries: data })
}

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()

  const { data, error } = await supabase
    .from('diary_entries')
    .insert({
      patient_id: user.id,
      logged_at: new Date().toISOString(),
      meal_type: body.meal_type,
      custom_description: body.description || null,
      calories_estimated: body.calories || null,
      protein_g: body.protein_g || null,
      carbs_g: body.carbs_g || null,
      fat_g: body.fat_g || null,
      emotional_state: body.emotional_state || null,
      notes: body.notes || null,
      was_skipped: body.was_skipped || false,
      ai_analysis: body.ai_analysis || null,
      photo_url: body.photo_url || null,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ entry: data })
}
