import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function addTask(page: Page, title: string) {
  const field = page.getByRole('textbox', { name: 'Новая задача' })
  await field.fill(title)
  await field.press('Enter')
}

test('loads with no errors and persists status, title, order and deletions', async ({ page, context }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`)
  })

  const response = await page.goto('./')
  expect(response?.ok()).toBe(true)
  await expect(page.getByRole('heading', { name: 'Мои задачи' })).toBeVisible()
  await expect(page.getByText('Пока нет задач')).toBeVisible()
  const source = page.getByRole('link', { name: 'Исходный код на GitHub' })
  if (process.env.VITE_REPOSITORY_URL) {
    await expect(source).toHaveAttribute('href', process.env.VITE_REPOSITORY_URL)
  }

  await addTask(page, 'Старая задача')
  await addTask(page, 'Для отмены')
  await addTask(page, 'Активная задача')
  await expect(page.getByRole('checkbox')).toHaveCount(3)

  const completed = page.getByRole('checkbox', { name: 'Старая задача' })
  await completed.check()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '33')
  await completed.uncheck()
  await expect(completed).not.toBeChecked()
  await completed.check()

  await page.getByRole('button', { name: 'Редактировать: Старая задача' }).click()
  const edit = page.getByRole('textbox', { name: 'Новое название задачи' })
  await edit.fill('Готовая задача')
  await edit.press('Enter')
  await page.getByRole('button', { name: 'Удалить: Для отмены' }).click()
  await expect(page.getByRole('checkbox', { name: 'Для отмены' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Отменить удаление' }).click()
  await expect(page.getByRole('checkbox', { name: 'Для отмены' })).toBeVisible()
  await page.getByRole('button', { name: 'Удалить: Для отмены' }).click()

  await page.reload()
  await expect(page.locator('.task-title')).toHaveText(['Активная задача', 'Готовая задача'])
  await expect(page.getByRole('checkbox', { name: 'Готовая задача' })).toBeChecked()
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
  await page.getByRole('button', { name: 'Выполненные', exact: true }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await page.getByRole('button', { name: 'Активные', exact: true }).click()
  await expect(page.getByRole('checkbox', { name: 'Активная задача' })).toBeVisible()
  await page.getByRole('button', { name: 'Все', exact: true }).click()
  await expect(page.getByRole('checkbox')).toHaveCount(2)
  expect(errors).toEqual([])

  const reopened = await context.newPage()
  await page.close()
  await reopened.goto('./')
  await expect(reopened.getByRole('checkbox', { name: 'Готовая задача' })).toBeChecked()
  await expect(reopened.getByRole('checkbox', { name: 'Для отмены' })).toHaveCount(0)
})

test('cancels the dialog and removes only completed tasks on confirmation', async ({ page }) => {
  await page.goto('./')
  await addTask(page, 'Оставить')
  await addTask(page, 'Удалить одну')
  await addTask(page, 'Удалить две')
  await page.getByRole('checkbox', { name: 'Удалить одну' }).check()
  await page.getByRole('checkbox', { name: 'Удалить две' }).check()
  await page.getByRole('button', { name: 'Удалить: Удалить одну' }).click()
  await expect(page.getByRole('checkbox', { name: 'Удалить одну' })).toHaveCount(0)

  const clear = page.getByRole('button', { name: 'Удалить выполненные' })
  const dialog = page.getByRole('dialog')
  await clear.click()
  await expect(dialog.getByRole('button', { name: 'Отмена' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(clear).toBeFocused()
  await expect(page.getByRole('checkbox', { name: 'Удалить две' })).toBeChecked()

  await clear.click()
  await dialog.getByRole('button', { name: 'Удалить', exact: true }).click()
  await expect(page.getByText('Выполненные задачи удалены')).toBeVisible()
  await expect(clear).toBeDisabled()
  await page.reload()
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await expect(page.getByRole('checkbox', { name: 'Оставить' })).not.toBeChecked()
})

test('supports keyboard creation, completion, renaming and deletion', async ({ page }) => {
  await page.goto('./')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: /Включить .* тему/ })).toBeFocused()
  await page.keyboard.press('Tab')
  const input = page.getByRole('textbox', { name: 'Новая задача' })
  await expect(input).toBeFocused()
  await page.keyboard.insertText('Клавиатура')
  await page.keyboard.press('Enter')
  await expect(input).toBeFocused()
  for (let index = 0; index < 4; index += 1) await page.keyboard.press('Tab')
  const task = page.getByRole('checkbox', { name: 'Клавиатура' })
  await expect(task).toBeFocused()
  await page.keyboard.press('Space')
  await expect(task).toBeChecked()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  const edit = page.getByRole('textbox', { name: 'Новое название задачи' })
  await expect(edit).toBeFocused()
  await edit.fill('Не сохранится')
  await page.keyboard.press('Escape')
  await expect(task).toBeChecked()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Пока нет задач')).toBeVisible()
  await expect(input).toBeFocused()
})

test('starts with the system theme and retains the chosen theme after reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Включить светлую тему' }).click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
})

test('stays functional when the browser denies access to storage', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => { throw new DOMException('Storage denied', 'SecurityError') },
    })
  })
  await page.goto('./')
  await expect(page.getByRole('alert')).toContainText('Не удалось сохранить задачи')
  await addTask(page, 'Текущая сессия')
  const task = page.getByRole('checkbox', { name: 'Текущая сессия' })
  await task.check()
  await expect(task).toBeChecked()
  await page.reload()
  await expect(page.getByText('Пока нет задач')).toBeVisible()
})

test('passes automated accessibility checks on desktop light and mobile dark', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('./')
  await addTask(page, 'Доступная задача')
  await page.getByRole('checkbox').check()
  const checkAccessibility = () => new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect((await checkAccessibility()).violations, 'desktop light theme').toEqual([])

  await page.setViewportSize({ width: 375, height: 812 })
  await page.getByRole('button', { name: 'Включить тёмную тему' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect((await checkAccessibility()).violations, 'mobile dark theme').toEqual([])
})

for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`reflows content and controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('./')
    const title = 'а'.repeat(250)
    await addTask(page, title + 'лишнее')
    await expect(page.locator('.task-title')).toHaveText(title)
    await expect(page.getByRole('checkbox', { name: title })).toBeInViewport()
    const remove = page.getByRole('button', { name: `Удалить: ${title}` })
    const bounds = await remove.boundingBox()
    expect(bounds?.width).toBeGreaterThanOrEqual(44)
    expect(bounds?.height).toBeGreaterThanOrEqual(44)
    expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    expect(await page.locator('.task-title').evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
      await page.locator('.task-title').evaluate((element) => element.clientWidth),
    )
  })
}
