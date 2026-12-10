import type { ReactNode } from 'react'

interface MetricCardProps {
  label: string
  value: number
  detail: string
  icon: ReactNode
  tone: 'blue' | 'amber' | 'green' | 'red'
}

export default function MetricCard({
  label,
  value,
  detail,
  icon,
  tone,
}: MetricCardProps) {
  return (
    <article className="metric-card">
      <div className={`metric-icon metric-${tone}`}>{icon}</div>
      <div className="metric-copy">
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{detail}</span>
      </div>
    </article>
  )
}
