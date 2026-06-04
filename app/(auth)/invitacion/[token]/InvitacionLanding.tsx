'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { CheckCircle2, Leaf, ChefHat, BarChart3 } from 'lucide-react'

interface Props {
  token: string
  patientName: string
  email: string
}

export default function InvitacionLanding({ token, patientName, email }: Props) {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-[#F5F0E8] flex flex-col items-center justify-center p-4">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#4A7C59] mb-4">
          <span className="text-white text-3xl font-bold font-serif">N</span>
        </div>
        <h1 className="text-3xl font-bold text-[#2C4A35] font-serif">NutriApp</h1>
        <p className="text-[#6B7280] mt-1">por Agustina Villegas · Nutricionista</p>
      </div>

      {/* Bienvenida personalizada */}
      <Card className="w-full max-w-sm border-0 shadow-lg mb-6">
        <CardHeader className="pb-2 text-center">
          <div className="flex justify-center mb-2">
            <CheckCircle2 className="w-10 h-10 text-[#4A7C59]" />
          </div>
          <h2 className="text-xl font-bold text-[#2C4A35]">
            ¡Hola, {patientName}!
          </h2>
          <p className="text-sm text-[#6B7280]">
            Tu nutricionista Agustina te invitó a usar NutriApp.
          </p>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-3 mb-6">
            {[
              { icon: Leaf, text: 'Seguí tu plan nutricional personalizado' },
              { icon: ChefHat, text: 'Recetas adaptadas a lo que tenés en casa' },
              { icon: BarChart3, text: 'Registrá tus comidas fácilmente con fotos' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#E8F0EA] flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-[#4A7C59]" />
                </div>
                <p className="text-sm text-[#374151]">{text}</p>
              </div>
            ))}
          </div>

          <Button
            className="w-full bg-[#4A7C59] hover:bg-[#3d6b4a] text-white h-12 text-base"
            onClick={() => router.push(`/register?token=${token}`)}
          >
            Crear mi cuenta
          </Button>

          <p className="text-xs text-center text-[#9CA3AF] mt-3">
            Se usará el email: {email}
          </p>
        </CardContent>
      </Card>

      <p className="text-xs text-[#9CA3AF] text-center">
        Este link es personal y expira en 7 días.
      </p>
    </div>
  )
}
