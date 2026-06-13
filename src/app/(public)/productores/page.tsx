import Link from 'next/link'
import { listProducers } from '@/lib/services/catalog.service'

export default async function ProductoresPage() {
  const producers = await listProducers()
  return (
    <main className="min-h-screen bg-raices-cream px-4 py-6">
      <h1 className="mb-4 font-heading text-2xl text-raices-cacao">Productores</h1>
      {producers.length === 0 ? (
        <p className="text-sm text-raices-cacao/60">
          Todavía no hay productores. Volvé pronto 🌱
        </p>
      ) : (
        <div className="space-y-3">
          {producers.map((p) => (
            <Link
              key={p.id}
              href={`/productores/${p.id}`}
              className="block rounded-lg border border-raices-wheat bg-white p-4"
            >
              <p className="font-heading text-raices-cacao">{p.full_name}</p>
              {p.regions && (
                <p className="text-sm text-raices-cacao/60">
                  {p.regions.locality}, {p.regions.province}
                </p>
              )}
              {p.cooperative && (
                <p className="text-xs text-raices-cacao/50">{p.cooperative}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </main>
  )
}
