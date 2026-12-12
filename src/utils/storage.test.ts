import { describe, expect, it, vi } from 'vitest'
import { createTask } from './tasks'
import { loadTasks, loadTheme, parseTasks, saveTasks, saveTheme, TASKS_KEY, THEME_KEY } from './storage'

describe('browser storage', () => {
  it.each([null, 'missing brace {', '{}', 'true', 'null'])('handles missing or invalid data %s', (raw) => {
    expect(parseTasks(raw)).toEqual([])
  })

  it('recovers valid tasks in order and drops malformed or duplicate records', () => {
    const first = createTask('Первый')
    const second = { ...createTask('Второй'), completed: true }
    const raw = JSON.stringify([first, { ...first, title: 'Дубликат' }, null,
      { ...second, createdAt: '2026-02-31T10:00:00.000Z' }, { ...second, title: '  ' },
      { ...second, title: 'а'.repeat(251) }, { ...second, completed: 'true' }, second])
    expect(parseTasks(raw)).toEqual([first, second])
  })

  it('round-trips an ordered list under the versioned key', () => {
    const tasks = [createTask('Новая'), createTask('Старая')]
    expect(saveTasks(tasks)).toBe(true)
    expect(localStorage.getItem(TASKS_KEY)).toBe(JSON.stringify(tasks))
    expect(loadTasks()).toEqual({ tasks, unavailable: false })
  })

  it('keeps existing tasks and restores at most one valid active focus', () => {
    const old = createTask('Старая задача')
    const complete = { ...createTask('Готово'), completed: true }
    const focused = createTask('Главная')
    const extra = createTask('Вторая главная')
    const invalid = createTask('С повреждённой отметкой')
    const raw = JSON.stringify([old, { ...complete, focused: true }, { ...focused, focused: true },
      { ...extra, focused: true }, { ...invalid, focused: 'true' }])
    expect(parseTasks(raw)).toEqual([old, complete, { ...focused, focused: true }, extra, invalid])
  })

  it('handles exceptions when storage cannot be read or written', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Blocked') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Quota exceeded') })
    expect(loadTasks()).toEqual({ tasks: [], unavailable: true })
    expect(saveTasks([createTask('Локально')])).toBe(false)
    expect(saveTheme('dark')).toBe(false)
  })

  it('honors the system theme only when there is no valid stored theme', () => {
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true })))
    localStorage.setItem(THEME_KEY, 'invalid')
    expect(loadTheme()).toBe('dark')
    expect(saveTheme('light')).toBe(true)
    expect(loadTheme()).toBe('light')
  })
})
