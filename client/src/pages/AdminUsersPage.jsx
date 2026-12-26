import { useCallback, useEffect, useState } from 'react'
import { RefreshCw, Users } from 'lucide-react'
import { authRequest } from '../lib/auth-api'
import { useT } from '../lib/useT'

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export default function AdminUsersPage() {
  const t = useT()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatedAt, setUpdatedAt] = useState(null)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')

  const refreshUsers = useCallback(async () => {
    try {
      const { users: allUsers } = await authRequest('/api/admin/users')
      setUsers(allUsers)
      setUpdatedAt(new Date())
      setError('')
    } catch (requestError) {
      setUsers([])
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timeoutId = window.setTimeout(refreshUsers, 0)
    const intervalId = window.setInterval(refreshUsers, 30_000)
    return () => {
      window.clearTimeout(timeoutId)
      window.clearInterval(intervalId)
    }
  }, [refreshUsers])

  const normalizedSearch = search.trim().toLowerCase()
  const filteredUsers = users.filter((user) => {
    const matchesSearch = user.email.toLowerCase().includes(normalizedSearch)
    const matchesRole = roleFilter === 'all' || user.role === roleFilter
    return matchesSearch && matchesRole
  })

  return (
    <div className="flex flex-col gap-[.85rem]">
      <div className="flex min-w-0 items-center justify-between pt-[.35rem]">
        <div className="min-w-0 wrap-anywhere">
          <p className="m-0 mb-[.85rem] text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('admin.eyebrow')}</p>
          <h1 className="min-w-0 m-0 text-[2.35rem] font-bold tracking-[-.04em] wrap-anywhere">{t('admin.title')}</h1>
        </div>
        <button className="grid h-12 w-12 place-items-center rounded-full border border-border bg-surface p-[1px_6px] text-text" type="button" onClick={refreshUsers} aria-label={t('admin.refresh')}>
          <RefreshCw size={20} />
        </button>
      </div>
      <p className="m-0 -mt-1 mb-1 text-muted">{t('admin.intro')}</p>
      <section className="flex min-w-0 flex-col gap-5 rounded-[1.35rem] border border-border bg-surface p-4 wrap-anywhere" aria-live="polite">
        <div className="flex flex-wrap items-center gap-[.55rem]">
          <Users size={20} aria-hidden="true" />
          <strong>{t('admin.userSummary', {
            count: users.length,
            active: users.filter((user) => user.isOnline).length,
          })}</strong>
          {updatedAt && <span className="ml-auto text-[.82rem] text-muted">{t('admin.updated', { time: updatedAt.toLocaleTimeString() })}</span>}
        </div>
        {error && <p className="my-[1em] border-l-3 border-danger bg-danger-soft p-3 text-danger wrap-anywhere" role="alert">{error}</p>}
        {loading ? <p className="my-[1em] text-center text-muted" role="status">{t('admin.loading')}</p> : null}
        {!loading && !error && users.length === 0 && <p className="my-[1em] text-center text-muted">{t('admin.empty')}</p>}
        {!loading && !error && users.length > 0 && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_minmax(8rem,1fr)]">
            <label className="flex min-w-0 flex-col gap-[.45rem] font-bold text-muted" htmlFor="admin-user-search">
              {t('admin.searchLabel')}
              <input
                className="min-h-12 w-full rounded-[.75rem] border border-border bg-input-bg p-3 text-text"
                id="admin-user-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('admin.searchPlaceholder')}
              />
            </label>
            <label className="flex min-w-0 flex-col gap-[.45rem] font-bold text-muted" htmlFor="admin-role-filter">
              {t('admin.roleFilterLabel')}
              <select
                className="min-h-12 w-full rounded-[.75rem] border border-border bg-input-bg p-3 text-text"
                id="admin-role-filter"
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
              >
                <option value="all">{t('admin.allRoles')}</option>
                <option value="admin">{t('admin.adminRole')}</option>
                <option value="user">{t('admin.userRole')}</option>
              </select>
            </label>
          </div>
        )}
        {!loading && !error && users.length > 0 && filteredUsers.length === 0 && (
          <p className="my-[1em] text-center text-muted">{t('admin.noMatches')}</p>
        )}
        {filteredUsers.length > 0 && (
          <ul className="m-[1rem_0_0] list-none p-0">
            {filteredUsers.map((user) => (
              <li key={user.id} className="border-t border-border p-[1rem_0] wrap-anywhere">
                <div className="flex flex-wrap items-center gap-2">
                  <strong>{user.email}</strong>
                  <span className={user.role === 'admin'
                    ? 'rounded-full border border-accent px-[.55rem] py-[.15rem] text-[.75rem] text-accent'
                    : 'rounded-full border border-border px-[.55rem] py-[.15rem] text-[.75rem] text-muted'}>
                    {t(user.role === 'admin' ? 'admin.adminRole' : 'admin.userRole')}
                  </span>
                  <span className={user.isOnline
                    ? 'inline-flex items-center gap-[.35rem] text-[.75rem] text-accent before:h-[.45rem] before:w-[.45rem] before:rounded-full before:bg-current before:content-[""]'
                    : 'inline-flex items-center gap-[.35rem] text-[.75rem] text-muted before:h-[.45rem] before:w-[.45rem] before:rounded-full before:bg-current before:content-[""]'}>
                    {t(user.isOnline ? 'admin.online' : 'admin.offline')}
                  </span>
                </div>
                <p className="mt-[.45rem] mb-0 text-[.9rem] text-muted">{t('admin.createdAt', { time: formatDate(user.createdAt) })}</p>
                {user.isOnline && <p className="mt-[.45rem] mb-0 text-[.9rem] text-muted">{t('admin.lastActive', { time: formatDate(user.lastSeenAt) })}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
