import type { Task, Theme } from '../types/task'
import { MAX_TITLE_LENGTH } from './tasks'

export const TASKS_KEY = 'todo-list-v1'
export const THEME_KEY = 'todo-list-theme-v1'

type StoredTask = Omit<Task, 'focused'> & { focused?: unknown }

function isIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const time = new Date(value)
  return Number.isFinite(time.getTime()) && time.toISOString() === value
}

function isTask(value: unknown): value is StoredTask {
  if (typeof value !== 'object' || value === null) return false
  const task = value as Record<string, unknown>
  return typeof task.id === 'string' && task.id.trim().length > 0
    && typeof task.title === 'string' && task.title.trim().length > 0
    && task.title.length <= MAX_TITLE_LENGTH
    && typeof task.completed === 'boolean'
    && isIsoTimestamp(task.createdAt) && isIsoTimestamp(task.updatedAt)
}

export function parseTasks(raw: string | null): Task[] {
  if (raw === null) return []

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return []
  }
  if (!Array.isArray(value)) return []

  const ids = new Set<string>()
  const tasks: Task[] = []
  let hasFocusedTask = false
  for (const item of value) {
    if (!isTask(item) || ids.has(item.id)) continue
    ids.add(item.id)
    const { focused, ...task } = item
    if (!hasFocusedTask && !task.completed && focused === true) {
      tasks.push({ ...task, focused: true })
      hasFocusedTask = true
    } else {
      tasks.push(task)
    }
  }
  return tasks
}

export function loadTasks() {
  try {
    return { tasks: parseTasks(window.localStorage.getItem(TASKS_KEY)), unavailable: false }
  } catch {
    return { tasks: [], unavailable: true }
  }
}

export function saveTasks(tasks: Task[]): boolean {
  try {
    window.localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
    return true
  } catch {
    return false
  }
}

export function loadTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // The system preference also applies when browser storage is blocked.
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function saveTheme(theme: Theme): boolean {
  try {
    window.localStorage.setItem(THEME_KEY, theme)
    return true
  } catch {
    return false
  }
}
