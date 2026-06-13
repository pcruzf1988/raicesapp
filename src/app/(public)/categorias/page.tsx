import Link from 'next/link'
import { listCategories } from '@/lib/services/catalog.service'

export default async function CategoriasPage() {
  const categories = await listCategories()
  return (
    <main className="min-h-screen bg-raices-cream px-4 py-6">
      <h1 className="mb-4 font-heading text-2xl text-raices-cacao">Categorías</h1>
      <div className="grid grid-cols-2 gap-3">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/categorias/${c.slug}`}
            className="rounded-lg border border-raices-wheat bg-white p-5 text-center font-heading text-raices-cacao"
          >
            {c.name}
          </Link>
        ))}
      </div>
    </main>
  )
}
