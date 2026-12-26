import { Link } from 'react-router-dom'
import { useT } from '../lib/useT'
import HomePage from './HomePage'

export default function PublicHomePage() {
  const t = useT()

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-20 flex min-h-20 items-center justify-between gap-4 border-b border-border bg-header-bg px-[max(1.25rem,calc((100vw-56rem)/2))] py-[.7rem] backdrop-blur-[12px] max-xs:px-3">
        <Link className="flex min-w-0 items-center gap-3 text-[1.55rem] font-[750] tracking-[-0.03em]" to="/" aria-label={t('app.brandHome')}>
          <span className="grid h-11 w-11 place-items-center rounded-[0.9rem] bg-accent font-[Georgia,serif] text-[1.05rem] font-extrabold text-accent-contrast" aria-hidden="true"><span>CC</span></span>
          <span className="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">EarSight</span>
        </Link>
        <div className="flex items-center gap-3 max-xs:gap-[.35rem]">
          <Link className="inline-flex min-h-12 items-center gap-[.35rem] p-2 font-extrabold text-accent wrap-anywhere max-xs:text-[.9rem]" to="/login">{t('auth.login')}</Link>
          <Link className="inline-flex min-h-[2.8rem] items-center justify-center gap-[.55rem] rounded-full border-0 bg-accent px-[1.15rem] py-[.75rem] font-extrabold text-accent-contrast transition-[transform,box-shadow,filter] duration-[160ms] hover:-translate-y-0.5 hover:brightness-[1.06] hover:shadow-[0_.45rem_1.1rem_rgba(0,0,0,.2)] active:translate-y-0 active:scale-[.98] max-xs:px-[.8rem]" to="/login?mode=register">{t('auth.register')}</Link>
        </div>
      </header>
      <main className="mx-auto max-w-[56rem] px-5 pb-8">
        <HomePage />
      </main>
    </div>
  )
}
