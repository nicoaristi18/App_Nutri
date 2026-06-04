import { createClient } from '@/lib/supabase/server'
import { groq, GROQ_MODELS } from '@/lib/groq'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { patientId, mealType, prioritizeExpiring } = await req.json()

  const [{ data: ingredients }, { data: patient }] = await Promise.all([
    supabase.from('fridge_items')
      .select('*')
      .eq('patient_id', patientId)
      .gte('expires_at', new Date().toISOString().split('T')[0])
      .order('expires_at', { ascending: true }),
    supabase.from('patients')
      .select('goal, calorie_target, protein_target_g, restrictions')
      .eq('id', patientId)
      .single(),
  ])

  if (!ingredients || !patient) {
    return NextResponse.json({ error: 'Datos no encontrados' }, { status: 404 })
  }

  const expiringItems = ingredients
    .filter(i => {
      if (!i.expires_at) return false
      const days = Math.ceil((new Date(i.expires_at).getTime() - Date.now()) / 86400000)
      return days <= 2
    })
    .map(i => i.name)

  const caloriesPerMeal = Math.round((patient.calorie_target || 1800) / 4)
  const ingredientsList = ingredients.map(i => `${i.name} (${i.quantity}${i.unit})`).join(', ')

  const prompt = `Sos nutricionista experto. Generá exactamente 3 recetas para ${mealType || 'cualquier comida'}.

Ingredientes disponibles: ${ingredientsList}
${prioritizeExpiring && expiringItems.length > 0
  ? `\nPRIORIDAD: usá estos que vencen en 1-2 días: ${expiringItems.join(', ')}`
  : ''}

Perfil del paciente:
- Objetivo: ${patient.goal}
- Calorías para esta comida: ~${caloriesPerMeal} kcal
- Restricciones: ${patient.restrictions?.join(', ') || 'ninguna'}

Cada receta debe tener:
{"name": string, "description": string (máx 15 palabras), "prep_time_minutes": number, "difficulty": "facil"|"medio"|"dificil", "calories": number, "protein_g": number, "carbs_g": number, "fat_g": number, "ingredients": [{"name": string, "quantity": number, "unit": string, "available": boolean}], "steps": [{"order": number, "description": string, "time_minutes": number|null}], "uses_expiring": boolean, "fit_score": number}

Respondé ÚNICAMENTE con JSON array de exactamente 3 recetas, sin texto adicional.`

  try {
    const response = await groq.chat.completions.create({
      model: GROQ_MODELS.text,
      max_tokens: 3000,
      messages: [{ role: 'user', content: prompt }],
    })

    const text = response.choices[0]?.message?.content ?? '[]'
    const clean = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim()
    const recipes = JSON.parse(clean)

    return NextResponse.json({ recipes, usage: response.usage })
  } catch (error) {
    console.error('Error en generar-recetas:', error)
    return NextResponse.json({ error: 'Error al generar recetas' }, { status: 500 })
  }
}
