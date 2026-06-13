import { expect, type Page } from '@playwright/test'

// A real 1x1 PNG so browser-image-compression can decode it.
export const PNG_1x1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=',
  'base64'
)

export async function registerAndOnboard(page: Page): Promise<void> {
  const email = `c+${Date.now()}@example.com`
  const password = 'testpass123'

  await page.goto('/registro')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page.getByText('Te mandamos un email')).toBeVisible()

  await page.goto('/ingresar')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click()

  await expect(page).toHaveURL(/onboarding\/paso-1/)
  await page.getByLabel('Nombre y apellido').fill('María Quispe')
  await page.locator('select#region_id').selectOption({ label: 'Tilcara, Jujuy' })
  await page.getByRole('button', { name: 'Siguiente' }).click()

  await page.getByLabel('WhatsApp').fill('+5493881234567')
  await page.getByRole('button', { name: 'Siguiente' }).click()

  await page.getByRole('button', { name: 'Finalizar' }).click()
  await expect(page).toHaveURL(/\/productor$/)
}

export async function createProduct(page: Page, title: string): Promise<void> {
  await page.goto('/productor/productos/nuevo')
  await page.locator('#photos').setInputFiles({
    name: 'p.png',
    mimeType: 'image/png',
    buffer: PNG_1x1,
  })
  await page.getByLabel('Título').fill(title)
  await page.locator('select#category_id').selectOption({ label: 'Verduras' })
  await page.getByLabel('Unidad').fill('kg')
  await page.getByLabel('Stock').fill('10')
  await page.getByLabel('Precio').fill('500')
  await page.getByRole('button', { name: 'Guardar producto' }).click()
  await expect(page).toHaveURL(/\/productor\/productos$/)
}
