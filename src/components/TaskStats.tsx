import { CheckCircle2, CircleDashed, Layers3 } from 'lucide-react'
import { getTaskStats } from '../utils/tasks'

export function TaskStats({ total, active, completed, progress }: ReturnType<typeof getTaskStats>) {
  const cards = [
    { label: 'Всего задач', count: total, Icon: Layers3, style: 'total' },
    { label: 'Активные', count: active, Icon: CircleDashed, style: 'active' },
    { label: 'Выполненные', count: completed, Icon: CheckCircle2, style: 'completed' },
  ]

  return (
    <section className="overview" aria-label="Статистика задач">
      <dl className="stat-grid">
        {cards.map(({ label, count, Icon, style }) => (
          <div className={`stat-card stat-card--${style}`} key={label}>
            <dt><span className="stat-icon"><Icon size={17} aria-hidden="true" /></span>{label}</dt>
            <dd>{count}</dd>
          </div>
        ))}
      </dl>
      <div className="progress-card">
        <div>
          <h2>Прогресс</h2>
          <p>{completed} из {total} выполнено</p>
        </div>
        <div className="progress-ring" role="progressbar" aria-label="Прогресс выполнения"
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
          <svg width="86" height="86" viewBox="0 0 86 86" aria-hidden="true">
            <circle className="progress-track" cx="43" cy="43" r="37" />
            <circle className="progress-arc" cx="43" cy="43" r="37" pathLength="100"
              strokeDasharray={`${progress} 100`} opacity={progress === 0 ? 0 : 1} />
          </svg>
          <span aria-hidden="true">{progress}%</span>
        </div>
      </div>
    </section>
  )
}
