"use client"

import { SessionProvider } from "next-auth/react"
import { Sidebar } from "@/components/layout/sidebar"

export default function AsesorLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <div className="flex min-h-screen">
        <Sidebar role="ASESOR" />
        <main className="flex-1 overflow-auto">
          <div className="p-6">{children}</div>
        </main>
      </div>
    </SessionProvider>
  )
}
