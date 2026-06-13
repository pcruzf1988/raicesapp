import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// "Cuenta" tab: producers land on their dashboard, anonymous visitors on login.
export default async function CuentaPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  redirect(user ? '/productor' : '/ingresar')
}
