'use client'
import { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase-browser'
import { isProtected as isProtectedRoute } from '@/lib/routes'


export default function AuthGuard() {
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const supabase = createClient()

    if (pathname === '/auth') {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) router.replace('/dashboard')
      })
      return
    }

    const isProtected = isProtectedRoute(pathname)
    if (!isProtected) return

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) router.replace('/auth')
    })
  }, [pathname, router])

  return null
}
