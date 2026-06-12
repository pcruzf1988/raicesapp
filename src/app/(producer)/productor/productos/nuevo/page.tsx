import { ProductForm } from '@/components/products/product-form'

export default function NuevoProductoPage() {
  return (
    <main className="min-h-screen bg-raices-cream px-6 py-8">
      <div className="mx-auto max-w-md">
        <h1 className="mb-6 font-heading text-2xl text-raices-cacao">
          Cargar producto
        </h1>
        <ProductForm mode="create" />
      </div>
    </main>
  )
}
