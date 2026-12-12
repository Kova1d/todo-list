import { ClipboardCheck, ListChecks } from 'lucide-react'
import type { TaskFilter } from '../types/task'

const messages = {
  all: ['Пока нет задач', 'Добавьте первую задачу, чтобы начать'],
  active: ['Нет активных задач', 'Здесь появятся задачи, которые ещё предстоит выполнить'],
  completed: ['Нет выполненных задач', 'Отметьте задачу выполненной, и она появится здесь'],
}

export function EmptyState({ filter }: { filter: TaskFilter }) {
  const [title, description] = messages[filter]
  const Icon = filter === 'completed' ? ClipboardCheck : ListChecks
  return (
    <div className="empty-state">
      <span className="empty-mark"><Icon size={28} strokeWidth={1.7} aria-hidden="true" /></span>
      <p className="empty-title">{title}</p>
      <p className="empty-description">{description}</p>
    </div>
  )
}
