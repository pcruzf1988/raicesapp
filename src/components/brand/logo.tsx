type LogoProps = { size?: 'sm' | 'md' | 'lg' }

const sizeMap = {
  sm: 'text-2xl',
  md: 'text-4xl',
  lg: 'text-6xl',
}

export function Logo({ size = 'md' }: LogoProps) {
  return (
    <div className="flex flex-col items-center">
      <h1
        className={`font-display ${sizeMap[size]} leading-none text-raices-cacao`}
      >
        Raíces
      </h1>
      <p className="font-heading text-sm tracking-wide text-raices-cacao/80">
        Semillas que unen saberes
      </p>
    </div>
  )
}
