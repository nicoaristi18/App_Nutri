'use client'

import { useState } from 'react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Loader2, Sparkles, MessageSquare, Calendar, BarChart3, User } from 'lucide-react'
import { toast } from 'sonner'
import Link from 'next/link'

const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MEALS = ['desayuno', 'almuerzo', 'merienda', 'cena']
const MEAL_ICONS: Record<string, string> = { desayuno: '☀️', almuerzo: '🍽️', merienda: '🫖', cena: '🌙' }
const EMOTION_EMOJI: Record<string, string> = {
  muy_bien: '😄', bien: '🙂', neutral: '😐', mal: '😞', muy_mal: '😢'
}
const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'Bajar peso', weight_gain: 'Subir peso',
  maintenance: 'Mantenimiento', muscle_gain: 'Masa muscular', health: 'Salud general'
}

interface Props {
  patient: any
  diary: any[]
  metrics: any[]
  plan: any
  nutritionistId: string
}

export default function PatientProfileClient({ patient, diary, metrics, plan, nutritionistId }: Props) {
  const [brief, setBrief] = useState<any>(null)
  const [generatingBrief, setGeneratingBrief] = useState(false)
  const [comment, setComment] = useState('')
  const [savingComment, setSavingComment] = useState(false)
  const [selectedEntry, setSelectedEntry] = useState<string | null>(null)

  // Calcular adherencia semanal
  const registeredMeals = diary.filter(e => !e.was_skipped).length
  const adherence = Math.round((registeredMeals / 28) * 100)

  const profile = patient.profiles as any

  async function generateBrief() {
    setGeneratingBrief(true)
    try {
      const res = await fetch('/api/ai/brief-consulta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patientId: patient.id }),
      })
      if (!res.ok) throw new Error()
      const { brief } = await res.json()
      setBrief(brief)
      toast.success('Brief generado')
    } catch {
      toast.error('Error al generar el brief')
    } finally {
      setGeneratingBrief(false)
    }
  }

  async function saveComment(entryId: string) {
    if (!comment.trim()) return
    setSavingComment(true)
    try {
      await fetch(`/api/diario/${entryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nutritionist_comment: comment }),
      })
      toast.success('Comentario guardado')
      setComment('')
      setSelectedEntry(null)
    } catch {
      toast.error('Error al guardar comentario')
    } finally {
      setSavingComment(false)
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header del paciente */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <Link href="/pacientes" className="text-sm text-[#4A7C59] hover:underline">
            ← Pacientes
          </Link>
          <div className="w-12 h-12 rounded-full bg-[#E8F0EA] flex items-center justify-center">
            <span className="text-[#4A7C59] font-bold text-lg">{profile?.full_name?.[0]?.toUpperCase()}</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{profile?.full_name}</h1>
            <div className="flex items-center gap-2 mt-1">
              {patient.goal && (
                <Badge variant="outline" className="text-xs">
                  {GOAL_LABELS[patient.goal] || patient.goal}
                </Badge>
              )}
              {patient.calorie_target && (
                <span className="text-xs text-gray-500">{patient.calorie_target} kcal/día</span>
              )}
            </div>
          </div>
        </div>
        <Button
          onClick={generateBrief}
          disabled={generatingBrief}
          className="bg-[#4A7C59] hover:bg-[#3d6b4a] text-white gap-2"
        >
          {generatingBrief
            ? <><Loader2 className="w-4 h-4 animate-spin" />Generando...</>
            : <><Sparkles className="w-4 h-4" />Brief pre-consulta</>
          }
        </Button>
      </div>

      {/* Brief IA */}
      {brief && (
        <Card className={`border-l-4 ${
          brief.overall_assessment === 'buena' ? 'border-l-green-500' :
          brief.overall_assessment === 'regular' ? 'border-l-yellow-500' : 'border-l-red-500'
        }`}>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#4A7C59]" />
              Brief pre-consulta — IA
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-gray-700">{brief.adherence_summary}</p>
            {brief.skipped_meals_pattern && (
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">PATRÓN DE SALTADOS</p>
                <p className="text-sm text-gray-600">{brief.skipped_meals_pattern}</p>
              </div>
            )}
            {brief.emotional_pattern && (
              <div>
                <p className="text-xs font-semibold text-gray-500 mb-1">PATRÓN EMOCIONAL</p>
                <p className="text-sm text-gray-600">{brief.emotional_pattern}</p>
              </div>
            )}
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">SUGERENCIAS</p>
              <ul className="space-y-1">
                {brief.suggested_adjustments?.map((s: string, i: number) => (
                  <li key={i} className="text-sm text-gray-700 flex gap-2">
                    <span className="text-[#4A7C59] font-bold">{i + 1}.</span> {s}
                  </li>
                ))}
              </ul>
            </div>
            {brief.flags?.length > 0 && (
              <div className="bg-red-50 rounded-xl p-3">
                <p className="text-xs font-semibold text-red-600 mb-1">ALERTAS</p>
                {brief.flags.map((f: string, i: number) => (
                  <p key={i} className="text-sm text-red-700">⚠️ {f}</p>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Métricas rápidas */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{adherence}%</p>
            <p className="text-xs text-gray-500">Adherencia 7 días</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{registeredMeals}</p>
            <p className="text-xs text-gray-500">Comidas registradas</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">
              {metrics[0]?.weight_kg ? `${metrics[0].weight_kg}kg` : '—'}
            </p>
            <p className="text-xs text-gray-500">Último peso</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="diario">
        <TabsList className="bg-white border w-full justify-start h-10">
          <TabsTrigger value="diario" className="gap-2 data-[state=active]:bg-[#4A7C59] data-[state=active]:text-white">
            <MessageSquare className="w-3.5 h-3.5" /> Diario
          </TabsTrigger>
          <TabsTrigger value="plan" className="gap-2 data-[state=active]:bg-[#4A7C59] data-[state=active]:text-white">
            <Calendar className="w-3.5 h-3.5" /> Plan
          </TabsTrigger>
          <TabsTrigger value="perfil" className="gap-2 data-[state=active]:bg-[#4A7C59] data-[state=active]:text-white">
            <User className="w-3.5 h-3.5" /> Perfil
          </TabsTrigger>
        </TabsList>

        {/* Tab Diario */}
        <TabsContent value="diario" className="space-y-3 mt-4">
          {diary.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-8">Sin registros esta semana</p>
          ) : (
            diary.map((entry: any) => (
              <Card key={entry.id} className={`border-0 shadow-sm ${entry.was_skipped ? 'opacity-50' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span>{MEAL_ICONS[entry.meal_type] || '🍴'}</span>
                      <div>
                        <p className="text-sm font-medium text-gray-900 capitalize">{entry.meal_type}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(entry.logged_at).toLocaleDateString('es-UY', { weekday: 'short', day: 'numeric', month: 'short' })}
                          {entry.emotional_state && ` · ${EMOTION_EMOJI[entry.emotional_state]}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      {entry.was_skipped
                        ? <Badge variant="outline" className="text-xs text-gray-400">Saltada</Badge>
                        : entry.calories_estimated && <span className="text-xs text-gray-500">{entry.calories_estimated} kcal</span>
                      }
                    </div>
                  </div>

                  {entry.custom_description && (
                    <p className="text-sm text-gray-600 mt-2 ml-7">{entry.custom_description}</p>
                  )}

                  {entry.nutritionist_comment && (
                    <div className="mt-2 ml-7 bg-[#E8F0EA] rounded-lg px-3 py-2">
                      <p className="text-xs font-semibold text-[#4A7C59]">Tu comentario:</p>
                      <p className="text-sm text-gray-700">{entry.nutritionist_comment}</p>
                    </div>
                  )}

                  {selectedEntry === entry.id ? (
                    <div className="mt-3 ml-7 flex gap-2">
                      <Input
                        placeholder="Escribí un comentario..."
                        value={comment}
                        onChange={e => setComment(e.target.value)}
                        className="text-sm h-8"
                        onKeyDown={e => e.key === 'Enter' && saveComment(entry.id)}
                      />
                      <Button size="sm" disabled={savingComment} onClick={() => saveComment(entry.id)}
                        className="bg-[#4A7C59] text-white h-8">
                        {savingComment ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Guardar'}
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8" onClick={() => setSelectedEntry(null)}>✕</Button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setSelectedEntry(entry.id)}
                      className="text-xs text-[#4A7C59] hover:underline mt-2 ml-7 block"
                    >
                      + Agregar comentario
                    </button>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Tab Plan */}
        <TabsContent value="plan" className="mt-4">
          <PlanEditor plan={plan} patientId={patient.id} nutritionistId={nutritionistId} />
        </TabsContent>

        {/* Tab Perfil */}
        <TabsContent value="perfil" className="mt-4">
          <Card className="border-0 shadow-sm">
            <CardContent className="p-5 space-y-3">
              {[
                { label: 'Nombre', value: profile?.full_name },
                { label: 'Teléfono', value: profile?.phone || '—' },
                { label: 'Objetivo', value: patient.goal ? GOAL_LABELS[patient.goal] : '—' },
                { label: 'Meta calórica', value: patient.calorie_target ? `${patient.calorie_target} kcal/día` : '—' },
                { label: 'Proteínas', value: patient.protein_target_g ? `${patient.protein_target_g}g/día` : '—' },
                { label: 'Agua', value: `${patient.water_target_glasses || 8} vasos/día` },
                { label: 'Restricciones', value: patient.restrictions?.join(', ') || 'Ninguna' },
                { label: 'Alergias', value: patient.allergies?.join(', ') || 'Ninguna' },
                { label: 'Próxima consulta', value: patient.next_appointment
                    ? new Date(patient.next_appointment).toLocaleDateString('es-UY', { day: 'numeric', month: 'long', year: 'numeric' })
                    : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-500">{label}</span>
                  <span className="text-sm font-medium text-gray-800">{value}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}

// ─── Editor de plan semanal ──────────────────────────────────────────────────

function PlanEditor({ plan, patientId, nutritionistId }: { plan: any; patientId: string; nutritionistId: string }) {
  const [selectedDay, setSelectedDay] = useState(0)
  const [meals, setMeals] = useState<any[]>(plan?.plan_meals || [])
  const [editing, setEditing] = useState<string | null>(null) // "day-mealtype"
  const [description, setDescription] = useState('')
  const [calories, setCalories] = useState('')
  const [saving, setSaving] = useState(false)

  async function saveMeal(dayOfWeek: number, mealType: string) {
    setSaving(true)
    try {
      let planId = plan?.id

      // Crear plan si no existe
      if (!planId) {
        const monday = new Date()
        monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
        const res = await fetch('/api/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ patientId, weekStart: monday.toISOString().split('T')[0] }),
        })
        const { plan: newPlan } = await res.json()
        planId = newPlan.id
      }

      const res = await fetch('/api/plan/comidas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan_id: planId,
          day_of_week: dayOfWeek,
          meal_type: mealType,
          custom_description: description,
          calories_estimated: calories ? parseInt(calories) : null,
        }),
      })
      const { meal } = await res.json()

      setMeals(prev => [
        ...prev.filter(m => !(m.day_of_week === dayOfWeek && m.meal_type === mealType)),
        meal,
      ])
      setEditing(null)
      setDescription('')
      setCalories('')
      toast.success('Comida guardada')
    } catch {
      toast.error('Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const mealsForDay = meals.filter(m => m.day_of_week === selectedDay)

  return (
    <div className="space-y-4">
      {/* Selector de días */}
      <div className="grid grid-cols-7 gap-1">
        {DAYS.map((day, i) => (
          <button
            key={i}
            onClick={() => setSelectedDay(i)}
            className={`py-2 rounded-xl text-xs font-medium transition-all ${
              selectedDay === i ? 'bg-[#4A7C59] text-white' : 'bg-white text-gray-500 border hover:border-[#4A7C59]'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      {/* Comidas del día */}
      <div className="space-y-3">
        {MEALS.map(mealType => {
          const meal = mealsForDay.find(m => m.meal_type === mealType)
          const key = `${selectedDay}-${mealType}`
          const isEditing = editing === key

          return (
            <Card key={mealType} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span>{MEAL_ICONS[mealType]}</span>
                    <span className="text-sm font-semibold text-gray-800 capitalize">{mealType}</span>
                    {meal?.calories_estimated && (
                      <span className="text-xs text-gray-400">{meal.calories_estimated} kcal</span>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setEditing(isEditing ? null : key)
                      setDescription(meal?.custom_description || '')
                      setCalories(meal?.calories_estimated?.toString() || '')
                    }}
                    className="text-xs text-[#4A7C59] hover:underline"
                  >
                    {meal ? 'Editar' : '+ Agregar'}
                  </button>
                </div>

                {meal && !isEditing && (
                  <p className="text-sm text-gray-600 ml-7">{meal.custom_description}</p>
                )}

                {isEditing && (
                  <div className="ml-7 space-y-2 mt-2">
                    <Input
                      placeholder="Descripción (ej: Ensalada de pollo con arroz)"
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      className="text-sm"
                    />
                    <Input
                      type="number"
                      placeholder="Calorías estimadas"
                      value={calories}
                      onChange={e => setCalories(e.target.value)}
                      className="text-sm"
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="bg-[#4A7C59] text-white"
                        disabled={saving || !description}
                        onClick={() => saveMeal(selectedDay, mealType)}
                      >
                        {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Guardar'}
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

