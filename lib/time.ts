const JAKARTA_TIMEZONE = "Asia/Jakarta"

/**
 * Returns today's date string in YYYY-MM-DD format for Asia/Jakarta (WIB).
 */
export function getJakartaDate(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

/**
 * Returns current time string in HH:mm:ss (24-hour) format for Asia/Jakarta (WIB).
 */
export function getJakartaTime(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: JAKARTA_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date)
}

/**
 * Formats a YYYY-MM-DD string into a readable Indonesian date, e.g., "Selasa, 8 Des 2026".
 */
export function formatIndonesianDate(dateStr: string): string {
  const [year, month, day] = dateStr.split("-").map(Number)
  if (!year || !month || !day) return dateStr
  const utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0))
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: JAKARTA_TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(utcDate)
}

/**
 * Calculates work duration label between two HH:mm:ss strings.
 */
export function formatWorkDuration(
  checkIn: string | null,
  checkOut: string | null
): string | null {
  if (!checkIn || !checkOut) return null
  const [inH, inM, inS] = checkIn.split(":").map(Number)
  const [outH, outM, outS] = checkOut.split(":").map(Number)
  if (
    [inH, inM, inS, outH, outM, outS].some((n) => Number.isNaN(n))
  ) {
    return null
  }
  const startSeconds = inH * 3600 + inM * 60 + inS
  const endSeconds = outH * 3600 + outM * 60 + outS
  const diff = Math.max(0, endSeconds - startSeconds)
  const hours = Math.floor(diff / 3600)
  const minutes = Math.floor((diff % 3600) / 60)
  if (hours === 0) return `${minutes} mnt`
  return `${hours} jam ${minutes} mnt`
}
