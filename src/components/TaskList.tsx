import type { Task, TaskFilter } from '../types/task'
import { EmptyState } from './EmptyState'
import { TaskItem } from './TaskItem'

interface TaskListProps {
  tasks: Task[]
  filter: TaskFilter
  onToggle: (id: string) => void
  onToggleFocus: (id: string) => void
  onRename: (id: string, title: string) => void
  onRemove: (id: string) => void
}

export function TaskList({ tasks, filter, onToggle, onToggleFocus, onRename, onRemove }: TaskListProps) {
  if (tasks.length === 0) return <EmptyState filter={filter} />
  return (
    <ul className="task-list" aria-label="Задачи">
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} onToggle={() => onToggle(task.id)}
          onToggleFocus={() => onToggleFocus(task.id)}
          onRename={(title) => onRename(task.id, title)} onRemove={() => onRemove(task.id)} />
      ))}
    </ul>
  )
}
