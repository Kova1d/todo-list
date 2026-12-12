import { useEffect, useState } from 'react'
import { loadTheme, saveTheme } from '../utils/storage'

export function useTheme() {
  const [theme, setTheme] = useState(loadTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function toggle(): boolean {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    return saveTheme(next)
  }

  return { theme, toggle }
}
