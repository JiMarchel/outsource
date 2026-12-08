import "server-only"

import { createClient } from "@libsql/client/web"
import type { Client } from "@libsql/client"
import { getJakartaDate, getJakartaTime } from "@/lib/time"
import type {
  AttendanceDashboardData,
  AttendanceRecord,
  Employee,
  TodayEmployeeStatus,
} from "@/lib/types"

const SEED_EMPLOYEES: Employee[] = [
  {
    id: "OS-001",
    name: "Andi Pratama",
    site: "Site Jakarta Pusat",
    role: "Security Officer",
  },
  {
    id: "OS-002",
    name: "Siti Rahmawati",
    site: "Site Jakarta Pusat",
    role: "Admin Resepsionis",
  },
  {
    id: "OS-003",
    name: "Budi Santoso",
    site: "Site Jakarta Pusat",
    role: "Cleaning Service",
  },
  {
    id: "OS-004",
    name: "Rina Kusuma",
    site: "Site Jakarta Pusat",
    role: "Messenger & Kurir",
  },
  {
    id: "OS-005",
    name: "Dewi Lestari",
    site: "Site Bekasi Industri",
    role: "Operator Produksi",
  },
  {
    id: "OS-006",
    name: "Rizky Fauzan",
    site: "Site Bekasi Industri",
    role: "Teknisi Maintenance",
  },
  {
    id: "OS-007",
    name: "Hendra Wijaya",
    site: "Site Bekasi Industri",
    role: "Staff Gudang",
  },
  {
    id: "OS-008",
    name: "Nadia Putri",
    site: "Site Bekasi Industri",
    role: "QC Inspector",
  },
]

let clientInstance: Client | null = null
let initPromise: Promise<void> | null = null

export function getTursoClient(): Client {
  if (clientInstance) return clientInstance

  const url = process.env.TURSO_DATABASE_URL
  const authToken = process.env.TURSO_AUTH_TOKEN

  if (!url) {
    throw new Error(
      "TURSO_DATABASE_URL belum diatur di environment variables."
    )
  }

  clientInstance = createClient({
    url,
    authToken,
  })

  return clientInstance
}

/**
 * Ensures database schema exists and seeds initial outsourcing employees if empty.
 */
export async function ensureInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      const client = getTursoClient()

      await client.batch(
        [
          `CREATE TABLE IF NOT EXISTS employees (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            site TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'Staff Operasional',
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
          )`,
          `CREATE TABLE IF NOT EXISTS attendances (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id TEXT NOT NULL,
            attendance_date TEXT NOT NULL,
            check_in_time TEXT NOT NULL,
            check_out_time TEXT,
            site_snapshot TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
            UNIQUE(employee_id, attendance_date)
          )`,
          `CREATE INDEX IF NOT EXISTS idx_attendances_date ON attendances(attendance_date)`,
          `CREATE INDEX IF NOT EXISTS idx_attendances_site ON attendances(site_snapshot)`,
        ],
        "write"
      )

      const countRes = await client.execute(
        "SELECT COUNT(*) as total FROM employees"
      )
      const total = Number(countRes.rows[0]?.total ?? 0)

      if (total === 0) {
        await client.batch(
          SEED_EMPLOYEES.map((emp) => ({
            sql: `INSERT OR IGNORE INTO employees (id, name, site, role) VALUES (?, ?, ?, ?)`,
            args: [emp.id, emp.name, emp.site, emp.role],
          })),
          "write"
        )
      }
    })().catch((err) => {
      initPromise = null
      throw err
    })
  }

  await initPromise
}

