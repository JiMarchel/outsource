import { NextResponse, type NextRequest } from "next/server"
import { createEmployee } from "@/lib/db"

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      id?: string
      name?: string
      site?: string
      role?: string
    }

    const result = await createEmployee({
      id: body.id ?? "",
      name: body.name ?? "",
      site: body.site ?? "",
      role: body.role ?? "Staff Operasional",
    })

    if (!result.ok) {
      return NextResponse.json(
        { ok: false, message: result.message },
        { status: result.status }
      )
    }

    return NextResponse.json(
      {
        ok: true,
        message: `Karyawan ${result.employee.name} berhasil ditambahkan.`,
        employee: result.employee,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("POST /api/employees error:", error)
    return NextResponse.json(
      { ok: false, message: "Gagal menambahkan data karyawan." },
      { status: 500 }
    )
  }
}
