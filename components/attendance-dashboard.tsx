"use client"

import { useState } from "react"
import { Building2, CheckCircle2, Clock, LogOut, Users } from "lucide-react"
import { AttendanceHistory } from "@/components/attendance-history"
import {
  AttendancePanel,
  type FeedbackState,
} from "@/components/attendance-panel"
import { EmployeeDirectory } from "@/components/employee-directory"
import { LiveClock } from "@/components/live-clock"
import { Card } from "@/components/ui/card"
import { formatIndonesianDate } from "@/lib/time"
import type { AttendanceDashboardData } from "@/lib/types"

function Stat({
  label,
  value,
  hint,
  dotClass,
}: {
  label: string
  value: number
  hint: string
  dotClass: string
}) {
  return (
    <div className="p-4">
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <span className={`size-1.5 shrink-0 rounded-full ${dotClass}`} />
        {label}
      </div>
      <div className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">
        {value}
      </div>
      <div className="mt-0.5 text-xs text-muted-foreground">{hint}</div>
    </div>
  )
}

export function AttendanceDashboard({
  initialData,
}: {
  initialData: AttendanceDashboardData
}) {
  const [data, setData] = useState<AttendanceDashboardData>(initialData)
  const [siteScope, setSiteScope] = useState<string>("ALL")
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(
    initialData.employees[0]?.id ?? ""
  )
  const [filterDate, setFilterDate] = useState<string>("ALL")
  const [filterSite, setFilterSite] = useState<string>("ALL")
  const [submittingAction, setSubmittingAction] = useState<
    "check_in" | "check_out" | null
  >(null)
  const [isLoadingRecords, setIsLoadingRecords] = useState<boolean>(false)
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)

  async function refreshDashboard(
    nextDate: string = filterDate,
    nextSite: string = filterSite
  ) {
    setIsLoadingRecords(true)
    try {
      const params = new URLSearchParams()
      if (nextDate && nextDate !== "ALL") params.set("date", nextDate)
      if (nextSite && nextSite !== "ALL") params.set("site", nextSite)

      const res = await fetch(`/api/attendance?${params.toString()}`, {
        cache: "no-store",
      })
      if (!res.ok) {
        throw new Error("Gagal memuat ulang data absensi.")
      }
      const nextData = (await res.json()) as AttendanceDashboardData
      setData(nextData)
    } catch {
      setFeedback({
        type: "error",
        message: "Gagal menyinkronkan data terbaru dari server.",
      })
    } finally {
      setIsLoadingRecords(false)
    }
  }

  function handleSiteScopeChange(nextScope: string) {
    setSiteScope(nextScope)
    const pool =
      nextScope === "ALL"
        ? data.employees
        : data.employees.filter((e) => e.site === nextScope)
    if (pool.length > 0 && !pool.some((e) => e.id === selectedEmployeeId)) {
      setSelectedEmployeeId(pool[0].id)
    }
  }

  async function handleFilterDateChange(nextDate: string) {
    setFilterDate(nextDate)
    await refreshDashboard(nextDate, filterSite)
  }

  async function handleFilterSiteChange(nextSite: string) {
    setFilterSite(nextSite)
    await refreshDashboard(filterDate, nextSite)
  }

  async function handleSubmitAttendance(action: "check_in" | "check_out") {
    if (!selectedEmployeeId) {
      setFeedback({
        type: "error",
        message: "Silakan pilih karyawan terlebih dahulu.",
      })
      return
    }

    setSubmittingAction(action)
    setFeedback(null)

    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmployeeId,
          action,
        }),
      })
      const result = (await res.json()) as {
        ok: boolean
        message: string
      }

      if (!res.ok || !result.ok) {
        setFeedback({
          type: "error",
          message: result.message ?? "Absensi gagal diproses.",
        })
        await refreshDashboard(filterDate, filterSite)
        return
      }

      setFeedback({
        type: "success",
        message: result.message,
      })
      await refreshDashboard(filterDate, filterSite)
    } catch {
      setFeedback({
        type: "error",
        message: "Terjadi gangguan jaringan saat mengirim absensi.",
      })
    } finally {
      setSubmittingAction(null)
    }
  }

  function handleSelectFromDirectory(employeeId: string) {
    setSiteScope("ALL")
    setSelectedEmployeeId(employeeId)
    setFeedback(null)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const totalEmployees = data.employees.length
  const checkedInToday = data.employees.filter((e) => Boolean(e.checkInTime)).length
  const workingNow = data.employees.filter(
    (e) => Boolean(e.checkInTime) && !e.checkOutTime
  ).length
  const checkedOutToday = data.employees.filter((e) =>
    Boolean(e.checkOutTime)
  ).length

  return (
    <div className="min-h-svh bg-muted/40">
      <header className="sticky top-0 z-20 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="size-4.5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm leading-tight font-semibold tracking-tight sm:text-base">
                Absensi Karyawan Outsourcing
              </h1>
              <p className="hidden truncate text-xs text-muted-foreground sm:block">
                Kehadiran harian per lokasi penempatan
              </p>
            </div>
          </div>

          <LiveClock fallbackDateLabel={formatIndonesianDate(data.todayDate)} />
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6">
        <section aria-label="Ringkasan Kehadiran Hari Ini">
          <Card size="sm" className="py-0">
            <div className="grid grid-cols-2 divide-x divide-y divide-border/60 sm:grid-cols-4 sm:divide-y-0">
              <Stat
                label="Total Karyawan"
                value={totalEmployees}
                hint={`Tersebar di ${data.sites.length} site`}
                dotClass="bg-primary"
              />
              <Stat
                label="Hadir Hari Ini"
                value={checkedInToday}
                hint={`Dari ${totalEmployees} karyawan`}
                dotClass="bg-emerald-500"
              />
              <Stat
                label="Sedang Bertugas"
                value={workingNow}
                hint="Sudah masuk, belum pulang"
                dotClass="bg-amber-500"
              />
              <Stat
                label="Sudah Pulang"
                value={checkedOutToday}
                hint="Absensi hari ini selesai"
                dotClass="bg-sky-500"
              />
            </div>
          </Card>
        </section>

        <AttendancePanel
          todayDate={data.todayDate}
          sites={data.sites}
          siteScope={siteScope}
          onSiteScopeChange={handleSiteScopeChange}
          employees={data.employees}
          selectedEmployeeId={selectedEmployeeId}
          onSelectEmployee={(empId) => {
            setSelectedEmployeeId(empId)
            setFeedback(null)
          }}
          onSubmitAttendance={handleSubmitAttendance}
          submittingAction={submittingAction}
          feedback={feedback}
        />

        <AttendanceHistory
          todayDate={data.todayDate}
          sites={data.sites}
          records={data.records}
          filterDate={filterDate}
          filterSite={filterSite}
          onFilterDateChange={handleFilterDateChange}
          onFilterSiteChange={handleFilterSiteChange}
          isLoading={isLoadingRecords}
        />

        <EmployeeDirectory
          employees={data.employees}
          sites={data.sites}
          onSelectForAttendance={handleSelectFromDirectory}
          onEmployeeCreated={() => refreshDashboard(filterDate, filterSite)}
        />
      </main>
    </div>
  )
}
