import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../lib/useAuth'
import { useT } from '../lib/useT'

export default function AuthPage() {
  const { user, loading, authError, login, register } = useAuth()
  const t = useT()
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [isRegistering, setIsRegistering] = useState(searchParams.get('mode') === 'register')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) return <p className="my-[1em] grid min-h-svh place-items-center text-muted" role="status">{t('auth.checking')}</p>
  if (user) return <Navigate to="/" replace />

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isRegistering) await register(email, password)
      else await login(email, password)
      navigate(location.state?.from?.pathname || '/', { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 bg-bg p-6">
      <Link className="flex items-center gap-3 text-[1.45rem] font-extrabold" to="/" aria-label={t('app.brandHome')}>
        <span className="grid h-11 w-11 place-items-center rounded-[0.9rem] bg-accent font-[Georgia,serif] text-[1.05rem] font-extrabold text-accent-contrast" aria-hidden="true"><span>CC</span></span>
        <span>EarSight</span>
      </Link>
      <section className="w-[min(100%,28rem)] rounded-[1.35rem] border border-border bg-surface p-[clamp(1.25rem,5vw,2rem)] animate-[auth-card-enter_.3s_ease-out_both]" aria-labelledby="auth-title">
        <h1 className="m-0 text-[clamp(1.8rem,8vw,2.5rem)] font-bold tracking-[-0.04em]" id="auth-title">{isRegistering ? t('auth.registerTitle') : t('auth.loginTitle')}</h1>
        {(authError || error) && <p className="my-[1em] border-l-3 border-danger bg-danger-soft p-3 text-danger wrap-anywhere" role="alert">{error || authError}</p>}
        <form className="mt-6 flex flex-col gap-4" onSubmit={submit} aria-busy={submitting}>
          <label className="flex flex-col gap-[.45rem] font-bold" htmlFor="auth-email">{t('auth.email')}
            <input
              className="min-h-[3.25rem] w-full rounded-[.75rem] border border-border bg-input-bg p-3 text-text transition-[border-color,box-shadow] duration-[160ms] hover:border-muted focus:border-accent focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_25%,transparent)] focus:outline-none"
              id="auth-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              maxLength={254}
              required
            />
          </label>
          <label className="flex flex-col gap-[.45rem] font-bold" htmlFor="auth-password">{t('auth.password')}
            <input
              className="min-h-[3.25rem] w-full rounded-[.75rem] border border-border bg-input-bg p-3 text-text transition-[border-color,box-shadow] duration-[160ms] hover:border-muted focus:border-accent focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_25%,transparent)] focus:outline-none"
              id="auth-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={isRegistering ? 'new-password' : 'current-password'}
              minLength={8}
              maxLength={128}
              required
            />
          </label>
          <button className="mt-1 inline-flex min-h-[3.25rem] w-full items-center justify-center gap-[.55rem] rounded-full border-0 bg-accent px-[1.15rem] py-3 font-extrabold text-accent-contrast transition-[transform,box-shadow,filter] duration-[160ms] enabled:hover:-translate-y-0.5 enabled:hover:brightness-[1.06] enabled:hover:shadow-[0_.45rem_1.1rem_rgba(0,0,0,.2)] enabled:active:translate-y-0 enabled:active:scale-[.98] disabled:cursor-progress" type="submit" disabled={submitting}>
            {submitting && <span className="h-4 w-4 rounded-full border-2 border-current border-r-transparent animate-[auth-spin_.7s_linear_infinite]" aria-hidden="true" />}
            <span>{submitting ? t('auth.wait') : isRegistering ? t('auth.register') : t('auth.login')}</span>
          </button>
        </form>
        <p className="mt-5 text-center text-muted">
          {isRegistering ? t('auth.existingAccount') : t('auth.newHere')}{' '}
          <button className="border-0 bg-transparent p-1 font-extrabold text-accent underline decoration-transparent underline-offset-[.2em] transition-[text-decoration-color] duration-[160ms] hover:decoration-current" type="button" onClick={() => {
            setIsRegistering((current) => !current)
            setError('')
          }}>
            {isRegistering ? t('auth.switchToLogin') : t('auth.switchToRegister')}
          </button>
        </p>
      </section>
    </main>
  )
}
