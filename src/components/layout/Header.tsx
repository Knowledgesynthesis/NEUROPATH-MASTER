import { Link, useLocation } from 'react-router-dom'
import { Brain, Menu, X, Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useThemeStore } from '@/store/themeStore'
import { useState } from 'react'
import { modules } from '@/data/modules'

export function Header() {
  const location = useLocation()
  const { theme, toggleTheme } = useThemeStore()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isHome = location.pathname === '/'

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center px-4">
        <Link to="/" className="flex items-center space-x-2">
          <Brain className="h-6 w-6 text-primary" />
          <span className="font-bold text-lg hidden sm:inline-block">Neuropath Master</span>
          <span className="font-bold text-lg sm:hidden">NP</span>
        </Link>

        <div className="flex-1" />

        <nav className="hidden md:flex items-center space-x-1">
          <Link to="/">
            <Button variant={isHome ? 'secondary' : 'ghost'} size="sm">
              Home
            </Button>
          </Link>
          <Link to="/assessment">
            <Button variant={location.pathname === '/assessment' ? 'secondary' : 'ghost'} size="sm">
              Assessment
            </Button>
          </Link>
          <Link to="/cases">
            <Button variant={location.pathname === '/cases' ? 'secondary' : 'ghost'} size="sm">
              Cases
            </Button>
          </Link>
          <Link to="/settings">
            <Button variant={location.pathname === '/settings' ? 'secondary' : 'ghost'} size="sm">
              Settings
            </Button>
          </Link>
        </nav>

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          className="ml-2"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden ml-2"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <nav className="container px-4 py-4 space-y-2">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2 rounded-md hover:bg-accent"
            >
              Home
            </Link>
            <Link
              to="/assessment"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2 rounded-md hover:bg-accent"
            >
              Assessment
            </Link>
            <Link
              to="/cases"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2 rounded-md hover:bg-accent"
            >
              Cases
            </Link>
            <Link
              to="/settings"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-4 py-2 rounded-md hover:bg-accent"
            >
              Settings
            </Link>
            <div className="border-t my-2 pt-2">
              <p className="px-4 py-1 text-xs text-muted-foreground uppercase">Modules</p>
              {modules.slice(0, 10).map((mod) => (
                <Link
                  key={mod.id}
                  to={mod.route}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-2 rounded-md hover:bg-accent text-sm"
                >
                  {mod.shortTitle}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
