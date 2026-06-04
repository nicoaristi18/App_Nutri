'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LayoutDashboard, Users, Bell, Settings, LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

const NAV_ITEMS = [
  { href: '/dashboard',   icon: LayoutDashboard, label: 'Resumen'   },
  { href: '/pacientes',   icon: Users,            label: 'Pacientes' },
  { href: '/alertas',     icon: Bell,             label: 'Alertas'   },
  { href: '/configuracion', icon: Settings,        label: 'Config'    },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    toast.success('Sesión cerrada')
    router.push('/login')
    router.refresh()
  }

  return (
    <aside className="w-60 min-h-screen bg-[#2C4A35] flex flex-col fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="p-6 border-b border-[#3d6b4a]">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#F5F0E8] flex items-center justify-center">
            <span className="text-[#2C4A35] font-bold font-serif text-lg">N</span>
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">NutriApp</p>
            <p className="text-[#9DC4AA] text-xs">Agustina Villegas</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                active
                  ? 'bg-[#4A7C59] text-white shadow-sm'
                  : 'text-[#9DC4AA] hover:bg-[#3d6b4a] hover:text-white'
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-[#3d6b4a]">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#9DC4AA] hover:bg-[#3d6b4a] hover:text-white transition-all w-full"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  )
}
