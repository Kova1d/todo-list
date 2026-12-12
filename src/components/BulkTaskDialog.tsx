import { ListPlus } from 'lucide-react'
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { parseTaskLines } from '../utils/tasks'

interface BulkTaskDialogProps {
  onAdd: (titles: string[]) => void
}

export function BulkTaskDialog({ onAdd }: BulkTaskDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState('')
  const titles = parseTaskLines(draft)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (titles.length === 0) return
    dialog.current?.close()
    onAdd(titles)
  }

  return (
    <>
      <button type="button" className="button button--batch" onClick={() => dialog.current?.showModal()}>
        <ListPlus size={19} aria-hidden="true" /> Добавить списком
      </button>
      <dialog ref={dialog} className="task-dialog batch-dialog" aria-labelledby="batch-title"
        aria-describedby="batch-description" onClose={() => setDraft('')}>
        <h2 id="batch-title">Добавить несколько задач</h2>
        <p id="batch-description">Вставьте список из заметок или напишите по одной задаче на строку.</p>
        <form onSubmit={submit}>
          <label htmlFor="batch-tasks" className="visually-hidden">Задачи построчно</label>
          <textarea id="batch-tasks" rows={5} autoFocus value={draft}
            placeholder={'Подготовить отчёт\nОтветить на письмо\nЗапланировать тренировку'}
            onChange={(event) => setDraft(event.target.value)} />
          <div className="dialog-actions">
            <button type="button" className="button button--secondary" onClick={() => dialog.current?.close()}>
              Отмена
            </button>
            <button type="submit" className="button button--primary" disabled={titles.length === 0}>
              {titles.length > 0 ? `Добавить (${titles.length})` : 'Добавить задачи'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  )
}
