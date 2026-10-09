"use client"

import { useEffect, useState } from "react"
import { AppSidebar } from "@/components/DashboardPage/app-sidebar"
import { ChartAreaInteractive } from "@/components/DashboardPage/chart-area-interactive"
import { DataTable } from "@/components/DashboardPage/data-table"
import { SectionCards } from "@/components/DashboardPage/section-cards"
import { SiteHeader } from "@/components/DashboardPage/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { API_BASE_URL } from "@/lib/api-config"

type TableRow = {
  id: number
  header: string
  type: string
  status: string
  target: string
  limit: string
  reviewer: string
}

export default function Page() {
  const [rows, setRows] = useState<TableRow[]>([])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const [partiesRes, candidatesRes] = await Promise.all([
          fetch(`${API_BASE_URL}/somaapp/get-all-parties/`).then((r) => r.json()),
          fetch(`${API_BASE_URL}/somaapp/get-all-candidates/`).then((r) => r.json()),
        ])
        if (cancelled) return

        const parties: Record<string, any>[] = partiesRes.parties || []
        const candidates: Record<string, any>[] = candidatesRes.candidates || []

        const combined: TableRow[] = [
          ...parties.map((p) => ({
            id: Number(p.id),
            header: p.party_name || "Untitled Party",
            type: p.structure || "Party",
            status: "Active",
            target: String(p.votes ?? 0),
            limit: String(p.supporters_count ?? p.votes ?? 0),
            reviewer: p.party_leader || "—",
          })),
          ...candidates.map((c) => ({
            id: 100000 + Number(c.id),
            header: c.candidate_name || "Untitled Candidate",
            type: c.structure || "Candidate",
            status: "Active",
            target: String(c.votes ?? 0),
            limit: String(c.supporters_count ?? c.votes ?? 0),
            reviewer: c.department || "—",
          })),
        ]

        const maxVotes = Math.max(0, ...combined.map((r) => Number(r.target)))
        combined.forEach((r) => {
          const v = Number(r.target)
          r.status = v >= maxVotes && v > 0 ? "Leading" : v > 0 ? "Active" : "Registered"
        })

        combined.sort((a, b) => Number(b.target) - Number(a.target))
        setRows(combined)
      } catch {
        if (!cancelled) setRows([])
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <SidebarProvider
      className="font-playfair-display"
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <SectionCards />
              <div className="px-4 lg:px-6">
                <ChartAreaInteractive />
              </div>
              <DataTable data={rows} />
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
