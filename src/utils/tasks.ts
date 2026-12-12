import type { Task, TaskFilter } from '../types/task'

export const MAX_TITLE_LENGTH = 250

export function normalizeTitle(title: string): string {
  return title.trim().slice(0, MAX_TITLE_LENGTH).trimEnd()
}

export function parseTaskLines(text: string): string[] {
  return text.split(/\r\n?|\n/)
    .map((line) => normalizeTitle(line.trimStart().replace(/^(?:[-*•–—]|\d+[.)])\s+/, '')))
    .filter(Boolean)
}

export function createTask(title: string): Task {
  const timestamp = new Date().toISOString()
  const id = typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
        byte.toString(16).padStart(2, '0')).join('')
  return { id, title, completed: false, createdAt: timestamp, updatedAt: timestamp }
}

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  const visible = filter === 'all' ? tasks : tasks.filter((task) => task.completed === (filter === 'completed'))
  const focused = visible.find((task) => task.focused)
  return focused ? [focused, ...visible.filter((task) => task.id !== focused.id)] : visible
}

export function getTaskStats(tasks: Task[]) {
  const total = tasks.length
  const completed = tasks.filter((task) => task.completed).length
  return {
    total,
    active: total - completed,
    completed,
    progress: total === 0 ? 0 : Math.round(completed / total * 100),
  }
}

export function formatRemaining(count: number): string {
  const ending = count % 10
  const teens = count % 100 >= 11 && count % 100 <= 14
  if (!teens && ending === 1) return `Осталась ${count} задача`
  if (!teens && ending >= 2 && ending <= 4) return `Осталось ${count} задачи`
  return `Осталось ${count} задач`
}
