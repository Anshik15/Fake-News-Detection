import './globals.css'
import { Inter, Outfit } from 'next/font/google'
import Navbar from '@/components/Navbar'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
})

export const metadata = {
  title: 'TruthLens AI — Fake News Detection',
  description: 'Real-time Fake News Detection powered by AI',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${outfit.variable}`}>
      <body className="bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <div className="mesh-gradient" />
        <Navbar />
        <main className="pt-24">{children}</main>
      </body>
    </html>
  )
}
