import { Outlet } from 'react-router-dom'
import { Header } from './Header'
import { useThemeStore } from '@/store/themeStore'
import { useEffect } from 'react'

export function Layout() {
  const { theme } = useThemeStore()

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove('light', 'dark')
    root.classList.add(theme)
  }, [theme])

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-6 md:py-8">
        <Outlet />
      </main>
      <footer className="border-t py-6 mt-8">
        <div className="container px-4 text-center text-sm text-muted-foreground">
          <p className="font-medium">Educational Use Only</p>
          <p className="mt-1">Not for clinical diagnosis or patient care.</p>
          <p className="mt-2">Neuropath Master &copy; {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  )
}
