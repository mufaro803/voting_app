'use client';

import { CategoryFeed } from '@/components/HomePage/CategoryFeed';

export default function SportsPage() {
    return (
        <div className="min-h-screen bg-muted">
            <main className="p-4 sm:p-6">
                <CategoryFeed
                    category="sports"
                    title="Sports"
                    description="Campus sport — matches, fixtures, teams, tournaments and varsity results."
                />
            </main>
        </div>
    );
}
