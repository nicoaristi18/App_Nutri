import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Refrigerator, BookOpen, AlertTriangle, Droplets } from 'lucide-react'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'

export default async function HomePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: patient }, { data: todayDiary }, { data: expiringItems }] =
    await Promise.all([
      supabase.from('profiles').select('full_name').eq('id', user.id).single(),
      supabase.from('patients').select('calorie_target, water_target_glasses, goal').eq('id', user.id).single(),
      supabase.from('diary_entries')
        .select('meal_type, calories_estimated, was_skipped')
        .eq('patient_id', user.id)
        .gte('logged_at', new Date().toISOString().split('T')[0])
        .order('logged_at'),
      supabase.from('fridge_items')
        .select('name, emoji, expires_at')
        .eq('patient_id', user.id)
        .lte('expires_at', new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0])
        .gte('expires_at', new Date().toISOString().split('T')[0])
        .limit(3),
    ])

  const firstName = profile?.full_name?.split(' ')[0] || 'hola'
  const totalCalories = todayDiary?.filter(e => !e.was_skipped)
    .reduce((s, e) => s + (e.calories_estimated || 0), 0) || 0
  const calorieTarget = patient?.calorie_target || 1800
  const registered = todayDiary?.length || 0
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'

  return (
    <div className="px-4 pt-6 pb-4 space-y-6">
      {/* Header */}
      <div>
        <p className="text-[#6B7280] text-sm">{greeting}</p>
        <h1 className="text-2xl font-bold text-[#2C4A35]">{firstName} 👋</h1>
      </div>

      {/* Alerta de vencimientos */}
      {expiringItems && expiringItems.length > 0 && (
        <Link href="/heladera">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-800">Ingredientes por vencer</p>
              <p className="text-xs text-amber-700 mt-0.5">
                {expiringItems.map(i => `${i.emoji || ''} ${i.name}`).join(', ')}
              </p>
            </div>
          </div>
        </Link>
      )}

      {/* Calorías del día */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-[#374151]">Calorías hoy</p>
            <p className="text-xs text-[#6B7280]">{registered} comidas</p>
          </div>
          <div className="flex items-end gap-2 mb-3">
            <span className="text-3xl font-bold text-[#2C4A35]">{totalCalories}</span>
            <span className="text-[#6B7280] text-sm mb-1">/ {calorieTarget} kcal</span>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-[#4A7C59] h-2 rounded-full transition-all"
              style={{ width: `${Math.min((totalCalories / calorieTarget) * 100, 100)}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Accesos rápidos */}
      <div className="grid grid-cols-2 gap-3">
        <Link href="/heladera">
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4 flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-[#E8F0EA] flex items-center justify-center">
                <Refrigerator className="w-6 h-6 text-[#4A7C59]" />
              </div>
              <p className="text-sm font-medium text-[#374151] text-center">Mi heladera</p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/diario">
          <Card className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4 flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-2xl bg-[#E8F0EA] flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-[#4A7C59]" />
              </div>
              <p className="text-sm font-medium text-[#374151] text-center">Registrar comida</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Agua */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Droplets className="w-5 h-5 text-blue-400" />
            <div className="flex-1">
              <p className="text-sm font-medium text-[#374151]">Agua</p>
              <p className="text-xs text-[#6B7280]">Meta: {patient?.water_target_glasses || 8} vasos</p>
            </div>
            <Link href="/diario" className="text-xs text-[#4A7C59] font-medium">
              Registrar →
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Plan de hoy */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-[#2C4A35]">Plan de hoy</h2>
          <Link href="/plan" className="text-xs text-[#4A7C59] font-medium">Ver completo</Link>
        </div>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <p className="text-sm text-[#6B7280] text-center py-4">
              Conectando con tu plan...
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
