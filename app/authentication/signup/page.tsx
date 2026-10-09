"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

// Redirect to unified auth page
export default function SignUpRedirect() {
    const router = useRouter()
    useEffect(() => {
        router.replace("/")
    }, [router])
    return null
}