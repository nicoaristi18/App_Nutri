import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import RecetasClient from './RecetasClient'

export default async function RecetasPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: fridgeItems } = await supabase
    .from('fridge_items')
    .select('id, name, emoji, quantity, unit, expires_at')
    .eq('patient_id', user.id)
    .gte('expires_at', new Date().toISOString().split('T')[0])
    .order('expires_at', { ascending: true })

  const { data: patient } = await supabase
    .from('patients')
    .select('goal, calorie_target, restrictions')
    .eq('id', user.id)
    .single()

  const hasExpiring = (fridgeItems ?? []).some(i => {
    if (!i.expires_at) return false
    return Math.ceil((new Date(i.expires_at).getTime() - Date.now()) / 86400000) <= 2
  })

  return (
    <RecetasClient
      patientId={user.id}
      fridgeCount={fridgeItems?.length ?? 0}
      hasExpiring={hasExpiring}
      hasProfile={!!patient?.calorie_target}
    />
  )
}
