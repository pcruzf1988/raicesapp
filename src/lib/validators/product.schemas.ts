import { z } from 'zod'

// Minimum required to load a product: title, category, unit (plus at least one
// photo, handled in the upload flow). Price is optional — null means
// "consultar precio".
export const productSchema = z.object({
  title: z.string().min(2, 'Título demasiado corto').max(120, 'Título demasiado largo'),
  category_id: z.uuid('Elegí una categoría'),
  unit: z.string().min(1, 'Indicá la unidad (kg, atado, docena…)').max(40),
  description: z.string().max(2000, 'Descripción demasiado larga').optional(),
  price: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().nonnegative('El precio no puede ser negativo').nullable()
  ),
  stock_quantity: z.coerce
    .number()
    .int('Debe ser un número entero')
    .min(0, 'No puede ser negativo')
    .default(0),
  is_seasonal: z.boolean().default(false),
  is_visible: z.boolean().default(true),
})

export type ProductInput = z.infer<typeof productSchema>
