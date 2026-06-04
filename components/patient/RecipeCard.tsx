'use client'

import { Clock, ChefHat, Flame, Zap } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

interface Recipe {
  id?: string
  name: string
  description: string
  prep_time_minutes: number
  difficulty: 'facil' | 'medio' | 'dificil'
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  uses_expiring?: boolean
  fit_score?: number
  ingredients?: { name: string; quantity: number; unit: string; available: boolean }[]
}

interface Props {
  recipe: Recipe
  onClick?: () => void
}

const DIFFICULTY_LABEL = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' }
const DIFFICULTY_COLOR = {
  facil: 'bg-green-100 text-green-700',
  medio: 'bg-yellow-100 text-yellow-700',
  dificil: 'bg-red-100 text-red-700',
}

export default function RecipeCard({ recipe, onClick }: Props) {
  const availableCount = recipe.ingredients?.filter(i => i.available).length ?? 0
  const totalCount = recipe.ingredients?.length ?? 0

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50 cursor-pointer hover:shadow-md transition-all active:scale-[0.98]"
    >
      {/* Badges superiores */}
      <div className="flex items-center gap-2 mb-3">
        {recipe.uses_expiring && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
            ⚡ Usa lo que vence
          </span>
        )}
        {recipe.fit_score && recipe.fit_score >= 80 && (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8F0EA] text-[#4A7C59]">
            ✓ Ideal para tu plan
          </span>
        )}
      </div>

      {/* Nombre y descripción */}
      <h3 className="font-semibold text-[#2C4A35] text-base leading-tight mb-1">{recipe.name}</h3>
      <p className="text-xs text-gray-500 mb-3 line-clamp-2">{recipe.description}</p>

      {/* Info rápida */}
      <div className="flex items-center gap-3 mb-3">
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Clock className="w-3.5 h-3.5" />
          {recipe.prep_time_minutes} min
        </div>
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Flame className="w-3.5 h-3.5 text-orange-400" />
          {recipe.calories} kcal
        </div>
        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${DIFFICULTY_COLOR[recipe.difficulty]}`}>
          {DIFFICULTY_LABEL[recipe.difficulty]}
        </span>
      </div>

      {/* Macros */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        {[
          { label: 'Prot.', value: recipe.protein_g, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Carbs', value: recipe.carbs_g, color: 'text-orange-500', bg: 'bg-orange-50' },
          { label: 'Grasas', value: recipe.fat_g, color: 'text-yellow-600', bg: 'bg-yellow-50' },
        ].map(({ label, value, color, bg }) => (
          <div key={label} className={`${bg} rounded-lg p-1.5 text-center`}>
            <p className={`text-xs font-bold ${color}`}>{Math.round(value)}g</p>
            <p className="text-[10px] text-gray-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Ingredientes disponibles */}
      {totalCount > 0 && (
        <div className="flex items-center gap-2">
          <div className="flex-1 bg-gray-100 rounded-full h-1.5">
            <div
              className="bg-[#4A7C59] h-1.5 rounded-full transition-all"
              style={{ width: `${(availableCount / totalCount) * 100}%` }}
            />
          </div>
          <span className="text-[10px] text-gray-500 whitespace-nowrap">
            {availableCount}/{totalCount} ingredientes
          </span>
        </div>
      )}
    </div>
  )
}
