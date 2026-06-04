'use client'

import { useState } from 'react'
import { Trash2, Pencil, Check, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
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

interface Props {
  item: FridgeItem
  onDelete: (id: string) => void
  onUpdate: (id: string, data: Partial<FridgeItem>) => void
}

function getDaysLeft(expiresAt: string | null): number | null {
  if (!expiresAt) return null
  return Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86400000)
}

function getStatusStyle(days: number | null) {
  if (days === null) return { bg: 'bg-gray-50', badge: 'bg-gray-100 text-gray-500', label: '' }
  if (days < 0)  return { bg: 'bg-red-50',    badge: 'bg-red-100 text-red-600',    label: 'Vencido'   }
  if (days <= 2) return { bg: 'bg-amber-50',  badge: 'bg-amber-100 text-amber-700', label: `${days}d`  }
  if (days <= 5) return { bg: 'bg-yellow-50', badge: 'bg-yellow-100 text-yellow-700', label: `${days}d` }
  return           { bg: 'bg-white',          badge: 'bg-green-100 text-green-700', label: `${days}d`  }
}

export default function IngredientCard({ item, onDelete, onUpdate }: Props) {
  const [editing, setEditing] = useState(false)
  const [qty, setQty] = useState(String(item.quantity ?? 1))
  const [deleting, setDeleting] = useState(false)

  const daysLeft = getDaysLeft(item.expires_at)
  const { bg, badge, label } = getStatusStyle(daysLeft)

  async function handleDelete() {
    setDeleting(true)
    try {
      const res = await fetch(`/api/heladera/${item.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      onDelete(item.id)
    } catch {
      toast.error('Error al eliminar')
      setDeleting(false)
    }
  }

  async function handleUpdateQty() {
    const newQty = parseFloat(qty)
    if (isNaN(newQty) || newQty <= 0) { setEditing(false); return }
    try {
      const res = await fetch(`/api/heladera/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, quantity: newQty }),
      })
      if (!res.ok) throw new Error()
      const { item: updated } = await res.json()
      onUpdate(item.id, updated)
      setEditing(false)
    } catch {
      toast.error('Error al actualizar')
    }
  }

  return (
    <div className={`rounded-2xl p-3 ${bg} border border-gray-100 relative`}>
      {/* Badge de estado */}
      {label && (
        <span className={`absolute top-2 right-2 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${badge}`}>
          {label}
        </span>
      )}

      {/* Emoji */}
      <div className="text-3xl mb-2">{item.emoji || '🥗'}</div>

      {/* Nombre */}
      <p className="text-xs font-semibold text-gray-800 leading-tight mb-1 pr-8">{item.name}</p>

      {/* Cantidad editable */}
      <div className="flex items-center gap-1">
        {editing ? (
          <>
            <Input
              type="number"
              value={qty}
              onChange={e => setQty(e.target.value)}
              className="h-6 text-xs w-16 px-1"
              autoFocus
              onKeyDown={e => e.key === 'Enter' && handleUpdateQty()}
            />
            <span className="text-xs text-gray-500">{item.unit}</span>
            <button onClick={handleUpdateQty} className="text-green-600"><Check className="w-3.5 h-3.5" /></button>
            <button onClick={() => setEditing(false)} className="text-gray-400"><X className="w-3.5 h-3.5" /></button>
          </>
        ) : (
          <button
            onClick={() => setEditing(true)}
            className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
          >
            {item.quantity} {item.unit}
            <Pencil className="w-2.5 h-2.5" />
          </button>
        )}
      </div>

      {/* Eliminar */}
      <button
        onClick={handleDelete}
        disabled={deleting}
        className="absolute bottom-2 right-2 text-gray-300 hover:text-red-400 transition-colors"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
