# Raíces — Marketplace Agroecológico Directo

**Spec / Design Document**
Date: 2026-06-07
Status: Draft for review

> Semillas que unen saberes

---

## 1. Propósito

Raíces es una PWA mobile-first que conecta pequeños productores agroecológicos campesino-indígenas con consumidores finales, eliminando intermediarios. Foco inicial: Jujuy, Argentina. Arquitectura preparada para expansión a otras provincias y regiones.

**Modelo del marketplace**: descentralizado. Cada productor maneja sus productos, su precio, su logística y su contacto con el consumidor. La plataforma facilita el descubrimiento; el cierre comercial se hace por WhatsApp directamente entre las partes.

---

## 2. Valores y Principios

Estas decisiones son **load-bearing**. Todo feature o cambio futuro debe pasar por este filtro.

### 2.1 Equidad por diseño — NO hay destacados ni jerarquías
- No existe el concepto de "producto destacado" ni "productor destacado".
- No existe el campo `is_featured` en ninguna tabla.
- Listado de productores: orden aleatorio rotativo por sesión.
- Listado de productos en home: cronológico ("Recién cosechados") y por temporada ("De estación").
- **Razón**: la agroecología y el comercio justo no son competencia entre productores, son comunidad. Destacar algunos crea jerarquía y traiciona el principio del proyecto.

### 2.2 UX para baja alfabetización digital
- Onboarding paso a paso, una decisión por pantalla.
- Texto grande, contraste alto, íconos universales.
- Cero jerga tecnológica. "Cargar producto" en vez de "Crear ítem".
- Login con Google priorizado sobre email/password.

### 2.3 Cero pagos in-app
- El contacto y la transacción ocurren por WhatsApp, fuera de la plataforma.
- No procesamos pagos, no manejamos disputas, no somos custodios de la transacción.
- Reduce complejidad legal, regulatoria, y técnica para el MVP.

### 2.4 Identidad cultural en el diseño
- Paleta cálida y terrenal extraída del logo (cero azules corporativos).
- Tipografía rústica hand-lettered para brand + serif tradicional para títulos.
- El diseño debe sentirse Raíces, no Mercado Libre.

### 2.5 Privacidad del consumidor
- Consumidores navegan anónimos, sin cuenta requerida.
- Sin tracking personal cross-session.
- Analytics agregadas, no perfilantes.

---

## 3. Usuarios

### 3.1 Productor
- Pequeño productor agroecológico, principalmente rural (Jujuy inicial).
- Cuenta individual, autonomía completa sobre su catálogo.
- Smartphone Android de gama media-baja, conectividad patchy.
- Alfabetización digital variable.
- Se registra, carga productos, recibe pedidos por WhatsApp.

### 3.2 Consumidor
- Cliente final, mayormente urbano, busca alimentos saludables.
- Acceso vía link directo o búsqueda en Google (SEO crítico).
- Navega anónimo, contacta vía WhatsApp.
- No requiere cuenta.

### 3.3 Admin (interno)
- Equipo Raíces.
- Gestiona catálogo de categorías, badges, regiones.
- Verifica badges (v2).
- No interviene en transacciones.

---

## 4. Stack Técnico

### 4.1 Frontend
| Capa | Tecnología | Razón |
|---|---|---|
| Framework | Next.js 14 (App Router) | SSR/SSG para SEO crítico, PWA-ready |
| Styling | Tailwind CSS | Velocidad de iteración, tokens custom |
| Componentes | shadcn/ui | Customizable con paleta Raíces, accesible |
| State (cliente) | Zustand | Carrito por productor en localStorage |
| Forms | react-hook-form + zod | Validación cliente/servidor compartida |
| PWA | next-pwa | Service worker, manifest, offline básico |

### 4.2 Backend
| Capa | Tecnología | Razón |
|---|---|---|
| Database | Supabase (PostgreSQL) | Relacional, RLS, free tier generoso |
| Auth | Supabase Auth | Email/password + Google OAuth, magic links |
| Storage | Supabase Storage | Fotos de productos y perfiles, CDN built-in |
| Security | Row Level Security | Lectura pública, escritura solo del dueño |

### 4.3 Hosting & Infra
| Servicio | Uso |
|---|---|
| Vercel | Frontend hosting, ISR, analytics integradas |
| Supabase | DB + Auth + Storage |
| Cloudflare (opcional v2) | CDN adicional, image optimization |

### 4.4 Integraciones
- **WhatsApp**: `wa.me/<phone>?text=<urlencoded_message>` — deep links, sin Business API.
- **Analytics**: Vercel Analytics (page views, eventos) + tabla `inquiries` (eventos de negocio).

### 4.5 Costo MVP
- Vercel free tier
- Supabase free tier
- **Total: $0/mes** en condiciones de MVP. Escala económica preservada.

