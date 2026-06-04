import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import PlanClient from './PlanClient'

export default async function PlanPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = new Date()
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  const weekStart = monday.toISOString().split('T')[0]

  const { data: planData } = await supabase
    .from('meal_plans')
    .select('id, week_start, notes, is_active')
    .eq('patient_id', user.id)
    .eq('is_active', true)
    .gte('week_start', weekStart)
    .maybeSingle()

  let planMeals: any[] = []
  if (planData?.id) {
    const { data: meals } = await supabase
      .from('plan_meals')
      .select('*')
      .eq('plan_id', planData.id)
    planMeals = meals || []
  }

  const plan = planData ? { ...planData, plan_meals: planMeals } : null

  return <PlanClient plan={plan} weekStart={weekStart} />
}
