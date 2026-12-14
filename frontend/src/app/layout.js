import localFont from "next/font/local"
import Link from "next/link"
import { getSiteUrl } from "@/lib/siteUrl"
import "./globals.css"

const geistSans = localFont({ src: "./fonts/GeistVF.woff", variable: "--font-geist-sans", weight: "100 900" })
const geistMono = localFont({ src: "./fonts/GeistMonoVF.woff", variable: "--font-geist-mono", weight: "100 900" })

export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: { default: "Hyperformance Learning", template: "%s | Hyperformance Learning" },
  description: "Hands-on programming lessons that run in your browser.",
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <header className="border-b bg-white">
          <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
            <Link href="/" className="whitespace-nowrap font-bold text-primary sm:text-lg">Hyperformance Learning</Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/" className="hover:text-primary">Lessons</Link>
              {process.env.NODE_ENV === "development" ? <Link href="/studio" className="hover:text-primary">Studio</Link> : null}
              <a href="https://hyperformancesolutions.com" className="hidden hover:text-primary sm:inline">Main site</a>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  )
}
