import { AlertTriangle } from "lucide-react"
import { AttendanceDashboard } from "@/components/attendance-dashboard"
import { getDashboardData } from "@/lib/db"

export const dynamic = "force-dynamic"

export default async function Page() {
  let initialData = null
  let errorMessage: string | null = null

  try {
    initialData = await getDashboardData()
  } catch (error) {
    errorMessage =
      error instanceof Error
        ? error.message
        : "Tidak dapat terhubung ke database Turso."
  }

  if (initialData) {
    return <AttendanceDashboard initialData={initialData} />
  }

  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <div className="max-w-md rounded-2xl border border-destructive/30 bg-card p-6 text-center shadow-sm">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertTriangle className="size-6" />
        </div>
        <h1 className="mt-4 text-lg font-semibold">
          Koneksi Database Turso Bermasalah
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{errorMessage}</p>
        <p className="mt-3 text-xs text-muted-foreground">
          Pastikan <code>TURSO_DATABASE_URL</code> dan{" "}
          <code>TURSO_AUTH_TOKEN</code> di file <code>.env</code> sudah benar
          dan database aktif.
        </p>
      </div>
    </main>
  )
}
