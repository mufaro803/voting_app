import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** True if the address is a UFH student email (one local part, ending in @ufh.ac.za). */
export function isUfhStudentEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase()
  return /^[^@\s]+@ufh\.ac\.za$/.test(normalized)
}

/** True for the frontend demo/seed domain used by the hardcoded mock accounts. */
export function isConnectWebDemoEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase()
  return /^[^@\s]+@connectweb\.ac\.za$/.test(normalized)
}

const EXTRA_ALLOWED_AUTH_EMAIL = "09munashealvinrukuni@gmail.com"

/** UFH student emails, hardcoded demo accounts, plus explicitly allowed addresses. */
export function isAllowedConnectWebAuthEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase()
  if (normalized === EXTRA_ALLOWED_AUTH_EMAIL) return true
  return isUfhStudentEmail(email) || isConnectWebDemoEmail(email)
}

/** Emails / usernames / structures treated as administrator for the frontend demo. */
const ADMIN_EMAILS = ["admin@connectweb.ac.za", "admin@ufh.ac.za"]
const ADMIN_USERNAMES = ["admin_user", "admin"]
const ADMIN_STRUCTURES = ["Central Administration"]

/** True if the given email belongs to an admin account. */
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false
  return ADMIN_EMAILS.includes(email.trim().toLowerCase())
}

/** True if the user (from Redux / mock session) should be treated as an admin. */
export function isAdminUser(user?: { email?: string | null; username?: string | null; structure?: string | null } | null): boolean {
  if (!user) return false
  const email = (user.email || "").trim().toLowerCase()
  const username = (user.username || "").trim().toLowerCase()
  const structure = (user.structure || "").trim()
  return ADMIN_EMAILS.includes(email) || ADMIN_USERNAMES.includes(username) || ADMIN_STRUCTURES.includes(structure)
}

/** Party command-centre demo accounts (linked to a registered party in the seed data). */
const PARTY_ACCOUNT_EMAILS = ["daso@connectweb.ac.za"]
const PARTY_ACCOUNT_USERNAMES = ["daso_ufh"]

/** Candidate / councillor campaign demo accounts (linked to a registered candidate). */
const CANDIDATE_ACCOUNT_EMAILS = ["councillor@connectweb.ac.za", "thabo@connectweb.ac.za", "lintle@connectweb.ac.za"]
const CANDIDATE_ACCOUNT_USERNAMES = ["councillor_nomvula", "thabo_mkhize", "lintle_wekwatiwe"]

/** True if the given email belongs to a party account. */
export function isPartyEmail(email?: string | null): boolean {
  if (!email) return false
  return PARTY_ACCOUNT_EMAILS.includes(email.trim().toLowerCase())
}

/** True if the given email belongs to a candidate account. */
export function isCandidateEmail(email?: string | null): boolean {
  if (!email) return false
  return CANDIDATE_ACCOUNT_EMAILS.includes(email.trim().toLowerCase())
}

/** True if the user should be treated as a party account. */
export function isPartyUser(user?: { email?: string | null; username?: string | null } | null): boolean {
  if (!user) return false
  const email = (user.email || "").trim().toLowerCase()
  const username = (user.username || "").trim().toLowerCase()
  return PARTY_ACCOUNT_EMAILS.includes(email) || PARTY_ACCOUNT_USERNAMES.includes(username)
}

/** True if the user should be treated as a candidate / councillor account. */
export function isCandidateUser(user?: { email?: string | null; username?: string | null } | null): boolean {
  if (!user) return false
  const email = (user.email || "").trim().toLowerCase()
  const username = (user.username || "").trim().toLowerCase()
  return CANDIDATE_ACCOUNT_EMAILS.includes(email) || CANDIDATE_ACCOUNT_USERNAMES.includes(username)
}

/** Post-login landing route for a given email address. */
export function getLoginRedirect(email?: string | null): string {
  if (isAdminEmail(email)) return "/admin"
  if (isPartyEmail(email)) return "/party-dashboard"
  if (isCandidateEmail(email)) return "/candidate-dashboard"
  return "/home"
}

/** In-app dashboard route for the given user, or null for regular students. */
export function getDashboardRoute(user?: { email?: string | null; username?: string | null; structure?: string | null } | null): string | null {
  if (isAdminUser(user)) return "/admin"
  if (isPartyUser(user)) return "/party-dashboard"
  if (isCandidateUser(user)) return "/candidate-dashboard"
  return null
}