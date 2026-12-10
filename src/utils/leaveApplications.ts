import type {
  LeaveApplication,
  LeaveApplicationDraft,
  LeaveStatus,
  LeaveType,
} from '../types/leave'

const STORAGE_KEY = 'leave-preview.applications.v1'

function dateOffset(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function daysFromNow(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(12, 0, 0, 0)
  return date.toISOString()
}

export function getDemoApplications(): LeaveApplication[] {
  return [
    {
      id: 'demo-1048',
      employeeName: 'Alex Morgan',
      employeeEmail: 'alex.morgan@example.com',
      employeeId: 'NS-1048',
      department: 'Product & Design',
      leaveType: 'Annual Leave',
      startDate: dateOffset(8),
      endDate: dateOffset(12),
      leaveDays: 5,
      reason: 'Family trip planned during the spring break.',
      status: 'Pending',
      appliedDate: daysFromNow(-1),
    },
    {
      id: 'demo-1047',
      employeeName: 'Taylor Kim',
      employeeEmail: 'taylor.kim@example.com',
      employeeId: 'NS-0872',
      department: 'People & Culture',
      leaveType: 'Casual Leave',
      startDate: dateOffset(3),
      endDate: dateOffset(4),
      leaveDays: 2,
      reason: 'Personal commitments.',
      status: 'Pending',
      appliedDate: daysFromNow(-2),
    },
    {
      id: 'demo-1046',
      employeeName: 'Riley Jordan',
      employeeEmail: 'riley.jordan@example.com',
      employeeId: 'NS-0621',
      department: 'Engineering',
      leaveType: 'Sick Leave',
      startDate: dateOffset(-2),
      endDate: dateOffset(-1),
      leaveDays: 2,
      reason: 'Recovery time after a seasonal illness.',
      status: 'Approved',
      appliedDate: daysFromNow(-5),
    },
    {
      id: 'demo-1045',
      employeeName: 'Jamie Patel',
      employeeEmail: 'jamie.patel@example.com',
      employeeId: 'NS-0934',
      department: 'Finance',
      leaveType: 'Annual Leave',
      startDate: dateOffset(18),
      endDate: dateOffset(22),
      leaveDays: 5,
      reason: 'Taking a short break with family.',
      status: 'Approved',
      appliedDate: daysFromNow(-7),
    },
    {
      id: 'demo-1044',
      employeeName: 'Morgan Blake',
      employeeEmail: 'morgan.blake@example.com',
      employeeId: 'NS-0519',
      department: 'Marketing',
      leaveType: 'Unpaid Leave',
      startDate: dateOffset(25),
      endDate: dateOffset(28),
      leaveDays: 4,
      reason: 'Extended personal travel.',
      status: 'Rejected',
      appliedDate: daysFromNow(-9),
    },
  ]
}

function isLeaveType(value: unknown): value is LeaveType {
  return (
    value === 'Casual Leave' ||
    value === 'Sick Leave' ||
    value === 'Annual Leave' ||
    value === 'Unpaid Leave'
  )
}

function isLeaveStatus(value: unknown): value is LeaveStatus {
  return value === 'Pending' || value === 'Approved' || value === 'Rejected'
}

function isApplication(value: unknown): value is LeaveApplication {
  if (!value || typeof value !== 'object') return false
  const application = value as Record<string, unknown>
  return (
    typeof application.id === 'string' &&
    typeof application.employeeName === 'string' &&
    typeof application.employeeEmail === 'string' &&
    typeof application.employeeId === 'string' &&
    typeof application.department === 'string' &&
    isLeaveType(application.leaveType) &&
    typeof application.startDate === 'string' &&
    typeof application.endDate === 'string' &&
    typeof application.leaveDays === 'number' &&
    typeof application.reason === 'string' &&
    isLeaveStatus(application.status) &&
    typeof application.appliedDate === 'string'
  )
}

export function loadApplications(): LeaveApplication[] {
  const storedValue = window.localStorage.getItem(STORAGE_KEY)
  if (storedValue === null) {
    return getDemoApplications()
  }

  const parsedValue: unknown = JSON.parse(storedValue)
  if (!Array.isArray(parsedValue) || !parsedValue.every(isApplication)) {
    throw new Error('Saved demo data is invalid. Clear it to start fresh.')
  }
  return parsedValue
}

export function saveApplications(applications: LeaveApplication[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))
}

export function createApplication(
  draft: LeaveApplicationDraft,
): LeaveApplication {
  return {
    ...draft,
    id: `leave-${crypto.randomUUID()}`,
    status: 'Pending',
    appliedDate: new Date().toISOString(),
  }
}

export function clearApplications(): void {
  saveApplications([])
}

export function formatDate(dateString: string): string {
  const [year, month, day] = dateString.split('-').map(Number)
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day))
}

export function formatAppliedDate(dateString: string): string {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString))
}

export function formatDateRange(startDate: string, endDate: string): string {
  if (startDate === endDate) return formatDate(startDate)
  return `${formatDate(startDate)} – ${formatDate(endDate)}`
}

export function sortByAppliedDate(
  applications: LeaveApplication[],
): LeaveApplication[] {
  return [...applications].sort(
    (first, second) =>
      new Date(second.appliedDate).getTime() -
      new Date(first.appliedDate).getTime(),
  )
}

export function changeApplicationStatus(
  applications: LeaveApplication[],
  applicationId: string,
  status: LeaveStatus,
): LeaveApplication[] {
  return applications.map((application) =>
    application.id === applicationId
      ? { ...application, status }
      : application,
  )
}
