import { useEffect, useState } from 'react'

export default function useDarkMode() {
  const [dark, setDark] = useState(false)
  useEffect(() => {
    const saved = localStorage.getItem('wn:dark')
    if (saved) setDark(saved === '1')
  }, [])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('wn:dark', dark ? '1' : '0')
  }, [dark])
  return [dark, setDark]
}
