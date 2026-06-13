import type { Metadata } from 'next'
import { Logo } from '@/components/brand/logo'

export const metadata: Metadata = {
  title: 'Sobre Raíces',
  description:
    'Raíces conecta a pequeños productores agroecológicos campesino-indígenas con consumidores, sin intermediarios. El comercio de cercanía como principio.',
}

export default function SobrePage() {
  return (
    <main className="min-h-screen bg-raices-cream px-6 py-8">
      <div className="mx-auto max-w-prose">
        <div className="mb-8 flex justify-center">
          <Logo size="md" />
        </div>
        <div className="space-y-4 text-raices-cacao/80">
          <p>
            Raíces es un mercado agroecológico que conecta a pequeños
            productores campesino-indígenas con consumidores, directo y sin
            intermediarios.
          </p>
          <p>
            No hay productos ni productores destacados: la agroecología y el
            comercio justo no son competencia, son comunidad. El descubrimiento
            es parejo y la cercanía importa —comprar a quien produce cerca tuyo
            es parte del proyecto.
          </p>
          <p>
            El cierre de cada pedido se hace por WhatsApp, directamente entre
            quien produce y quien compra. Empezamos en Jujuy.
          </p>
        </div>
      </div>
    </main>
  )
}
