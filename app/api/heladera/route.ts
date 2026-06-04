import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET /api/heladera — listar ingredientes del paciente
export async function GET() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { data, error } = await supabase
    .from('fridge_items')
    .select('*')
    .eq('patient_id', user.id)
    .order('expires_at', { ascending: true, nullsFirst: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ items: data })
}

// POST /api/heladera — agregar uno o varios ingredientes
export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { items } = await req.json()
  if (!items || !Array.isArray(items)) {
    return NextResponse.json({ error: 'items debe ser un array' }, { status: 400 })
  }

  const rows = items.map((item: any) => {
    const expiresAt = new Date()
    expiresAt.setDate(expiresAt.getDate() + (item.estimated_days || 7))

    return {
      patient_id: user.id,
      name: item.name,
      emoji: item.emoji || null,
      quantity: item.quantity || 1,
      unit: item.unit || 'unidades',
      category: item.category || 'heladera',
      expires_at: expiresAt.toISOString().split('T')[0],
      ai_confidence: item.confidence || null,
      source: item.source || 'ticket',
    }
  })

  const { data, error } = await supabase.from('fridge_items').insert(rows).select()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ items: data })
}
