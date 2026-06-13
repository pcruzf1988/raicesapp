import { test, expect, type Page } from '@playwright/test'

// A real 1x1 PNG so browser-image-compression can decode it in the browser.
const PNG_1x1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=',
  'base64'
)

async function registerAndOnboard(page: Page) {
  const email = `prod+${Date.now()}@example.com`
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

test('producer creates, edits, and hides a product', async ({ page }) => {
  await registerAndOnboard(page)

  // Empty state
  await page.goto('/productor/productos')
  await expect(page.getByText('Todavía no cargaste productos')).toBeVisible()

  // Create
  await page.getByRole('link', { name: '+ Agregar' }).click()
  await expect(page).toHaveURL(/productos\/nuevo/)
  await page.locator('#photos').setInputFiles({
    name: 'tomate.png',
    mimeType: 'image/png',
    buffer: PNG_1x1,
  })
  await page.getByLabel('Título').fill('Tomates de la quebrada')
  await page.locator('select#category_id').selectOption({ label: 'Verduras' })
  await page.getByLabel('Unidad').fill('kg')
  await page.getByLabel('Stock').fill('10')
  await page.getByRole('button', { name: 'Guardar producto' }).click()

  // Back on the list with the new product
  await expect(page).toHaveURL(/\/productor\/productos$/)
  await expect(page.getByText('Tomates de la quebrada')).toBeVisible()
  await expect(page.getByText('Disponible')).toBeVisible()

  // Edit the title
  await page.getByRole('link', { name: 'Editar' }).click()
  await expect(page).toHaveURL(/\/editar/)
  await page.getByLabel('Título').fill('Tomates cherry')
  await page.getByRole('button', { name: 'Guardar cambios' }).click()
  await expect(page).toHaveURL(/\/productor\/productos$/)
  await expect(page.getByText('Tomates cherry')).toBeVisible()

  // Hide it
  await page.getByRole('button', { name: 'Ocultar' }).click()
  await expect(page.getByText('Oculto')).toBeVisible()
})
