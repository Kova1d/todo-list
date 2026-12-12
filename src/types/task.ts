export interface Task {
  id: string
  title: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

export type TaskFilter = 'all' | 'active' | 'completed'
export type Theme = 'light' | 'dark'
