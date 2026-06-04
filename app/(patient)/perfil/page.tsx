import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import LogoutButton from './LogoutButton'

const GOAL_LABELS: Record<string, string> = {
  weight_loss: 'Bajar de peso', weight_gain: 'Subir de peso',
  maintenance: 'Mantenimiento', muscle_gain: 'Ganancia muscular', health: 'Salud general'
}

export default async function PerfilPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: patient }, { data: metrics }] = await Promise.all([
    supabase.from('profiles').select('full_name, phone').eq('id', user.id).single(),
    supabase.from('patients')
      .select('goal, calorie_target, protein_target_g, carbs_target_g, fat_target_g, water_target_glasses, current_weight_kg, height_cm, restrictions, allergies, next_appointment')
      .eq('id', user.id).single(),
    supabase.from('health_metrics')
      .select('weight_kg, recorded_at').eq('patient_id', user.id)
      .order('recorded_at', { ascending: false }).limit(1).maybeSingle(),
  ])

  const latestWeight = metrics?.weight_kg || patient?.current_weight_kg
  const nextAppt = patient?.next_appointment
    ? new Date(patient.next_appointment).toLocaleDateString('es-UY', { weekday: 'long', day: 'numeric', month: 'long' })
    : null

  return (
    <div className="px-4 pt-6 pb-6 space-y-5">
      <h1 className="text-2xl font-bold text-[#2C4A35]">Mi perfil</h1>

      {/* Avatar y datos básicos */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-[#E8F0EA] flex items-center justify-center flex-shrink-0">
              <span className="text-[#4A7C59] font-bold text-2xl">
                {profile?.full_name?.[0]?.toUpperCase() || '?'}
              </span>
            </div>
            <div>
              <p className="font-bold text-[#2C4A35] text-lg">{profile?.full_name}</p>
              <p className="text-sm text-gray-500">{user.email}</p>
              {profile?.phone && <p className="text-sm text-gray-500">{profile.phone}</p>}
            </div>
          </div>

          {nextAppt && (
            <div className="bg-[#E8F0EA] rounded-xl p-3 flex items-center gap-2">
              <span className="text-lg">📅</span>
              <div>
                <p className="text-xs font-semibold text-[#4A7C59]">Próxima consulta</p>
                <p className="text-sm text-[#2C4A35] capitalize">{nextAppt}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Metas nutricionales */}
      {patient?.calorie_target && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-gray-700">Metas del plan</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 space-y-3">
            {patient.goal && (
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">Objetivo</span>
                <span className="text-sm font-medium text-gray-800">{GOAL_LABELS[patient.goal] || patient.goal}</span>
              </div>
            )}
            <Separator />
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: '🔥 Calorías', value: `${patient.calorie_target} kcal` },
                { label: '💪 Proteínas', value: `${patient.protein_target_g || '—'}g` },
                { label: '🌾 Carbohidratos', value: `${patient.carbs_target_g || '—'}g` },
                { label: '🥑 Grasas', value: `${patient.fat_target_g || '—'}g` },
                { label: '💧 Agua', value: `${patient.water_target_glasses || 8} vasos` },
                { label: '⚖️ Peso actual', value: latestWeight ? `${latestWeight} kg` : '—' },
              ].map(({ label, value }) => (
                <div key={label} className="bg-gray-50 rounded-xl p-3">
                  <p className="text-xs text-gray-500">{label}</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{value}</p>
                </div>
              ))}
            </div>

            {(() => {
              const restrictions = patient.restrictions ?? []
              const allergies = patient.allergies ?? []
              if (restrictions.length === 0 && allergies.length === 0) return null
              return (
                <>
                  <Separator />
                  {restrictions.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Restricciones</p>
                      <p className="text-sm text-gray-700">{restrictions.join(', ')}</p>
                    </div>
                  )}
                  {allergies.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Alergias</p>
                      <p className="text-sm text-gray-700">{allergies.join(', ')}</p>
                    </div>
                  )}
                </>
              )
            })()}
          </CardContent>
        </Card>
      )}

      {/* Info de la app */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#4A7C59] flex items-center justify-center">
              <span className="text-white font-bold font-serif">N</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">NutriApp</p>
              <p className="text-xs text-gray-500">por Agustina Villegas · Nutricionista</p>
            </div>
          </div>
          <p className="text-xs text-gray-400 text-center">Versión 1.0 · Uruguay</p>
        </CardContent>
      </Card>

      <LogoutButton />
    </div>
  )
}
