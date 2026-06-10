import Link from 'next/link'
import { GoogleButton } from '@/components/auth/google-button'
import { RegisterForm } from '@/components/auth/register-form'

export default function RegistroPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-center font-heading text-2xl">Crear cuenta productor</h2>

      <GoogleButton />

      <div className="flex items-center gap-4">
        <hr className="flex-1 border-raices-wheat" />
        <span className="text-sm text-raices-cacao/70">o</span>
        <hr className="flex-1 border-raices-wheat" />
      </div>

      <RegisterForm />

      <p className="text-center text-sm">
        ¿Ya tenés cuenta?{' '}
        <Link href="/ingresar" className="text-raices-terracotta underline">
          Ingresar
        </Link>
      </p>
    </div>
  )
}
