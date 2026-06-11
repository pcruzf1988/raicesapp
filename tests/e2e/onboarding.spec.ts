import { test, expect } from '@playwright/test'

test('producer registers, logs in, and completes onboarding', async ({
  page,
}) => {
  const email = `e2e+${Date.now()}@example.com`
  const password = 'testpass123'

  // Register
  await page.goto('/registro')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page.getByText('Te mandamos un email')).toBeVisible()

  // Login — local Supabase auto-confirms signups (enable_confirmations = false)
  await page.goto('/ingresar')
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Contraseña').fill(password)
  await page.getByRole('button', { name: 'Ingresar', exact: true }).click()

  // Onboarding paso 1 — basic data
  await expect(page).toHaveURL(/onboarding\/paso-1/)
  await page.getByLabel('Nombre y apellido').fill('María Quispe')
  await page.locator('select#region_id').selectOption({ label: 'Tilcara, Jujuy' })
  await page.getByRole('button', { name: 'Siguiente' }).click()

  // Paso 2 — contact
  await expect(page).toHaveURL(/onboarding\/paso-2/)
  await page.getByLabel('WhatsApp').fill('+5493881234567')
  await page.getByRole('button', { name: 'Siguiente' }).click()

  // Paso 3 — pick a self-claimable badge and finalize
  await expect(page).toHaveURL(/onboarding\/paso-3/)
  await page.getByRole('button', { name: 'Cooperativa' }).click()
  await page.getByRole('button', { name: 'Finalizar' }).click()

  // Dashboard
  await expect(page).toHaveURL(/\/productor$/)
  await expect(page.getByText(/Hola, María/)).toBeVisible()
})
