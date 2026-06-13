import { Caveat_Brush, Fraunces, DM_Sans } from 'next/font/google'

export const fontDisplay = Caveat_Brush({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display',
  display: 'swap',
})

export const fontHeading = Fraunces({
  subsets: ['latin'],
  variable: '--font-heading',
  display: 'swap',
})

export const fontBody = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})
