import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AlertTriangle, TrendingDown, Clock } from 'lucide-react'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'

export default async function AlertasPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const weekStart = new Date()
  weekStart.setDate(weekStart.getDate() - 7)

  const { data: patients } = await supabase
    .from('patients')
    .select('id, next_appointment, profiles(full_name)')
    .eq('nutritionist_id', user.id)
    .eq('is_active', true)

  const patientIds = (patients || []).map(p => p.id)

  const { data: diary } = patientIds.length > 0
    ? await supabase
        .from('diary_entries')
        .select('patient_id, was_skipped, logged_at')
        .in('patient_id', patientIds)
        .gte('logged_at', weekStart.toISOString())
    : { data: [] }

  // Calcular alertas por paciente
  type Alert = { patientId: string; name: string; type: string; message: string; priority: 'alta' | 'media' }
  const alerts: Alert[] = []

  for (const patient of patients || []) {
    const profile = patient.profiles as any
    const entries = (diary || []).filter(e => e.patient_id === patient.id)
    const registered = entries.filter(e => !e.was_skipped).length
    const adherence = Math.round((registered / 28) * 100)

    if (adherence < 40) {
      alerts.push({
        patientId: patient.id,
        name: profile?.full_name || '—',
        type: 'baja_adherencia',
        message: `${adherence}% de adherencia esta semana`,
        priority: 'alta',
      })
    } else if (adherence < 60) {
      alerts.push({
        patientId: patient.id,
        name: profile?.full_name || '—',
        type: 'adherencia_regular',
        message: `${adherence}% de adherencia esta semana`,
        priority: 'media',
      })
    }

    // Consulta próxima en menos de 2 días
    if (patient.next_appointment) {
      const daysUntil = Math.ceil((new Date(patient.next_appointment).getTime() - Date.now()) / 86400000)
      if (daysUntil >= 0 && daysUntil <= 2) {
        alerts.push({
          patientId: patient.id,
          name: profile?.full_name || '—',
          type: 'consulta_proxima',
          message: `Consulta en ${daysUntil === 0 ? 'hoy' : `${daysUntil} día${daysUntil > 1 ? 's' : ''}`}`,
          priority: 'alta',
        })
      }
    }
  }

  alerts.sort((a, b) => (a.priority === 'alta' ? -1 : 1))

  const ALERT_ICONS: Record<string, any> = {
    baja_adherencia: TrendingDown,
    adherencia_regular: TrendingDown,
    consulta_proxima: Clock,
  }

  const ALERT_COLORS: Record<string, string> = {
    baja_adherencia: 'border-l-red-500 bg-red-50',
    adherencia_regular: 'border-l-yellow-500 bg-yellow-50',
    consulta_proxima: 'border-l-blue-500 bg-blue-50',
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Alertas</h1>
        <p className="text-sm text-gray-500 mt-1">{alerts.length} alerta{alerts.length !== 1 ? 's' : ''} activa{alerts.length !== 1 ? 's' : ''}</p>
      </div>

      {alerts.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">✅</div>
          <p className="text-gray-500 font-medium">Todo en orden</p>
          <p className="text-gray-400 text-sm mt-1">No hay alertas activas esta semana</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.map((alert, i) => {
            const Icon = ALERT_ICONS[alert.type] || AlertTriangle
            return (
              <Link key={i} href={`/pacientes/${alert.patientId}`}>
                <div className={`border-l-4 rounded-xl p-4 ${ALERT_COLORS[alert.type]} flex items-center gap-4 hover:opacity-90 transition-opacity`}>
                  <Icon className="w-5 h-5 text-gray-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{alert.name}</p>
                    <p className="text-sm text-gray-600">{alert.message}</p>
                  </div>
                  <Badge variant={alert.priority === 'alta' ? 'destructive' : 'outline'} className="text-xs">
                    {alert.priority}
                  </Badge>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
