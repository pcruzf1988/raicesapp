import { Logo } from '@/components/brand/logo'

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-raices-cream px-6 text-center">
      <Logo size="md" />
      <p className="text-raices-cacao/70">
        Estás sin conexión. Revisá tu internet y volvé a intentar.
      </p>
    </main>
  )
}
