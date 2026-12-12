import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'
import { parseTasks, TASKS_KEY } from './utils/storage'

function openApp() {
  const view = render(<App />)
  const user = userEvent.setup()
  const input = screen.getByRole('textbox', { name: 'Новая задача' })
  const addButton = screen.getByRole('button', { name: 'Добавить' })
  return {
    ...view, user, input, addButton,
    add: async (title: string) => {
      await user.type(input, title)
      await user.click(addButton)
    },
  }
}

describe('task board', () => {
  it('starts empty with a zero progress bar and disabled actions', () => {
    const { addButton } = openApp()
    expect(screen.getByRole('heading', { name: 'Мои задачи' })).toBeVisible()
    expect(screen.getByText('Пока нет задач')).toBeVisible()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')
    expect(addButton).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Удалить выполненные' })).toBeDisabled()
  })

  it('adds a trimmed task by button, clears the input, and returns focus', async () => {
    const { add, input } = openApp()
    await add('  Позвонить   ')
    expect(screen.getByRole('checkbox', { name: 'Позвонить' })).toBeVisible()
    expect(screen.getByText('Задача добавлена')).toBeVisible()
    expect(input).toHaveValue('')
    expect(input).toHaveFocus()
  })

  it('rejects empty and space-only submissions, and accepts Enter', async () => {
    const { user, input, addButton } = openApp()
    await user.click(input)
    await user.keyboard('{Enter}')
    await user.type(input, '   {Enter}')
    expect(addButton).toBeDisabled()
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    await user.type(input, 'Купить хлеб{Enter}')
    expect(screen.getByRole('checkbox', { name: 'Купить хлеб' })).toBeVisible()
  })

  it('keeps duplicates as independent rows and toggles only the selected one', async () => {
    const { add, user } = openApp()
    await add('Читать')
    await add('Читать')
    const checkboxes = screen.getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(2)
    const [first, second] = checkboxes
    await user.click(first!)
    expect(first).toBeChecked()
    expect(second).not.toBeChecked()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
    await user.click(first!)
    expect(first).not.toBeChecked()
    expect(parseTasks(localStorage.getItem(TASKS_KEY))).toHaveLength(2)
  })

  it('filters active and completed tasks and retains the overall statistics', async () => {
    const { add, user } = openApp()
    await add('Действие')
    await add('Результат')
    await user.click(screen.getByRole('checkbox', { name: 'Результат' }))
    const filters = screen.getByRole('group', { name: 'Фильтр задач' })
    await user.click(within(filters).getByRole('button', { name: 'Активные' }))
    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
    expect(screen.getByRole('checkbox', { name: 'Действие' })).toBeVisible()
    await user.click(within(filters).getByRole('button', { name: 'Выполненные' }))
    expect(screen.getByRole('checkbox', { name: 'Результат' })).toBeChecked()
    expect(screen.getByText('1 из 2 выполнено')).toBeVisible()
    expect(screen.getByText('Осталась 1 задача')).toBeVisible()
    await user.click(within(filters).getByRole('button', { name: 'Все' }))
    expect(screen.getAllByRole('checkbox')).toHaveLength(2)
  })

  it('shows an empty filter and makes a newly added task visible', async () => {
    const { add, user } = openApp()
    await user.click(screen.getByRole('button', { name: 'Выполненные' }))
    expect(screen.getByText('Нет выполненных задач')).toBeVisible()
    await add('Новая')
    expect(screen.getByRole('button', { name: 'Все' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('checkbox', { name: 'Новая' })).toBeVisible()
  })

  it('deletes only the selected task and undoes the last deletion in order', async () => {
    const { add, user } = openApp()
    await add('Старая')
    await add('Средняя')
    await add('Свежая')
    await user.click(screen.getByRole('button', { name: 'Удалить: Средняя' }))
    expect(screen.queryByRole('checkbox', { name: 'Средняя' })).not.toBeInTheDocument()
    await add('Последняя')
    await user.click(screen.getByRole('button', { name: 'Отменить удаление' }))
    expect(screen.getAllByRole('checkbox').map((item) => item.getAttribute('aria-label')))
      .toEqual(['Последняя', 'Свежая', 'Средняя', 'Старая'])
  })

  it('retains the order, current title, status and deletion across app mounts', async () => {
    const { add, user, unmount } = openApp()
    await add('Удалить')
    await add('Оставить')
    await add('Новее')
    await user.click(screen.getByRole('checkbox', { name: 'Оставить' }))
    await user.click(screen.getByRole('button', { name: 'Удалить: Удалить' }))
    await user.click(screen.getByRole('button', { name: 'Редактировать: Оставить' }))
    const edit = screen.getByRole('textbox', { name: 'Новое название задачи' })
    await user.clear(edit)
    await user.type(edit, '  Готово  {Enter}')
    expect(screen.getByText('Задача изменена')).toBeVisible()
    unmount()
    openApp()
    expect(screen.getByRole('checkbox', { name: 'Готово' })).toBeChecked()
    expect(screen.getAllByRole('checkbox').map((item) => item.getAttribute('aria-label')))
      .toEqual(['Новее', 'Готово'])
  })

  it('blocks empty edits, cancels with Escape and returns keyboard focus', async () => {
    const { add, user } = openApp()
    await add('План')
    const button = screen.getByRole('button', { name: 'Редактировать: План' })
    await user.click(button)
    const edit = screen.getByRole('textbox', { name: 'Новое название задачи' })
    expect(edit).toHaveFocus()
    await user.clear(edit)
    await user.type(edit, '   {Enter}')
    expect(screen.getByRole('button', { name: 'Сохранить название' })).toBeDisabled()
    await user.keyboard('{Escape}')
    expect(screen.getByRole('checkbox', { name: 'План' })).toBeVisible()
    expect(button).toHaveFocus()
  })

  it('works in the current page and alerts the user when storage writes fail', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota exceeded') })
    const { add } = openApp()
    await add('Только в сессии')
    expect(screen.getByRole('checkbox', { name: 'Только в сессии' })).toBeVisible()
    expect(screen.getByRole('alert')).toHaveTextContent('Не удалось сохранить задачи')
  })

  it('opens safely when saved tasks are corrupted', () => {
    localStorage.setItem(TASKS_KEY, '{')
    openApp()
    expect(screen.getByText('Пока нет задач')).toBeVisible()
  })

  it('renders markup-like input literally', async () => {
    const { add } = openApp()
    await add('<b>текст</b>')
    expect(screen.getByRole('checkbox', { name: '<b>текст</b>' })).toBeVisible()
    expect(screen.getByText('<b>текст</b>').tagName).toBe('SPAN')
  })

  it('respects the system theme on first visit and remembers a manual change', async () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
    const { user, unmount } = openApp()
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    await user.click(screen.getByRole('button', { name: 'Включить светлую тему' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    unmount()
    openApp()
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
  })
})
