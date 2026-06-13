type LogoProps = { size?: 'sm' | 'md' | 'lg' }

const imgHeight = {
  sm: 'h-12',
  md: 'h-24',
  lg: 'h-36',
}

const textSize = {
  sm: 'text-xl',
  md: 'text-3xl',
  lg: 'text-5xl',
}

export function Logo({ size = 'md' }: LogoProps) {
  return (
    <div className="flex flex-col items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/logo.png"
        alt="Raíces — semillas que unen saberes"
        className={`${imgHeight[size]} w-auto`}
      />
      <h1
        className={`font-display ${textSize[size]} leading-none text-raices-cacao`}
      >
        Raíces
      </h1>
      <p className="font-heading text-sm tracking-wide text-raices-cacao/80">
        Semillas que unen saberes
      </p>
    </div>
  )
}
