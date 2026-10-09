"use client"

import { cn, isAllowedConnectWebAuthEmail } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Link from "next/link"
import { useState, SyntheticEvent, useEffect, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ClipLoader } from "react-spinners"
import { CheckCircle2, XCircle, Eye, EyeOff, AtSign, GraduationCap, Flag, Landmark } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { useTheme } from "next-themes"
import { motion, AnimatePresence } from "framer-motion"

const USERNAME_REGEX = /^[a-z0-9_]+$/

type Role = "student" | "party" | "councillor"
type AuthMode = "login" | "register"

export function AuthTabs({ className, ...props }: React.ComponentProps<"div">) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const { login, signup, checkExistingUserData, refreshUserData, registerParty, registerCandidate } = useAuth()
    const { theme } = useTheme()

    // Role & Mode State
    const [role, setRole] = useState<Role>("student")
    const [mode, setMode] = useState<AuthMode>("login")

    // UI Feedback State
    const [errorMessage, setErrorMessage] = useState("")
    const [successMessage, setSuccessMessage] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [mounted, setMounted] = useState(false)

    // Common Credentials State
    const [loginEmail, setLoginEmail] = useState("")
    const [loginPassword, setLoginPassword] = useState("")
    const [isLoginEmailValid, setIsLoginEmailValid] = useState<boolean | null>(null)

    // Student Registration State
    const [fullName, setFullName] = useState("")
    const [username, setUsername] = useState("")
    const [regEmail, setRegEmail] = useState("")
    const [regPassword, setRegPassword] = useState("")
    const [structure, setStructure] = useState("")
    const [isRegEmailValid, setIsRegEmailValid] = useState<boolean | null>(null)
    const [isUsernameAvailable, setIsUsernameAvailable] = useState<boolean | null>(null)
    const [isCheckingUsername, setIsCheckingUsername] = useState(false)
    const [isUsernameFocused, setIsUsernameFocused] = useState(false)
    const [hasUsernameSpaces, setHasUsernameSpaces] = useState(false)
    const [hasSpecialChars, setHasSpecialChars] = useState(false)

    // Party Registration State
    const [partyName, setPartyName] = useState("")
    const [partyLeader, setPartyLeader] = useState("")
    const [partyManifesto, setPartyManifesto] = useState("")
    const [partyStructure, setPartyStructure] = useState("ISRC")
    const [partyLogo, setPartyLogo] = useState("")
    const [partyWebsite, setPartyWebsite] = useState("")
    const [partyFacebook, setPartyFacebook] = useState("")
    const [partyTwitter, setPartyTwitter] = useState("")
    const [partyInstagram, setPartyInstagram] = useState("")
    const [partyLinkedin, setPartyLinkedin] = useState("")
    const [partyYoutube, setPartyYoutube] = useState("")
    const [partyTiktok, setPartyTiktok] = useState("")
    const [partyEmail, setPartyEmail] = useState("")
    const [partyPassword, setPartyPassword] = useState("")

    // Councillor Registration State
    const [councillorName, setCouncillorName] = useState("")
    const [councillorDepartment, setCouncillorDepartment] = useState("")
    const [councillorStructure, setCouncillorStructure] = useState("ISRC")
    const [councillorManifesto, setCouncillorManifesto] = useState("")
    const [councillorProfilePicture, setCouncillorProfilePicture] = useState("")
    const [councillorWebsite, setCouncillorWebsite] = useState("")
    const [councillorFacebook, setCouncillorFacebook] = useState("")
    const [councillorTwitter, setCouncillorTwitter] = useState("")
    const [councillorInstagram, setCouncillorInstagram] = useState("")
    const [councillorLinkedin, setCouncillorLinkedin] = useState("")
    const [councillorYoutube, setCouncillorYoutube] = useState("")
    const [councillorTiktok, setCouncillorTiktok] = useState("")
    const [councillorEmail, setCouncillorEmail] = useState("")
    const [councillorPassword, setCouncillorPassword] = useState("")

    useEffect(() => { setMounted(true) }, [])

    // Initialize Role and Mode from URL Search Parameters
    useEffect(() => {
        const paramRole = searchParams.get("role")
        if (paramRole === "party" || paramRole === "councillor" || paramRole === "student") {
            setRole(paramRole)
        }
        const paramMode = searchParams.get("mode")
        if (paramMode === "register" || paramMode === "login") {
            setMode(paramMode)
        }
    }, [searchParams])

    // Reset notifications on role/mode change
    useEffect(() => {
        setErrorMessage("")
        setSuccessMessage("")
        setShowPassword(false)
    }, [role, mode])

    // Login email validation
    useEffect(() => {
        if (loginEmail === "") { setIsLoginEmailValid(null); return }
        setIsLoginEmailValid(role === "student" ? isAllowedConnectWebAuthEmail(loginEmail) : loginEmail.includes("@"))
    }, [loginEmail, role])

    // Register email validation (student)
    useEffect(() => {
        if (regEmail === "") { setIsRegEmailValid(null); return }
        setIsRegEmailValid(isAllowedConnectWebAuthEmail(regEmail))
    }, [regEmail])

    // Username availability check
    const checkUsernameAvailability = useCallback(async (uname: string) => {
        const lowercaseUsername = uname.toLowerCase()
        if (lowercaseUsername.includes(" ")) { setHasUsernameSpaces(true); setHasSpecialChars(false); setIsUsernameAvailable(null); setIsCheckingUsername(false); return }
        setHasUsernameSpaces(false)
        if (!USERNAME_REGEX.test(lowercaseUsername)) { setHasSpecialChars(true); setIsUsernameAvailable(null); setIsCheckingUsername(false); return }
        setHasSpecialChars(false)
        if (lowercaseUsername === "") { setIsUsernameAvailable(null); setIsCheckingUsername(false); return }
        setIsCheckingUsername(true)
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_CHECK_USERNAME_AVAILABILITY}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username: lowercaseUsername }),
            })
            const data = await response.json()
            setIsUsernameAvailable(data.available)
        } catch {
            setIsUsernameAvailable(null)
        } finally {
            setIsCheckingUsername(false)
        }
    }, [])

    // Debounced username check
    useEffect(() => {
        const timer = setTimeout(() => {
            const lc = username.toLowerCase()
            if (lc.trim() === "") { setIsUsernameAvailable(null); setIsCheckingUsername(false); setHasUsernameSpaces(false); setHasSpecialChars(false); return }
            if (lc.includes(" ")) { setHasUsernameSpaces(true); setHasSpecialChars(false); setIsUsernameAvailable(null); setIsCheckingUsername(false); return }
            if (!USERNAME_REGEX.test(lc)) { setHasSpecialChars(true); setHasUsernameSpaces(false); setIsUsernameAvailable(null); setIsCheckingUsername(false); return }
            if (lc && isUsernameFocused) { checkUsernameAvailability(lc) }
            else if (!isUsernameFocused && lc.trim() !== "") { setIsCheckingUsername(false) }
        }, 100)
        return () => clearTimeout(timer)
    }, [username, checkUsernameAvailability, isUsernameFocused])

    // Image Upload Converter
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: "partyLogo" | "councillorProfile") => {
        const file = e.target.files?.[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = (event) => {
                const base64 = event.target?.result as string
                if (target === "partyLogo") {
                    setPartyLogo(base64)
                } else {
                    setCouncillorProfilePicture(base64)
                }
            }
            reader.readAsDataURL(file)
        }
    }

    // Unified Login Handler
    const handleLoginSubmit = (e: SyntheticEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setErrorMessage("")
        setSuccessMessage("")

        const trimmedEmail = loginEmail.trim()
        const trimmedPassword = loginPassword.trim()

        if (role === "student" && !isAllowedConnectWebAuthEmail(trimmedEmail)) {
            setErrorMessage("Please use your UFH student email (ending in @ufh.ac.za)")
            setIsLoading(false); return
        }
        if (trimmedEmail === "") { setErrorMessage("Fill in your email"); setIsLoading(false); return }
        if (trimmedPassword.length < 6) { setErrorMessage("Password must be at least 6 characters"); setIsLoading(false); return }

        login(trimmedEmail, trimmedPassword)
            .then(async (result) => {
                if (result.success) {
                    await refreshUserData()
                    router.push("/home")
                } else {
                    setErrorMessage(result.message)
                }
            })
            .catch(() => setErrorMessage("An error occurred during login. Please try again."))
            .finally(() => setIsLoading(false))
    }

    // Student Register Handler
    const handleStudentRegisterSubmit = (e: SyntheticEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setErrorMessage("")
        setSuccessMessage("")

        const trimmedFullName = fullName.trim()
        const trimmedUsername = username.trim().toLowerCase()
        const trimmedEmail = regEmail.trim()
        const trimmedPassword = regPassword.trim()

        if (trimmedFullName === "") { setErrorMessage("Please enter your full name"); setIsLoading(false); return }
        if (trimmedFullName.length < 2) { setErrorMessage("Full name must be at least 2 characters"); setIsLoading(false); return }
        if (!isAllowedConnectWebAuthEmail(trimmedEmail)) { setErrorMessage("Please use your UFH student email (ending in @ufh.ac.za)"); setIsLoading(false); return }
        if (trimmedEmail === "") { setErrorMessage("Fill in your email"); setIsLoading(false); return }
        if (trimmedPassword.length < 6) { setErrorMessage("Password must be at least 6 characters"); setIsLoading(false); return }
        if (structure === "") { setErrorMessage("Please select your campus"); setIsLoading(false); return }

        checkExistingUserData(trimmedUsername, trimmedEmail)
            .then(checkResult => {
                if (!checkResult.success) { setErrorMessage(checkResult.message); setIsLoading(false); return }
                return signup(trimmedUsername, trimmedEmail, trimmedPassword, trimmedFullName, structure)
            })
            .then(async (result) => {
                if (result && result.success) {
                    await refreshUserData()
                    router.push("/home")
                } else if (result) {
                    setErrorMessage(result.message)
                }
            })
            .catch(() => setErrorMessage("An error occurred during sign up"))
            .finally(() => setIsLoading(false))
    }

    // Party Register Handler
    const handlePartyRegisterSubmit = async (e: SyntheticEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setErrorMessage("")
        setSuccessMessage("")

        if (!partyName.trim()) { setErrorMessage("Party name is required"); setIsLoading(false); return }
        if (!partyEmail.trim()) { setErrorMessage("Representative email is required"); setIsLoading(false); return }
        if (partyPassword.length < 6) { setErrorMessage("Password must be at least 6 characters"); setIsLoading(false); return }

        const partyPayload = {
            party_name: partyName.trim(),
            party_leader: partyLeader.trim(),
            manifesto: partyManifesto.trim(),
            structure: partyStructure,
            logo: partyLogo,
            website: partyWebsite.trim(),
            facebook: partyFacebook.trim(),
            twitter: partyTwitter.trim(),
            instagram: partyInstagram.trim(),
            linkedin: partyLinkedin.trim(),
            youtube: partyYoutube.trim(),
            tiktok: partyTiktok.trim(),
            email: partyEmail.trim(),
        }

        const partyResult = await registerParty(partyPayload)
        if (!partyResult.success) {
            setErrorMessage(partyResult.message)
            setIsLoading(false)
            return
        }

        // Create representative login account
        const sanitizedUsername = partyName.toLowerCase().replace(/[^a-z0-9_]/g, "_")
        const signupRes = await signup(sanitizedUsername, partyEmail.trim(), partyPassword.trim(), partyName.trim(), partyStructure)

        if (signupRes.success) {
            await refreshUserData()
            setSuccessMessage("Party registered successfully! Logging in...")
            setTimeout(() => router.push("/home"), 1500)
        } else {
            setSuccessMessage("Party registered! You can now log in with your credentials.")
            setMode("login")
        }
        setIsLoading(false)
    }

    // Councillor Register Handler
    const handleCouncillorRegisterSubmit = async (e: SyntheticEvent) => {
        e.preventDefault()
        setIsLoading(true)
        setErrorMessage("")
        setSuccessMessage("")

        if (!councillorName.trim()) { setErrorMessage("Candidate name is required"); setIsLoading(false); return }
        if (!councillorDepartment) { setErrorMessage("Please select your faculty/department"); setIsLoading(false); return }
        if (!councillorEmail.trim()) { setErrorMessage("Candidate email is required"); setIsLoading(false); return }
        if (councillorPassword.length < 6) { setErrorMessage("Password must be at least 6 characters"); setIsLoading(false); return }

        const candidatePayload = {
            candidate_name: councillorName.trim(),
            department: councillorDepartment,
            structure: councillorStructure,
            manifesto: councillorManifesto.trim(),
            profile_picture: councillorProfilePicture,
            website: councillorWebsite.trim(),
            facebook: councillorFacebook.trim(),
            twitter: councillorTwitter.trim(),
            instagram: councillorInstagram.trim(),
            linkedin: councillorLinkedin.trim(),
            youtube: councillorYoutube.trim(),
            tiktok: councillorTiktok.trim(),
            email: councillorEmail.trim(),
        }

        const candidateResult = await registerCandidate(candidatePayload)
        if (!candidateResult.success) {
            setErrorMessage(candidateResult.message)
            setIsLoading(false)
            return
        }

        // Create candidate login account
        const sanitizedUsername = councillorName.toLowerCase().replace(/[^a-z0-9_]/g, "_")
        const signupRes = await signup(sanitizedUsername, councillorEmail.trim(), councillorPassword.trim(), councillorName.trim(), councillorStructure)

        if (signupRes.success) {
            await refreshUserData()
            setSuccessMessage("Councillor registered successfully! Logging in...")
            setTimeout(() => router.push("/home"), 1500)
        } else {
            setSuccessMessage("Councillor registered! You can now log in with your credentials.")
            setMode("login")
        }
        setIsLoading(false)
    }

    const isExpanded = mode === "register" && (role === "party" || role === "councillor")

    return (
        <div className={cn("flex flex-col gap-6 w-full mx-auto transition-all duration-300", isExpanded ? "max-w-xl" : "max-w-sm", className)} {...props}>
            <Card className="bg-background border rounded-3xl font-comfortaa shadow-lg overflow-hidden">
                <CardHeader className="text-center pb-2 pt-6">
                    <div className="flex flex-col gap-2 items-center">
                        {mounted && (
                            <img
                                src={theme === "dark" ? "/icons8-light-box-480.png" : "/icons8-box-480.png"}
                                alt="Box Logo"
                                className="w-16 h-16 object-contain"
                            />
                        )}
                        <CardTitle className="text-xl text-primary font-bold">
                            {role === "student" && "Student Portal"}
                            {role === "party" && "Political Party Portal"}
                            {role === "councillor" && "Councillor Portal"}
                        </CardTitle>
                        <CardDescription className="text-muted-foreground text-xs">
                            The Campus Square
                        </CardDescription>
                    </div>
                </CardHeader>

                <CardContent className="px-6 pb-6 pt-2">
                    {/* Role Selector Header */}
                    <div className="mb-4">
                        <Label className="text-xs font-semibold text-muted-foreground mb-1.5 block text-center">
                            Select Account Type
                        </Label>
                        <div className="grid grid-cols-3 gap-1 bg-muted p-1 rounded-2xl relative text-xs">
                            <button
                                type="button"
                                onClick={() => setRole("student")}
                                className={cn(
                                    "flex flex-col md:flex-row items-center justify-center gap-1 py-2 px-1 rounded-xl font-semibold transition-all relative z-10 cursor-pointer",
                                    role === "student" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <GraduationCap className="h-4 w-4 shrink-0" />
                                <span>Student</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole("party")}
                                className={cn(
                                    "flex flex-col md:flex-row items-center justify-center gap-1 py-2 px-1 rounded-xl font-semibold transition-all relative z-10 cursor-pointer",
                                    role === "party" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <Flag className="h-4 w-4 shrink-0" />
                                <span>Party</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole("councillor")}
                                className={cn(
                                    "flex flex-col md:flex-row items-center justify-center gap-1 py-2 px-1 rounded-xl font-semibold transition-all relative z-10 cursor-pointer",
                                    role === "councillor" ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <Landmark className="h-4 w-4 shrink-0" />
                                <span>Councillor</span>
                            </button>

                            {/* Active Role pill animation */}
                            <motion.div
                                className="absolute top-1 bottom-1 bg-background rounded-xl shadow-sm"
                                layout
                                transition={{ type: "spring", stiffness: 350, damping: 30 }}
                                style={{
                                    left: role === "student" ? "4px" : role === "party" ? "33.33%" : "66.66%",
                                    width: "calc(33.33% - 4px)"
                                }}
                            />
                        </div>
                    </div>

                    {/* Mode Toggle (Login vs Create Account) */}
                    <div className="flex mb-5 bg-muted/60 rounded-full p-1 relative text-xs font-semibold">
                        <button
                            type="button"
                            onClick={() => setMode("login")}
                            className={cn(
                                "flex-1 py-2 rounded-full transition-all relative z-10 cursor-pointer text-center",
                                mode === "login" ? "text-foreground font-bold" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {role === "student" ? "Student Login" : role === "party" ? "Party Login" : "Councillor Login"}
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode("register")}
                            className={cn(
                                "flex-1 py-2 rounded-full transition-all relative z-10 cursor-pointer text-center",
                                mode === "register" ? "text-foreground font-bold" : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            {role === "student" ? "Register Student" : role === "party" ? "Register Party" : "Register Councillor"}
                        </button>
                        <motion.div
                            className="absolute top-1 bottom-1 bg-background rounded-full shadow-sm"
                            layout
                            transition={{ type: "spring", stiffness: 350, damping: 30 }}
                            style={{ left: mode === "login" ? "4px" : "50%", right: mode === "login" ? "50%" : "4px" }}
                        />
                    </div>

                    {/* Global Feedback Banner */}
                    {errorMessage && (
                        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 text-red-500 text-xs rounded-xl text-center font-medium">
                            {errorMessage}
                        </div>
                    )}
                    {successMessage && (
                        <div className="mb-4 p-3 bg-green-500/10 border border-green-500/30 text-green-500 text-xs rounded-xl text-center font-medium">
                            {successMessage}
                        </div>
                    )}

                    {/* Forms Switcher */}
                    <AnimatePresence mode="wait">
                        {mode === "login" ? (
                            /* UNIFIED LOGIN FORM */
                            <motion.div
                                key={`${role}-login`}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                <form onSubmit={handleLoginSubmit}>
                                    <div className="grid gap-4">
                                        <div className="grid gap-1.5">
                                            <Label htmlFor="login-email" className="flex justify-between items-center">
                                                <span className="text-sm font-bold text-primary">
                                                    {role === "student" ? "Student Email" : role === "party" ? "Party Email" : "Councillor Email"}
                                                </span>
                                                {isLoginEmailValid === true && <span className="text-green-500 text-xs">Valid</span>}
                                                {isLoginEmailValid === false && <span className="text-red-500 text-xs">Invalid</span>}
                                            </Label>
                                            <div className="relative">
                                                <Input
                                                    id="login-email"
                                                    type="email"
                                                    placeholder={role === "student" ? "studentnumber@ufh.ac.za" : "email@domain.com"}
                                                    required
                                                    value={loginEmail}
                                                    onChange={(e) => setLoginEmail(e.target.value)}
                                                    className="pr-10 rounded-full text-sm"
                                                />
                                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                    {isLoginEmailValid === true && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                                                    {isLoginEmailValid === false && <XCircle className="h-4 w-4 text-red-500" />}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid gap-1.5">
                                            <div className="flex items-center justify-between">
                                                <Label htmlFor="login-password" className="text-sm font-bold text-primary">Password</Label>
                                                <Link href="/authentication/resetpassword" className="text-xs underline text-primary underline-offset-4 hover:opacity-80">
                                                    Forgot password?
                                                </Link>
                                            </div>
                                            <div className="relative">
                                                <Input
                                                    id="login-password"
                                                    type="text"
                                                    required
                                                    placeholder="Enter your password"
                                                    value={loginPassword}
                                                    onChange={(e) => setLoginPassword(e.target.value)}
                                                    autoComplete="off"
                                                    className="pr-10 rounded-full text-sm"
                                                    style={{ WebkitTextSecurity: showPassword ? "none" : "disc" } as React.CSSProperties}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                                                >
                                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>
                                        </div>

                                        <Button
                                            type="submit"
                                            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer rounded-full mt-2"
                                            disabled={isLoading}
                                            size="lg"
                                        >
                                            {isLoading ? <ClipLoader color="#fff" size={20} /> : `Login as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
                                        </Button>
                                    </div>
                                </form>
                            </motion.div>
                        ) : role === "student" ? (
                            /* STUDENT REGISTRATION FORM */
                            <motion.div
                                key="student-register"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                <form onSubmit={handleStudentRegisterSubmit}>
                                    <div className="grid gap-3">
                                        <div className="grid gap-1">
                                            <Label htmlFor="reg-name" className="text-sm font-bold text-primary">Full Name</Label>
                                            <Input
                                                id="reg-name"
                                                type="text"
                                                placeholder="Enter full name"
                                                required
                                                value={fullName}
                                                onChange={(e) => setFullName(e.target.value)}
                                                className="rounded-full text-sm"
                                            />
                                        </div>

                                        <div className="grid gap-1">
                                            <Label htmlFor="reg-username" className="flex justify-between items-center">
                                                <span className="text-sm font-bold text-primary">Username</span>
                                                {hasUsernameSpaces && <span className="text-red-500 text-xs">No spaces</span>}
                                                {hasSpecialChars && <span className="text-red-500 text-xs">a-z, 0-9, _ only</span>}
                                                {isUsernameAvailable === true && !hasUsernameSpaces && !hasSpecialChars && <span className="text-green-500 text-xs">Available</span>}
                                                {isUsernameAvailable === false && !hasUsernameSpaces && !hasSpecialChars && <span className="text-red-500 text-xs">Taken</span>}
                                            </Label>
                                            <div className="relative">
                                                <div className="absolute left-3 top-1/2 -translate-y-1/2 border-r border-border pr-2">
                                                    <AtSign className="h-4 w-4 text-muted-foreground" />
                                                </div>
                                                <Input
                                                    id="reg-username"
                                                    type="text"
                                                    placeholder="Choose handle"
                                                    required
                                                    value={username.toLowerCase()}
                                                    onChange={(e) => setUsername(e.target.value.toLowerCase())}
                                                    onFocus={() => setIsUsernameFocused(true)}
                                                    onBlur={() => setIsUsernameFocused(false)}
                                                    className={cn("rounded-full pl-10 text-sm", (hasUsernameSpaces || hasSpecialChars || isUsernameAvailable === false) && "border-red-500", isUsernameAvailable === true && "border-green-500")}
                                                />
                                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                    {isCheckingUsername ? <ClipLoader color="rgb(37,99,235)" size={14} />
                                                        : (hasUsernameSpaces || hasSpecialChars || isUsernameAvailable === false) ? <XCircle className="h-4 w-4 text-red-500" />
                                                        : isUsernameAvailable === true ? <CheckCircle2 className="h-4 w-4 text-green-500" />
                                                        : null}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid gap-1">
                                            <Label htmlFor="reg-email" className="flex justify-between items-center">
                                                <span className="text-sm font-bold text-primary">Student Email</span>
                                                {isRegEmailValid === true && <span className="text-green-500 text-xs">Valid</span>}
                                                {isRegEmailValid === false && <span className="text-red-500 text-xs">Invalid</span>}
                                            </Label>
                                            <div className="relative">
                                                <Input
                                                    id="reg-email"
                                                    type="email"
                                                    placeholder="studentnumber@ufh.ac.za"
                                                    required
                                                    value={regEmail}
                                                    onChange={(e) => setRegEmail(e.target.value)}
                                                    className={cn("rounded-full pr-10 text-sm", isRegEmailValid === true && "border-green-500", isRegEmailValid === false && "border-red-500")}
                                                />
                                                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                    {isRegEmailValid === true && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                                                    {isRegEmailValid === false && <XCircle className="h-4 w-4 text-red-500" />}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid gap-1">
                                            <Label htmlFor="reg-password" className="text-sm font-bold text-primary">Password</Label>
                                            <div className="relative">
                                                <Input
                                                    id="reg-password"
                                                    type="text"
                                                    required
                                                    placeholder="Min 6 characters"
                                                    value={regPassword}
                                                    onChange={(e) => setRegPassword(e.target.value)}
                                                    autoComplete="off"
                                                    className="rounded-full pr-10 text-sm"
                                                    style={{ WebkitTextSecurity: showPassword ? "none" : "disc" } as React.CSSProperties}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                                                >
                                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="grid gap-1">
                                            <Label htmlFor="reg-campus" className="text-sm font-bold text-primary">Campus</Label>
                                            <Select value={structure} onValueChange={(value) => setStructure(value)}>
                                                <SelectTrigger className="w-full h-10 rounded-full border-input bg-background px-4 text-sm">
                                                    <SelectValue placeholder="Select campus" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="Alice SRC">Alice Campus</SelectItem>
                                                    <SelectItem value="East London SRC">East London Campus</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <Button
                                            type="submit"
                                            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer rounded-full mt-2"
                                            disabled={isLoading}
                                            size="lg"
                                        >
                                            {isLoading ? <ClipLoader color="#fff" size={20} /> : "Register Student"}
                                        </Button>
                                    </div>
                                </form>
                            </motion.div>
                        ) : role === "party" ? (
                            /* PARTY REGISTRATION FORM */
                            <motion.div
                                key="party-register"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                <form onSubmit={handlePartyRegisterSubmit} className="space-y-4 text-left">
                                    <div className="space-y-3">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-1">
                                            Party Information
                                        </h4>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div className="grid gap-1">
                                                <Label htmlFor="party-name" className="text-xs font-bold text-primary">Party Name *</Label>
                                                <Input
                                                    id="party-name"
                                                    placeholder="e.g. Student Alliance Party"
                                                    required
                                                    value={partyName}
                                                    onChange={(e) => setPartyName(e.target.value)}
                                                    className="rounded-xl text-sm"
                                                />
                                            </div>
                                            <div className="grid gap-1">
                                                <Label htmlFor="party-leader" className="text-xs font-bold text-primary">Party Leader</Label>
                                                <Input
                                                    id="party-leader"
                                                    placeholder="Leader full name"
                                                    value={partyLeader}
                                                    onChange={(e) => setPartyLeader(e.target.value)}
                                                    className="rounded-xl text-sm"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid gap-1">
                                            <Label htmlFor="party-structure" className="text-xs font-bold text-primary">Campus Structure *</Label>
                                            <Select value={partyStructure} onValueChange={(val) => setPartyStructure(val)}>
                                                <SelectTrigger className="w-full h-9 rounded-xl border-input bg-background text-sm">
                                                    <SelectValue placeholder="Select Structure" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="ISRC">ISRC</SelectItem>
                                                    <SelectItem value="Alice SRC">Alice SRC</SelectItem>
                                                    <SelectItem value="East London SRC">East London SRC</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="grid gap-1">
                                            <Label htmlFor="party-manifesto" className="text-xs font-bold text-primary">Party Manifesto</Label>
                                            <Textarea
                                                id="party-manifesto"
                                                placeholder="Describe party objectives and vision..."
                                                value={partyManifesto}
                                                onChange={(e) => setPartyManifesto(e.target.value)}
                                                className="rounded-xl text-xs min-h-[70px]"
                                            />
                                        </div>

                                        <div className="grid gap-1">
                                            <Label className="text-xs font-bold text-primary">Party Logo</Label>
                                            <div className="flex items-center gap-3">
                                                <Input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => handleFileUpload(e, "partyLogo")}
                                                    className="cursor-pointer text-xs rounded-xl flex-1"
                                                />
                                                {partyLogo && (
                                                    <img src={partyLogo} alt="Logo Preview" className="w-10 h-10 rounded-lg object-cover border" />
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-2">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-1">
                                            Representative Credentials
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div className="grid gap-1">
                                                <Label htmlFor="party-email" className="text-xs font-bold text-primary">Official Email *</Label>
                                                <Input
                                                    id="party-email"
                                                    type="email"
                                                    placeholder="party@ufh.ac.za"
                                                    required
                                                    value={partyEmail}
                                                    onChange={(e) => setPartyEmail(e.target.value)}
                                                    className="rounded-xl text-sm"
                                                />
                                            </div>
                                            <div className="grid gap-1">
                                                <Label htmlFor="party-password" className="text-xs font-bold text-primary">Password *</Label>
                                                <Input
                                                    id="party-password"
                                                    type="password"
                                                    placeholder="Min 6 characters"
                                                    required
                                                    value={partyPassword}
                                                    onChange={(e) => setPartyPassword(e.target.value)}
                                                    className="rounded-xl text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-2">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-1">
                                            Website & Social Media (Optional)
                                        </h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Input placeholder="Website URL" value={partyWebsite} onChange={(e) => setPartyWebsite(e.target.value)} className="rounded-xl text-xs h-8" />
                                            <Input placeholder="Facebook URL" value={partyFacebook} onChange={(e) => setPartyFacebook(e.target.value)} className="rounded-xl text-xs h-8" />
                                            <Input placeholder="X (Twitter) URL" value={partyTwitter} onChange={(e) => setPartyTwitter(e.target.value)} className="rounded-xl text-xs h-8" />
                                            <Input placeholder="Instagram URL" value={partyInstagram} onChange={(e) => setPartyInstagram(e.target.value)} className="rounded-xl text-xs h-8" />
                                            <Input placeholder="LinkedIn URL" value={partyLinkedin} onChange={(e) => setPartyLinkedin(e.target.value)} className="rounded-xl text-xs h-8" />
                                            <Input placeholder="TikTok URL" value={partyTiktok} onChange={(e) => setPartyTiktok(e.target.value)} className="rounded-xl text-xs h-8" />
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer rounded-full mt-4"
                                        disabled={isLoading}
                                        size="lg"
                                    >
                                        {isLoading ? <ClipLoader color="#fff" size={20} /> : "Register Political Party"}
                                    </Button>
                                </form>
                            </motion.div>
                        ) : (
                            /* COUNCILLOR REGISTRATION FORM */
                            <motion.div
                                key="councillor-register"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.2 }}
                            >
                                <form onSubmit={handleCouncillorRegisterSubmit} className="space-y-4 text-left">
                                    <div className="space-y-3">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-1">
                                            Candidate Profile
                                        </h4>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div className="grid gap-1">
                                                <Label htmlFor="councillor-name" className="text-xs font-bold text-primary">Candidate Name *</Label>
                                                <Input
                                                    id="councillor-name"
                                                    placeholder="Enter full name"
                                                    required
                                                    value={councillorName}
                                                    onChange={(e) => setCouncillorName(e.target.value)}
                                                    className="rounded-xl text-sm"
                                                />
                                            </div>

                                            <div className="grid gap-1">
                                                <Label htmlFor="councillor-dept" className="text-xs font-bold text-primary">Faculty / Department *</Label>
                                                <Select value={councillorDepartment} onValueChange={(val) => setCouncillorDepartment(val)}>
                                                    <SelectTrigger className="w-full h-9 rounded-xl border-input bg-background text-sm">
                                                        <SelectValue placeholder="Select Department" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Faculty Of Law">Faculty Of Law</SelectItem>
                                                        <SelectItem value="Management & Commerce">Management & Commerce</SelectItem>
                                                        <SelectItem value="Health Sciences">Health Sciences</SelectItem>
                                                        <SelectItem value="Social Sciences & Humanities">Social Sciences & Humanities</SelectItem>
                                                        <SelectItem value="Education">Education</SelectItem>
                                                        <SelectItem value="Science & Agriculture">Science & Agriculture</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>

                                        <div className="grid gap-1">
                                            <Label htmlFor="councillor-structure" className="text-xs font-bold text-primary">Campus Structure *</Label>
                                            <Select value={councillorStructure} onValueChange={(val) => setCouncillorStructure(val)}>
                                                <SelectTrigger className="w-full h-9 rounded-xl border-input bg-background text-sm">
                                                    <SelectValue placeholder="Select Structure" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="ISRC">ISRC</SelectItem>
                                                    <SelectItem value="Alice SRC">Alice SRC</SelectItem>
                                                    <SelectItem value="East London SRC">East London SRC</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="grid gap-1">
                                            <Label htmlFor="councillor-manifesto" className="text-xs font-bold text-primary">Campaign Manifesto</Label>
                                            <Textarea
                                                id="councillor-manifesto"
                                                placeholder="Describe your campaign promises and manifesto..."
                                                value={councillorManifesto}
                                                onChange={(e) => setCouncillorManifesto(e.target.value)}
                                                className="rounded-xl text-xs min-h-[70px]"
                                            />
                                        </div>

                                        <div className="grid gap-1">
                                            <Label className="text-xs font-bold text-primary">Profile Picture</Label>
                                            <div className="flex items-center gap-3">
                                                <Input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={(e) => handleFileUpload(e, "councillorProfile")}
                                                    className="cursor-pointer text-xs rounded-xl flex-1"
                                                />
                                                {councillorProfilePicture && (
                                                    <img src={councillorProfilePicture} alt="Profile Preview" className="w-10 h-10 rounded-full object-cover border" />
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-2">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-1">
                                            Candidate Credentials
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div className="grid gap-1">
                                                <Label htmlFor="councillor-email" className="text-xs font-bold text-primary">Candidate Email *</Label>
                                                <Input
                                                    id="councillor-email"
                                                    type="email"
                                                    placeholder="candidate@ufh.ac.za"
                                                    required
                                                    value={councillorEmail}
                                                    onChange={(e) => setCouncillorEmail(e.target.value)}
                                                    className="rounded-xl text-sm"
                                                />
                                            </div>
                                            <div className="grid gap-1">
                                                <Label htmlFor="councillor-password" className="text-xs font-bold text-primary">Password *</Label>
                                                <Input
                                                    id="councillor-password"
                                                    type="password"
                                                    placeholder="Min 6 characters"
                                                    required
                                                    value={councillorPassword}
                                                    onChange={(e) => setCouncillorPassword(e.target.value)}
                                                    className="rounded-xl text-sm"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-2">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground border-b pb-1">
                                            Website & Social Media (Optional)
                                        </h4>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Input placeholder="Website URL" value={councillorWebsite} onChange={(e) => setCouncillorWebsite(e.target.value)} className="rounded-xl text-xs h-8" />
                                            <Input placeholder="Facebook URL" value={councillorFacebook} onChange={(e) => setCouncillorFacebook(e.target.value)} className="rounded-xl text-xs h-8" />
                                            <Input placeholder="X (Twitter) URL" value={councillorTwitter} onChange={(e) => setCouncillorTwitter(e.target.value)} className="rounded-xl text-xs h-8" />
                                            <Input placeholder="Instagram URL" value={councillorInstagram} onChange={(e) => setCouncillorInstagram(e.target.value)} className="rounded-xl text-xs h-8" />
                                            <Input placeholder="LinkedIn URL" value={councillorLinkedin} onChange={(e) => setCouncillorLinkedin(e.target.value)} className="rounded-xl text-xs h-8" />
                                            <Input placeholder="TikTok URL" value={councillorTiktok} onChange={(e) => setCouncillorTiktok(e.target.value)} className="rounded-xl text-xs h-8" />
                                        </div>
                                    </div>

                                    <Button
                                        type="submit"
                                        className="w-full bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer rounded-full mt-4"
                                        disabled={isLoading}
                                        size="lg"
                                    >
                                        {isLoading ? <ClipLoader color="#fff" size={20} /> : "Register Councillor Candidate"}
                                    </Button>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </CardContent>
            </Card>

            {/* Footer */}
            <div className="font-comfortaa text-muted-foreground text-center text-xs text-balance">
                By continuing, you agree to our{" "}
                <Link href="/privacyPolicy" className="underline underline-offset-4 hover:text-primary">Privacy Policy</Link>{" "}
                and{" "}
                <Link href="/termsOfService" className="underline underline-offset-4 hover:text-primary">Terms of Service</Link>.
            </div>
        </div>
    )
}
