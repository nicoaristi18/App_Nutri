import { createClient } from '@/lib/supabase/server'
import { groq, GROQ_MODELS } from '@/lib/groq'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'nutritionist') {
    return NextResponse.json({ error: 'Acceso denegado' }, { status: 403 })
  }

  const { patientId } = await req.json()
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1)

  const [diaryRes, metricsRes, patientRes, planRes] = await Promise.all([
    supabase.from('diary_entries')
      .select('*').eq('patient_id', patientId)
      .gte('logged_at', weekStart.toISOString()).order('logged_at'),
    supabase.from('health_metrics')
      .select('*').eq('patient_id', patientId)
      .gte('recorded_at', weekStart.toISOString().split('T')[0]),
    supabase.from('patients')
      .select('*, profiles(full_name)').eq('id', patientId).single(),
    supabase.from('meal_plans')
      .select('*, plan_meals(*)')
      .eq('patient_id', patientId).eq('is_active', true).single(),
  ])

  const diary = diaryRes.data || []
  const metrics = metricsRes.data || []
  const patient = patientRes.data
  const plan = planRes.data

  const totalPlanMeals = plan?.plan_meals?.length || 0
  const registeredMeals = diary.filter(e => !e.was_skipped).length
  const adherencePct = totalPlanMeals > 0
    ? Math.round((registeredMeals / totalPlanMeals) * 100) : 0

  const prompt = `Sos asistente de la nutricionista Agustina Villegas. Generá un brief pre-consulta profesional y conciso.

Paciente: ${(patient?.profiles as any)?.full_name || 'Paciente'}
Objetivo: ${patient?.goal}
Semana del: ${weekStart.toLocaleDateString('es-UY')}
Adherencia: ${adherencePct}% (${registeredMeals}/${totalPlanMeals} comidas)

Registros: ${JSON.stringify(diary.map(e => ({
  momento: e.meal_type, fecha: new Date(e.logged_at).toLocaleDateString('es-UY'),
  calorias: e.calories_estimated, emocional: e.emotional_state, saltada: e.was_skipped
})))}

Métricas: ${JSON.stringify(metrics)}

Respondé con este JSON exacto:
{
  "adherence_summary": "2-3 oraciones profesionales",
  "skipped_meals_pattern": "patrón de comidas saltadas o null",
  "emotional_pattern": "correlación emociones-alimentación o null",
  "weight_evolution": "tendencia de peso o null",
  "suggested_adjustments": ["sugerencia 1", "sugerencia 2", "sugerencia 3"],
  "flags": ["alerta importante"],
  "overall_assessment": "buena" | "regular" | "necesita_atencion"
}

Sin texto adicional, sin markdown.`

  try {
    const response = await groq.chat.completions.create({
      model: GROQ_MODELS.text,
      max_tokens: 1200,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = response.choices[0]?.message?.content ?? '{}'
    const clean = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim()
    const briefData = JSON.parse(clean)

    await supabase.from('consultation_briefs').upsert({
      patient_id: patientId,
      nutritionist_id: user.id,
      week_start: weekStart.toISOString().split('T')[0],
      adherence_percentage: adherencePct,
      brief_data: briefData,
    })

    return NextResponse.json({ brief: briefData, adherence: adherencePct, usage: response.usage })
  } catch (error) {
    console.error('Error en brief-consulta:', error)
    return NextResponse.json({ error: 'Error al generar el brief' }, { status: 500 })
  }
}
