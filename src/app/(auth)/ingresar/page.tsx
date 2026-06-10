import Link from 'next/link'
import { GoogleButton } from '@/components/auth/google-button'
import { LoginForm } from '@/components/auth/login-form'

export default function IngresarPage() {
  return (
    <div className="space-y-6">
      <h2 className="text-center font-heading text-2xl">Ingresar</h2>

      <GoogleButton label="Ingresar con Google" />

      <div className="flex items-center gap-4">
        <hr className="flex-1 border-raices-wheat" />
        <span className="text-sm text-raices-cacao/70">o</span>
        <hr className="flex-1 border-raices-wheat" />
      </div>

      <LoginForm />

      <div className="flex flex-col items-center gap-2 text-sm">
        <Link href="/recuperar" className="text-raices-cacao/80 underline">
          Olvidé mi contraseña
        </Link>
        <span>
          ¿No tenés cuenta?{' '}
          <Link href="/registro" className="text-raices-terracotta underline">
            Creá una
          </Link>
        </span>
      </div>
    </div>
  )
}
