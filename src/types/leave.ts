export const leaveTypes = [
  'Casual Leave',
  'Sick Leave',
  'Annual Leave',
  'Unpaid Leave',
] as const

export type LeaveType = (typeof leaveTypes)[number]
export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected'

export interface LeaveApplication {
  id: string
  employeeName: string
  employeeEmail: string
  employeeId: string
  department: string
  leaveType: LeaveType
  startDate: string
  endDate: string
  leaveDays: number
  reason: string
  status: LeaveStatus
  appliedDate: string
}

export type LeaveApplicationDraft = Omit<
  LeaveApplication,
  'id' | 'status' | 'appliedDate'
>

export type AppView = 'dashboard' | 'applications' | 'new'
