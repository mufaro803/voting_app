"use client"

import { useEffect, useState } from "react"
import { IconTrendingDown, IconTrendingUp } from "@tabler/icons-react"
import { Users, ShieldCheck, UserRound, Eye } from "lucide-react"

import { API_BASE_URL } from "@/lib/api-config"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface Stats {
  totalUsers: number
  userGrowth: number
  userGrowthDirection: "up" | "down"
  newUsersThisMonth: number
  totalParties: number
  partyGrowth: number
  partyGrowthDirection: "up" | "down"
  totalCandidates: number
  candidateGrowth: number
  candidateGrowthDirection: "up" | "down"
  totalImpressions: number
  todayImpressions: number
}

const EMPTY: Stats = {
  totalUsers: 0,
  userGrowth: 0,
  userGrowthDirection: "up",
  newUsersThisMonth: 0,
  totalParties: 0,
  partyGrowth: 0,
  partyGrowthDirection: "up",
  totalCandidates: 0,
  candidateGrowth: 0,
  candidateGrowthDirection: "up",
  totalImpressions: 0,
  todayImpressions: 0,
}

function formatNumber(num: number): string {
  return (num || 0).toLocaleString("en-US")
}

export function SectionCards() {
  const [stats, setStats] = useState<Stats>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [users, parties, candidates, impressions] = await Promise.all([
          fetch(`${API_BASE_URL}/somaapp/get-user-stats/`).then((r) => r.json()),
          fetch(`${API_BASE_URL}/somaapp/get-party-stats/`).then((r) => r.json()),
          fetch(`${API_BASE_URL}/somaapp/get-candidate-stats/`).then((r) => r.json()),
          fetch(`${API_BASE_URL}/somaapp/get-impressions-stats/`).then((r) => r.json()),
        ])

        if (cancelled) return

        setStats({
          totalUsers: users.total_users ?? 0,
          userGrowth: users.growth_percentage ?? 0,
          userGrowthDirection: users.growth_direction ?? "up",
          newUsersThisMonth: users.current_month_users ?? 0,
          totalParties: parties.total_parties ?? 0,
          partyGrowth: parties.growth_percentage ?? 0,
          partyGrowthDirection: parties.growth_direction ?? "up",
          totalCandidates: candidates.total_candidates ?? 0,
          candidateGrowth: candidates.growth_percentage ?? 0,
          candidateGrowthDirection: candidates.growth_direction ?? "up",
          totalImpressions: impressions.total_impressions ?? 0,
          todayImpressions: impressions.today_impressions ?? 0,
        })
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Failed to load statistics")
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  const cards = [
    {
      title: "Total Registered Users",
      value: formatNumber(stats.totalUsers),
      Icon: Users,
      growth: stats.userGrowth,
      direction: stats.userGrowthDirection,
      footer: `${formatNumber(stats.newUsersThisMonth)} new users this month`,
      footnote: "Across the SOMA network",
    },
    {
      title: "Registered Parties",
      value: formatNumber(stats.totalParties),
      Icon: ShieldCheck,
      growth: stats.partyGrowth,
      direction: stats.partyGrowthDirection,
      footer: "Contesting in current elections",
      footnote: "Student & faculty organisations",
    },
    {
      title: "Registered Candidates",
      value: formatNumber(stats.totalCandidates),
      Icon: UserRound,
      growth: stats.candidateGrowth,
      direction: stats.candidateGrowthDirection,
      footer: "Active councillor campaigns",
      footnote: "Across all SRC structures",
    },
    {
      title: "Total Impressions",
      value: formatNumber(stats.totalImpressions),
      Icon: Eye,
      growth: null,
      direction: "up",
      footer: `${formatNumber(stats.todayImpressions)} impressions today`,
      footnote: "Content reach over the last 14 days",
    },
  ]

  return (
    <div className="*:data-[slot=card]:from-secondary/5 *:data-[slot=card]:to-background dark:*:data-[slot=card]:bg-background grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title} className="@container/card">
          <CardHeader>
            <CardDescription className="flex items-center gap-2">
              <card.Icon className="size-4 text-primary" />
              {card.title}
            </CardDescription>
            <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
              {loading ? "Loading…" : card.value}
            </CardTitle>
            <CardAction>
              {card.growth !== null ? (
                <Badge variant="outline">
                  {card.direction === "up" ? <IconTrendingUp /> : <IconTrendingDown />}
                  {card.direction === "up" ? "+" : "-"}
                  {Math.abs(card.growth).toFixed(1)}%
                </Badge>
              ) : null}
            </CardAction>
          </CardHeader>
          <CardFooter className="flex-col items-start gap-1.5 text-sm">
            <div className="line-clamp-1 flex gap-2 font-medium">
              {loading ? "Loading…" : card.footer}
              {card.direction === "up" ? (
                <IconTrendingUp className="size-4" />
              ) : (
                <IconTrendingDown className="size-4" />
              )}
            </div>
            <div className="text-muted-foreground">{card.footnote}</div>
            {error && (
              <div className="text-muted-foreground text-xs text-red-500">{error}</div>
            )}
          </CardFooter>
        </Card>
      ))}
    </div>
  )
}
