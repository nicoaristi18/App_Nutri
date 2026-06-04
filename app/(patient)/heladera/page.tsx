import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import HeladeraClient from './HeladeraClient'

export default async function HeladeraPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: items } = await supabase
    .from('fridge_items')
    .select('*')
    .eq('patient_id', user.id)
    .order('expires_at', { ascending: true, nullsFirst: false })

  return <HeladeraClient initialItems={items || []} />
}
