import { useState } from 'react'
import type { Task } from '../types/task'
import { loadTasks, saveTasks } from '../utils/storage'
import { createTask, normalizeTitle } from '../utils/tasks'

export interface RemovedTask {
  task: Task
  nextId: string | undefined
}

export function useTasks() {
  const [state, setState] = useState(loadTasks)
  const { tasks, unavailable } = state

  function commit(nextTasks: Task[]) {
    setState({ tasks: nextTasks, unavailable: !saveTasks(nextTasks) })
  }

  function addMany(rawTitles: string[]): number {
    const titles = rawTitles.map(normalizeTitle).filter(Boolean)
    if (titles.length > 0) commit([...titles.map(createTask), ...tasks])
    return titles.length
  }

  function toggle(id: string) {
    const updatedAt = new Date().toISOString()
    commit(tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed, focused: undefined, updatedAt } : task))
  }

  function toggleFocus(id: string) {
    const task = tasks.find((item) => item.id === id)
    if (!task || task.completed) return
    const updatedAt = new Date().toISOString()
    commit(tasks.map((item) => {
      const focused = item.id === id && !task.focused ? true : undefined
      return item.focused === focused ? item : { ...item, focused, updatedAt }
    }))
  }

  function rename(id: string, rawTitle: string): boolean {
    const title = normalizeTitle(rawTitle)
    if (!title) return false
    const task = tasks.find((item) => item.id === id)
    if (!task || task.title === title) return false
    const updatedAt = new Date().toISOString()
    commit(tasks.map((item) => item.id === id ? { ...item, title, updatedAt } : item))
    return true
  }

  function remove(id: string): RemovedTask | undefined {
    const index = tasks.findIndex((task) => task.id === id)
    const task = tasks[index]
    if (!task) return
    commit(tasks.filter((item) => item.id !== id))
    return { task, nextId: tasks[index + 1]?.id }
  }

  function restore({ task, nextId }: RemovedTask) {
    if (tasks.some((item) => item.id === task.id)) return
    const index = tasks.findIndex((item) => item.id === nextId)
    const restored = task.focused && tasks.some((item) => item.focused)
      ? { ...task, focused: undefined }
      : task
    const nextTasks = [...tasks]
    nextTasks.splice(index === -1 ? tasks.length : index, 0, restored)
    commit(nextTasks)
  }

  function clearCompleted() {
    commit(tasks.filter((task) => !task.completed))
  }

  return { tasks, unavailable, addMany, toggle, toggleFocus, rename, remove, restore, clearCompleted }
}
