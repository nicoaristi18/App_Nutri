'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import RecipeCard from '@/components/patient/RecipeCard'
import { Button } from '@/components/ui/button'
import { Loader2, ChefHat, AlertTriangle, Refrigerator } from 'lucide-react'
import { toast } from 'sonner'
// toast importado de sonner — no redefinir

interface Recipe {
  name: string
  description: string
  prep_time_minutes: number
  difficulty: 'facil' | 'medio' | 'dificil'
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  ingredients: { name: string; quantity: number; unit: string; available: boolean }[]
  steps: { order: number; description: string; time_minutes: number | null }[]
  uses_expiring: boolean
  fit_score: number
}

const MEAL_TYPES = [
  { key: '', label: 'Cualquiera' },
  { key: 'desayuno', label: '☀️ Desayuno' },
  { key: 'almuerzo', label: '🍽️ Almuerzo' },
  { key: 'merienda', label: '🫖 Merienda' },
  { key: 'cena', label: '🌙 Cena' },
]

interface Props {
  patientId: string
  fridgeCount: number
  hasExpiring: boolean
  hasProfile: boolean
}

export default function RecetasClient({ patientId, fridgeCount, hasExpiring, hasProfile }: Props) {
  const router = useRouter()
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(false)
  const [mealType, setMealType] = useState('')
  const [prioritizeExpiring, setPrioritizeExpiring] = useState(hasExpiring)
  const [selected, setSelected] = useState<Recipe | null>(null)
  const [generated, setGenerated] = useState(false)

  async function generateRecipes() {
    if (fridgeCount === 0) {
      toast.error('Primero agregá ingredientes a tu heladera')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/ai/generar-recetas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId, mealType, prioritizeExpiring }),
      })
      if (!res.ok) throw new Error()
      const { recipes } = await res.json()
      setRecipes(recipes)
      setGenerated(true)
    } catch {
      toast.error('Error al generar recetas. Intentá de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  // Vista de receta individual
  if (selected) {
    return <RecipeDetail recipe={selected} onBack={() => setSelected(null)} patientId={patientId} />
  }

  return (
    <div className="px-4 pt-6 pb-4 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#2C4A35]">Recetas</h1>
        {fridgeCount > 0 && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Refrigerator className="w-3.5 h-3.5" />
            {fridgeCount} ingredientes
          </div>
        )}
      </div>

      {/* Config de generación */}
      <div className="bg-white rounded-2xl p-4 space-y-4 shadow-sm">
        {hasExpiring && (
          <button
            onClick={() => setPrioritizeExpiring(p => !p)}
            className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
              prioritizeExpiring
                ? 'bg-amber-50 border-amber-200'
                : 'bg-gray-50 border-gray-100'
            }`}
          >
            <AlertTriangle className={`w-4 h-4 flex-shrink-0 ${prioritizeExpiring ? 'text-amber-500' : 'text-gray-300'}`} />
            <div className="text-left flex-1">
              <p className="text-sm font-medium text-gray-800">Priorizar lo que vence</p>
              <p className="text-xs text-gray-500">Usar primero los ingredientes por vencer</p>
            </div>
            <div className={`w-10 h-5 rounded-full transition-colors relative ${prioritizeExpiring ? 'bg-amber-400' : 'bg-gray-200'}`}>
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all shadow-sm ${prioritizeExpiring ? 'right-0.5' : 'left-0.5'}`} />
            </div>
          </button>
        )}

        <div>
          <p className="text-xs font-medium text-gray-500 mb-2">TIPO DE COMIDA</p>
          <div className="flex flex-wrap gap-2">
            {MEAL_TYPES.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setMealType(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                  mealType === key
                    ? 'bg-[#4A7C59] text-white border-[#4A7C59]'
                    : 'bg-white text-gray-600 border-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <Button
          onClick={generateRecipes}
          disabled={loading || fridgeCount === 0}
          className="w-full h-12 bg-[#4A7C59] hover:bg-[#3d6b4a] text-white rounded-2xl text-base gap-2"
        >
          {loading
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Generando...</>
            : <><ChefHat className="w-4 h-4" /> {generated ? 'Generar nuevas' : 'Generar recetas'}</>
          }
        </Button>

        {fridgeCount === 0 && (
          <p className="text-xs text-center text-gray-400">
            Agregá ingredientes a tu heladera primero
          </p>
        )}
      </div>

      {/* Recetas generadas */}
      {recipes.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-gray-700">Con lo que tenés en casa</p>
          {recipes.map((recipe, i) => (
            <RecipeCard
              key={i}
              recipe={recipe}
              onClick={() => setSelected(recipe)}
            />
          ))}
        </div>
      )}

      {/* Estado vacío */}
      {!generated && recipes.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <div className="text-5xl">👨‍🍳</div>
          <p className="text-gray-500 text-sm text-center">
            Generá recetas personalizadas basadas en lo que tenés en tu heladera.
          </p>
        </div>
      )}
    </div>
  )
}

