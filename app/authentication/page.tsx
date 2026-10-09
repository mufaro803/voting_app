"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

// Redirect to root login / registration page
export default function AuthPageRedirect() {
    const router = useRouter()

    useEffect(() => {
        router.replace("/")
    }, [router])

    return null
}

