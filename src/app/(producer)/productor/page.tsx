import { createClient } from '@/lib/supabase/server'

export default async function ProductorDashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return (
    <main className="min-h-screen bg-raices-cream px-6 py-8">
      <h1 className="font-heading text-2xl text-raices-cacao">
        Hola{user?.email ? `, ${user.email}` : ''}
      </h1>
      <p className="mt-2 text-raices-cacao/80">
        Tu panel de productor. Pronto vas a poder cargar tus productos acá.
      </p>
    </main>
  )
}
