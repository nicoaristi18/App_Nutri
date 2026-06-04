import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// POST /api/invitaciones/validar — Verificar que un token es válido antes del registro
export async function POST(req: Request) {
  const { token } = await req.json()
  if (!token) return NextResponse.json({ error: 'Token requerido' }, { status: 400 })

  const supabase = createClient()
  const { data: invitation, error } = await supabase
    .from('patient_invitations')
    .select('*')
    .eq('token', token)
    .is('used_at', null)
    .gt('expires_at', new Date().toISOString())
    .single()

  if (error || !invitation) {
    return NextResponse.json({ error: 'Invitación inválida o expirada' }, { status: 404 })
  }

  return NextResponse.json({
    invitation: {
      email: invitation.email,
      patient_name: invitation.patient_name,
      expires_at: invitation.expires_at,
    }
  })
}
