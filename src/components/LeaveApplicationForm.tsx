import { useMemo, useState, type FormEvent } from 'react'
import { calculateLeaveDays, toDateInputValue } from '../utils/date'
import { leaveTypes, type LeaveApplicationDraft, type LeaveType } from '../types/leave'
import Icon from './Icon'

interface FormValues {
  employeeName: string
  employeeEmail: string
  employeeId: string
  department: string
  leaveType: LeaveType | ''
  startDate: string
  endDate: string
  reason: string
}

type FormErrors = Partial<Record<keyof FormValues, string>>

const emptyForm: FormValues = {
  employeeName: '',
  employeeEmail: '',
  employeeId: '',
  department: '',
  leaveType: '',
  startDate: '',
  endDate: '',
  reason: '',
}

interface LeaveApplicationFormProps {
  onCancel: () => void
  onSubmit: (draft: LeaveApplicationDraft) => void
}

export default function LeaveApplicationForm({
  onCancel,
  onSubmit,
}: LeaveApplicationFormProps) {
  const [values, setValues] = useState(emptyForm)
  const [submitted, setSubmitted] = useState(false)
  const minimumDate = toDateInputValue()
  const leaveDays = useMemo(
    () => calculateLeaveDays(values.startDate, values.endDate),
    [values.startDate, values.endDate],
  )

  function update<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function validate(): FormErrors {
    const errors: FormErrors = {}
    if (!values.employeeName.trim()) errors.employeeName = 'Enter the employee name.'
    if (!values.employeeEmail.trim()) {
      errors.employeeEmail = 'Enter the employee email.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.employeeEmail)) {
      errors.employeeEmail = 'Enter a valid email address.'
    }
    if (!values.employeeId.trim()) errors.employeeId = 'Enter the employee ID.'
    if (!values.department.trim()) errors.department = 'Enter the department.'
    if (!values.leaveType) errors.leaveType = 'Choose a leave type.'
    if (!values.startDate) {
      errors.startDate = 'Choose a start date.'
    } else if (values.startDate < minimumDate) {
      errors.startDate = 'Leave cannot start in the past.'
    }
    if (!values.endDate) {
      errors.endDate = 'Choose an end date.'
    } else if (values.startDate && values.endDate < values.startDate) {
      errors.endDate = 'End date cannot be before the start date.'
    }
    if (!values.reason.trim()) errors.reason = 'Add a reason for your request.'
    return errors
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(validate()).length > 0) return
    if (!values.leaveType) return
    onSubmit({
      ...values,
      employeeName: values.employeeName.trim(),
      employeeEmail: values.employeeEmail.trim(),
      employeeId: values.employeeId.trim(),
      department: values.department.trim(),
      leaveType: values.leaveType,
      reason: values.reason.trim(),
      leaveDays,
    })
  }

  function fieldError(field: keyof FormValues): string | undefined {
    return submitted ? validate()[field] : undefined
  }

  return (
    <section className="form-page">
      <div className="page-heading form-heading">
        <div>
          <div className="eyebrow">LEAVE MANAGEMENT <span>/</span> NEW REQUEST</div>
          <h1>New leave application</h1>
          <p>Complete the details below to send your request for approval.</p>
        </div>
        <button className="button button-quiet" onClick={onCancel} type="button">
          Cancel
        </button>
      </div>

      <form className="application-form" onSubmit={handleSubmit} noValidate>
        <div className="form-main">
          <section className="form-section">
            <div className="section-title">
              <span className="section-number">01</span>
              <div><h2>Employee information</h2><p>Who is requesting time away?</p></div>
            </div>
            <div className="form-grid">
              <label className="field">
                <span>Employee name <i>*</i></span>
                <div className="input-wrap"><Icon name="user" /><input autoComplete="name" required value={values.employeeName} onChange={(event) => update('employeeName', event.target.value)} placeholder="e.g. Alex Morgan" /></div>
                {fieldError('employeeName') && <small className="field-error">{fieldError('employeeName')}</small>}
              </label>
              <label className="field">
                <span>Work email <i>*</i></span>
                <div className="input-wrap"><Icon name="mail" /><input autoComplete="email" required type="email" value={values.employeeEmail} onChange={(event) => update('employeeEmail', event.target.value)} placeholder="name@company.com" /></div>
                {fieldError('employeeEmail') && <small className="field-error">{fieldError('employeeEmail')}</small>}
              </label>
              <label className="field">
                <span>Employee ID <i>*</i></span>
                <div className="input-wrap"><Icon name="id" /><input required value={values.employeeId} onChange={(event) => update('employeeId', event.target.value)} placeholder="e.g. NS-1048" /></div>
                {fieldError('employeeId') && <small className="field-error">{fieldError('employeeId')}</small>}
              </label>
              <label className="field">
                <span>Department <i>*</i></span>
                <div className="input-wrap"><Icon name="building" /><input required value={values.department} onChange={(event) => update('department', event.target.value)} placeholder="e.g. Product & Design" /></div>
                {fieldError('department') && <small className="field-error">{fieldError('department')}</small>}
              </label>
            </div>
          </section>

          <section className="form-section">
            <div className="section-title">
              <span className="section-number">02</span>
              <div><h2>Leave details</h2><p>Set your leave type and dates.</p></div>
            </div>
            <div className="form-grid">
              <label className="field field-full">
                <span>Leave type <i>*</i></span>
                <div className="input-wrap"><Icon name="calendar" /><select required value={values.leaveType} onChange={(event) => update('leaveType', event.target.value as LeaveType | '')}><option value="">Select a leave type</option>{leaveTypes.map((type) => <option key={type} value={type}>{type}</option>)}</select><Icon className="select-chevron" name="chevron" /></div>
                {fieldError('leaveType') && <small className="field-error">{fieldError('leaveType')}</small>}
              </label>
              <label className="field">
                <span>Start date <i>*</i></span>
                <div className="input-wrap"><Icon name="calendar" /><input required type="date" min={minimumDate} value={values.startDate} onChange={(event) => update('startDate', event.target.value)} /></div>
                {fieldError('startDate') && <small className="field-error">{fieldError('startDate')}</small>}
              </label>
              <label className="field">
                <span>End date <i>*</i></span>
                <div className="input-wrap"><Icon name="calendar" /><input required type="date" min={values.startDate || minimumDate} value={values.endDate} onChange={(event) => update('endDate', event.target.value)} /></div>
                {fieldError('endDate') && <small className="field-error">{fieldError('endDate')}</small>}
              </label>
              <div className="leave-days-summary">
                <div className="days-symbol"><Icon name="clock" /></div>
                <div><span>Total leave days</span><strong>{leaveDays || '—'} <small>{leaveDays === 1 ? 'day' : 'days'}</small></strong></div>
                <span className="days-footnote">Calendar days, inclusive</span>
              </div>
              <label className="field field-full">
                <span>Reason for leave <i>*</i></span>
                <textarea maxLength={500} required rows={4} value={values.reason} onChange={(event) => update('reason', event.target.value)} placeholder="Share a brief note with your manager…" />
                <span className="textarea-meta">{fieldError('reason') ? <small className="field-error">{fieldError('reason')}</small> : <span>Visible to your approver</span>}<span>{values.reason.length}/500</span></span>
              </label>
            </div>
          </section>
          <div className="form-actions">
            <button className="button button-secondary" type="button" onClick={() => { setValues(emptyForm); setSubmitted(false) }}>Reset form</button>
            <button className="button button-primary" type="submit">Submit application <Icon name="arrow" /></button>
          </div>
        </div>

        <aside className="form-aside">
          <div className="aside-icon"><Icon name="sun" /></div>
          <h3>A little time away goes a long way.</h3>
          <p>Submit your request early so your manager has time to review and plan.</p>
          <div className="aside-divider" />
          <div className="aside-tip"><Icon name="clock" /><span><strong>Good to know</strong>Your total is calculated using inclusive calendar days.</span></div>
          <div className="aside-tip"><Icon name="check" /><span><strong>What happens next?</strong>Your request will appear as pending until it’s reviewed.</span></div>
          <div className="demo-note"><span className="demo-note-dot" />Demo mode <span>Requests are saved in this browser.</span></div>
        </aside>
      </form>
    </section>
  )
}
