import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function ProducerDashboard() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/ingresar')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, onboarding_completed')
    .eq('id', user.id)
    .single()

  if (!profile || !profile.onboarding_completed) {
    redirect('/onboarding/paso-1')
  }

  return (
    <main className="min-h-screen bg-raices-cream px-6 py-8">
      <h1 className="mb-2 font-heading text-3xl text-raices-cacao">
        Hola, {profile.full_name} 🌱
      </h1>
      <p className="mb-8 text-raices-cacao/70">Bienvenida a tu panel</p>

      <div className="grid gap-4">
        <Link
          href="/productor/productos/nuevo"
          className="block rounded-lg bg-raices-terracotta p-6 text-center font-medium text-raices-cream"
        >
          + Agregar producto
        </Link>
        <Link
          href="/productor/productos"
          className="block rounded-lg border border-raices-wheat bg-raices-cream-soft p-4 text-raices-cacao"
        >
          📦 Mis productos (próximamente)
        </Link>
        <Link
          href="/productor/perfil"
          className="block rounded-lg border border-raices-wheat bg-raices-cream-soft p-4 text-raices-cacao"
        >
          👤 Mi perfil (próximamente)
        </Link>
      </div>
    </main>
  )
}