### 4.6 Migración futura a nativa
Si la validación pide app nativa, React Native + Expo reusa:
- Cliente Supabase (mismo SDK)
- Lógica de servicios (extraída en capa `lib/services/`)
- Tipos y validaciones (zod)
- Tokens de diseño (compartibles via paquete)

---

## 5. Identidad Visual

### 5.1 Paleta de colores

| Rol | Nombre | Hex |
|---|---|---|
| Fondo principal | Crema | `#F5E9CC` |
| Acento primario | Terracota | `#C9482F` |
| Acento cálido | Naranja Tierra | `#E37A3D` |
| Secundario | Mostaza | `#D9A52E` |
| Verde Tierra | Olivo | `#5C7A3A` |
| Acento frío | Verde Azulado | `#2E7F77` |
| Texto principal | Marrón Cacao | `#3D2817` |
| Superficie clara | Crema Suave | `#FAF4E1` |
| Borde sutil | Trigo | `#E6D9B8` |

Implementación: CSS variables en `app/globals.css` + extensión de `tailwind.config.ts`. Componentes shadcn re-themeados con estos tokens. **Nunca hex hardcoded.**

### 5.2 Tipografía

| Uso | Fuente | Cargada vía |
|---|---|---|
| Display / Brand | Caveat Brush | Google Fonts |
| Headings (h1-h3) | Fraunces | Google Fonts |
| Body / UI | DM Sans | Google Fonts |

Cargada con `next/font` para optimización automática.

---

## 6. Modelo de Datos

### 6.1 Tablas

**`profiles`** — extiende `auth.users` de Supabase
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid (PK, FK auth.users) | |
| `full_name` | text | |
| `phone` | text | WhatsApp, validar formato E.164 |
| `bio` | text | Storytelling del productor |
| `photo_url` | text \| null | Path en Storage |
| `cooperative` | text \| null | Cooperativa/comunidad |
| `region_id` | uuid (FK) | |
| `latitude` | float \| null | Opcional, futuro mapa |
| `longitude` | float \| null | Opcional |
| `created_at`, `updated_at` | timestamptz | |

**`products`**
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid (PK) | |
| `producer_id` | uuid (FK profiles) | |
| `title` | text | |
| `description` | text | |
| `category_id` | uuid (FK) | |
| `price` | decimal \| null | NULL = "consultar precio" |
| `unit` | text | "kg", "atado", "docena", "frasco 250g" |
| `stock_quantity` | int (default 0) | 0 = agotado automático |
| `is_seasonal` | bool (default false) | |
| `is_visible` | bool (default true) | Ocultar sin borrar |
| `created_at`, `updated_at` | timestamptz | |

> Lógica de disponibilidad (derivada en cliente, no se guarda):
> - `!is_visible` → no aparece en catálogo
> - `stock_quantity === 0` → "Agotado"
> - `stock_quantity <= 5` → "Últimas unidades"
> - else → "Disponible"

**`product_photos`**
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid (PK) | |
| `product_id` | uuid (FK) | |
| `storage_path` | text | Path en Supabase Storage |
| `display_order` | int | |

**`categories`** (curado por admin)
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid (PK) | |
| `slug` | text (unique) | "verduras", "frutas", "conservas" |
| `name` | text | "Verduras" |
| `icon` | text | Nombre Lucide o emoji |
| `parent_id` | uuid \| null | Jerarquía opcional |

**`regions`** (semilla inicial Jujuy, escalable)
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid (PK) | |
| `province` | text | "Jujuy" |
| `locality` | text | "Tilcara", "Humahuaca"... |

**`badges`** (curado por admin)
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid (PK) | |
| `slug` | text (unique) | "agroecologico", "comercio-justo" |
| `name` | text | |
| `description` | text | |
| `icon_url` | text | SVG en Storage |
| `color` | text | Hex de la paleta |
| `requires_verification` | bool | |

**`producer_badges`** (join)
| Campo | Tipo | Notas |
|---|---|---|
| `producer_id` | uuid (FK) | |
| `badge_id` | uuid (FK) | |
| `verified` | bool (default false) | v2: admin verifica |
| `granted_at` | timestamptz | |

**`inquiries`** (analítica de pedidos enviados)
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid (PK) | |
| `producer_id` | uuid (FK) | |
| `items_count` | int | |
| `total_amount` | decimal \| null | Si todos los items tenían precio |
| `buyer_locality` | text \| null | Capa 2 (opcional en form) |
| `buyer_province` | text \| null | Capa 2 (o IP fallback) |
| `device_type` | text | mobile/desktop/tablet |
| `referrer` | text \| null | |
| `created_at` | timestamptz | |

### 6.2 Row Level Security (RLS)

Activada en todas las tablas.

