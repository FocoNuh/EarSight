import { useState } from 'react'
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom'
import { Home, Captions, MessageSquareText, BookOpen, TriangleAlert, Settings, Shield, LogOut } from 'lucide-react'
import { useAuth } from '../lib/useAuth'
import { useT } from '../lib/useT'

const navItems = [
  { to: '/', labelKey: 'app.nav.home', icon: Home, end: true },
  { to: '/captions', labelKey: 'app.nav.captions', icon: Captions },
  { to: '/phrases', labelKey: 'app.nav.phrases', icon: MessageSquareText },
  { to: '/learn', labelKey: 'app.nav.learn', icon: BookOpen },
]

export default function AppShell() {
  const t = useT()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState('')

  async function signOut() {
    setLogoutError('')
    try {
      await logout()
      navigate('/login', { replace: true })
    } catch (error) {
      setLogoutError(error.message)
    }
  }

  return (
    <div className="min-h-svh bg-bg pb-[5.75rem]">
      <a className="fixed top-2 left-2 z-[100] rounded-lg bg-accent px-4 py-3 text-accent-contrast -translate-y-[150%] focus:translate-y-0" href="#main-content">{t('app.skipToMain')}</a>
      <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between border-b border-border bg-header-bg px-5 backdrop-blur-[12px] max-xs:px-3">
        <Link className="flex min-w-0 items-center gap-3 text-[1.55rem] font-[750] tracking-[-0.03em]" to="/" aria-label={t('app.brandHome')}>
          <span className="grid h-11 w-11 place-items-center rounded-[0.9rem] bg-accent font-[Georgia,serif] text-[1.05rem] font-extrabold text-accent-contrast" aria-hidden="true"><span>CC</span></span>
          <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">EarSight</span>
        </Link>
        <div className="flex flex-none items-center gap-[.45rem] max-xs:gap-1">
          {user.role === 'admin' && <Link className="grid h-12 w-12 flex-none place-items-center rounded-full border border-border bg-surface text-muted transition-[color,border-color,transform,background] duration-[160ms] hover:-translate-y-px hover:border-accent hover:bg-surface-2 hover:text-accent max-xs:h-[2.65rem] max-xs:w-[2.65rem]" to="/admin" aria-label={t('app.nav.admin')} title={t('app.nav.admin')}><Shield size={21} /></Link>}
          <Link className="grid h-12 w-12 flex-none place-items-center rounded-full border border-border bg-surface text-muted transition-[color,border-color,transform,background] duration-[160ms] hover:-translate-y-px hover:border-accent hover:bg-surface-2 hover:text-accent max-xs:h-[2.65rem] max-xs:w-[2.65rem]" to="/settings" aria-label={t('app.nav.settings')}><Settings size={22} /></Link>
          <button className="grid h-12 w-12 flex-none place-items-center rounded-full border border-danger bg-danger-soft p-[1px_6px] text-danger transition-[color,border-color,transform,background] duration-[160ms] hover:-translate-y-px hover:border-danger hover:bg-danger hover:text-danger-contrast max-xs:h-[2.65rem] max-xs:w-[2.65rem]" type="button" onClick={signOut} aria-label={t('app.logout')} title={t('app.logout')}><LogOut size={21} /></button>
        </div>
      </header>

      {logoutError && <p className="mx-auto mt-3 max-w-[44rem] px-5 text-danger" role="alert">{logoutError}</p>}
      <main className="mx-auto max-w-[44rem] px-5 pt-5 pb-8 lg:max-w-[56rem]" id="main-content" tabIndex="-1"><Outlet /></main>

      <nav className="fixed right-0 bottom-0 left-0 z-30 grid h-[5.25rem] grid-cols-5 items-stretch border-t border-border bg-header-bg px-[.35rem] pt-[.45rem] pb-[max(.45rem,env(safe-area-inset-bottom))] lg:left-1/2 lg:right-auto lg:w-[44rem] lg:-translate-x-1/2 lg:border-x" aria-label={t('app.primaryNav')}>
        {navItems.map(({ to, labelKey, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive
            ? 'flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-[.78rem] font-bold text-accent hover:bg-surface hover:text-text'
            : 'flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-[.78rem] font-bold text-muted hover:bg-surface hover:text-text'}>
            <Icon size={26} strokeWidth={1.8} /><span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap">{t(labelKey)}</span>
          </NavLink>
        ))}
        <NavLink to="/emergency" className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-[.78rem] font-bold text-danger hover:bg-surface hover:text-text">
          <TriangleAlert size={27} strokeWidth={1.8} /><span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap">{t('app.nav.sos')}</span>
        </NavLink>
      </nav>
    </div>
  )
}
