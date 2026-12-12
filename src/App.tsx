import { AlertCircle, ArrowUpRight, Code2 } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { BulkTaskDialog } from './components/BulkTaskDialog'
import { ClearCompleted } from './components/ClearCompleted'
import { Header } from './components/Header'
import { TaskFilters } from './components/TaskFilters'
import { TaskForm } from './components/TaskForm'
import { TaskList } from './components/TaskList'
import { TaskStats } from './components/TaskStats'
import { Toast } from './components/Toast'
import { useTasks } from './hooks/useTasks'
import type { RemovedTask } from './hooks/useTasks'
import { useTheme } from './hooks/useTheme'
import type { TaskFilter } from './types/task'
import { filterTasks, formatRemaining, getTaskStats } from './utils/tasks'
import studioArt from './assets/planner-folds.webp'

const sourceUrl = import.meta.env.VITE_REPOSITORY_URL

export function App() {
  const taskState = useTasks()
  const theme = useTheme()
  const [filter, setFilter] = useState<TaskFilter>('all')
  const [notice, setNotice] = useState<{ message: string } | null>(null)
  const [removalNotice, setRemovalNotice] = useState<{ message: string; removal: RemovedTask } | null>(null)
  const [themeSaveFailed, setThemeSaveFailed] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const visibleTasks = filterTasks(taskState.tasks, filter)
  const stats = getTaskStats(taskState.tasks)
  const dismissNotice = useCallback(() => setNotice(null), [])
  const dismissRemoval = useCallback(() => setRemovalNotice(null), [])

  function addTasks(titles: string[]): boolean {
    const count = taskState.addMany(titles)
    if (count === 0) return false
    if (filter === 'completed') setFilter('all')
    setNotice({ message: count === 1 ? 'Задача добавлена' : 'Задачи добавлены' })
    return true
  }

  function focusNeighbor(id: string) {
    const index = visibleTasks.findIndex((task) => task.id === id)
    const neighbor = visibleTasks[index + 1] ?? visibleTasks[index - 1]
    if (neighbor) {
      document.getElementById(`task-check-${neighbor.id}`)?.focus()
    } else {
      inputRef.current?.focus()
    }
  }

  return (
    <main className="workspace">
      <div className="app-frame">
        <Header theme={theme.theme} onThemeToggle={() => setThemeSaveFailed(!theme.toggle())} />
        <div className="app-stage">
          <div className="board-heading">
            <h2 id="board-title">Список задач</h2>
            <p>Организуйте свой день</p>
          </div>
          <div className="workspace-aside">
            <div className="studio-art" aria-hidden="true">
              <img src={studioArt} alt="" width="960" height="720" />
            </div>
            <TaskStats {...stats} />
          </div>
          <section className="task-board" aria-labelledby="board-title">
            {(taskState.unavailable || themeSaveFailed) && (
              <div className="storage-warning" role="alert">
                <AlertCircle size={19} aria-hidden="true" />
                <span>{taskState.unavailable
                  ? 'Не удалось сохранить задачи в браузере. Текущие изменения доступны до закрытия или перезагрузки страницы.'
                  : 'Не удалось сохранить выбранную тему в браузере.'}</span>
              </div>
            )}
            <div className="board-head">
              <TaskForm inputRef={inputRef} onAdd={(title) => addTasks([title])} />
              <div className="board-tools">
                <TaskFilters filter={filter} onChange={setFilter} />
                <BulkTaskDialog onAdd={addTasks} />
              </div>
            </div>
            <TaskList tasks={visibleTasks} filter={filter}
              onToggleFocus={taskState.toggleFocus}
              onToggle={(id) => {
                if (filter !== 'all') focusNeighbor(id)
                taskState.toggle(id)
              }}
              onRename={(id, title) => {
                if (taskState.rename(id, title)) setNotice({ message: 'Задача изменена' })
              }}
              onRemove={(id) => {
                focusNeighbor(id)
                const removal = taskState.remove(id)
                if (removal) {
                  dismissNotice()
                  setRemovalNotice({ message: 'Задача удалена', removal })
                }
              }} />
            <div className="board-footer">
              <span>{formatRemaining(stats.active)}</span>
              <ClearCompleted count={stats.completed} onConfirm={() => {
                inputRef.current?.focus()
                taskState.clearCompleted()
                dismissRemoval()
                setNotice({ message: 'Выполненные задачи удалены' })
              }} />
            </div>
          </section>
        </div>
      </div>
      <div className="page-footer">
        {sourceUrl && <a className="source-link" href={sourceUrl}>
          <Code2 size={17} aria-hidden="true" /> Исходный код на GitHub <ArrowUpRight size={14} aria-hidden="true" />
        </a>}
        <div className="notice-region" role="status" aria-atomic="false">
          {removalNotice && <Toast notice={removalNotice} onDismiss={dismissRemoval} onUndo={(removal) => {
            taskState.restore(removal)
            dismissRemoval()
            setNotice({ message: 'Задача восстановлена' })
            inputRef.current?.focus()
          }} />}
          {notice && <Toast notice={notice} onDismiss={dismissNotice} />}
        </div>
      </div>
    </main>
  )
}
