import { z } from 'zod'

// Minimum required to load a product: title, category, unit (plus at least one
// photo, handled in the upload flow). Price is nullable — null means
// "consultar precio". Kept transform-free (no coerce/default) so the schema's
// input and output types match, which keeps react-hook-form typing clean;
// number/null coercion is done at the form's register() boundary.
export const productSchema = z.object({
  title: z
    .string()
    .min(2, 'Título demasiado corto')
    .max(120, 'Título demasiado largo'),
  category_id: z.uuid('Elegí una categoría'),
  unit: z.string().min(1, 'Indicá la unidad (kg, atado, docena…)').max(40),
  description: z.string().max(2000, 'Descripción demasiado larga').optional(),
  price: z.number().nonnegative('El precio no puede ser negativo').nullable(),
  stock_quantity: z
    .number()
    .int('Debe ser un número entero')
    .min(0, 'No puede ser negativo'),
  is_seasonal: z.boolean(),
  is_visible: z.boolean(),
})

export type ProductInput = z.infer<typeof productSchema>
