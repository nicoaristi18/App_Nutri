import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// PUT /api/heladera/[id] — editar ingrediente
export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()

  const { data, error } = await supabase
    .from('fridge_items')
    .update({
      name: body.name,
      quantity: body.quantity,
      unit: body.unit,
      category: body.category,
      expires_at: body.expires_at,
      emoji: body.emoji,
      updated_at: new Date().toISOString(),
    })
    .eq('id', params.id)
    .eq('patient_id', user.id) // RLS extra
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ item: data })
}

// DELETE /api/heladera/[id] — eliminar ingrediente
export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { error } = await supabase
    .from('fridge_items')
    .delete()
    .eq('id', params.id)
    .eq('patient_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
