import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()

  // Upsert: reemplazar si ya existe ese día/comida
  const { data: existing } = await supabase
    .from('plan_meals')
    .select('id')
    .eq('plan_id', body.plan_id)
    .eq('day_of_week', body.day_of_week)
    .eq('meal_type', body.meal_type)
    .maybeSingle()

  let meal
  if (existing) {
    const { data } = await supabase
      .from('plan_meals')
      .update({
        custom_description: body.custom_description,
        calories_estimated: body.calories_estimated || null,
        notes: body.notes || null,
      })
      .eq('id', existing.id)
      .select().single()
    meal = data
  } else {
    const { data } = await supabase
      .from('plan_meals')
      .insert({
        plan_id: body.plan_id,
        day_of_week: body.day_of_week,
        meal_type: body.meal_type,
        custom_description: body.custom_description,
        calories_estimated: body.calories_estimated || null,
        notes: body.notes || null,
      })
      .select().single()
    meal = data
  }

  return NextResponse.json({ meal })
}
