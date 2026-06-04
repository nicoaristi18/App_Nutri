'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Refrigerator, BookOpen, Calendar, User } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/home',     icon: Home,         label: 'Inicio'   },
  { href: '/heladera', icon: Refrigerator,  label: 'Heladera' },
  { href: '/diario',   icon: BookOpen,      label: 'Diario'   },
  { href: '/plan',     icon: Calendar,      label: 'Plan'     },
  { href: '/perfil',   icon: User,          label: 'Perfil'   },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 safe-area-bottom">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 flex-1 py-2 rounded-xl transition-all',
                active ? 'text-[#4A7C59]' : 'text-gray-400 hover:text-gray-600'
              )}
            >
              <Icon
                className={cn('w-5 h-5 transition-all', active && 'scale-110')}
                strokeWidth={active ? 2.5 : 1.8}
              />
              <span className={cn('text-[10px] font-medium', active && 'font-semibold')}>
                {label}
              </span>
              {active && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#4A7C59]" />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
