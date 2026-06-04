import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export async function GET(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { data: plan } = await supabase
    .from('meal_plans')
    .select('id, week_start, notes, is_active')
    .eq('patient_id', user.id)
    .eq('is_active', true)
    .maybeSingle()

  if (!plan) return NextResponse.json({ plan: null })

  const { data: meals } = await supabase
    .from('plan_meals').select('*').eq('plan_id', plan.id)

  return NextResponse.json({ plan: { ...plan, plan_meals: meals || [] } })
}

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { patientId, weekStart } = await req.json()

  // Desactivar plan anterior si existe
  await supabase.from('meal_plans')
    .update({ is_active: false })
    .eq('patient_id', patientId)
    .eq('is_active', true)

  const { data: plan, error } = await supabase
    .from('meal_plans')
    .insert({ patient_id: patientId, nutritionist_id: user.id, week_start: weekStart, is_active: true })
    .select().single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ plan })
}
