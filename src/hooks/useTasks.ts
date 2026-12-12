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

  function add(rawTitle: string): boolean {
    const title = normalizeTitle(rawTitle)
    if (!title) return false
    commit([createTask(title), ...tasks])
    return true
  }

  function toggle(id: string) {
    const updatedAt = new Date().toISOString()
    commit(tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed, updatedAt } : task))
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
    const nextTasks = [...tasks]
    nextTasks.splice(index === -1 ? tasks.length : index, 0, task)
    commit(nextTasks)
  }

  function clearCompleted() {
    commit(tasks.filter((task) => !task.completed))
  }

  return { tasks, unavailable, add, toggle, rename, remove, restore, clearCompleted }
}
