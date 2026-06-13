'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  productSchema,
  type ProductInput,
} from '@/lib/validators/product.schemas'
import { productService } from '@/lib/services/product.service'
import { createClient } from '@/lib/supabase/client'
import { publicPhotoUrl } from '@/lib/services/image.service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type Category = { id: string; name: string }

const MAX_PHOTOS = 5

const fieldError = 'mt-1 text-sm text-raices-terracotta'
const selectClass =
  'h-11 w-full rounded-lg border border-raices-wheat bg-white px-3 text-raices-cacao'

export function ProductForm({
  mode,
  productId,
  initialValues,
  existingPhotos = [],
}: {
  mode: 'create' | 'edit'
  productId?: string
  initialValues?: Partial<ProductInput>
  existingPhotos?: string[]
}) {
  const router = useRouter()
  const [categories, setCategories] = useState<Category[]>([])
  const [photos, setPhotos] = useState<File[]>([])
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      title: '',
      category_id: '',
      unit: '',
      description: '',
      price: null,
      stock_quantity: 0,
      is_seasonal: false,
      is_visible: true,
      ...initialValues,
    },
  })

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('categories')
      .select('id, name')
      .order('name')
      .then(({ data }) => setCategories(data ?? []))
  }, [])

  function onPickPhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    setPhotoError(null)
    setPhotos((prev) => [...prev, ...files].slice(0, MAX_PHOTOS))
  }

  async function onSubmit(data: ProductInput) {
    setServerError(null)

    if (mode === 'create' && photos.length === 0) {
      setPhotoError('Subí al menos una foto.')
      return
    }

    if (mode === 'create') {
      const supabase = createClient()
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        setServerError('Sesión expirada. Volvé a ingresar.')
        return
      }
      const result = await productService.create(user.id, data, photos)
      if (!result.ok) return setServerError(result.error)
    } else if (productId) {
      const result = await productService.update(productId, data)
      if (!result.ok) return setServerError(result.error)
    }

    router.push('/productor/productos')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {mode === 'create' && (
        <div>
          <Label htmlFor="photos">Fotos (hasta {MAX_PHOTOS})</Label>
          <input
            id="photos"
            type="file"
            accept="image/*"
            multiple
            onChange={onPickPhotos}
            className="block w-full text-sm text-raices-cacao file:mr-3 file:rounded-lg file:border-0 file:bg-raices-cream-soft file:px-4 file:py-2 file:text-raices-cacao"
          />
          {photos.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {photos.map((file, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={URL.createObjectURL(file)}
                  alt={`Foto ${i + 1}`}
                  className="h-16 w-16 rounded-lg object-cover"
                />
              ))}
            </div>
          )}
          {photoError && <p className={fieldError}>{photoError}</p>}
        </div>
      )}

      {mode === 'edit' && existingPhotos.length > 0 && (
        <div>
          <Label>Fotos actuales</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {existingPhotos.map((path) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={path}
                src={publicPhotoUrl(path)}
                alt="Foto del producto"
                className="h-16 w-16 rounded-lg object-cover"
              />
            ))}
          </div>
        </div>
      )}

      <div>
        <Label htmlFor="title">Título</Label>
        <Input id="title" {...register('title')} />
        {errors.title && <p className={fieldError}>{errors.title.message}</p>}
      </div>

      <div>
        <Label htmlFor="category_id">Categoría</Label>
        <select id="category_id" {...register('category_id')} className={selectClass}>
          <option value="">Elegí una categoría</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {errors.category_id && (
          <p className={fieldError}>{errors.category_id.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="unit">Unidad</Label>
        <Input
          id="unit"
          placeholder="kg, atado, docena, frasco 250g…"
          {...register('unit')}
        />
        {errors.unit && <p className={fieldError}>{errors.unit.message}</p>}
      </div>

      <div>
        <Label htmlFor="description">Descripción (opcional)</Label>
        <textarea
          id="description"
          rows={3}
          maxLength={2000}
          {...register('description')}
          className="w-full rounded-lg border border-raices-wheat bg-white p-3 text-sm text-raices-cacao focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-raices-terracotta/50"
        />
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <Label htmlFor="price">Precio (opcional)</Label>
          <Input
            id="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="A consultar"
            {...register('price', {
              setValueAs: (v) => (v === '' || v === null ? null : Number(v)),
            })}
          />
          {errors.price && <p className={fieldError}>{errors.price.message}</p>}
        </div>
        <div className="flex-1">
          <Label htmlFor="stock_quantity">Stock</Label>
          <Input
            id="stock_quantity"
            type="number"
            min="0"
            {...register('stock_quantity', { valueAsNumber: true })}
          />
          {errors.stock_quantity && (
            <p className={fieldError}>{errors.stock_quantity.message}</p>
          )}
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-raices-cacao">
        <input type="checkbox" {...register('is_seasonal')} />
        Producto de temporada
      </label>

      <label className="flex items-center gap-2 text-sm text-raices-cacao">
        <input type="checkbox" {...register('is_visible')} />
        Publicar ahora (destildá para guardarlo como borrador)
      </label>

      {serverError && <p className={fieldError}>{serverError}</p>}

      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="flex-1"
          onClick={() => router.push('/productor/productos')}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button type="submit" size="lg" className="flex-1" disabled={isSubmitting}>
          {isSubmitting
            ? 'Guardando…'
            : mode === 'create'
              ? 'Guardar producto'
              : 'Guardar cambios'}
        </Button>
      </div>
    </form>
  )
}
