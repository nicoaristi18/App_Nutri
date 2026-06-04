'use client'

import { useState } from 'react'
import { Calendar, ChefHat } from 'lucide-react'
import Link from 'next/link'

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MEALS_ORDER = ['desayuno', 'almuerzo', 'merienda', 'cena']
const MEAL_ICONS: Record<string, string> = {
  desayuno: '☀️', almuerzo: '🍽️', merienda: '🫖', cena: '🌙'
}

interface PlanMeal {
  id: string
  day_of_week: number
  meal_type: string
  custom_description: string | null
  calories_estimated: number | null
  notes: string | null
}

interface Plan {
  id: string
  week_start: string
  notes: string | null
  plan_meals: PlanMeal[]
}

interface Props {
  plan: Plan | null
  weekStart: string
}

export default function PlanClient({ plan, weekStart }: Props) {
  const today = new Date()
  const todayDayOfWeek = (today.getDay() + 6) % 7 // 0=lunes
  const [selectedDay, setSelectedDay] = useState(todayDayOfWeek)

  const mealsForDay = plan?.plan_meals?.filter(m => m.day_of_week === selectedDay) || []

  // Generar fechas de la semana
  const monday = new Date(weekStart)
  const weekDates = DAYS.map((_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })

  if (!plan) {
    return (
      <div className="px-4 pt-6 pb-6">
        <h1 className="text-2xl font-bold text-[#2C4A35] mb-6">Mi plan semanal</h1>
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Calendar className="w-16 h-16 text-gray-200" />
          <p className="text-gray-500 text-sm text-center font-medium">
            Todavía no tenés un plan asignado
          </p>
          <p className="text-gray-400 text-xs text-center">
            Agustina te va a asignar tu plan personalizado en tu próxima consulta
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="pt-6 pb-6">
      <div className="px-4 mb-5">
        <h1 className="text-2xl font-bold text-[#2C4A35]">Mi plan semanal</h1>
        {plan.notes && (
          <p className="text-sm text-gray-500 mt-1">{plan.notes}</p>
        )}
      </div>

      {/* Selector de días */}
      <div className="px-4 mb-5">
        <div className="grid grid-cols-7 gap-1">
          {DAYS.map((day, i) => {
            const date = weekDates[i]
            const isToday = i === todayDayOfWeek
            const isSelected = i === selectedDay
            const hasMeals = plan.plan_meals?.some(m => m.day_of_week === i)

            return (
              <button
                key={i}
                onClick={() => setSelectedDay(i)}
                className={`flex flex-col items-center py-2 px-1 rounded-xl transition-all ${
                  isSelected
                    ? 'bg-[#4A7C59] text-white'
                    : isToday
                    ? 'bg-[#E8F0EA] text-[#4A7C59]'
                    : 'text-gray-500'
                }`}
              >
                <span className="text-[10px] font-medium">{day}</span>
                <span className={`text-sm font-bold ${isSelected ? 'text-white' : ''}`}>
                  {date.getDate()}
                </span>
                {hasMeals && (
                  <div className={`w-1 h-1 rounded-full mt-0.5 ${isSelected ? 'bg-white' : 'bg-[#4A7C59]'}`} />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Comidas del día */}
      <div className="px-4 space-y-3">
        <p className="text-sm font-semibold text-gray-700">
          {DAYS[selectedDay]} {weekDates[selectedDay].getDate()}
        </p>

        {mealsForDay.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-gray-400 text-sm">Sin comidas planificadas para este día</p>
          </div>
        ) : (
          MEALS_ORDER
            .filter(mealType => mealsForDay.some(m => m.meal_type === mealType))
            .map(mealType => {
              const meal = mealsForDay.find(m => m.meal_type === mealType)!
              return (
                <div key={meal.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-50">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{MEAL_ICONS[mealType]}</span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-sm font-semibold text-gray-800 capitalize">{mealType}</p>
                        {meal.calories_estimated && (
                          <span className="text-xs text-gray-400">{meal.calories_estimated} kcal</span>
                        )}
                      </div>
                      {meal.custom_description && (
                        <p className="text-sm text-gray-600">{meal.custom_description}</p>
                      )}
                      {meal.notes && (
                        <p className="text-xs text-[#4A7C59] mt-1 italic">{meal.notes}</p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
        )}

        {/* CTA para ir al diario */}
        {selectedDay === todayDayOfWeek && mealsForDay.length > 0 && (
          <Link href="/diario">
            <div className="bg-[#E8F0EA] rounded-2xl p-4 text-center mt-2">
              <p className="text-sm font-medium text-[#4A7C59]">
                ¿Ya comiste? → Registralo en tu diario
              </p>
            </div>
          </Link>
        )}
      </div>
    </div>
  )
}
