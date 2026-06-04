import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function ConfiguracionPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, phone')
    .eq('id', user.id)
    .single()

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
      <div className="bg-white rounded-2xl shadow-sm p-6 space-y-4">
        <h2 className="font-semibold text-gray-800">Tu perfil</h2>
        <div className="space-y-3">
          <div>
            <p className="text-xs text-gray-500 mb-1">Nombre</p>
            <p className="text-sm font-medium text-gray-800">{profile?.full_name}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 mb-1">Email</p>
            <p className="text-sm font-medium text-gray-800">{user.email}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
