'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  registerSchema,
  type RegisterInput,
} from '@/lib/validators/auth.schemas'
import { authService } from '@/lib/services/auth.service'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function RegisterForm() {
  const [serverError, setServerError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) })

  async function onSubmit(data: RegisterInput) {
    setServerError(null)
    const result = await authService.registerWithEmail(data.email, data.password)
    if (result.ok) {
      setSuccess(true)
    } else {
      setServerError(result.error)
    }
  }

  if (success) {
    return (
      <p className="text-center text-raices-cacao">
        Te mandamos un email para confirmar tu cuenta. Revisalo y volvé a
        ingresar.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="email" {...register('email')} />
        {errors.email && (
          <p className="mt-1 text-sm text-raices-terracotta">
            {errors.email.message}
          </p>
        )}
      </div>
      <div>
        <Label htmlFor="password">Contraseña</Label>
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          {...register('password')}
        />
        {errors.password && (
          <p className="mt-1 text-sm text-raices-terracotta">
            {errors.password.message}
          </p>
        )}
      </div>
      {serverError && (
        <p className="text-sm text-raices-terracotta">{serverError}</p>
      )}
      <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
        {isSubmitting ? 'Creando…' : 'Crear cuenta'}
      </Button>
    </form>
  )
}