// ─── Vista de receta individual ──────────────────────────────────────────────

function RecipeDetail({
  recipe,
  onBack,
  patientId,
}: {
  recipe: Recipe
  onBack: () => void
  patientId: string
}) {
  const router = useRouter()
  const [using, setUsing] = useState(false)

  async function handleUseRecipe() {
    setUsing(true)
    try {
      await fetch('/api/heladera/usar-receta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredients: recipe.ingredients, patientId }),
      })
      toast.success('¡Ingredientes descontados! Registrá la comida en tu diario.')
      router.push('/diario')
    } catch {
      toast.error('Error al procesar la receta')
      setUsing(false)
    }
  }

  return (
    <div className="pb-6">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <button onClick={onBack} className="text-sm text-[#4A7C59] font-medium mb-4 flex items-center gap-1">
          ← Volver a recetas
        </button>
        <h1 className="text-2xl font-bold text-[#2C4A35] mb-1">{recipe.name}</h1>
        <p className="text-gray-500 text-sm">{recipe.description}</p>

        <div className="flex items-center gap-3 mt-3">
          <span className="text-sm text-gray-600">⏱ {recipe.prep_time_minutes} min</span>
          <span className="text-sm text-gray-600">🔥 {recipe.calories} kcal</span>
          {recipe.uses_expiring && (
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium">
              ⚡ Usa lo que vence
            </span>
          )}
        </div>
      </div>

      {/* Macros */}
      <div className="grid grid-cols-3 gap-3 px-4 mb-5">
        {[
          { label: 'Proteínas', value: recipe.protein_g, unit: 'g', color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Carbos', value: recipe.carbs_g, unit: 'g', color: 'text-orange-500', bg: 'bg-orange-50' },
          { label: 'Grasas', value: recipe.fat_g, unit: 'g', color: 'text-yellow-600', bg: 'bg-yellow-50' },
        ].map(({ label, value, unit, color, bg }) => (
          <div key={label} className={`${bg} rounded-2xl p-3 text-center`}>
            <p className={`text-lg font-bold ${color}`}>{Math.round(value)}{unit}</p>
            <p className="text-xs text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Ingredientes */}
      <div className="px-4 mb-5">
        <h2 className="font-semibold text-[#2C4A35] mb-3">Ingredientes</h2>
        <div className="space-y-2">
          {recipe.ingredients?.map((ing, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className={`w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center ${
                ing.available ? 'bg-[#4A7C59]' : 'bg-gray-200'
              }`}>
                {ing.available
                  ? <span className="text-white text-[10px] font-bold">✓</span>
                  : <span className="text-gray-400 text-[10px]">✕</span>
                }
              </div>
              <span className={`text-sm flex-1 ${ing.available ? 'text-gray-800' : 'text-gray-400'}`}>
                {ing.name}
              </span>
              <span className="text-xs text-gray-500">{ing.quantity} {ing.unit}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Pasos */}
      <div className="px-4 mb-6">
        <h2 className="font-semibold text-[#2C4A35] mb-3">Preparación</h2>
        <div className="space-y-4">
          {recipe.steps?.map((step) => (
            <div key={step.order} className="flex gap-3">
              <div className="w-7 h-7 rounded-full bg-[#4A7C59] flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">{step.order}</span>
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-800 leading-relaxed">{step.description}</p>
                {step.time_minutes && (
                  <p className="text-xs text-gray-400 mt-1">⏱ {step.time_minutes} min</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Botón "Usé esta receta" */}
      <div className="px-4">
        <Button
          onClick={handleUseRecipe}
          disabled={using}
          className="w-full h-14 bg-[#4A7C59] hover:bg-[#3d6b4a] text-white rounded-2xl text-base gap-2"
        >
          {using
            ? <><Loader2 className="w-4 h-4 animate-spin" /> Procesando...</>
            : '✓ Usé esta receta — descontar ingredientes'
          }
        </Button>
        <p className="text-xs text-center text-gray-400 mt-2">
          Se descontarán los ingredientes de tu heladera
        </p>
      </div>
    </div>
  )
}

