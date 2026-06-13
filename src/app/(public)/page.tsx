import { Logo } from '@/components/brand/logo'
import { ConsumerProductCard } from '@/components/consumer/product-card'
import {
  recentProducts,
  seasonalProducts,
  type CatalogProduct,
} from '@/lib/services/catalog.service'

export default async function HomePage() {
  const [recent, seasonal] = await Promise.all([
    recentProducts(),
    seasonalProducts(),
  ])

  return (
    <main className="min-h-screen bg-raices-cream px-4 py-6">
      <div className="mb-6 flex justify-center">
        <Logo size="md" />
      </div>

      <Section
        title="Recién cosechados"
        products={recent}
        empty="Todavía no hay productos cargados. Volvé pronto 🌱"
      />
      {seasonal.length > 0 && (
        <Section title="De estación" products={seasonal} />
      )}
    </main>
  )
}

function Section({
  title,
  products,
  empty,
}: {
  title: string
  products: CatalogProduct[]
  empty?: string
}) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 font-heading text-xl text-raices-cacao">{title}</h2>
      {products.length === 0 ? (
        <p className="text-sm text-raices-cacao/60">{empty}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {products.map((p) => (
            <ConsumerProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  )
}
