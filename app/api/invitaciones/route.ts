import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { randomBytes } from 'crypto'

// POST /api/invitaciones — Agustina crea una invitación para un paciente
export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  // Verificar que es nutricionista
  const { data: profile } = await supabase
    .from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'nutritionist') {
    return NextResponse.json({ error: 'Solo la nutricionista puede invitar pacientes' }, { status: 403 })
  }

  const { email, patientName } = await req.json()
  if (!email || !patientName) {
    return NextResponse.json({ error: 'Email y nombre son requeridos' }, { status: 400 })
  }

  // Generar token único
  const token = randomBytes(32).toString('hex')
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + 7) // 7 días

  const { error } = await supabase.from('patient_invitations').insert({
    token,
    email,
    nutritionist_id: user.id,
    patient_name: patientName,
    expires_at: expiresAt.toISOString(),
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const inviteUrl = `${process.env.NEXT_PUBLIC_APP_URL}/invitacion/${token}`
  return NextResponse.json({ token, inviteUrl, expiresAt })
}

// GET /api/invitaciones — Listar invitaciones creadas por Agustina
export async function GET() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { data, error } = await supabase
    .from('patient_invitations')
    .select('*')
    .eq('nutritionist_id', user.id)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ invitations: data })
}
