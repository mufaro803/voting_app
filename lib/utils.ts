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