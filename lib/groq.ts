import OpenAI from 'openai'

// Groq es compatible con la API de OpenAI
export const groq = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,
  baseURL: 'https://api.groq.com/openai/v1',
})

// Modelos disponibles en Groq (free tier)
export const GROQ_MODELS = {
  // Para tareas de texto: recetas, briefs, análisis
  text: 'llama-3.3-70b-versatile',
  // Para visión: tickets, heladera, fotos de comida
  vision: 'meta-llama/llama-4-scout-17b-16e-instruct',
  // Alternativa de visión si el principal falla
  visionFallback: 'llama-3.2-11b-vision-preview',
} as const
