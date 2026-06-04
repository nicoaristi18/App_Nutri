'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { UserPlus, Copy, Check, Loader2, X } from 'lucide-react'
import { toast } from 'sonner'

export default function InvitarPacienteButton() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [inviteUrl, setInviteUrl] = useState('')
  const [copied, setCopied] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const res = await fetch('/api/invitaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, patientName: name }),
    })

    if (!res.ok) {
      toast.error('Error al crear la invitación')
      setLoading(false)
      return
    }

    const { inviteUrl } = await res.json()
    setInviteUrl(inviteUrl)
    setLoading(false)
  }

  async function copyLink() {
    await navigator.clipboard.writeText(inviteUrl)
    setCopied(true)
    toast.success('Link copiado')
    setTimeout(() => setCopied(false), 2000)
  }

  function reset() {
    setOpen(false)
    setName('')
    setEmail('')
    setInviteUrl('')
    setCopied(false)
  }

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="bg-[#4A7C59] hover:bg-[#3d6b4a] text-white gap-2"
      >
        <UserPlus className="w-4 h-4" />
        Invitar paciente
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <Card className="w-full max-w-sm mx-4 border-0 shadow-2xl">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Invitar paciente</CardTitle>
                <button onClick={reset} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {!inviteUrl ? (
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Nombre del paciente</Label>
                    <Input
                      placeholder="Sofía García"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      placeholder="sofia@email.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    className="w-full bg-[#4A7C59] hover:bg-[#3d6b4a] text-white"
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    {loading ? 'Generando link...' : 'Generar link de invitación'}
                  </Button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="bg-green-50 rounded-xl p-4 text-center">
                    <p className="text-sm font-medium text-green-800 mb-1">Link generado</p>
                    <p className="text-xs text-green-600">Válido por 7 días</p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3 break-all">
                    <p className="text-xs text-gray-600 font-mono">{inviteUrl}</p>
                  </div>
                  <Button
                    onClick={copyLink}
                    className="w-full gap-2"
                    variant="outline"
                  >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copiado' : 'Copiar link'}
                  </Button>
                  <p className="text-xs text-gray-500 text-center">
                    Enviá este link a {name} por WhatsApp o email
                  </p>
                  <Button variant="ghost" className="w-full text-sm" onClick={reset}>
                    Cerrar
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}
