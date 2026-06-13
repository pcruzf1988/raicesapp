import { test, expect } from '@playwright/test'
import { registerAndOnboard, createProduct } from './helpers'

test('consumer browses, adds to cart, and sends a WhatsApp order', async ({
  page,
}) => {
  const title = `Lechuga e2e ${Date.now()}`
  await registerAndOnboard(page)
  await createProduct(page, title)

  // Browse the public catalog (being logged in as the producer is irrelevant here)
  await page.goto('/')
  await page.getByText(title).click()
  await expect(page).toHaveURL(/\/productos\//)

  // Add to the cart and open the order
  await page.getByRole('button', { name: 'Agregar al pedido' }).click()
  await page.getByRole('link', { name: 'Ver pedido' }).click()
  await expect(page).toHaveURL(/\/pedido\//)
  await expect(page.getByText(title)).toBeVisible()

  // Optional buyer info
  await page.getByLabel('Nombre').fill('Pedro Comprador')
  await page.getByLabel('Localidad').fill('Humahuaca')

  // Sending records an inquiry and opens WhatsApp — intercept both
  await page.route('https://wa.me/**', (route) => route.abort())
  const inquiryRequest = page.waitForRequest('**/api/inquiries')
  const whatsappRequest = page.waitForRequest(/wa\.me/)

  await page
    .getByRole('button', { name: 'Enviar pedido por WhatsApp' })
    .click()

  await inquiryRequest
  const wa = await whatsappRequest
  expect(decodeURIComponent(wa.url())).toContain(
    'Te quiero hacer este pedido'
  )
})
