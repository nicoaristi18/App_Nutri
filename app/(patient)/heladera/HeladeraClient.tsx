'use client'

import { useState } from 'react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AlertTriangle, Plus, ScanLine } from 'lucide-react'
import ImageUploader from '@/components/shared/ImageUploader'
import PhotoAnalysisSheet from '@/components/patient/PhotoAnalysisSheet'
import IngredientCard from '@/components/patient/IngredientCard'
import { toast } from 'sonner'

interface FridgeItem {
  id: string
  name: string
  emoji: string | null
  quantity: number | null
  unit: string | null
  category: 'heladera' | 'alacena' | 'freezer'
  expires_at: string | null
  ai_confidence: string | null
}

interface DetectedIngredient {
  name: string
  quantity: number
  unit: string
  category: 'heladera' | 'alacena' | 'freezer'
  estimated_days: number
  emoji: string
  confidence: 'alta' | 'media' | 'baja'
  selected: boolean
}

interface Props {
  initialItems: FridgeItem[]
}

const CATEGORIES = [
  { key: 'todos',    label: 'Todos'    },
  { key: 'heladera', label: '🧊 Heladera' },
  { key: 'alacena',  label: '🗄️ Alacena'  },
  { key: 'freezer',  label: '❄️ Freezer'  },
] as const

export default function HeladeraClient({ initialItems }: Props) {
  const [items, setItems] = useState<FridgeItem[]>(initialItems)
  const [category, setCategory] = useState<string>('todos')
  const [analyzing, setAnalyzing] = useState(false)
  const [detected, setDetected] = useState<DetectedIngredient[]>([])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [source, setSource] = useState<'ticket' | 'heladera_foto'>('ticket')

  // Calcular vencimientos próximos
  const expiringSoon = items.filter(i => {
    if (!i.expires_at) return false
    const days = Math.ceil((new Date(i.expires_at).getTime() - Date.now()) / 86400000)
    return days >= 0 && days <= 2
  })

  // Filtrar por categoría
  const filtered = category === 'todos'
    ? items
    : items.filter(i => i.category === category)

  async function handleCapture(base64: string, mediaType: string) {
    setAnalyzing(true)
    try {
      const res = await fetch('/api/ai/analizar-foto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, imageType: mediaType, source }),
      })
      if (!res.ok) throw new Error()
      const { ingredients } = await res.json()
      if (!ingredients?.length) {
        toast.error('No detecté ingredientes. Probá con otra foto más clara.')
        return
      }
      setDetected(ingredients)
      setSheetOpen(true)
    } catch {
      toast.error('Error al analizar la imagen. Intentá de nuevo.')
    } finally {
      setAnalyzing(false)
    }
  }

  async function handleConfirm(confirmedItems: DetectedIngredient[]) {
    const res = await fetch('/api/heladera', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: confirmedItems.map(i => ({ ...i, source })),
      }),
    })
    if (!res.ok) throw new Error('Error al guardar')
    const { items: newItems } = await res.json()
    setItems(prev => [...newItems, ...prev])
  }

  function handleDelete(id: string) {
    setItems(prev => prev.filter(i => i.id !== id))
  }

  function handleUpdate(id: string, data: Partial<FridgeItem>) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, ...data } : i))
  }

  return (
    <div className="flex flex-col min-h-full">
      {/* Header */}
      <div className="px-4 pt-6 pb-4 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-[#2C4A35]">Mi heladera</h1>
          <span className="text-sm text-gray-500">{items.length} items</span>
        </div>

        {/* Alerta de vencimientos */}
        {expiringSoon.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-800">
                {expiringSoon.length} ingrediente{expiringSoon.length > 1 ? 's' : ''} por vencer
              </p>
              <p className="text-xs text-amber-700 mt-0.5">
                {expiringSoon.map(i => i.name).join(', ')}
              </p>
            </div>
          </div>
        )}

        {/* Botones de agregar */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">Agregar ingredientes</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setSource('ticket')}
              className={`py-2 px-3 rounded-xl text-sm font-medium border transition-all ${
                source === 'ticket'
                  ? 'bg-[#4A7C59] text-white border-[#4A7C59]'
                  : 'bg-white text-gray-600 border-gray-200'
              }`}
            >
              🧾 Ticket del super
            </button>
            <button
              onClick={() => setSource('heladera_foto')}
              className={`py-2 px-3 rounded-xl text-sm font-medium border transition-all ${
                source === 'heladera_foto'
                  ? 'bg-[#4A7C59] text-white border-[#4A7C59]'
                  : 'bg-white text-gray-600 border-gray-200'
              }`}
            >
              📸 Foto heladera
            </button>
          </div>
          <ImageUploader
            onCapture={handleCapture}
            loading={analyzing}
            label={source === 'ticket' ? 'Fotografiar ticket' : 'Fotografiar heladera'}
          />
        </div>
      </div>

      {/* Tabs de categoría */}
      <div className="px-4 mb-3 overflow-x-auto">
        <Tabs value={category} onValueChange={setCategory}>
          <TabsList className="bg-white border w-full justify-start h-9 gap-1 p-1">
            {CATEGORIES.map(c => (
              <TabsTrigger
                key={c.key}
                value={c.key}
                className="text-xs data-[state=active]:bg-[#4A7C59] data-[state=active]:text-white rounded-lg"
              >
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Grid de ingredientes */}
      <div className="px-4 flex-1">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="text-5xl">🫙</div>
            <p className="text-gray-500 text-sm text-center">
              {category === 'todos'
                ? 'Tu heladera está vacía.\nAgregá ingredientes con una foto.'
                : `No hay nada en ${category}.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-6">
            {filtered.map(item => (
              <IngredientCard
                key={item.id}
                item={item}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
              />
            ))}
          </div>
        )}
      </div>

      {/* Sheet de confirmación */}
      {sheetOpen && (
        <PhotoAnalysisSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          ingredients={detected}
          onConfirm={handleConfirm}
        />
      )}
    </div>
  )
}
