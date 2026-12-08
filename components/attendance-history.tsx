"use client"

import { Building2, ClipboardList, FilterX, LogIn, LogOut } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatIndonesianDate, formatWorkDuration } from "@/lib/time"
import type { AttendanceRecord } from "@/lib/types"

interface AttendanceHistoryProps {
  todayDate: string
  sites: string[]
  records: AttendanceRecord[]
  filterDate: string
  filterSite: string
  onFilterDateChange: (date: string) => void
  onFilterSiteChange: (site: string) => void
  isLoading: boolean
}

export function AttendanceHistory({
  todayDate,
  sites,
  records,
  filterDate,
  filterSite,
  onFilterDateChange,
  onFilterSiteChange,
  isLoading,
}: AttendanceHistoryProps) {
  const completedCount = records.filter((r) => Boolean(r.checkOutTime)).length
  const activeCount = records.length - completedCount
  const hasActiveFilter = filterDate !== "ALL" || filterSite !== "ALL"

  const siteOptions = [
    { value: "ALL", label: "Semua site" },
    ...sites.map((site) => ({ value: site, label: site })),
  ]

  function resetFilters() {
    onFilterDateChange("ALL")
    onFilterSiteChange("ALL")
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="size-4 text-muted-foreground" />
              Riwayat & Rekap Absensi
            </CardTitle>
            <CardDescription>
              Rekap kehadiran berdasarkan tanggal dan lokasi penempatan.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary">{records.length} catatan</Badge>
            <Badge variant="outline">
              <span className="size-1.5 rounded-full bg-amber-500" />
              {activeCount} bertugas
            </Badge>
            <Badge variant="outline">
              <span className="size-1.5 rounded-full bg-emerald-500" />
              {completedCount} pulang
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="space-y-2 sm:w-44">
            <Label htmlFor="filter-date" className="text-xs text-muted-foreground">
              Tanggal
            </Label>
            <Input
              id="filter-date"
              type="date"
              value={filterDate === "ALL" ? "" : filterDate}
              onChange={(e) =>
                onFilterDateChange(e.target.value ? e.target.value : "ALL")
              }
              className="bg-muted/60"
            />
          </div>

          <div className="space-y-2 sm:w-56">
            <Label htmlFor="filter-site" className="text-xs text-muted-foreground">
              Lokasi (site)
            </Label>
            <Select
              items={siteOptions}
              value={filterSite}
              onValueChange={(value) => onFilterSiteChange(String(value))}
            >
              <SelectTrigger id="filter-site" className="w-full bg-muted/60">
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

          <div className="flex gap-2">
            <Button
              type="button"
              variant={filterDate === todayDate ? "default" : "outline"}
              size="sm"
              onClick={() => onFilterDateChange(todayDate)}
            >
              Hari ini
            </Button>
            {hasActiveFilter && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                onClick={resetFilters}
              >
                <FilterX className="size-4" />
                Reset
              </Button>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="rounded-2xl bg-muted/50 p-8 text-center text-sm text-muted-foreground">
            Memuat riwayat absensi...
          </div>
        ) : records.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-8 text-center">
            <p className="text-sm font-medium">Belum ada data absensi.</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {hasActiveFilter
                ? "Coba ubah filter tanggal atau site."
                : "Lakukan absen masuk di panel atas untuk mulai mencatat."}
            </p>
            {hasActiveFilter && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={resetFilters}
              >
                Tampilkan semua riwayat
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-2xl border md:block">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="text-xs text-muted-foreground">
                      ID
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground">
                      Karyawan
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground">
                      Site
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground">
                      Tanggal
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground">
                      Masuk
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground">
                      Pulang
                    </TableHead>
                    <TableHead className="text-xs text-muted-foreground">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {records.map((rec) => {
                    const duration = formatWorkDuration(
                      rec.checkInTime,
                      rec.checkOutTime
                    )
                    return (
                      <TableRow key={rec.id}>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {rec.employeeId}
                        </TableCell>
                        <TableCell className="font-medium">
                          {rec.employeeName}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {rec.site}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {formatIndonesianDate(rec.attendanceDate)}
                        </TableCell>
                        <TableCell className="font-mono text-xs tabular-nums">
                          {rec.checkInTime}
                        </TableCell>
                        <TableCell className="font-mono text-xs tabular-nums text-muted-foreground">
                          {rec.checkOutTime ?? "—"}
                        </TableCell>
                        <TableCell>
                          {rec.checkOutTime ? (
                            <Badge variant="outline">
                              <span className="size-1.5 rounded-full bg-emerald-500" />
                              Selesai{duration ? ` · ${duration}` : ""}
                            </Badge>
                          ) : (
                            <Badge variant="outline">
                              <span className="size-1.5 rounded-full bg-amber-500" />
                              Bertugas
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>

            <div className="grid grid-cols-1 gap-3 md:hidden">
              {records.map((rec) => {
                const duration = formatWorkDuration(
                  rec.checkInTime,
                  rec.checkOutTime
                )
                return (
                  <div key={rec.id} className="rounded-2xl border p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">
                          {rec.employeeName}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
                          <span className="font-mono">{rec.employeeId}</span>
                          <span aria-hidden>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Building2 className="size-3" />
                            {rec.site}
                          </span>
                        </div>
                      </div>

                      {rec.checkOutTime ? (
                        <Badge variant="outline" className="shrink-0">
                          <span className="size-1.5 rounded-full bg-emerald-500" />
                          Selesai
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="shrink-0">
                          <span className="size-1.5 rounded-full bg-amber-500" />
                          Bertugas
                        </Badge>
                      )}
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 border-t pt-3 text-xs">
                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <LogIn className="size-3" />
                          Masuk
                        </div>
                        <div className="mt-0.5 font-mono font-medium tabular-nums">
                          {rec.checkInTime} WIB
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <LogOut className="size-3" />
                          Pulang
                        </div>
                        <div className="mt-0.5 font-mono font-medium tabular-nums">
                          {rec.checkOutTime
                            ? `${rec.checkOutTime} WIB`
                            : "—"}
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{formatIndonesianDate(rec.attendanceDate)}</span>
                      {duration && <span>Durasi {duration}</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
