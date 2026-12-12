import { Check, Moon, Sun } from 'lucide-react'
import type { Theme } from '../types/task'

interface HeaderProps {
  theme: Theme
  onThemeToggle: () => void
}

export function Header({ theme, onThemeToggle }: HeaderProps) {
  const isDark = theme === 'dark'
  const label = isDark ? 'Включить светлую тему' : 'Включить тёмную тему'
  return (
    <header className="page-header">
      <div className="identity">
        <span className="app-mark"><Check aria-hidden="true" size={21} strokeWidth={2.15} /></span>
        <h1>Мои задачи</h1>
      </div>
      <button className="icon-button theme-toggle" type="button" onClick={onThemeToggle}
        aria-label={label} title={label}>
        {isDark ? <Sun aria-hidden="true" size={20} /> : <Moon aria-hidden="true" size={20} />}
        <span>{label}</span>
      </button>
    </header>
  )
}
