'use client';

import { CategoryFeed } from '@/components/HomePage/CategoryFeed';

export default function SrcPage() {
    return (
        <div className="min-h-screen bg-muted">
            <main className="p-4 sm:p-6">
                <CategoryFeed
                    category="src"
                    title="SRC"
                    description="Student Representative Council news, elections, governance and campus issues."
                />
            </main>
        </div>
    );
}
