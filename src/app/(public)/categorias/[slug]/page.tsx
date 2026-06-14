import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import {
  categoryBySlug,
  productsByCategory,
} from '@/lib/services/catalog.service'
import { ConsumerProductCard } from '@/components/consumer/product-card'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const category = await categoryBySlug(slug)
  return {
    title: category?.name ?? 'Categoría',
    description: `Productos agroecológicos de ${category?.name ?? 'esta categoría'} en Raíces.`,
  }
}

export default async function CategoriaPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const category = await categoryBySlug(slug)
  if (!category) notFound()
  const products = await productsByCategory(category.id)

  return (
    <main className="min-h-screen bg-raices-cream px-4 py-6">
      <h1 className="mb-4 font-heading text-2xl text-raices-cacao">
        {category.name}
      </h1>
      {products.length === 0 ? (
        <p className="text-sm text-raices-cacao/60">
          Todavía no hay productos en esta categoría.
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
