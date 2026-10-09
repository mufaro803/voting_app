"use client"

// Imports
import { motion } from "framer-motion"
import { AuthTabs } from "@/components/authentication/auth-tabs"
import { useRouter } from "next/navigation"
import { useEffect, Suspense } from "react"
import { useAuth } from "@/context/auth-context"
import { ClipLoader } from "react-spinners"

// Unified Login / Registration Landing Page
export default function LandingPage() {
    const router = useRouter()
    const { isAuthenticated, emailVerified, loading } = useAuth()

    // Redirect verified users to home
    useEffect(() => {
        if (!loading && isAuthenticated && emailVerified) {
            router.replace("/home")
        }
    }, [isAuthenticated, emailVerified, loading, router])

    // Loading state
    if (loading) {
        return (
            <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
                <ClipLoader color="#000" size={50} />
            </div>
        )
    }

    // If already authenticated, don't render while redirecting
    if (isAuthenticated && emailVerified) {
        return null
    }

    return (
        <div className="bg-muted flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
            <motion.div
                className="flex w-full flex-col items-center gap-6"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Suspense fallback={<ClipLoader color="#000" size={40} />}>
                    <AuthTabs />
                </Suspense>
            </motion.div>
        </div>
    )
}