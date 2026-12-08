import { NextResponse, type NextRequest } from "next/server"
import { getDashboardData, recordCheckIn, recordCheckOut } from "@/lib/db"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const date = searchParams.get("date") ?? undefined
    const site = searchParams.get("site") ?? undefined

    const data = await getDashboardData({ date, site })
    return NextResponse.json(data)
  } catch (error) {
    console.error("GET /api/attendance error:", error)
    return NextResponse.json(
      {
        error:
          "Gagal memuat data absensi dari database Turso. Periksa koneksi dan environment variables.",
      },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      employeeId?: string
      action?: string
    }

    const employeeId = body.employeeId?.trim()
    const action = body.action

    if (!employeeId) {
      return NextResponse.json(
        { ok: false, message: "Silakan pilih karyawan terlebih dahulu." },
        { status: 400 }
      )
    }

    if (action !== "check_in" && action !== "check_out") {
      return NextResponse.json(
        { ok: false, message: "Jenis absensi tidak valid." },
        { status: 400 }
      )
    }

    const result =
      action === "check_in"
        ? await recordCheckIn(employeeId)
        : await recordCheckOut(employeeId)

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, message: result.message },
        { status: result.status }
      )
    }

    return NextResponse.json(
      { ok: true, message: result.message, record: result.record },
      { status: action === "check_in" ? 201 : 200 }
    )
  } catch (error) {
    console.error("POST /api/attendance error:", error)
    return NextResponse.json(
      { ok: false, message: "Terjadi kesalahan saat memproses absensi." },
      { status: 500 }
    )
  }
}
