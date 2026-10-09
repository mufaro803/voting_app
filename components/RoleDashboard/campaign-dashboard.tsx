'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
    Trophy,
    Users,
    FileText,
    Activity,
    ArrowLeft,
    ShieldCheck,
    UserRound,
    TrendingUp,
} from 'lucide-react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { API_BASE_URL } from '@/lib/api-config';
import { useAuth } from '@/context/auth-context';
import { useAppSelector } from '@/redux/hooks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export type CampaignRole = 'party' | 'candidate';

type HistoryPoint = { date: string; votes: number };

type DashPost = {
    id: number;
    content: string;
    upvotes?: number;
    downvotes?: number;
    comments?: unknown[];
    created_at?: string;
};

type DashData = {
    party?: Record<string, any>;
    candidate?: Record<string, any>;
    rank: number;
    total_parties?: number;
    total_candidates?: number;
    total_votes: number;
    supporters: number;
    vote_history: HistoryPoint[];
    posts: DashPost[];
    posts_count: number;
    engagement: number;
};

const ROLE_META: Record<CampaignRole, { endpoint: string; label: string; title: string; Icon: typeof ShieldCheck }> = {
    party: {
        endpoint: 'get-party-dashboard',
        label: 'Party',
        title: 'Party Dashboard',
        Icon: ShieldCheck,
    },
    candidate: {
        endpoint: 'get-candidate-dashboard',
        label: 'Councillor',
        title: 'Councillor Dashboard',
        Icon: UserRound,
    },
};

function formatNumber(num: number): string {
    return (num || 0).toLocaleString('en-US');
}

