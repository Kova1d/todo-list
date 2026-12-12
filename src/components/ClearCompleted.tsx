import { Trash2 } from 'lucide-react'
import { useRef } from 'react'

interface ClearCompletedProps {
  count: number
  onConfirm: () => void
}

export function ClearCompleted({ count, onConfirm }: ClearCompletedProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button type="button" className="button button--quiet" disabled={count === 0}
        onClick={() => dialog.current?.showModal()}>
        <Trash2 size={16} aria-hidden="true" /> Удалить выполненные
      </button>
      <dialog ref={dialog} className="clear-dialog" aria-labelledby="clear-title" aria-describedby="clear-description">
        <h2 id="clear-title">Удалить выполненные задачи?</h2>
        <p id="clear-description">Будет удалено задач: {count}. Активные задачи останутся в списке.</p>
        <form method="dialog" className="dialog-actions">
          <button type="submit" className="button button--secondary" autoFocus>Отмена</button>
          <button type="button" className="button button--danger" onClick={() => {
            dialog.current?.close()
            onConfirm()
          }}>Удалить</button>
        </form>
      </dialog>
    </>
  )
}