- **`products`**, **`profiles`**, **`product_photos`**, **`producer_badges`**: lectura pública (anon role), escritura solo si `auth.uid() = owner`.
- **`categories`**, **`badges`**, **`regions`**: lectura pública, escritura solo `service_role`.
- **`inquiries`**: insert público anónimo, lectura solo `service_role` (analítica interna).

### 6.3 Seeds iniciales

- **Categorías**: Verduras, Frutas, Conservas, Granos, Lácteos, Hierbas y aromáticas, Carnes, Apicultura.
- **Badges**: Agroecológico, Sin agroquímicos, Comercio justo, Cooperativa, Producción familiar, Tradición ancestral.
- **Regiones**: 18 localidades de Jujuy (Tilcara, Humahuaca, Maimará, Purmamarca, Tumbaya, etc.).

---

## 7. Auth & Onboarding

### 7.1 Estrategia diferencial

- **Email/password**: requiere confirmación por magic link (Supabase auto-envía).
- **Google OAuth**: ya viene verificado, salta paso de confirmación y va directo a onboarding.

### 7.2 UI de registro

Google OAuth como botón **primario y prominente**. Email/password como camino secundario.

### 7.3 Onboarding (3 pasos)

1. **Datos básicos**: nombre, foto de perfil (default avatar si skip), región (provincia + localidad).
2. **Contacto**: WhatsApp (validar formato), cooperativa/comunidad (opcional).
3. **Tu historia**: bio (200 chars), badges aplicables.

Después del paso 3 → dashboard, listo para cargar productos.

---

## 8. User Flows

### 8.1 Productor

**Cargar producto** (4 campos obligatorios mínimos: foto, título, categoría, unidad):
```
Foto(s) [1–5] → Título → Categoría → Descripción → Precio (opt) → Unidad → Stock → ¿De temporada? → [Borrador | Publicar]
```

**Gestionar productos**: lista con quick-actions (marcar agotado, ocultar, editar, eliminar). Swipe gestures en mobile.

**Dashboard**: # productos activos, # inquiries recibidos esta semana, accesos rápidos.

### 8.2 Consumidor

**Home** → buscar / ver categorías / ver cerca tuyo / ver de estación / ver recién cosechados.

**Detalle de producto** → ver fotos, info, perfil del productor → "Agregar al pedido" con cantidad.

**Carrito por productor** (sticky footer) → revisar items → opcional: nombre/localidad/dirección/notas → "Enviar pedido por WhatsApp".

**Apertura de WhatsApp** con mensaje pre-formateado:
```
¡Hola {productor}! Te quiero hacer este pedido vía Raíces 🌱

📦 Pedido:
• 2 kg de Tomate cherry agroecológico — $1.600
• 1 atado de Acelga — $400

💰 Total: $2.000

👤 De: {nombre}
📍 Dirección: {direccion}
📝 Notas: {notas}

Coordinamos por acá la entrega. ¡Gracias!
```

---

## 9. Navegación y Rutas

### 9.1 Bottom tab bar (mobile, 4 tabs)
- 🏠 **Inicio** (`/`)
- 🗂️ **Categorías** (`/categorias`)
- 🔍 **Buscar** (`/buscar`)
- 👤 **Cuenta** (login si anónimo, dashboard si productor)

### 9.2 Rutas

| Tipo | Ruta | Auth |
|---|---|---|
| 🌐 Pública (SSR/SSG indexable) | `/` | No |
| 🌐 | `/categorias` | No |
| 🌐 | `/categorias/[slug]` | No |
| 🌐 | `/productos/[id]` | No |
| 🌐 | `/productores` | No |
| 🌐 | `/productores/[id]` | No |
| 🌐 | `/buscar?q=` | No |
| 🌐 | `/pedido/[producerId]` | No (estado en localStorage) |
| 🌐 | `/sobre` | No |
| 🔐 Auth | `/ingresar` | No |
| 🔐 | `/registro` | No |
| 🔐 | `/recuperar` | No |
| 🛠️ Productor | `/productor` (dashboard) | Sí |
| 🛠️ | `/productor/productos` | Sí |
| 🛠️ | `/productor/productos/nuevo` | Sí |
| 🛠️ | `/productor/productos/[id]/editar` | Sí |
| 🛠️ | `/productor/perfil` | Sí |
| 🛠️ | `/productor/metricas` | Sí |

---

## 10. Carrito y Pedido — Diseño técnico

### 10.1 Estado (cliente, Zustand + localStorage persistence)

