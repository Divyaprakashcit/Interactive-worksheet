import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Worksheets',
  description: 'Created by ReynLab',
  generator: 'JE',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
