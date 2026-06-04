import { createClient } from '@/lib/supabase/server'
import { groq, GROQ_MODELS } from '@/lib/groq'
import { checkRateLimit } from '@/lib/rate-limit'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { allowed } = checkRateLimit(user.id, 'analizar-foto', 20)
  if (!allowed) return NextResponse.json({ error: 'Límite de análisis por hora alcanzado. Esperá unos minutos.' }, { status: 429 })

  const { imageBase64, imageType, source } = await req.json()

  if (imageBase64.length > 6_700_000) {
    return NextResponse.json({ error: 'Imagen demasiado grande. Máximo 5MB.' }, { status: 400 })
  }

  const prompts: Record<string, string> = {
    ticket: `Analizá esta foto de un ticket de supermercado uruguayo.
Extraé todos los productos alimenticios (ignorá limpieza, higiene, etc.).
Para cada uno devolvé:
- name: nombre común en español (sin marca comercial). Ej: "leche entera"
- quantity: número (1 si no está claro)
- unit: "g", "ml", "kg", "l" o "unidades"
- category: "heladera", "alacena" o "freezer"
- estimated_days: días de duración desde hoy (leche=7, arroz=365, carne=3)
- emoji: emoji representativo
- confidence: "alta", "media" o "baja"

Respondé ÚNICAMENTE con JSON array válido, sin texto extra:
[{"name":"...","quantity":0,"unit":"...","category":"...","estimated_days":0,"emoji":"...","confidence":"..."}]`,

    heladera: `Analizá esta foto del interior de una heladera o despensa.
Identificá todos los alimentos visibles.
Para cada uno devolvé:
- name: nombre común en español
- quantity: cantidad estimada visualmente
- unit: unidad apropiada
- category: "heladera", "alacena" o "freezer"
- estimated_days: días estimados de duración
- emoji: emoji representativo
- confidence: "alta", "media" o "baja"

Respondé ÚNICAMENTE con JSON array válido:
[{"name":"...","quantity":0,"unit":"...","category":"...","estimated_days":0,"emoji":"...","confidence":"..."}]`,
  }

  const prompt = prompts[source] ?? prompts.ticket

  try {
    const response = await groq.chat.completions.create({
      model: GROQ_MODELS.vision,
      max_tokens: 1500,
      messages: [{
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: { url: `data:${imageType};base64,${imageBase64}` },
          },
          { type: 'text', text: prompt },
        ],
      }],
    })

    const text = response.choices[0]?.message?.content ?? '[]'
    // Limpiar posibles bloques de código markdown
    const clean = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim()
    const ingredients = JSON.parse(clean)

    return NextResponse.json({ ingredients, usage: response.usage })
  } catch (error) {
    console.error('Error en analizar-foto:', error)
    return NextResponse.json({ error: 'Error al analizar la imagen' }, { status: 500 })
  }
}
