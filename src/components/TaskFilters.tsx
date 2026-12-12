import type { TaskFilter } from '../types/task'

const filters: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'active', label: 'Активные' },
  { value: 'completed', label: 'Выполненные' },
]

interface TaskFiltersProps {
  filter: TaskFilter
  onChange: (filter: TaskFilter) => void
}

export function TaskFilters({ filter, onChange }: TaskFiltersProps) {
  return (
    <div className="filters" role="group" aria-label="Фильтр задач">
      {filters.map(({ value, label }) => (
        <button key={value} type="button" aria-pressed={filter === value} onClick={() => onChange(value)}>
          {label}
        </button>
      ))}
    </div>
  )
}
