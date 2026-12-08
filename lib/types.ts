export interface Employee {
  id: string
  name: string
  site: string
  role: string
}

export interface AttendanceRecord {
  id: number
  employeeId: string
  employeeName: string
  site: string
  attendanceDate: string
  checkInTime: string
  checkOutTime: string | null
}

export interface TodayEmployeeStatus extends Employee {
  attendanceDate: string
  checkInTime: string | null
  checkOutTime: string | null
}

export interface AttendanceDashboardData {
  todayDate: string
  sites: string[]
  employees: TodayEmployeeStatus[]
  records: AttendanceRecord[]
}