```typescript
type CartItem = {
  productId: string
  title: string
  unit: string
  price: number | null
  quantity: number
  photoUrl: string
}

type ProducerCart = {
  producerId: string
  producerName: string
  producerWhatsapp: string
  items: CartItem[]
  buyerName?: string
  buyerLocality?: string
  buyerProvince?: string
  deliveryAddress?: string
  notes?: string
  updatedAt: string
}

type CartStore = {
  carts: Record<string, ProducerCart>  // indexado por producerId
  addItem: (producerId: string, item: CartItem) => void
  updateQuantity: (producerId: string, productId: string, qty: number) => void
  removeItem: (producerId: string, productId: string) => void
  clearCart: (producerId: string) => void
  buildWhatsappMessage: (producerId: string) => string
  recordInquiry: (producerId: string) => Promise<void>  // POST a /api/inquiries
}
```

### 10.2 Flujo de envío

1. Usuario clickea "Enviar pedido por WhatsApp"
2. Cliente registra `inquiry` (POST a `/api/inquiries`) — fire and forget
3. Cliente construye URL `wa.me/<phone>?text=<urlencoded_message>`
4. `window.location.href = url` → abre WhatsApp
5. Modal opcional: "¿Vaciar este pedido?"

---

## 11. Analytics

### 11.1 Capa 1 — Telemetría anónima (siempre activa)
Vercel Analytics: page views, eventos custom (product_view, add_to_cart, send_order_click), región por IP.

### 11.2 Capa 2 — Captura suave en el carrito
Campos opcionales en el form de envío de pedido: nombre, localidad, provincia, dirección, notas. Persistidos en localStorage para reuso.

### 11.3 Capa 3 — Survey post-compra (v2)
Modal opcional después de N pedidos enviados (rango etario, género, cómo nos encontraste, qué no encontraste).

---

## 12. Roadmap por fases

### Fase 1 — Foundation (1–2 semanas)
- Setup Next.js + Supabase + Tailwind + shadcn
- Tokens de diseño (paleta + tipografía)
- Schema + RLS + seeds
- Auth (Google + email/password)
- Onboarding productor

### Fase 2 — Producer side (1–2 semanas)
- CRUD de productos
- Upload de fotos con compresión client-side
- Gestión de stock y visibilidad
- Editar perfil + badges

### Fase 3 — Consumer side (2 semanas)
- Home + categorías + detalle de producto
- Perfil público de productor
- Buscador con debounce
- Carrito por productor + envío WhatsApp

### Fase 4 — Polish & PWA (1 semana)
- Service worker + manifest
- Inquiries analytics
- SEO meta tags, sitemap, robots
- Performance audit (Lighthouse)

### Fase 5 — Launch piloto (1 semana)
- Onboardear 5–10 productores reales de Jujuy
- Métricas iniciales
- Iteración rápida sobre feedback

**Total estimado MVP: ~7 semanas** (solo dev). Asumiendo ritmo de 1 persona full-time.

---

## 13. Out of Scope (v1)

- Pagos in-app
- Chat in-app
- Sistema de reseñas / ratings
- Multi-tenancy de cooperativas (un coordinador maneja varios productores)
- App nativa (React Native)
- Idiomas más allá de español
- Tracking de pedidos / logística
- Devoluciones / disputas

---

## 14. Riesgos y Mitigaciones

| Riesgo | Mitigación |
|---|---|
| Alfabetización digital baja en productores | Onboarding ultra-guiado, posibilidad futura de capacitaciones presenciales |
| Conectividad rural patchy | Service worker para catálogo offline, imágenes optimizadas |
| Reclamos de "falso agroecológico" | Sistema de verificación de badges en v2 |
| Vendor lock-in Supabase | Es open source y autohosteable |
| Spam en registro de productores | Email/Google verification + moderación manual inicial |
| Bajo descubrimiento orgánico | SEO con SSR, sitemap dinámico, content marketing aparte |

---

## 15. Open Questions

- ¿Necesitamos un panel admin desde el día 1, o las primeras curaciones (badges, categorías, regiones) las hacemos directamente vía SQL?
- ¿La foto del producto se sube al storage en formato original o forzamos JPEG/WebP con compresión?
- ¿Qué pasa si un productor borra su cuenta — qué hacemos con sus productos? Soft delete o cascade?
- ¿Necesitamos términos de uso y política de privacidad legales para v1?

Estas las dejamos para resolver en el plan de implementación.

---

## Anexo A — Decisiones tomadas en brainstorming

| Decisión | Elección |
|---|---|
| Scope inicial | MVP funcional con backend real |
| Plataforma | PWA mobile-first |
| Auth model | Solo productores se registran |
| Operador productor | Individual (no cooperativas en v1) |
| Contacto | WhatsApp deep link |
| Featured / destacados | NO existen (decisión de valores) |
| Carrito | Por productor, localStorage, anónimo |
| Stack | Next.js + Supabase + Tailwind + shadcn/ui |
| Hosting | Vercel + Supabase free tier |
| Analytics | Capa 1 (Vercel) + Capa 2 (inquiries) + Capa 3 (v2) |
