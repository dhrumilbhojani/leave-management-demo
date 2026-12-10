import type { LeaveApplication, LeaveStatus } from '../types/leave'
import { formatAppliedDate, formatDateRange } from '../utils/leaveApplications'
import Icon from './Icon'
import StatusBadge from './StatusBadge'

interface ApplicationDetailsProps {
  application: LeaveApplication
  onClose: () => void
  onStatusChange: (application: LeaveApplication, status: LeaveStatus) => void
}

export default function ApplicationDetails({
  application,
  onClose,
  onStatusChange,
}: ApplicationDetailsProps) {
  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section aria-labelledby="detail-title" aria-modal="true" className="detail-dialog" role="dialog">
        <div className="dialog-top">
          <div><span className="eyebrow">APPLICATION DETAILS</span><h2 id="detail-title">Leave request</h2></div>
          <button aria-label="Close application details" className="icon-button dialog-close" onClick={onClose} type="button"><Icon name="close" /></button>
        </div>
        <div className="detail-person">
          <span className="employee-avatar avatar-2">{application.employeeName.split(' ').map((part) => part[0]).slice(0, 2).join('')}</span>
          <div><h3>{application.employeeName}</h3><span>{application.employeeId} · {application.department}</span></div>
          <StatusBadge status={application.status} />
        </div>
        <div className="detail-grid">
          <div><span>Leave type</span><strong>{application.leaveType}</strong></div>
          <div><span>Duration</span><strong>{application.leaveDays} {application.leaveDays === 1 ? 'day' : 'days'}</strong></div>
          <div><span>Dates requested</span><strong>{formatDateRange(application.startDate, application.endDate)}</strong></div>
          <div><span>Applied on</span><strong>{formatAppliedDate(application.appliedDate)}</strong></div>
          <div className="detail-full"><span>Work email</span><a href={`mailto:${application.employeeEmail}`}>{application.employeeEmail}</a></div>
          <div className="detail-full"><span>Reason for leave</span><p>{application.reason}</p></div>
        </div>
        <div className="dialog-actions">
          <button className="button button-secondary" onClick={onClose} type="button">Close</button>
          {application.status === 'Pending' && <>
            <button className="button button-danger" onClick={() => onStatusChange(application, 'Rejected')} type="button">Reject</button>
            <button className="button button-primary" onClick={() => onStatusChange(application, 'Approved')} type="button"><Icon name="check" /> Approve</button>
          </>}
        </div>
      </section>
    </div>
  )
}