export function CampaignDashboard({ role }: { role: CampaignRole }) {
    const router = useRouter();
    const { isAuthenticated, loading: authLoading } = useAuth();
    const currentUser = useAppSelector((state) => state.user);

    const meta = ROLE_META[role];

    const [data, setData] = useState<DashData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Redirect non-authenticated visitors to login.
    useEffect(() => {
        if (!authLoading && !isAuthenticated) {
            router.replace('/');
        }
    }, [authLoading, isAuthenticated, router]);

    useEffect(() => {
        if (!isAuthenticated) return;
        let cancelled = false;
        const run = async () => {
            try {
                setLoading(true);
                setError(null);
                const res = await fetch(`${API_BASE_URL}/somaapp/${meta.endpoint}/`);
                const json = await res.json().catch(() => ({}));
                if (!res.ok) throw new Error(json?.error || `HTTP ${res.status}`);
                if (!cancelled) setData(json as DashData);
            } catch (err) {
                if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load dashboard');
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        run();
        return () => {
            cancelled = true;
        };
    }, [isAuthenticated, meta.endpoint]);

    const entity = role === 'party' ? data?.party : data?.candidate;
    const entityName =
        (role === 'party' ? entity?.party_name : entity?.candidate_name) ||
        currentUser.fullName ||
        currentUser.username ||
        meta.label;
    const entityImage = role === 'party' ? entity?.logo : entity?.profile_picture;
    const subtitle =
        role === 'party'
            ? entity?.structure || 'Student Representative Council'
            : entity?.department || 'Faculty Councillor';
    const manifesto = entity?.manifesto || '';

    const totalBallots = data?.total_parties ?? data?.total_candidates ?? 0;

    const kpis = useMemo(
        () => [
            { title: 'Total Votes', value: formatNumber(data?.total_votes ?? 0), Icon: Trophy, hint: 'Ballots earned so far' },
            { title: 'Supporters', value: formatNumber(data?.supporters ?? 0), Icon: Users, hint: 'Confirmed backers' },
            { title: 'Standing', value: data ? `#${data.rank} / ${totalBallots}` : '—', Icon: TrendingUp, hint: 'Rank among all' },
            { title: 'Posts', value: formatNumber(data?.posts_count ?? 0), Icon: FileText, hint: `${formatNumber(data?.engagement ?? 0)} interactions` },
        ],
        [data, totalBallots]
    );

    // Daily vote gains derived from the cumulative history.
    const dailyVotes = useMemo(() => {
        const history = data?.vote_history ?? [];
        return history.map((point, i) => {
            const gained =
                i === 0
                    ? history.length > 1
                        ? Math.max(0, history[1].votes - point.votes)
                        : 0
                    : Math.max(0, point.votes - history[i - 1].votes);
            return { date: point.date, gained };
        });
    }, [data]);

    return (
        <div className="min-h-screen bg-background font-playfair-display">
            {/* Header */}
            <div className="border-b bg-gradient-to-r from-secondary/5 to-background">
                <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-6">
                    <Button variant="ghost" size="sm" asChild className="-ml-2">
                        <Link href="/home">
                            <ArrowLeft className="mr-1 size-4" />
                            Back to Home
                        </Link>
                    </Button>
                    <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
                        <meta.Icon className="size-4 text-primary" />
                        <span>{meta.title}</span>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-6xl space-y-6 px-4 py-6">
                {/* Identity card */}
                <Card>
                    <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-center">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-2xl font-semibold text-blue-500 dark:bg-blue-900/20">
                            {entityImage ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={entityImage} alt={entityName} className="h-full w-full object-cover" />
                            ) : (
                                entityName.charAt(0).toUpperCase()
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <h1 className="truncate text-2xl font-semibold">{entityName}</h1>
                            <p className="text-sm text-muted-foreground">{subtitle}</p>
                            {manifesto && (
                                <p className="mt-2 line-clamp-2 text-sm text-foreground/80">{manifesto}</p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {error && (
                    <Card className="border-red-200 bg-red-50 dark:bg-red-950/30">
                        <CardContent className="flex items-center justify-between py-4 text-sm text-red-700 dark:text-red-300">
                            <span>{error}</span>
                            <Button size="sm" variant="outline" onClick={() => setData(null)}>
                                Retry
                            </Button>
                        </CardContent>
                    </Card>
                )}

                {/* KPI cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {kpis.map((k) => (
                        <Card key={k.title} className="@container/card">
                            <CardHeader className="pb-2">
                                <CardDescription className="flex items-center gap-2">
                                    <k.Icon className="size-4 text-primary" />
                                    {k.title}
                                </CardDescription>
                                <CardTitle className="text-2xl font-semibold tabular-nums">
                                    {loading ? 'Loading…' : k.value}
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                    <Activity className="size-3" />
                                    {k.hint}
                                </p>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Vote trend */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Card className="min-w-0 overflow-hidden">
                        <CardHeader>
                            <CardTitle>Vote Momentum</CardTitle>
                            <CardDescription>Cumulative votes over the last 14 days</CardDescription>
                        </CardHeader>
                        <CardContent className="h-[260px] w-full">
                            {loading ? (
                                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading…</div>
                            ) : !data?.vote_history?.length ? (
                                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No data yet</div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={data.vote_history} margin={{ left: 4, right: 12, top: 8 }}>
                                        <defs>
                                            <linearGradient id="voteFill" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="0%" stopColor="rgb(59,130,246)" stopOpacity={0.35} />
                                                <stop offset="100%" stopColor="rgb(59,130,246)" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="date"
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            minTickGap={32}
                                            tickFormatter={(v: string) =>
                                                new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                            }
                                        />
                                        <YAxis tickLine={false} axisLine={false} width={40} />
                                        <Tooltip
                                            contentStyle={{ borderRadius: 12, fontSize: 12 }}
                                            labelFormatter={(v) => new Date(String(v)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        />
                                        <Area type="monotone" dataKey="votes" stroke="rgb(59,130,246)" fill="url(#voteFill)" strokeWidth={2} />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="min-w-0 overflow-hidden">
                        <CardHeader>
                            <CardTitle>Daily Vote Gains</CardTitle>
                            <CardDescription>New votes earned each day</CardDescription>
                        </CardHeader>
                        <CardContent className="h-[260px] w-full">
                            {loading ? (
                                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Loading…</div>
                            ) : !dailyVotes.length ? (
                                <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No data yet</div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={dailyVotes} margin={{ left: 4, right: 12, top: 8 }}>
                                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                                        <XAxis
                                            dataKey="date"
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            minTickGap={32}
                                            tickFormatter={(v: string) =>
                                                new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                            }
                                        />
                                        <YAxis tickLine={false} axisLine={false} width={40} allowDecimals={false} />
                                        <Tooltip
                                            cursor={{ fill: 'rgba(59,130,246,0.08)' }}
                                            contentStyle={{ borderRadius: 12, fontSize: 12 }}
                                            labelFormatter={(v) => new Date(String(v)).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            formatter={(value) => [`${value} votes`, 'Gained']}
                                        />
                                        <Bar dataKey="gained" fill="rgb(59,130,246)" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Posts */}
                <Card>
                    <CardHeader>
                        <CardTitle>Campaign Posts</CardTitle>
                        <CardDescription>Latest activity published from this account</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {loading ? (
                            <p className="text-sm text-muted-foreground">Loading…</p>
                        ) : !data?.posts?.length ? (
                            <p className="text-sm text-muted-foreground">
                                No posts yet. <Link href="/home/add" className="text-primary underline">Create your first post</Link>.
                            </p>
                        ) : (
                            data.posts.map((p) => (
                                <div key={p.id} className="rounded-lg border p-3">
                                    <p className="line-clamp-3 text-sm text-foreground/90">{p.content}</p>
                                    <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                                        <span>▲ {formatNumber(p.upvotes ?? 0)}</span>
                                        <span>▼ {formatNumber(p.downvotes ?? 0)}</span>
                                        <span>💬 {formatNumber((p.comments ?? []).length)}</span>
                                        {p.created_at && (
                                            <span className="ml-auto">
                                                {new Date(p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
