import { CheckCircle2 } from 'lucide-react'
import { useEffect } from 'react'
import type { RemovedTask } from '../hooks/useTasks'

interface ToastProps {
  notice: { message: string; removal?: RemovedTask }
  onDismiss: () => void
  onUndo?: (removal: RemovedTask) => void
}

export function Toast({ notice, onDismiss, onUndo }: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, notice.removal ? 12_000 : 3_000)
    return () => window.clearTimeout(timer)
  }, [notice, onDismiss])

  return (
    <div className="toast">
      <CheckCircle2 size={17} aria-hidden="true" />
      <span>{notice.message}</span>
      {notice.removal && onUndo && (
        <button type="button" className="toast-action"
          onClick={() => notice.removal && onUndo(notice.removal)}>Отменить удаление</button>
      )}
    </div>
  )
}
