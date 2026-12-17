import type { Metadata } from "next"
import { Figtree, Forum } from 'next/font/google'
import "../globals.css"
import { AdminSidebar } from "./components/sidebar"
import { getBookings } from "@/actions/bookings"

const figtree = Figtree({ subsets: ['latin', 'latin-ext'], weight: ['300', '400', '500', '600'], variable: '--font-figtree', display: 'swap' })
const forum = Forum({ subsets: ['latin', 'latin-ext'], weight: '400', variable: '--font-forum', display: 'swap' })

export const metadata: Metadata = {
  title: "Sato Admin",
  robots: "noindex,nofollow",
}

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const pending = await getBookings({ status: "pending" }).catch(() => [])
  const pendingCount = pending.length

  return (
    <html lang="en" className={`${figtree.variable} ${forum.variable}`}>
      <body className="font-sans antialiased">
        <div className="flex min-h-screen bg-muted/30">
          <AdminSidebar pendingCount={pendingCount} />
          <main className="flex-1 overflow-auto">{children}</main>
        </div>
      </body>
    </html>
  )
}
