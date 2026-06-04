'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'
import { toast } from 'sonner'

export default function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Sesión cerrada')
    router.push('/login')
    router.refresh()
  }

  return (
    <Button
      variant="outline"
      className="w-full border-red-200 text-red-500 hover:bg-red-50 gap-2"
      onClick={handleLogout}
    >
      <LogOut className="w-4 h-4" />
      Cerrar sesión
    </Button>
  )
}
