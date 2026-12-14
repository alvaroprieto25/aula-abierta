import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { PanelToggle } from '@/components/layout/PanelToggle'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { PANEL_STORAGE_KEYS, usePersistentBoolean } from '@/features/layout/usePersistentBoolean'

export function AppShell() {
  const location = useLocation()
  const [menu, setMenu] = useState({ open: false, path: location.pathname })
  const menuOpen = menu.open && menu.path === location.pathname
  const [sidebarOpen, setSidebarOpen] = usePersistentBoolean(PANEL_STORAGE_KEYS.sidebar, true)

  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0)
  }, [location.pathname, location.hash])

  return (
    <div className="min-h-screen">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Saltar al contenido
      </a>

      <Topbar
        onOpenMenu={() => setMenu({ open: true, path: location.pathname })}
        menuOpen={menuOpen}
      />

      <div className="mx-auto flex w-full max-w-[1500px]">
        <Sidebar
          open={menuOpen}
          desktopCollapsed={!sidebarOpen}
          onClose={() => setMenu((value) => ({ ...value, open: false }))}
          onNavigate={() => setMenu((value) => ({ ...value, open: false }))}
        />

        <div className="hidden w-12 shrink-0 justify-center pt-8 lg:sticky lg:top-16 lg:z-20 lg:flex lg:h-[calc(100vh-4rem)]">
          <PanelToggle
            side="left"
            open={sidebarOpen}
            label="temario"
            controls="temario"
            onToggle={() => setSidebarOpen((value) => !value)}
          />
        </div>

        <main
          id="contenido"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 pt-8 pb-16 outline-none sm:px-6 lg:px-10"
        >
          <Outlet />

          <footer className="mx-auto mt-16 max-w-6xl border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-line dark:text-muted">
            <p>
              Aula Abierta · Material educativo de informática para Formación Profesional. Contenido
              en constante ampliación.
            </p>
          </footer>
        </main>
      </div>
    </div>
  )
}
