import { getTaskStats } from '../utils/tasks'

export function TaskStats({ total, active, completed, progress }: ReturnType<typeof getTaskStats>) {
  return (
    <section className="overview" aria-label="Статистика задач">
      <div className="progress-heading">
        <div>
          <h2>Прогресс</h2>
          <p>{completed} из {total} выполнено</p>
        </div>
        <span aria-hidden="true">{progress}%</span>
      </div>
      <div className="progress-track" role="progressbar" aria-label="Прогресс выполнения"
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
        <span style={{ width: `${progress}%` }} />
      </div>
      <dl className="stat-grid">
        <div><dt>Всего задач</dt><dd>{total}</dd></div>
        <div><dt>Активные</dt><dd>{active}</dd></div>
        <div><dt>Выполненные</dt><dd>{completed}</dd></div>
      </dl>
    </section>
  )
}
