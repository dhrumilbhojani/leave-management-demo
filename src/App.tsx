import { useEffect, useMemo, useState } from 'react'
import ApplicationDetails from './components/ApplicationDetails'
import ApplicationsTable from './components/ApplicationsTable'
import Icon from './components/Icon'
import LeaveApplicationForm from './components/LeaveApplicationForm'
import MetricCard from './components/MetricCard'
import type { AppView, LeaveApplication, LeaveApplicationDraft, LeaveStatus } from './types/leave'
import {
  changeApplicationStatus,
  clearApplications,
  createApplication,
  getDemoApplications,
  loadApplications,
  saveApplications,
} from './utils/leaveApplications'
import './App.css'

function App() {
  const [initialState] = useState(() => {
    try {
      return { applications: loadApplications(), toast: null }
    } catch (error) {
      return {
        applications: getDemoApplications(),
        toast: {
          type: 'error' as const,
          message: error instanceof Error ? error.message : 'Could not load browser demo data.',
        },
      }
    }
  })
  const [applications, setApplications] = useState<LeaveApplication[]>(initialState.applications)
  const [view, setView] = useState<AppView>('dashboard')
  const [selectedApplication, setSelectedApplication] = useState<LeaveApplication | null>(null)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(initialState.toast)

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const totals = useMemo(
    () => ({
      pending: applications.filter((application) => application.status === 'Pending').length,
      approved: applications.filter((application) => application.status === 'Approved').length,
      rejected: applications.filter((application) => application.status === 'Rejected').length,
    }),
    [applications],
  )

  function commitApplications(nextApplications: LeaveApplication[]) {
    saveApplications(nextApplications)
    setApplications(nextApplications)
  }

  function handleSubmit(draft: LeaveApplicationDraft) {
    try {
      commitApplications([createApplication(draft), ...applications])
      setView('applications')
      setToast({ type: 'success', message: 'Your leave application has been submitted.' })
    } catch (error) {
      setToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Could not save your application.',
      })
    }
  }

  function handleStatusChange(application: LeaveApplication, status: LeaveStatus) {
    try {
      const nextApplications = changeApplicationStatus(applications, application.id, status)
      commitApplications(nextApplications)
      setSelectedApplication(null)
      setToast({
        type: 'success',
        message: `${application.employeeName}'s request was ${status.toLowerCase()}.`,
      })
    } catch (error) {
      setToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Could not update the application.',
      })
    }
  }

  function handleClearDemoData() {
    if (!window.confirm('Clear all leave applications stored in this browser? This cannot be undone.')) return
    try {
      clearApplications()
      setApplications([])
      setToast({ type: 'success', message: 'Browser demo data has been cleared.' })
    } catch (error) {
      setToast({
        type: 'error',
        message: error instanceof Error ? error.message : 'Could not clear browser demo data.',
      })
    }
  }

  function openApplication(application: LeaveApplication) {
    setSelectedApplication(application)
  }

  const pageTitle = view === 'dashboard' ? 'Dashboard' : view === 'applications' ? 'Applications' : 'New application'
  const greetingName = 'team'
  const [todayLabel] = useState(() =>
    new Intl.DateTimeFormat('en', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date()).toUpperCase(),
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a aria-label="Northstar People home" className="brand" href="#" onClick={(event) => { event.preventDefault(); setView('dashboard') }}>
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span>northstar<span className="brand-sub">PEOPLE</span></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Primary navigation" className="primary-nav">
          <button className={`nav-item ${view === 'dashboard' ? 'nav-active' : ''}`} onClick={() => setView('dashboard')} type="button"><Icon name="grid" /><span>Overview</span></button>
          <button className={`nav-item ${view === 'applications' ? 'nav-active' : ''}`} onClick={() => setView('applications')} type="button"><Icon name="calendar" /><span>Applications</span><span className="nav-count">{applications.length}</span></button>
          <button className={`nav-item ${view === 'new' ? 'nav-active' : ''}`} onClick={() => setView('new')} type="button"><Icon name="plus" /><span>New request</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-symbol">?</span><div><strong>Need a hand?</strong><span>Check with your HR team.</span></div><Icon name="arrow" /></div>
          <button className="profile-button" type="button">
            <span className="profile-avatar">PA</span>
            <span className="profile-copy"><strong>People Admin</strong><small>People administrator</small></span>
            <Icon name="more" />
          </button>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark"><span /><span /><span /><span /></span> northstar</div>
          <div className="breadcrumbs"><span>People</span><Icon name="chevron" /><strong>{pageTitle}</strong></div>
          <div className="topbar-right">
            <span className="demo-indicator"><span /> Demo environment</span>
            <button aria-label="Notifications" className="notification-button" type="button"><Icon name="bell" /><span /></button>
            <span className="topbar-avatar">PA</span>
          </div>
        </header>

        <main className="main-content">
          {view === 'new' ? (
            <LeaveApplicationForm onCancel={() => setView('dashboard')} onSubmit={handleSubmit} />
          ) : view === 'applications' ? (
            <section className="applications-page">
              <div className="page-heading">
                <div>
                  <div className="eyebrow">LEAVE MANAGEMENT <span>/</span> REQUESTS</div>
                  <h1>Applications</h1>
                  <p>Review and manage leave requests across your organization.</p>
                </div>
                <div className="heading-actions">
                  <button className="button button-quiet clear-data-button" onClick={handleClearDemoData} type="button"><Icon name="trash" /> Clear demo data</button>
                  <button className="button button-primary" onClick={() => setView('new')} type="button"><Icon name="plus" /> New application</button>
                </div>
              </div>
              <div className="application-summary-strip">
                <span><strong>{applications.length}</strong> total requests</span><span><i className="summary-dot summary-pending" />{totals.pending} pending review</span><span><i className="summary-dot summary-approved" />{totals.approved} approved</span>
              </div>
              <ApplicationsTable applications={applications} onStatusChange={handleStatusChange} onView={openApplication} />
              <p className="demo-disclaimer"><Icon name="file" /> Demo data is stored in this browser’s local storage and is not connected to SharePoint.</p>
            </section>
          ) : (
            <section className="dashboard-page">
              <div className="page-heading dashboard-heading">
                <div>
                  <div className="eyebrow">{todayLabel} <span>·</span> PEOPLE OPERATIONS</div>
                  <h1>Good afternoon, {greetingName} <span className="wave">✦</span></h1>
                  <p>Here’s what’s happening with leave across your team.</p>
                </div>
                <button className="button button-primary" onClick={() => setView('new')} type="button"><Icon name="plus" /> New application</button>
              </div>
              <div className="demo-banner">
                <div className="banner-icon"><Icon name="sun" /></div>
                <div><strong>Your leave workspace is ready</strong><span>This is a browser-based preview with sample data. Applications stay on this device.</span></div>
                <button onClick={() => setView('applications')} type="button">View all requests <Icon name="arrow" /></button>
              </div>
              <div className="section-label"><div><h2>At a glance</h2><p>Leave requests across your organization</p></div><span className="period-label"><Icon name="calendar" /> All time</span></div>
              <div className="metrics-grid">
                <MetricCard detail="Across all employees" icon={<Icon name="file" />} label="Total applications" tone="blue" value={applications.length} />
                <MetricCard detail="Awaiting review" icon={<Icon name="clock" />} label="Pending applications" tone="amber" value={totals.pending} />
                <MetricCard detail="Ready to take" icon={<Icon name="check" />} label="Approved applications" tone="green" value={totals.approved} />
                <MetricCard detail="Not approved" icon={<Icon name="close" />} label="Rejected applications" tone="red" value={totals.rejected} />
              </div>
              <div className="dashboard-lower">
                <div className="recent-section">
                  <div className="section-label recent-label"><div><h2>Recent applications</h2><p>The latest leave requests from your team</p></div><button className="text-button" onClick={() => setView('applications')} type="button">View all <Icon name="arrow" /></button></div>
                  <ApplicationsTable applications={applications} limit={5} onStatusChange={handleStatusChange} onView={openApplication} showFilters={false} emptyTitle="No requests yet" emptyMessage="New applications will appear here once they’re submitted." />
                </div>
                <aside className="overview-aside">
                  <div className="overview-card-title"><div><h3>Request status</h3><span>Current application mix</span></div><Icon name="more" /></div>
                  <div className="status-total"><strong>{applications.length}</strong><span>applications</span></div>
                  <div className="status-bar" aria-label="Application status breakdown">
                    {applications.length > 0 && <><span className="bar-approved" style={{ width: `${(totals.approved / applications.length) * 100}%` }} /><span className="bar-pending" style={{ width: `${(totals.pending / applications.length) * 100}%` }} /><span className="bar-rejected" style={{ width: `${(totals.rejected / applications.length) * 100}%` }} /></>}
                  </div>
                  <div className="status-legend"><span><i className="legend-dot legend-approved" />Approved <strong>{totals.approved}</strong></span><span><i className="legend-dot legend-pending" />Pending <strong>{totals.pending}</strong></span><span><i className="legend-dot legend-rejected" />Rejected <strong>{totals.rejected}</strong></span></div>
                  <div className="aside-callout"><span className="callout-check"><Icon name="check" /></span><div><strong>Keep your team in sync</strong><p>Review pending requests to help colleagues plan time away.</p></div></div>
                  <button className="overview-link" onClick={() => setView('applications')} type="button">Manage applications <Icon name="arrow" /></button>
                </aside>
              </div>
              <p className="dashboard-footnote">Leave application preview <span>·</span> Demo data is stored locally in this browser.</p>
            </section>
          )}
        </main>
      </div>

      {selectedApplication && <ApplicationDetails application={selectedApplication} onClose={() => setSelectedApplication(null)} onStatusChange={handleStatusChange} />}
      {toast && <div aria-live="polite" className={`toast toast-${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}><span className="toast-icon"><Icon name={toast.type === 'success' ? 'check' : 'close'} /></span>{toast.message}<button aria-label="Dismiss notification" onClick={() => setToast(null)} type="button"><Icon name="close" /></button></div>}
    </div>
  )
}

export default App
