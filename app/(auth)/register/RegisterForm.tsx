'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, AlertCircle } from 'lucide-react'

export default function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F0E8] p-4">
        <div className="w-full max-w-sm text-center">
          <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#2C4A35] mb-2">Link inválido</h2>
          <p className="text-[#6B7280] text-sm mb-4">
            Necesitás un link de invitación de tu nutricionista para registrarte.
          </p>
          <Link href="/login" className="text-[#4A7C59] font-medium hover:underline text-sm">
            Volver al login
          </Link>
        </div>
      </div>
    )
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const validationRes = await fetch('/api/invitaciones/validar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })

    if (!validationRes.ok) {
      toast.error('El link de invitación es inválido o expiró')
      setLoading(false)
      return
    }

    const { invitation } = await validationRes.json()

    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({
      email: invitation.email || email,
      password,
      options: {
        data: { full_name: invitation.patient_name || fullName, invitation_token: token },
      },
    })

    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }

    await fetch('/api/invitaciones/usar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, userId: data.user?.id }),
    })

    toast.success('¡Cuenta creada! Ya podés ingresar.')
    router.push('/home')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5F0E8] p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#4A7C59] mb-3">
            <span className="text-white text-2xl font-bold font-serif">N</span>
          </div>
          <h1 className="text-2xl font-bold text-[#2C4A35] font-serif">NutriApp</h1>
          <p className="text-sm text-[#6B7280] mt-1">Creá tu cuenta de paciente</p>
        </div>

        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl text-[#2C4A35]">Registrarse</CardTitle>
            <CardDescription>Completá tus datos para empezar</CardDescription>
          </CardHeader>

          <form onSubmit={handleRegister}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre completo</Label>
                <Input
                  id="name"
                  placeholder="Tu nombre"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  minLength={8}
                  required
                  autoComplete="new-password"
                />
              </div>
            </CardContent>

            <CardFooter className="flex-col gap-3">
              <Button
                type="submit"
                className="w-full bg-[#4A7C59] hover:bg-[#3d6b4a] text-white"
                disabled={loading}
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {loading ? 'Creando cuenta...' : 'Crear cuenta'}
              </Button>
              <Link href="/login" className="text-sm text-[#6B7280] hover:text-[#4A7C59]">
                Ya tengo cuenta → Ingresar
              </Link>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  )
}
