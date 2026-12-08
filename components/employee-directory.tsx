"use client"

import { useState } from "react"
import { Building2, Plus, Users, X } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { TodayEmployeeStatus } from "@/lib/types"

interface EmployeeDirectoryProps {
  employees: TodayEmployeeStatus[]
  sites: string[]
  onSelectForAttendance: (employeeId: string) => void
  onEmployeeCreated: () => Promise<void>
}

export function EmployeeDirectory({
  employees,
  sites,
  onSelectForAttendance,
  onEmployeeCreated,
}: EmployeeDirectoryProps) {
  const [siteFilter, setSiteFilter] = useState("ALL")
  const [showForm, setShowForm] = useState(false)
  const [id, setId] = useState("")
  const [name, setName] = useState("")
  const [site, setSite] = useState(sites[0] ?? "Site Jakarta Pusat")
  const [role, setRole] = useState("Staff Operasional")
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const filtered =
    siteFilter === "ALL"
      ? employees
      : employees.filter((e) => e.site === siteFilter)

  const siteOptions = [
    { value: "ALL", label: `Semua site (${employees.length})` },
    ...sites.map((s) => {
      const count = employees.filter((e) => e.site === s).length
      return { value: s, label: `${s} (${count})` }
    }),
  ]

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setFormError(null)
    setSubmitting(true)
    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name, site, role }),
      })
      const data = (await res.json()) as { ok: boolean; message?: string }
      if (!res.ok || !data.ok) {
        setFormError(data.message ?? "Gagal menambahkan karyawan.")
        return
      }
      setId("")
      setName("")
      setRole("Staff Operasional")
      setShowForm(false)
      await onEmployeeCreated()
    } catch {
      setFormError("Terjadi kesalahan jaringan saat menambah karyawan.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4 text-muted-foreground" />
              Data Karyawan Outsourcing
            </CardTitle>
            <CardDescription>
              Daftar karyawan beserta lokasi penempatan dan status absensi hari
              ini.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant={showForm ? "ghost" : "outline"}
            size="sm"
            onClick={() => {
              setShowForm((prev) => !prev)
              setFormError(null)
            }}
          >
            {showForm ? (
              <>
                <X className="size-4" />
                Tutup
              </>
            ) : (
              <>
                <Plus className="size-4" />
                Tambah
              </>
            )}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        {showForm && (
          <form
            onSubmit={handleCreate}
            className="rounded-2xl bg-muted/50 p-4"
          >
            <h3 className="text-sm font-medium">Tambah karyawan baru</h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-2">
                <Label
                  htmlFor="new-emp-id"
                  className="text-xs text-muted-foreground"
                >
                  ID Karyawan
                </Label>
                <Input
                  id="new-emp-id"
                  type="text"
                  required
                  placeholder="OS-009"
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="new-emp-name"
                  className="text-xs text-muted-foreground"
                >
                  Nama Lengkap
                </Label>
                <Input
                  id="new-emp-name"
                  type="text"
                  required
                  placeholder="Nama lengkap"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-background"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="new-emp-site"
                  className="text-xs text-muted-foreground"
                >
                  Lokasi (Site)
                </Label>
                <Input
                  id="new-emp-site"
                  type="text"
                  required
                  list="site-suggestions"
                  value={site}
                  onChange={(e) => setSite(e.target.value)}
                  className="bg-background"
                />
                <datalist id="site-suggestions">
                  {sites.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="new-emp-role"
                  className="text-xs text-muted-foreground"
                >
                  Jabatan
                </Label>
                <Input
                  id="new-emp-role"
                  type="text"
                  placeholder="Staff Operasional"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="bg-background"
                />
              </div>
            </div>

            {formError && (
              <Alert variant="destructive" className="mt-3 bg-background">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <div className="mt-3 flex justify-end">
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting ? "Menyimpan..." : "Simpan karyawan"}
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-2 sm:w-64">
          <Label htmlFor="directory-site" className="text-xs text-muted-foreground">
            Filter lokasi
          </Label>
          <Select
            items={siteOptions}
            value={siteFilter}
            onValueChange={(value) => setSiteFilter(String(value))}
          >
            <SelectTrigger id="directory-site" className="w-full bg-muted/60">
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((emp) => {
            const status = emp.checkOutTime
              ? {
                  text: "Selesai",
                  dot: "bg-emerald-500",
                  detail: `${emp.checkInTime} – ${emp.checkOutTime}`,
                }
              : emp.checkInTime
                ? {
                    text: "Bertugas",
                    dot: "bg-amber-500",
                    detail: `Masuk ${emp.checkInTime}`,
                  }
                : {
                    text: "Belum absen",
                    dot: "bg-muted-foreground/50",
                    detail: "Belum ada catatan",
                  }

            return (
              <div
                key={emp.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-colors hover:bg-muted/40"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      {emp.id}
                    </span>
                    <Badge variant="outline">
                      <span className={`size-1.5 rounded-full ${status.dot}`} />
                      {status.text}
                    </Badge>
                  </div>
                  <div className="mt-1.5 truncate text-sm font-medium">
                    {emp.name}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {emp.role}
                  </div>
                  <div className="mt-2 flex flex-col gap-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="size-3.5" />
                      {emp.site}
                    </span>
                    <span
                      className={
                        emp.checkInTime ? "font-mono tabular-nums" : undefined
                      }
                    >
                      {status.detail}
                    </span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => onSelectForAttendance(emp.id)}
                >
                  Pilih untuk absen
                </Button>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
