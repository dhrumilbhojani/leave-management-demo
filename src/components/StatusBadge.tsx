import type { LeaveStatus } from '../types/leave'

export default function StatusBadge({ status }: { status: LeaveStatus }) {
  return (
    <span className={`status-badge status-${status.toLowerCase()}`}>
      <span className="status-dot" />
      {status}
    </span>
  )
}
