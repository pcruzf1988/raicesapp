import { Logo } from '@/components/brand/logo'

export function BrandHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-raices-wheat bg-raices-cream px-4 py-3">
      <Logo size="sm" />
    </header>
  )
}
