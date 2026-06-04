import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DiarioClient from './DiarioClient'

export default async function DiarioPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = new Date().toISOString().split('T')[0]

  const [{ data: entries }, { data: patient }] = await Promise.all([
    supabase
      .from('diary_entries')
      .select('*')
      .eq('patient_id', user.id)
      .gte('logged_at', `${today}T00:00:00`)
      .lte('logged_at', `${today}T23:59:59`)
      .order('logged_at'),
    supabase
      .from('patients')
      .select('calorie_target, protein_target_g, carbs_target_g, fat_target_g, water_target_glasses')
      .eq('id', user.id)
      .single(),
  ])

  return (
    <DiarioClient
      initialEntries={entries || []}
      patientId={user.id}
      targets={{
        calories: patient?.calorie_target || 1800,
        protein: patient?.protein_target_g || 120,
        carbs: patient?.carbs_target_g || 200,
        fat: patient?.fat_target_g || 60,
        water: patient?.water_target_glasses || 8,
      }}
    />
  )
}
