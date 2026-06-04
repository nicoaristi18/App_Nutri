'use client'

import { useState } from 'react'
import { Plus, Camera, Pencil, SkipForward, CheckCircle2, Droplets } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import ImageUploader from '@/components/shared/ImageUploader'
import { toast } from 'sonner'

const MEALS = [
  { key: 'desayuno', label: 'Desayuno',  emoji: '☀️', time: '7:00 – 9:00' },
  { key: 'almuerzo', label: 'Almuerzo',  emoji: '🍽️', time: '12:00 – 14:00' },
  { key: 'merienda', label: 'Merienda',  emoji: '🫖', time: '16:00 – 18:00' },
  { key: 'cena',     label: 'Cena',      emoji: '🌙', time: '20:00 – 22:00' },
] as const

const EMOTIONS = [
  { key: 'muy_bien', emoji: '😄', label: 'Muy bien' },
  { key: 'bien',     emoji: '🙂', label: 'Bien'     },
  { key: 'neutral',  emoji: '😐', label: 'Neutral'  },
  { key: 'mal',      emoji: '😞', label: 'Mal'      },
  { key: 'muy_mal',  emoji: '😢', label: 'Muy mal'  },
]

interface DiaryEntry {
  id: string
  meal_type: string
  calories_estimated: number | null
  protein_g: number | null
  carbs_g: number | null
  fat_g: number | null
  custom_description: string | null
  emotional_state: string | null
  was_skipped: boolean
}

interface Props {
  initialEntries: DiaryEntry[]
  patientId: string
  targets: { calories: number; protein: number; carbs: number; fat: number; water: number }
}

