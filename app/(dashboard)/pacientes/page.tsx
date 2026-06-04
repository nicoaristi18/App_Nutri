import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { UserPlus, Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export default async function PacientesPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Obtener pacientes con su última entrada del diario
  const { data: patients } = await supabase
    .from('patients')
    .select('id, is_active, goal, next_appointment, calorie_target, profiles(full_name, avatar_url, phone)')
    .eq('nutritionist_id', user.id)
    .order('is_active', { ascending: false })

  // Para cada paciente, obtener adherencia de la semana
  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 7)

  const patientIds = (patients || []).map(p => p.id)
  const { data: diaryEntries } = patientIds.length > 0
    ? await supabase
        .from('diary_entries')
        .select('patient_id, was_skipped, logged_at')
        .in('patient_id', patientIds)
        .gte('logged_at', weekStart.toISOString())
    : { data: [] }

  const adherenceByPatient = (patients || []).reduce((acc, p) => {
    const entries = (diaryEntries || []).filter(e => e.patient_id === p.id)
    const registered = entries.filter(e => !e.was_skipped).length
    const total = 28 // 4 comidas × 7 días
    acc[p.id] = total > 0 ? Math.round((registered / total) * 100) : null
    return acc
  }, {} as Record<string, number | null>)

  const GOAL_LABELS: Record<string, string> = {
    weight_loss: 'Bajar peso', weight_gain: 'Subir peso',
    maintenance: 'Mantenimiento', muscle_gain: 'Masa muscular', health: 'Salud'
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pacientes</h1>
          <p className="text-sm text-gray-500 mt-1">{patients?.length || 0} pacientes activos</p>
        </div>
        <Link href="/dashboard">
          <div className="flex items-center gap-2 bg-[#4A7C59] text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-[#3d6b4a] transition-colors">
            <UserPlus className="w-4 h-4" />
            Invitar paciente
          </div>
        </Link>
      </div>

      {/* Tabla de pacientes */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {!patients || patients.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-sm">No tenés pacientes aún.</p>
            <p className="text-gray-400 text-xs mt-1">Invitá a tu primera paciente desde el resumen.</p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left text-xs font-semibold text-gray-500 px-6 py-4">PACIENTE</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-4 py-4">OBJETIVO</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-4 py-4">ADHERENCIA</th>
                <th className="text-left text-xs font-semibold text-gray-500 px-4 py-4">PRÓX. CONSULTA</th>
                <th className="px-4 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {patients.map((patient: any) => {
                const adherence = adherenceByPatient[patient.id]
                const adherenceColor =
                  adherence === null ? 'bg-gray-100' :
                  adherence >= 75 ? 'bg-green-500' :
                  adherence >= 50 ? 'bg-yellow-400' : 'bg-red-400'

                return (
                  <tr key={patient.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#E8F0EA] flex items-center justify-center flex-shrink-0">
                          <span className="text-[#4A7C59] font-semibold text-sm">
                            {patient.profiles?.full_name?.[0]?.toUpperCase() || '?'}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{patient.profiles?.full_name}</p>
                          <p className="text-xs text-gray-500">{patient.profiles?.phone || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs text-gray-600">
                        {patient.goal ? GOAL_LABELS[patient.goal] || patient.goal : '—'}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-gray-100 rounded-full h-1.5">
                          <div
                            className={`${adherenceColor} h-1.5 rounded-full transition-all`}
                            style={{ width: `${adherence ?? 0}%` }}
                          />
                        </div>
                        <span className="text-xs text-gray-500">
                          {adherence !== null ? `${adherence}%` : 'Sin datos'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-xs text-gray-600">
                        {patient.next_appointment
                          ? new Date(patient.next_appointment).toLocaleDateString('es-UY', { day: 'numeric', month: 'short' })
                          : '—'}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <Link href={`/pacientes/${patient.id}`}>
                        <span className="text-xs text-[#4A7C59] font-medium hover:underline">Ver perfil →</span>
                      </Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
