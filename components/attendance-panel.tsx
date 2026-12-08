"use client"

import { Building2, LogIn, LogOut, ShieldCheck, UserCheck } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatIndonesianDate } from "@/lib/time"
import type { TodayEmployeeStatus } from "@/lib/types"

export interface FeedbackState {
  type: "success" | "error"
  message: string
}

interface AttendancePanelProps {
  todayDate: string
  sites: string[]
  siteScope: string
  onSiteScopeChange: (site: string) => void
  employees: TodayEmployeeStatus[]
  selectedEmployeeId: string
  onSelectEmployee: (employeeId: string) => void
  onSubmitAttendance: (action: "check_in" | "check_out") => Promise<void>
  submittingAction: "check_in" | "check_out" | null
  feedback: FeedbackState | null
}

export function AttendancePanel({
  todayDate,
  sites,
  siteScope,
  onSiteScopeChange,
  employees,
  selectedEmployeeId,
  onSelectEmployee,
  onSubmitAttendance,
  submittingAction,
  feedback,
}: AttendancePanelProps) {
  const filteredEmployees =
    siteScope === "ALL"
      ? employees
      : employees.filter((emp) => emp.site === siteScope)

  const selectedEmployee =
    filteredEmployees.find((emp) => emp.id === selectedEmployeeId) ??
    employees.find((emp) => emp.id === selectedEmployeeId) ??
    filteredEmployees[0] ??
    null

  const hasCheckedIn = Boolean(selectedEmployee?.checkInTime)
  const hasCheckedOut = Boolean(selectedEmployee?.checkOutTime)
  const isBusy = submittingAction !== null

  const canCheckIn = Boolean(selectedEmployee) && !hasCheckedIn && !isBusy
  const canCheckOut =
    Boolean(selectedEmployee) && hasCheckedIn && !hasCheckedOut && !isBusy

  const siteOptions = [
    { value: "ALL", label: `Semua site (${employees.length})` },
    ...sites.map((site) => {
      const count = employees.filter((e) => e.site === site).length
      return { value: site, label: `${site} (${count})` }
    }),
  ]

  const employeeOptions = filteredEmployees.map((emp) => {
    const statusTag = emp.checkOutTime
      ? " · Selesai"
      : emp.checkInTime
        ? " · Sudah masuk"
        : " · Belum absen"
    return {
      value: emp.id,
      label: `${emp.name} (${emp.id})${statusTag}`,
    }
  })

  let statusLabel = "Belum absen masuk"
  let statusDotClass = "bg-muted-foreground/50"
  let validationNote =
    "Siap untuk absen masuk. Absen pulang terkunci hingga absen masuk tercatat."

  if (hasCheckedIn && !hasCheckedOut) {
    statusLabel = `Sedang bertugas · masuk ${selectedEmployee?.checkInTime}`
    statusDotClass = "bg-amber-500"
    validationNote =
      "Absen masuk sudah tercatat hari ini. Silakan lakukan absen pulang saat selesai bertugas."
  } else if (hasCheckedIn && hasCheckedOut) {
    statusLabel = `Selesai · ${selectedEmployee?.checkInTime} – ${selectedEmployee?.checkOutTime}`
    statusDotClass = "bg-emerald-500"
    validationNote =
      "Absen masuk dan pulang hari ini sudah lengkap. Tidak dapat absen ulang pada hari yang sama."
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2 text-base">
          <UserCheck className="size-4 text-muted-foreground" />
          Catat Absensi Hari Ini
        </CardTitle>
        <CardDescription>
          {formatIndonesianDate(todayDate)} · pilih site dan karyawan, jam masuk
          atau pulang tercatat otomatis (WIB).
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label
              htmlFor="site-scope"
              className="text-xs text-muted-foreground"
            >
              Lokasi penempatan
            </Label>
            <Select
              items={siteOptions}
              value={siteScope}
              onValueChange={(value) => onSiteScopeChange(String(value))}
            >
              <SelectTrigger id="site-scope" className="w-full bg-muted/60">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {siteOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="employee-select"
              className="text-xs text-muted-foreground"
            >
              Karyawan
            </Label>
            <Select
              items={employeeOptions}
              value={selectedEmployee?.id ?? ""}
              onValueChange={(value) => onSelectEmployee(String(value))}
            >
              <SelectTrigger id="employee-select" className="w-full bg-muted/60">
                <SelectValue placeholder="Pilih karyawan" />
              </SelectTrigger>
              <SelectContent>
                {employeeOptions.length === 0 ? (
                  <SelectItem value="__none" disabled>
                    Tidak ada karyawan di site ini
                  </SelectItem>
                ) : (
                  employeeOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        {selectedEmployee && (
          <div className="rounded-2xl bg-muted/50 p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-medium">
                    {selectedEmployee.name}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {selectedEmployee.id}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="size-3.5" />
                    {selectedEmployee.site}
                  </span>
                  <span aria-hidden>·</span>
                  <span>{selectedEmployee.role}</span>
                </div>
              </div>

              <Badge variant="outline" className="w-fit bg-background">
                <span className={`size-1.5 rounded-full ${statusDotClass}`} />
                {statusLabel}
              </Badge>
            </div>

            <p className="mt-3 flex items-start gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              <ShieldCheck className="mt-px size-3.5 shrink-0" />
              {validationNote}
            </p>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Button
              type="button"
              size="lg"
              disabled={!canCheckIn}
              onClick={() => onSubmitAttendance("check_in")}
              className="w-full"
            >
              <LogIn className="size-4" />
              {submittingAction === "check_in"
                ? "Mencatat masuk..."
                : "Absen Masuk"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              {hasCheckedIn
                ? `Tercatat masuk ${selectedEmployee?.checkInTime} WIB`
                : "Tanggal & jam masuk otomatis"}
            </p>
          </div>

          <div className="space-y-1.5">
            <Button
              type="button"
              size="lg"
              variant="outline"
              disabled={!canCheckOut}
              onClick={() => onSubmitAttendance("check_out")}
              className="w-full"
            >
              <LogOut className="size-4" />
              {submittingAction === "check_out"
                ? "Mencatat pulang..."
                : "Absen Pulang"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              {!hasCheckedIn
                ? "Absen masuk diperlukan lebih dulu"
                : hasCheckedOut
                  ? `Tercatat pulang ${selectedEmployee?.checkOutTime} WIB`
                  : "Jam pulang otomatis"}
            </p>
          </div>
        </div>

        {feedback && (
          <Alert
            role="status"
            aria-live="polite"
            variant={feedback.type === "error" ? "destructive" : "default"}
          >
            <AlertDescription>{feedback.message}</AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  )
}
