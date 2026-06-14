import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { producerById } from '@/lib/services/catalog.service'
import { ConsumerProductCard } from '@/components/consumer/product-card'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const data = await producerById(id)
  if (!data) return { title: 'Productor' }
  return {
    title: data.producer.full_name,
    description:
      data.producer.bio ??
      `Productos agroecológicos de ${data.producer.full_name} en Raíces.`,
  }
}

export default async function ProductorPublicoPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const data = await producerById(id)
  if (!data) notFound()
  const { producer, products } = data

  return (
    <main className="min-h-screen bg-raices-cream px-4 py-6">
      <header className="mb-6">
        <h1 className="font-heading text-2xl text-raices-cacao">
          {producer.full_name}
        </h1>
        {producer.regions && (
          <p className="text-sm text-raices-cacao/60">
            {producer.regions.locality}, {producer.regions.province}
          </p>
        )}
        {producer.cooperative && (
          <p className="text-sm text-raices-cacao/50">{producer.cooperative}</p>
        )}
        {producer.bio && (
          <p className="mt-3 text-raices-cacao/80">{producer.bio}</p>
        )}
      </header>

      <h2 className="mb-3 font-heading text-xl text-raices-cacao">
        Sus productos
      </h2>
      {products.length === 0 ? (
        <p className="text-sm text-raices-cacao/60">
          Este productor todavía no publicó productos.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {products.map((p) => (
            <ConsumerProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </main>
  )
}