export default function DiarioClient({ initialEntries, patientId, targets }: Props) {
  const [entries, setEntries] = useState<DiaryEntry[]>(initialEntries)
  const [activeSheet, setActiveSheet] = useState<string | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [waterGlasses, setWaterGlasses] = useState(0)

  // Form state
  const [description, setDescription] = useState('')
  const [emotion, setEmotion] = useState('')
  const [aiResult, setAiResult] = useState<any>(null)

  const entryByMeal = (mealType: string) => entries.find(e => e.meal_type === mealType)

  // Totales del día
  const totals = entries.filter(e => !e.was_skipped).reduce(
    (acc, e) => ({
      calories: acc.calories + (e.calories_estimated || 0),
      protein:  acc.protein  + (e.protein_g || 0),
      carbs:    acc.carbs    + (e.carbs_g || 0),
      fat:      acc.fat      + (e.fat_g || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  )

  async function handlePhotoCapture(base64: string, mediaType: string) {
    setAnalyzing(true)
    try {
      const res = await fetch('/api/ai/analizar-comida', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, imageType: mediaType }),
      })
      if (!res.ok) throw new Error()
      const data = await res.json()
      setAiResult(data)
      setDescription(data.description || '')
    } catch {
      toast.error('No pude analizar la foto. Ingresá los datos manualmente.')
    } finally {
      setAnalyzing(false)
    }
  }

  async function handleSave(mealType: string, skipped = false) {
    setSaving(true)
    try {
      const res = await fetch('/api/diario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          meal_type: mealType,
          description,
          calories: aiResult?.calories || null,
          protein_g: aiResult?.protein_g || null,
          carbs_g: aiResult?.carbs_g || null,
          fat_g: aiResult?.fat_g || null,
          emotional_state: emotion || null,
          was_skipped: skipped,
          ai_analysis: aiResult || null,
        }),
      })
      if (!res.ok) throw new Error()
      const { entry } = await res.json()
      setEntries(prev => [...prev.filter(e => e.meal_type !== mealType), entry])
      setActiveSheet(null)
      setDescription('')
      setEmotion('')
      setAiResult(null)
      toast.success(skipped ? 'Comida marcada como saltada' : 'Comida registrada')
    } catch {
      toast.error('Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="px-4 pt-6 pb-6 space-y-5">
      <h1 className="text-2xl font-bold text-[#2C4A35]">
        {new Date().toLocaleDateString('es-UY', { weekday: 'long', day: 'numeric', month: 'long' })}
      </h1>

      {/* Resumen de calorías */}
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-gray-500">Calorías del día</p>
            <p className="text-3xl font-bold text-[#2C4A35]">{Math.round(totals.calories)}</p>
          </div>
          <p className="text-sm text-gray-400 mb-1">/ {targets.calories} kcal</p>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className="bg-[#4A7C59] h-2 rounded-full transition-all"
            style={{ width: `${Math.min((totals.calories / targets.calories) * 100, 100)}%` }}
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: 'Prot.', val: totals.protein, target: targets.protein, color: 'bg-blue-500' },
            { label: 'Carbs', val: totals.carbs,   target: targets.carbs,   color: 'bg-orange-400' },
            { label: 'Grasas', val: totals.fat,    target: targets.fat,     color: 'bg-yellow-400' },
          ].map(({ label, val, target, color }) => (
            <div key={label}>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>{label}</span>
                <span>{Math.round(val)}g</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-1.5">
                <div className={`${color} h-1.5 rounded-full`} style={{ width: `${Math.min((val / target) * 100, 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Comidas del día */}
      <div className="space-y-3">
        <p className="text-sm font-semibold text-gray-700">Comidas</p>
        {MEALS.map(({ key, label, emoji, time }) => {
          const entry = entryByMeal(key)
          const registered = !!entry && !entry.was_skipped
          const skipped = !!entry && entry.was_skipped

          return (
            <div
              key={key}
              className={`rounded-2xl p-4 border transition-all ${
                registered ? 'bg-[#f0f7f1] border-[#4A7C59]' :
                skipped    ? 'bg-gray-50 border-gray-100 opacity-60' :
                             'bg-white border-gray-100 shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{emoji}</span>
                  <div>
                    <p className="text-sm font-semibold text-gray-800">{label}</p>
                    <p className="text-xs text-gray-400">{time}</p>
                  </div>
                </div>

                {registered ? (
                  <div className="text-right">
                    <div className="flex items-center gap-1 text-[#4A7C59]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span className="text-xs font-medium">Registrado</span>
                    </div>
                    {entry.calories_estimated && (
                      <p className="text-xs text-gray-500">{entry.calories_estimated} kcal</p>
                    )}
                  </div>
                ) : skipped ? (
                  <span className="text-xs text-gray-400 font-medium">Saltado</span>
                ) : (
                  <button
                    onClick={() => setActiveSheet(key)}
                    className="flex items-center gap-1.5 bg-[#4A7C59] text-white text-xs font-medium px-3 py-1.5 rounded-xl"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Registrar
                  </button>
                )}
              </div>

              {registered && entry.custom_description && (
                <p className="text-xs text-gray-600 mt-2 pl-11">{entry.custom_description}</p>
              )}
              {registered && entry.emotional_state && (
                <p className="text-xs text-gray-400 mt-1 pl-11">
                  {EMOTIONS.find(e => e.key === entry.emotional_state)?.emoji} {EMOTIONS.find(e => e.key === entry.emotional_state)?.label}
                </p>
              )}
            </div>
          )
        })}
      </div>

      {/* Agua */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Droplets className="w-5 h-5 text-blue-400" />
            <p className="text-sm font-semibold text-gray-800">Agua</p>
          </div>
          <p className="text-sm text-gray-500">{waterGlasses} / {targets.water} vasos</p>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {Array.from({ length: targets.water }).map((_, i) => (
            <button
              key={i}
              onClick={() => setWaterGlasses(i < waterGlasses ? i : i + 1)}
              className={`w-8 h-8 rounded-full text-base transition-all ${
                i < waterGlasses ? 'bg-blue-100 text-blue-500' : 'bg-gray-100 text-gray-300'
              }`}
            >
              💧
            </button>
          ))}
        </div>
      </div>

      {/* Sheet de registro */}
      {MEALS.map(({ key, label, emoji }) => (
        <Sheet key={key} open={activeSheet === key} onOpenChange={v => !v && setActiveSheet(null)}>
          <SheetContent side="bottom" className="rounded-t-3xl max-h-[90vh] overflow-y-auto pb-8">
            <SheetHeader className="mb-4">
              <SheetTitle>{emoji} Registrar {label}</SheetTitle>
            </SheetHeader>

            <div className="space-y-4">
              {/* Foto con IA */}
              <div>
                <Label className="text-xs text-gray-500 mb-2 block">FOTO CON ANÁLISIS DE IA</Label>
                <ImageUploader
                  onCapture={handlePhotoCapture}
                  loading={analyzing}
                  label="Fotografiar la comida"
                />
              </div>

              {/* Resultado de la IA */}
              {aiResult && (
                <div className="bg-[#f0f7f1] rounded-2xl p-3 space-y-1">
                  <p className="text-sm font-semibold text-[#2C4A35]">📊 IA detectó:</p>
                  <p className="text-sm text-gray-700">{aiResult.description}</p>
                  <div className="flex gap-3 text-xs text-gray-500 mt-1">
                    <span>🔥 {aiResult.calories} kcal</span>
                    <span>💪 {aiResult.protein_g}g prot</span>
                    <span>🌾 {aiResult.carbs_g}g carbs</span>
                  </div>
                </div>
              )}

              {/* Descripción manual */}
              <div>
                <Label className="text-xs text-gray-500 mb-2 block">DESCRIPCIÓN (OPCIONAL)</Label>
                <Input
                  placeholder="Ej: Ensalada de pollo con arroz"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>

              {/* Estado emocional */}
              <div>
                <Label className="text-xs text-gray-500 mb-2 block">¿CÓMO TE SENTÍS?</Label>
                <div className="flex gap-2 justify-between">
                  {EMOTIONS.map(({ key: eKey, emoji: eEmoji, label: eLabel }) => (
                    <button
                      key={eKey}
                      onClick={() => setEmotion(emotion === eKey ? '' : eKey)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-xl flex-1 transition-all ${
                        emotion === eKey ? 'bg-[#E8F0EA] ring-1 ring-[#4A7C59]' : 'bg-gray-50'
                      }`}
                    >
                      <span className="text-xl">{eEmoji}</span>
                      <span className="text-[9px] text-gray-500">{eLabel}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  className="flex-1 gap-2 text-gray-500"
                  onClick={() => handleSave(key, true)}
                  disabled={saving}
                >
                  <SkipForward className="w-4 h-4" />
                  Salté esta comida
                </Button>
                <Button
                  className="flex-1 bg-[#4A7C59] hover:bg-[#3d6b4a] text-white gap-2"
                  onClick={() => handleSave(key)}
                  disabled={saving}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Guardar
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      ))}
    </div>
  )
}
