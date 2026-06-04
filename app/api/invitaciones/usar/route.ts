import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// POST /api/invitaciones/usar — Marcar invitación como usada y vincular al paciente
export async function POST(req: Request) {
  const { token, userId } = await req.json()
  if (!token || !userId) return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })

  const supabase = createClient()

  // Obtener la invitación
  const { data: invitation } = await supabase
    .from('patient_invitations')
    .select('*')
    .eq('token', token)
    .is('used_at', null)
    .single()

  if (!invitation) return NextResponse.json({ error: 'Invitación inválida' }, { status: 404 })

  // Marcar como usada
  await supabase
    .from('patient_invitations')
    .update({ used_at: new Date().toISOString() })
    .eq('token', token)

  // Vincular al paciente con la nutricionista
  await supabase
    .from('patients')
    .update({ nutritionist_id: invitation.nutritionist_id })
    .eq('id', userId)

  return NextResponse.json({ ok: true })
}
