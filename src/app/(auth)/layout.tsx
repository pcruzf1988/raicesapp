import { Logo } from '@/components/brand/logo'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-raices-cream px-6 py-8">
      <div className="mb-8">
        <Logo size="md" />
      </div>
      <div className="w-full max-w-sm">{children}</div>
    </main>
  )
}