export async function getDashboardData(filters?: {
  date?: string
  site?: string
}): Promise<AttendanceDashboardData> {
  await ensureInitialized()
  const client = getTursoClient()
  const todayDate = getJakartaDate()

  const [employeesRes, todayAttendanceRes, sitesRes] = await Promise.all([
    client.execute(
      `SELECT id, name, site, role FROM employees ORDER BY site ASC, id ASC`
    ),
    client.execute({
      sql: `SELECT employee_id, check_in_time, check_out_time FROM attendances WHERE attendance_date = ?`,
      args: [todayDate],
    }),
    client.execute(`SELECT DISTINCT site FROM employees ORDER BY site ASC`),
  ])

  const todayMap = new Map<
    string,
    { checkInTime: string; checkOutTime: string | null }
  >()
  for (const row of todayAttendanceRes.rows) {
    todayMap.set(String(row.employee_id), {
      checkInTime: String(row.check_in_time),
      checkOutTime: row.check_out_time ? String(row.check_out_time) : null,
    })
  }

  const employees: TodayEmployeeStatus[] = employeesRes.rows.map((row) => {
    const id = String(row.id)
    const todayLog = todayMap.get(id)
    return {
      id,
      name: String(row.name),
      site: String(row.site),
      role: String(row.role),
      attendanceDate: todayDate,
      checkInTime: todayLog?.checkInTime ?? null,
      checkOutTime: todayLog?.checkOutTime ?? null,
    }
  })

  const sites = sitesRes.rows.map((row) => String(row.site))

  const conditions: string[] = []
  const args: string[] = []

  if (filters?.date && filters.date !== "ALL") {
    conditions.push("a.attendance_date = ?")
    args.push(filters.date)
  }

  if (filters?.site && filters.site !== "ALL") {
    conditions.push("COALESCE(a.site_snapshot, e.site) = ?")
    args.push(filters.site)
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : ""

  const recordsRes = await client.execute({
    sql: `
      SELECT
        a.id,
        a.employee_id,
        e.name AS employee_name,
        COALESCE(a.site_snapshot, e.site) AS site,
        a.attendance_date,
        a.check_in_time,
        a.check_out_time
      FROM attendances a
      INNER JOIN employees e ON e.id = a.employee_id
      ${whereClause}
      ORDER BY a.attendance_date DESC, a.check_in_time DESC
    `,
    args,
  })

  const records: AttendanceRecord[] = recordsRes.rows.map((row) => ({
    id: Number(row.id),
    employeeId: String(row.employee_id),
    employeeName: String(row.employee_name),
    site: String(row.site),
    attendanceDate: String(row.attendance_date),
    checkInTime: String(row.check_in_time),
    checkOutTime: row.check_out_time ? String(row.check_out_time) : null,
  }))

  return {
    todayDate,
    sites,
    employees,
    records,
  }
}

export type AttendanceMutationResult =
  | {
      ok: true
      message: string
      record: AttendanceRecord
    }
  | {
      ok: false
      status: number
      message: string
    }

export async function recordCheckIn(
  employeeId: string
): Promise<AttendanceMutationResult> {
  await ensureInitialized()
  const client = getTursoClient()

  const empRes = await client.execute({
    sql: `SELECT id, name, site FROM employees WHERE id = ?`,
    args: [employeeId],
  })

  const empRow = empRes.rows[0]
  if (!empRow) {
    return {
      ok: false,
      status: 404,
      message: "Karyawan tidak ditemukan dalam daftar.",
    }
  }

  const now = new Date()
  const todayDate = getJakartaDate(now)
  const currentTime = getJakartaTime(now)
  const empName = String(empRow.name)
  const empSite = String(empRow.site)

  const existingRes = await client.execute({
    sql: `SELECT id, check_in_time FROM attendances WHERE employee_id = ? AND attendance_date = ?`,
    args: [employeeId, todayDate],
  })

  if (existingRes.rows.length > 0) {
    const existingTime = String(existingRes.rows[0].check_in_time)
    return {
      ok: false,
      status: 409,
      message: `${empName} sudah melakukan absen masuk hari ini pada pukul ${existingTime} WIB.`,
    }
  }

  try {
    const insertRes = await client.execute({
      sql: `
        INSERT INTO attendances (employee_id, attendance_date, check_in_time, site_snapshot)
        VALUES (?, ?, ?, ?)
      `,
      args: [employeeId, todayDate, currentTime, empSite],
    })

    return {
      ok: true,
      message: `Absen masuk berhasil untuk ${empName} (${empSite}) pada pukul ${currentTime} WIB.`,
      record: {
        id: Number(insertRes.lastInsertRowid ?? 0),
        employeeId,
        employeeName: empName,
        site: empSite,
        attendanceDate: todayDate,
        checkInTime: currentTime,
        checkOutTime: null,
      },
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : ""
    if (message.includes("UNIQUE constraint failed")) {
      return {
        ok: false,
        status: 409,
        message: `${empName} sudah melakukan absen masuk hari ini.`,
      }
    }
    throw err
  }
}

export async function recordCheckOut(
  employeeId: string
): Promise<AttendanceMutationResult> {
  await ensureInitialized()
  const client = getTursoClient()

  const empRes = await client.execute({
    sql: `SELECT id, name, site FROM employees WHERE id = ?`,
    args: [employeeId],
  })

  const empRow = empRes.rows[0]
  if (!empRow) {
    return {
      ok: false,
      status: 404,
      message: "Karyawan tidak ditemukan dalam daftar.",
    }
  }

  const now = new Date()
  const todayDate = getJakartaDate(now)
  const currentTime = getJakartaTime(now)
  const empName = String(empRow.name)
  const empSite = String(empRow.site)

  const existingRes = await client.execute({
    sql: `
      SELECT id, check_in_time, check_out_time, site_snapshot
      FROM attendances
      WHERE employee_id = ? AND attendance_date = ?
    `,
    args: [employeeId, todayDate],
  })

  const existing = existingRes.rows[0]
  if (!existing) {
    return {
      ok: false,
      status: 400,
      message: `Tidak dapat absen pulang: ${empName} belum melakukan absen masuk hari ini.`,
    }
  }

  if (existing.check_out_time) {
    return {
      ok: false,
      status: 409,
      message: `${empName} sudah melakukan absen pulang hari ini pada pukul ${String(existing.check_out_time)} WIB.`,
    }
  }

  const updateRes = await client.execute({
    sql: `
      UPDATE attendances
      SET check_out_time = ?, updated_at = datetime('now')
      WHERE id = ? AND check_out_time IS NULL
    `,
    args: [currentTime, Number(existing.id)],
  })

  if (updateRes.rowsAffected === 0) {
    return {
      ok: false,
      status: 409,
      message: `${empName} sudah melakukan absen pulang hari ini.`,
    }
  }

  return {
    ok: true,
    message: `Absen pulang berhasil untuk ${empName} (${empSite}) pada pukul ${currentTime} WIB.`,
    record: {
      id: Number(existing.id),
      employeeId,
      employeeName: empName,
      site: String(existing.site_snapshot ?? empSite),
      attendanceDate: todayDate,
      checkInTime: String(existing.check_in_time),
      checkOutTime: currentTime,
    },
  }
}

export async function createEmployee(input: {
  id: string
  name: string
  site: string
  role: string
}): Promise<{ ok: true; employee: Employee } | { ok: false; status: number; message: string }> {
  await ensureInitialized()
  const client = getTursoClient()

  const id = input.id.trim().toUpperCase()
  const name = input.name.trim()
  const site = input.site.trim()
  const role = input.role.trim() || "Staff Operasional"

  if (!id || !name || !site) {
    return {
      ok: false,
      status: 400,
      message: "ID karyawan, nama lengkap, dan lokasi site wajib diisi.",
    }
  }

  const existing = await client.execute({
    sql: `SELECT id FROM employees WHERE id = ?`,
    args: [id],
  })

  if (existing.rows.length > 0) {
    return {
      ok: false,
      status: 409,
      message: `ID karyawan ${id} sudah terdaftar.`,
    }
  }

  await client.execute({
    sql: `INSERT INTO employees (id, name, site, role) VALUES (?, ?, ?, ?)`,
    args: [id, name, site, role],
  })

  return {
    ok: true,
    employee: { id, name, site, role },
  }
}
