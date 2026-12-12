import { describe, expect, it } from 'vitest'
import { createTask, filterTasks, formatRemaining, getTaskStats, normalizeTitle, parseTaskLines } from './tasks'

describe('task model', () => {
  it('trims titles and rejects whitespace-only input', () => {
    expect(normalizeTitle('   \t ')).toBe('')
    expect(normalizeTitle('  Длинное название  ')).toBe('Длинное название')
  })

  it('limits names to 250 characters', () => {
    expect(normalizeTitle('а'.repeat(260))).toBe('а'.repeat(250))
  })

  it('parses pasted Windows and Unix list lines without changing their order', () => {
    const text = `  — Черновик\r\n\r\n1) Ответить\r• Прочитать\n  \n${'а'.repeat(270)}`
    expect(parseTaskLines(text)).toEqual(['Черновик', 'Ответить', 'Прочитать', 'а'.repeat(250)])
  })

  it('creates independent records for identical titles with canonical timestamps', () => {
    const first = createTask('Звонок')
    const second = createTask('Звонок')
    expect(first.id).not.toBe(second.id)
    expect(first.completed).toBe(false)
    expect(new Date(first.createdAt).toISOString()).toBe(first.createdAt)
    expect(first.updatedAt).toBe(first.createdAt)
  })

  it('filters a mixed list without modifying it', () => {
    const active = createTask('Написать')
    const completed = { ...createTask('Прочитать'), completed: true }
    const tasks = [active, completed]
    expect(filterTasks(tasks, 'active')).toEqual([active])
    expect(filterTasks(tasks, 'completed')).toEqual([completed])
    expect(filterTasks(tasks, 'all')).toEqual([active, completed])
  })

  it('counts all states and rounds the completion percentage', () => {
    expect(getTaskStats([])).toEqual({ total: 0, active: 0, completed: 0, progress: 0 })
    expect(getTaskStats([
      createTask('Один'), createTask('Два'), { ...createTask('Три'), completed: true },
    ])).toEqual({ total: 3, active: 2, completed: 1, progress: 33 })
  })

  it('uses the right Russian counting forms', () => {
    expect(formatRemaining(0)).toBe('Осталось 0 задач')
    expect(formatRemaining(21)).toBe('Осталась 21 задача')
    expect(formatRemaining(22)).toBe('Осталось 22 задачи')
    expect(formatRemaining(14)).toBe('Осталось 14 задач')
  })
})
