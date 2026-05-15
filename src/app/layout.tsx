import type { Metadata } from 'next'
import './globals.css'
import NavbarWrapper from '@/components/NavbarWrapper'

export const metadata: Metadata = {
  title: 'Lootkin - Roguelike Deckbuilder',
  description: 'A roguelike deckbuilding card game',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="h-full flex flex-col bg-zinc-950 text-zinc-100 font-mono">
        <NavbarWrapper />
        <main className="flex-1 flex flex-col">{children}</main>
      </body>
    </html>
  )
}
