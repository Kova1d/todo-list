import { Check, Pencil, Star, Trash2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import type { Task } from '../types/task'
import { MAX_TITLE_LENGTH, normalizeTitle } from '../utils/tasks'

interface TaskItemProps {
  task: Task
  onToggle: () => void
  onToggleFocus: () => void
  onRename: (title: string) => void
  onRemove: () => void
}

export function TaskItem({ task, onToggle, onToggleFocus, onRename, onRemove }: TaskItemProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const editing = draft !== null

  function endEditing() {
    setDraft(null)
    editButton.current?.focus()
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (draft === null || !normalizeTitle(draft)) return
    onRename(draft)
    endEditing()
  }

  function handleEditKeys(event: KeyboardEvent<HTMLLIElement>) {
    if (editing && event.key === 'Escape') {
      event.preventDefault()
      endEditing()
    }
  }

  return (
    <li className="task-row" data-completed={task.completed} data-focused={Boolean(task.focused)}
      onKeyDown={handleEditKeys}>
      <label className="task-check">
        <input id={`task-check-${task.id}`} type="checkbox" checked={task.completed}
          aria-label={task.title} onChange={onToggle} />
        <span className="check-box"><Check size={15} strokeWidth={2.7} aria-hidden="true" /></span>
      </label>
      {editing ? (
        <form className="task-edit" onSubmit={submit}>
          <input type="text" aria-label="Новое название задачи" value={draft} maxLength={MAX_TITLE_LENGTH}
            autoFocus autoComplete="off" onChange={(event) => setDraft(event.target.value)} />
          <button type="submit" className="icon-button" disabled={!normalizeTitle(draft)}
            aria-label="Сохранить название" title="Сохранить название"><Check size={18} aria-hidden="true" /></button>
        </form>
      ) : (
        <div className="task-content">
          <span className="task-title">{task.title}</span>
          {task.focused && <span className="focus-label">В фокусе</span>}
        </div>
      )}
      <div className="task-actions">
        {!task.completed && !editing && (
          <button type="button" className="icon-button task-focus" onClick={onToggleFocus}
            aria-label={`Фокус: ${task.title}`} aria-pressed={Boolean(task.focused)}
            title={task.focused ? 'Снять с фокуса' : 'Закрепить в фокусе'}>
            <Star size={18} aria-hidden="true" />
          </button>
        )}
        <button className="icon-button" type="button" ref={editButton}
          aria-label={editing ? 'Отменить редактирование' : `Редактировать: ${task.title}`}
          title={editing ? 'Отменить редактирование' : 'Редактировать задачу'}
          onClick={() => editing ? endEditing() : setDraft(task.title)}>
          {editing ? <X size={18} aria-hidden="true" /> : <Pencil size={17} aria-hidden="true" />}
        </button>
        {!editing && (
          <button className="icon-button task-delete" type="button" onClick={onRemove}
            aria-label={`Удалить: ${task.title}`} title="Удалить задачу">
            <Trash2 size={17} aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  )
}
