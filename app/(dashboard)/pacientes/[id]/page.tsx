import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import PatientProfileClient from './PatientProfileClient'

interface Props { params: { id: string } }

export default async function PatientProfilePage({ params }: Props) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 7)

  const [{ data: patient }, { data: diary }, { data: metrics }, { data: plan }] = await Promise.all([
    supabase
      .from('patients')
      .select('*, profiles(full_name, avatar_url, phone, created_at)')
      .eq('id', params.id)
      .eq('nutritionist_id', user.id)
      .single(),
    supabase
      .from('diary_entries')
      .select('*')
      .eq('patient_id', params.id)
      .gte('logged_at', weekStart.toISOString())
      .order('logged_at', { ascending: false }),
    supabase
      .from('health_metrics')
      .select('*')
      .eq('patient_id', params.id)
      .order('recorded_at', { ascending: false })
      .limit(10),
    supabase
      .from('meal_plans')
      .select('id, week_start, notes, is_active')
      .eq('patient_id', params.id)
      .eq('is_active', true)
      .maybeSingle(),
  ])

  if (!patient) notFound()

  let planMeals: any[] = []
  if (plan?.id) {
    const { data: meals } = await supabase.from('plan_meals').select('*').eq('plan_id', plan.id)
    planMeals = meals || []
  }

  return (
    <PatientProfileClient
      patient={patient}
      diary={diary || []}
      metrics={metrics || []}
      plan={plan ? { ...plan, plan_meals: planMeals } : null}
      nutritionistId={user.id}
    />
  )
}
