'use client';

import { CategoryFeed } from '@/components/HomePage/CategoryFeed';

export default function FacultyPage() {
    return (
        <div className="min-h-screen bg-muted">
            <main className="p-4 sm:p-6">
                <CategoryFeed
                    category="faculty"
                    title="faculty"
                    description="Faculty and academic activity — departments, lectures, exams and campus academics."
                />
            </main>
        </div>
    );
}
