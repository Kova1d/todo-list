import { Plus } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent, RefObject } from 'react'
import { MAX_TITLE_LENGTH, normalizeTitle } from '../utils/tasks'

interface TaskFormProps {
  inputRef: RefObject<HTMLInputElement | null>
  onAdd: (title: string) => boolean
}

export function TaskForm({ inputRef, onAdd }: TaskFormProps) {
  const [title, setTitle] = useState('')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!onAdd(title)) return
    setTitle('')
    inputRef.current?.focus()
  }

  return (
    <form className="task-form" onSubmit={submit}>
      <label className="visually-hidden" htmlFor="task-title">Новая задача</label>
      <input id="task-title" ref={inputRef} value={title} onChange={(event) => setTitle(event.target.value)}
        type="text" placeholder="Что нужно сделать?" maxLength={MAX_TITLE_LENGTH} autoComplete="off" />
      <button className="button button--primary" type="submit" disabled={!normalizeTitle(title)}>
        <Plus size={19} aria-hidden="true" /> Добавить
      </button>
    </form>
  )
}
