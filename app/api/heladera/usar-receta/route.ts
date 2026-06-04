import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// POST /api/heladera/usar-receta
// Descuenta los ingredientes disponibles de la heladera al cocinar una receta
export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { ingredients } = await req.json()

  // Solo descontar los ingredientes disponibles en la heladera
  const availableIngredients = (ingredients as any[]).filter(i => i.available)

  for (const ing of availableIngredients) {
    // Buscar el ingrediente en la heladera por nombre (case-insensitive)
    const { data: fridgeItem } = await supabase
      .from('fridge_items')
      .select('id, quantity, unit')
      .eq('patient_id', user.id)
      .ilike('name', `%${ing.name}%`)
      .single()

    if (!fridgeItem) continue

    const newQty = (fridgeItem.quantity ?? 0) - (ing.quantity ?? 0)

    if (newQty <= 0) {
      // Eliminar si se acabó
      await supabase.from('fridge_items').delete().eq('id', fridgeItem.id)
    } else {
      // Actualizar cantidad
      await supabase
        .from('fridge_items')
        .update({ quantity: newQty, updated_at: new Date().toISOString() })
        .eq('id', fridgeItem.id)
    }
  }

  return NextResponse.json({ ok: true, processed: availableIngredients.length })
}
