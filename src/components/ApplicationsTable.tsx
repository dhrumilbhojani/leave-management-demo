import { useMemo, useState } from 'react'
import type { LeaveApplication, LeaveStatus, LeaveType } from '../types/leave'
import { leaveTypes } from '../types/leave'
import { formatAppliedDate, formatDateRange, sortByAppliedDate } from '../utils/leaveApplications'
import Icon from './Icon'
import StatusBadge from './StatusBadge'

interface ApplicationsTableProps {
  applications: LeaveApplication[]
  onView: (application: LeaveApplication) => void
  onStatusChange: (application: LeaveApplication, status: LeaveStatus) => void
  showFilters?: boolean
  limit?: number
  emptyTitle?: string
  emptyMessage?: string
}

export default function ApplicationsTable({
  applications,
  onView,
  onStatusChange,
  showFilters = true,
  limit,
  emptyTitle = 'No applications found',
  emptyMessage = 'Try adjusting the filters or submit a new request.',
}: ApplicationsTableProps) {
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<LeaveType | ''>('')
  const [statusFilter, setStatusFilter] = useState<LeaveStatus | ''>('')
  const [actionMenuId, setActionMenuId] = useState<string | null>(null)

  const filteredApplications = useMemo(() => {
    const filtered = sortByAppliedDate(applications).filter((application) => {
      const matchesName = application.employeeName
        .toLowerCase()
        .includes(search.trim().toLowerCase())
      return (
        matchesName &&
        (!typeFilter || application.leaveType === typeFilter) &&
        (!statusFilter || application.status === statusFilter)
      )
    })
    return limit ? filtered.slice(0, limit) : filtered
  }, [applications, limit, search, statusFilter, typeFilter])

  return (
    <section className="applications-panel">
      {showFilters && (
        <div className="table-toolbar">
          <div className="table-search">
            <Icon name="search" />
            <input
              aria-label="Search by employee name"
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search employee"
              value={search}
            />
          </div>
          <label className="select-filter">
            <Icon name="filter" />
            <select aria-label="Filter by leave type" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as LeaveType | '')}>
              <option value="">All leave types</option>
              {leaveTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            <Icon className="select-chevron" name="chevron" />
          </label>
          <label className="select-filter status-filter">
            <select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as LeaveStatus | '')}>
              <option value="">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <Icon className="select-chevron" name="chevron" />
          </label>
        </div>
      )}
      <div className="table-scroll">
        <table className="applications-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Leave type</th>
              <th>Dates requested</th>
              <th>Applied on</th>
              <th>Status</th>
              <th><span className="visually-hidden">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {filteredApplications.map((application) => (
              <tr key={application.id}>
                <td>
                  <button className="employee-cell" onClick={() => onView(application)} type="button">
                    <span className={`employee-avatar avatar-${application.employeeName.charCodeAt(0) % 5}`}>{application.employeeName.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
                    <span><strong>{application.employeeName}</strong><small>{application.department}</small></span>
                  </button>
                </td>
                <td><span className={`leave-type leave-${application.leaveType.split(' ')[0].toLowerCase()}`}>{application.leaveType}</span></td>
                <td><span className="date-range">{formatDateRange(application.startDate, application.endDate)}</span><small className="table-subtext">{application.leaveDays} {application.leaveDays === 1 ? 'day' : 'days'}</small></td>
                <td className="applied-date">{formatAppliedDate(application.appliedDate)}</td>
                <td><StatusBadge status={application.status} /></td>
                <td className="row-actions">
                  <button aria-label={`View ${application.employeeName}'s application`} className="icon-button" onClick={() => onView(application)} type="button"><Icon name="more" /></button>
                  {application.status === 'Pending' && (
                    <div className="quick-actions">
                      <button aria-label={`Approve ${application.employeeName}'s application`} className="quick-approve" onClick={() => onStatusChange(application, 'Approved')} type="button"><Icon name="check" /></button>
                      <button aria-label={`Reject ${application.employeeName}'s application`} className="quick-reject" onClick={() => onStatusChange(application, 'Rejected')} type="button"><Icon name="close" /></button>
                    </div>
                  )}
                  <button aria-label="Open application actions" className="mobile-action-button" onClick={() => setActionMenuId(actionMenuId === application.id ? null : application.id)} type="button"><Icon name="more" /></button>
                  {actionMenuId === application.id && (
                    <div className="row-action-menu">
                      <button onClick={() => { onView(application); setActionMenuId(null) }} type="button">View details</button>
                      {application.status === 'Pending' && <>
                        <button onClick={() => { onStatusChange(application, 'Approved'); setActionMenuId(null) }} type="button">Approve request</button>
                        <button onClick={() => { onStatusChange(application, 'Rejected'); setActionMenuId(null) }} type="button">Reject request</button>
                      </>}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredApplications.length === 0 && (
          <div className="empty-state"><div><Icon name="file" /></div><strong>{emptyTitle}</strong><p>{emptyMessage}</p></div>
        )}
      </div>
      <div className="table-footer">
        <span>Showing <strong>{filteredApplications.length}</strong> of <strong>{applications.length}</strong> applications</span>
        <span className="local-storage-label"><span />Stored in this browser</span>
      </div>
    </section>
  )
}
