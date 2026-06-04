import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import InvitacionLanding from './InvitacionLanding'

interface Props {
  params: { token: string }
}

export default async function InvitacionPage({ params }: Props) {
  // Verificar token server-side
  const supabase = createClient()
  const { data: invitation } = await supabase
    .from('patient_invitations')
    .select('email, patient_name, expires_at, used_at')
    .eq('token', params.token)
    .single()

  if (!invitation || invitation.used_at || new Date(invitation.expires_at) < new Date()) {
    redirect('/login?error=invitacion_invalida')
  }

  return (
    <InvitacionLanding
      token={params.token}
      patientName={invitation.patient_name}
      email={invitation.email}
    />
  )
}
