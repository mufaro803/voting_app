'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowBigUp, ArrowBigDown } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api-config';

type FeedPost = {
    id: number;
    username: string;
    profile_picture?: string;
    content: string;
    created_at: string;
    upvotes?: number;
    downvotes?: number;
    is_anonymous?: boolean;
};

export type FeedCategory = 'src' | 'faculty' | 'sports';

/**
 * Keyword sets used to classify posts. Posts are content-only in the data
 * model, so we bucket them heuristically: a post is treated as `faculty`
 * when it matches faculty terms, otherwise `sports`, otherwise `src`.
 */
const CATEGORY_KEYWORDS: Record<FeedCategory, string[]> = {
    faculty: [
        'faculty', 'lecturer', 'professor', 'department', 'academic', 'library',
        'exam', 'lecture', 'curriculum', 'course', 'class', 'marks', 'honours',
        'staff', 'research', 'thesis', 'module',
    ],
    src: [
        'src', 'student representative', 'council', 'election', 'treasurer',
        'manifesto', 'vote', 'voting', 'leadership', 'residence', 'housing',
        'dining', 'campus', 'fees', 'shuttle', 'booth', 'ballot', 'student',
    ],
    sports: [
        'sport', 'sports', 'football', 'soccer', 'rugby', 'netball', 'cricket',
        'basketball', 'athletics', 'varsity', 'match', 'fixture', 'tournament',
        'coach', 'team', 'league', 'player', 'gym', 'fitness', 'marathon',
        'swimming', 'scores',
    ],
};

const CATEGORY_LABELS: Record<FeedCategory, string> = {
    src: 'SRC',
    faculty: 'faculty',
    sports: 'sports',
};

function matchesCategory(post: FeedPost, category: FeedCategory): boolean {
    const text = `${post.content || ''} ${post.username || ''}`.toLowerCase();
    const terms = CATEGORY_KEYWORDS[category];
    return terms.some((term) => text.includes(term));
}

export function CategoryFeed({ category, title, description }: {
    category: FeedCategory;
    title: string;
    description: string;
}) {
    const [posts, setPosts] = useState<FeedPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                setIsLoading(true);
                setError(null);
                const response = await fetch(`${API_BASE_URL}/somaapp/get-all-posts/?page=1&limit=100`, {
                    method: 'GET',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                });
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const data = await response.json();
                if (active) setPosts(Array.isArray(data.posts) ? data.posts : []);
            } catch (err) {
                if (active) setError('Failed to load posts. Please try again later.');
            } finally {
                if (active) setIsLoading(false);
            }
        };
        load();
        return () => { active = false; };
    }, []);

    const filtered = useMemo(() => {
        // Feeds are exclusive so a post isn't shown in more than one tab:
        // faculty takes precedence, then sports, then SRC.
        return posts.filter((post) => {
            if (category === 'faculty') return matchesCategory(post, 'faculty');
            if (category === 'sports') {
                return matchesCategory(post, 'sports') && !matchesCategory(post, 'faculty');
            }
            return matchesCategory(post, 'src')
                && !matchesCategory(post, 'faculty')
                && !matchesCategory(post, 'sports');
        });
    }, [posts, category]);

    return (
        <section className="w-full p-4 sm:p-6">
            <div className="mb-4">
                <h1 className="text-xl font-semibold text-primary">{title}</h1>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>

            {isLoading && (
                <div className="space-y-3">
                    {[...Array(4)].map((_, index) => (
                        <div key={index} className="bg-background rounded-lg p-4 shadow-sm animate-pulse">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-full bg-gray-300" />
                                <div className="h-4 bg-gray-300 rounded w-32" />
                            </div>
                            <div className="h-4 bg-gray-300 rounded w-full mb-2" />
                            <div className="h-4 bg-gray-300 rounded w-2/3" />
                        </div>
                    ))}
                </div>
            )}

            {!isLoading && error && (
                <div className="text-center py-8 text-red-500 text-sm">{error}</div>
            )}

            {!isLoading && !error && filtered.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                    <p className="text-sm">No {CATEGORY_LABELS[category]} related posts yet.</p>
                </div>
            )}

            {!isLoading && !error && filtered.length > 0 && (
                <div className="space-y-3">
                    {filtered.map((post) => (
                        <div key={post.id} className="bg-background rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-3 mb-3">
                                <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center shrink-0">
                                    {post.profile_picture ? (
                                        <Image
                                            src={post.profile_picture}
                                            alt={post.username}
                                            width={40}
                                            height={40}
                                            className="object-cover"
                                        />
                                    ) : (
                                        <span className="text-blue-500 font-semibold text-lg">
                                            {(post.username || '?').charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-primary truncate">
                                        {post.is_anonymous ? 'Anonymous' : post.username}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {post.created_at ? new Date(post.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : ''}
                                    </p>
                                </div>
                            </div>
                            <p className="text-sm text-foreground whitespace-pre-wrap">{post.content}</p>
                            <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                    <ArrowBigUp className="w-4 h-4" /> {post.upvotes || 0}
                                </span>
                                <span className="flex items-center gap-1">
                                    <ArrowBigDown className="w-4 h-4" /> {post.downvotes || 0}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
