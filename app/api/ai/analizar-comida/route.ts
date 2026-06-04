import { createClient } from '@/lib/supabase/server'
import { groq, GROQ_MODELS } from '@/lib/groq'
import { checkRateLimit } from '@/lib/rate-limit'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { allowed } = checkRateLimit(user.id, 'analizar-comida', 30)
  if (!allowed) return NextResponse.json({ error: 'Límite de análisis por hora alcanzado.' }, { status: 429 })

  const { imageBase64, imageType } = await req.json()

  const prompt = `Estimá los macronutrientes de la comida en esta foto.
Considerá el tamaño de la porción en relación a objetos de referencia (plato, cubiertos).
Sé conservador — mejor subestimar un poco.

Respondé ÚNICAMENTE con este JSON, sin texto adicional:
{
  "description": "qué es la comida (máximo 8 palabras)",
  "calories": number,
  "protein_g": number,
  "carbs_g": number,
  "fat_g": number,
  "fiber_g": number,
  "confidence": "alta" | "media" | "baja",
  "notes": "string o null"
}`

  try {
    const response = await groq.chat.completions.create({
      model: GROQ_MODELS.vision,
      max_tokens: 300,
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

    const text = response.choices[0]?.message?.content ?? '{}'
    const clean = text.replace(/```json?\n?/g, '').replace(/```/g, '').trim()
    return NextResponse.json({ ...JSON.parse(clean), usage: response.usage })
  } catch (error) {
    console.error('Error en analizar-comida:', error)
    return NextResponse.json({ error: 'Error al analizar la comida' }, { status: 500 })
  }
}
