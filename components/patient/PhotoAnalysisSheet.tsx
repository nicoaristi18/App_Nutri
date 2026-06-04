'use client'

import { useState } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Check, X, Plus, Loader2, ChevronDown } from 'lucide-react'
import { toast } from 'sonner'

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
  open: boolean
  onClose: () => void
  ingredients: DetectedIngredient[]
  onConfirm: (ingredients: DetectedIngredient[]) => Promise<void>
}

const CONFIDENCE_COLORS = {
  alta: 'bg-green-100 text-green-700',
  media: 'bg-yellow-100 text-yellow-700',
  baja: 'bg-red-100 text-red-700',
}

const CATEGORY_LABELS = {
  heladera: '🧊 Heladera',
  alacena: '🗄️ Alacena',
  freezer: '❄️ Freezer',
}

export default function PhotoAnalysisSheet({ open, onClose, ingredients: initial, onConfirm }: Props) {
  const [items, setItems] = useState<DetectedIngredient[]>(
    initial.map(i => ({ ...i, selected: i.confidence !== 'baja' }))
  )
  const [saving, setSaving] = useState(false)
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null)

  function toggle(idx: number) {
    setItems(prev => prev.map((item, i) => i === idx ? { ...item, selected: !item.selected } : item))
  }

  function updateField(idx: number, field: keyof DetectedIngredient, value: string | number) {
    setItems(prev => prev.map((item, i) => i === idx ? { ...item, [field]: value } : item))
  }

  async function handleConfirm() {
    const selected = items.filter(i => i.selected)
    if (selected.length === 0) {
      toast.error('Seleccioná al menos un ingrediente')
      return
    }
    setSaving(true)
    try {
      await onConfirm(selected)
      toast.success(`${selected.length} ingrediente${selected.length > 1 ? 's' : ''} agregado${selected.length > 1 ? 's' : ''} a tu heladera`)
      onClose()
    } catch {
      toast.error('Error al guardar los ingredientes')
    } finally {
      setSaving(false)
    }
  }

  const selectedCount = items.filter(i => i.selected).length

  return (
    <Sheet open={open} onOpenChange={v => !v && onClose()}>
      <SheetContent side="bottom" className="rounded-t-3xl max-h-[85vh] flex flex-col p-0">
        <SheetHeader className="px-5 pt-5 pb-3 border-b">
          <SheetTitle className="text-left">
            La IA detectó {items.length} ingredientes
          </SheetTitle>
          <p className="text-sm text-gray-500">
            Confirmá los que querés agregar. Podés editar cantidades.
          </p>
        </SheetHeader>

        {/* Lista scrolleable */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
          {items.map((item, idx) => (
            <div
              key={idx}
              className={`rounded-2xl border transition-all ${
                item.selected ? 'border-[#4A7C59] bg-[#f0f7f1]' : 'border-gray-100 bg-gray-50 opacity-60'
              }`}
            >
              {/* Fila principal */}
              <div className="flex items-center gap-3 p-3">
                <button
                  onClick={() => toggle(idx)}
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                    item.selected ? 'bg-[#4A7C59] border-[#4A7C59]' : 'border-gray-300'
                  }`}
                >
                  {item.selected && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                </button>

                <span className="text-xl">{item.emoji}</span>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                  <p className="text-xs text-gray-500">
                    {item.quantity} {item.unit} · {CATEGORY_LABELS[item.category]}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CONFIDENCE_COLORS[item.confidence]}`}>
                    {item.confidence}
                  </span>
                  <button
                    onClick={() => setExpandedIdx(expandedIdx === idx ? null : idx)}
                    className="text-gray-400"
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform ${expandedIdx === idx ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Panel expandido para editar */}
              {expandedIdx === idx && (
                <div className="px-3 pb-3 grid grid-cols-2 gap-2 border-t border-gray-100 pt-2">
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Cantidad</label>
                    <Input
                      type="number"
                      value={item.quantity}
                      onChange={e => updateField(idx, 'quantity', Number(e.target.value))}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Unidad</label>
                    <Input
                      value={item.unit}
                      onChange={e => updateField(idx, 'unit', e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Días para vencer</label>
                    <Input
                      type="number"
                      value={item.estimated_days}
                      onChange={e => updateField(idx, 'estimated_days', Number(e.target.value))}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-500 mb-1 block">Categoría</label>
                    <select
                      value={item.category}
                      onChange={e => updateField(idx, 'category', e.target.value)}
                      className="w-full h-8 text-sm border rounded-md px-2"
                    >
                      <option value="heladera">Heladera</option>
                      <option value="alacena">Alacena</option>
                      <option value="freezer">Freezer</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer con botones */}
        <div className="px-4 py-4 border-t bg-white space-y-2">
          <Button
            onClick={handleConfirm}
            disabled={saving || selectedCount === 0}
            className="w-full h-12 bg-[#4A7C59] hover:bg-[#3d6b4a] text-white text-base rounded-2xl"
          >
            {saving
              ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Guardando...</>
              : `Agregar ${selectedCount} ingrediente${selectedCount !== 1 ? 's' : ''}`
            }
          </Button>
          <Button variant="ghost" onClick={onClose} className="w-full text-gray-500">
            Cancelar
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
