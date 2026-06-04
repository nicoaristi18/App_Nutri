import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Users, TrendingUp, AlertCircle, Activity } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import InvitarPacienteButton from './InvitarPacienteButton'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: patients }, { data: recentDiary }] = await Promise.all([
    supabase
      .from('patients')
      .select('id, is_active, profiles(full_name, avatar_url), next_appointment')
      .eq('nutritionist_id', user.id)
      .eq('is_active', true)
      .order('next_appointment', { ascending: true }),
    supabase
      .from('diary_entries')
      .select('patient_id, logged_at, meal_type, calories_estimated, patients(profiles(full_name))')
      .in('patient_id', []) // se llena dinámicamente
      .gte('logged_at', new Date(Date.now() - 24 * 3600000).toISOString())
      .order('logged_at', { ascending: false })
      .limit(10),
  ])

  const totalPatients = patients?.length || 0

  return (
    <div className="max-w-5xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resumen</h1>
          <p className="text-sm text-gray-500 mt-1">
            {new Date().toLocaleDateString('es-UY', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <InvitarPacienteButton />
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E8F0EA] flex items-center justify-center">
                <Users className="w-5 h-5 text-[#4A7C59]" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{totalPatients}</p>
                <p className="text-xs text-gray-500">Pacientes activos</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">—</p>
                <p className="text-xs text-gray-500">Adherencia promedio</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">0</p>
                <p className="text-xs text-gray-500">Alertas pendientes</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pacientes */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Mis pacientes</CardTitle>
            <Link href="/pacientes" className="text-xs text-[#4A7C59] font-medium hover:underline">
              Ver todos →
            </Link>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          {!patients || patients.length === 0 ? (
            <div className="text-center py-8">
              <Activity className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-sm text-gray-500">Todavía no tenés pacientes.</p>
              <p className="text-xs text-gray-400 mt-1">Invitá a tu primera paciente con el botón de arriba.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {patients.slice(0, 5).map((patient: any) => (
                <Link key={patient.id} href={`/pacientes/${patient.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#E8F0EA] flex items-center justify-center">
                        <span className="text-[#4A7C59] font-semibold text-sm">
                          {patient.profiles?.full_name?.[0]?.toUpperCase() || '?'}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{patient.profiles?.full_name}</p>
                        {patient.next_appointment && (
                          <p className="text-xs text-gray-500">
                            Próxima consulta:{' '}
                            {new Date(patient.next_appointment).toLocaleDateString('es-UY', {
                              day: 'numeric', month: 'short'
                            })}
                          </p>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs border-[#4A7C59] text-[#4A7C59]">
                      Activa
                    </Badge>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
