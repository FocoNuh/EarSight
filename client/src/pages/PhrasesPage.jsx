import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Heart, Pencil, Plus, RotateCcw, Trash2, Volume2, X } from 'lucide-react'
import { useT } from '../lib/useT'
import { readJSON, STORAGE_KEYS, writeJSON } from '../lib/storage'

const categories = ['General', 'Pharmacy', 'Doctor', 'Bank', 'Transport']

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `phrase-${Date.now()}-${Math.random()}`
}

function normalizeCustom(value) {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => {
      if (typeof item === 'string') {
        return { id: makeId(), text: item.trim(), category: 'General' }
      }
      if (!item || typeof item !== 'object' || typeof item.text !== 'string') return null
      return {
        id: typeof item.id === 'string' ? item.id : makeId(),
        text: item.text.trim(),
        category: categories.includes(item.category) ? item.category : 'General',
      }
    })
    .filter((item) => item?.text)
}

function normalizeBuiltEdits(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, text]) => key.startsWith('built:') && typeof text === 'string' && text.trim())
      .map(([key, text]) => [key, text.trim()]),
  )
}

function normalizeBuiltDeletes(value) {
  if (!Array.isArray(value)) return []
  return [...new Set(value.filter((key) => typeof key === 'string' && key.startsWith('built:')))]
}

function normalizeFavorites(value, custom, builtPhrases) {
  if (!Array.isArray(value)) return []
  return [...new Set(value.map((item) => {
    if (typeof item !== 'string') return null
    if (item.startsWith('custom:')) {
      return custom.some((phrase) => `custom:${phrase.id}` === item) ? item : null
    }
    if (item.startsWith('built:')) {
      if (builtPhrases.some((phrase) => phrase.key === item)) return item
      const legacyText = item.slice('built:'.length)
      return builtPhrases.find((phrase) => phrase.text === legacyText)?.key || null
    }
    const legacyBuilt = builtPhrases.find((phrase) => phrase.text === item)
    if (legacyBuilt) return legacyBuilt.key
    const customPhrase = custom.find((phrase) => phrase.text === item)
    return customPhrase ? `custom:${customPhrase.id}` : null
  }).filter(Boolean))]
}

export default function PhrasesPage() {
  const t = useT()
  const packs = t('phrases.packs')
  const [builtEdits, setBuiltEdits] = useState(() => normalizeBuiltEdits(
    readJSON(STORAGE_KEYS.builtPhraseEdits, {}),
  ))
  const [builtDeletes, setBuiltDeletes] = useState(() => normalizeBuiltDeletes(
    readJSON(STORAGE_KEYS.builtPhraseDeletes, []),
  ))
  const builtPhrases = categories.flatMap((category) =>
    packs[category].map((text, index) => ({
      key: `built:${category}:${index}`,
      text: builtEdits[`built:${category}:${index}`] || text,
      category,
    })),
  ).filter((phrase) => !builtDeletes.includes(phrase.key))
  const [searchParams] = useSearchParams()
  const requestedCategory = searchParams.get('category')
  const requestedPhrase = searchParams.get('phrase')
  const requestedPhraseIndex = Number(requestedPhrase)
  const [category, setCategory] = useState(
    categories.includes(requestedCategory) ? requestedCategory : 'General',
  )
  const requestedPhraseText = requestedPhrase === null
    ? null
    : builtPhrases.find((phrase) => phrase.key === `built:${category}:${requestedPhraseIndex}`)?.text
  const [custom, setCustom] = useState(() => normalizeCustom(readJSON(STORAGE_KEYS.customPhrases, [])))
  const [favorites, setFavorites] = useState(() => normalizeFavorites(
    readJSON(STORAGE_KEYS.favorites, []),
    custom,
    builtPhrases,
  ))
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [selected, setSelected] = useState(() => (
    requestedPhraseText
      ? {
        key: `built:${category}:${requestedPhraseIndex}`,
        text: requestedPhraseText,
        category,
        custom: false,
      }
      : null
  ))
  const [rotated, setRotated] = useState(false)
  const [draft, setDraft] = useState('')
  const [editingKey, setEditingKey] = useState(null)
  const [editDraft, setEditDraft] = useState('')
  const [pendingDeleteKey, setPendingDeleteKey] = useState(null)
  const [status, setStatus] = useState('')
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const previousFocusRef = useRef(null)

  useEffect(() => {
    writeJSON(STORAGE_KEYS.customPhrases, custom)
  }, [custom])

  useEffect(() => {
    writeJSON(STORAGE_KEYS.builtPhraseEdits, builtEdits)
  }, [builtEdits])

  useEffect(() => {
    writeJSON(STORAGE_KEYS.builtPhraseDeletes, builtDeletes)
  }, [builtDeletes])

  useEffect(() => {
    writeJSON(STORAGE_KEYS.favorites, favorites)
  }, [favorites])

  useEffect(() => {
    if (!selected) return undefined

    closeRef.current?.focus()
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSelected(null)
      if (event.key !== 'Tab') return

      const focusable = [...dialogRef.current?.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled])',
      ) || []]
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previousFocusRef.current?.focus()
    }
  }, [selected])

  const toggleFavorite = (key) => {
    setFavorites((current) => (
      current.includes(key)
        ? current.filter((item) => item !== key)
        : [...current, key]
    ))
  }

  const addCustom = (event) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setCustom((current) => [...current, { id: makeId(), text, category }])
    setDraft('')
  }

  const saveEdit = (event) => {
    event.preventDefault()
    const text = editDraft.trim()
    if (!editingKey || !text) return
    if (editingKey.startsWith('custom:')) {
      const id = editingKey.slice('custom:'.length)
      setCustom((current) => current.map((phrase) => (
        phrase.id === id ? { ...phrase, text } : phrase
      )))
    } else {
      setBuiltEdits((current) => ({ ...current, [editingKey]: text }))
    }
    setEditingKey(null)
    setEditDraft('')
  }

  const deletePhrase = (phrase) => {
    if (phrase.custom) {
      setCustom((current) => current.filter((item) => item.id !== phrase.id))
    } else {
      setBuiltDeletes((current) => (
        current.includes(phrase.key) ? current : [...current, phrase.key]
      ))
      setBuiltEdits((current) => {
        const next = { ...current }
        delete next[phrase.key]
        return next
      })
    }
    setFavorites((current) => current.filter((key) => key !== phrase.key))
    setPendingDeleteKey(null)
    if (editingKey === phrase.key) setEditingKey(null)
  }

  const speak = (text) => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setStatus(t('phrases.unavailable'))
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.onerror = () => setStatus(t('phrases.failed'))
    window.speechSynthesis.speak(utterance)
  }

  const openPhrase = (phrase, event) => {
    previousFocusRef.current = event.currentTarget
    setSelected(phrase)
    setRotated(false)
  }

  const builtInItems = builtPhrases.map((phrase) => ({ ...phrase, custom: false }))
  const customItems = custom.map((phrase) => ({
    key: `custom:${phrase.id}`,
    text: phrase.text,
    category: phrase.category,
    custom: true,
    id: phrase.id,
  }))
  const allItems = [...builtInItems, ...customItems]
  const visibleItems = favoritesOnly
    ? allItems.filter((phrase) => favorites.includes(phrase.key))
    : allItems.filter((phrase) => phrase.category === category)

  return (
    <div className="flex flex-col gap-5">
      <div className="flex min-w-0 items-center justify-between pt-[.35rem]"><div className="min-w-0 wrap-anywhere"><p className="m-0 mb-[.85rem] text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('phrases.eyebrow')}</p><h1 className="min-w-0 m-0 text-[2.35rem] font-bold tracking-[-.04em] wrap-anywhere">{t('phrases.title')}</h1></div></div>
      <div className="flex w-full max-w-full min-w-0 gap-[.55rem] overflow-x-auto pb-[.2rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={t('phrases.filters')}>
        {categories.map((item) => (
          <button
            key={item}
            className={category === item && !favoritesOnly
              ? 'min-h-[2.9rem] flex-none rounded-full border border-accent bg-accent px-[.9rem] py-[.65rem] font-bold text-accent-contrast transition-[border-color,color] duration-[160ms]'
              : 'min-h-[2.9rem] flex-none rounded-full border border-border bg-surface px-[.9rem] py-[.65rem] font-bold text-muted transition-[border-color,color] duration-[160ms] hover:border-accent hover:text-text'}
            onClick={() => { setCategory(item); setFavoritesOnly(false) }}
            aria-pressed={category === item && !favoritesOnly}
          >
            {t(`categories.${item}`)}
          </button>
        ))}
        <button
          className={favoritesOnly
            ? 'min-h-[2.9rem] flex-none rounded-full border border-accent bg-accent px-[.9rem] py-[.65rem] font-bold text-accent-contrast transition-[border-color,color] duration-[160ms]'
            : 'min-h-[2.9rem] flex-none rounded-full border border-border bg-surface px-[.9rem] py-[.65rem] font-bold text-muted transition-[border-color,color] duration-[160ms] hover:border-accent hover:text-text'}
          onClick={() => setFavoritesOnly(true)}
          aria-pressed={favoritesOnly}
        >
          {t('phrases.favorites')}
        </button>
      </div>

      {visibleItems.length === 0 && (
        <p className="my-[1em] text-center text-muted">
          {favoritesOnly ? t('phrases.emptyFavorites') : t('phrases.emptyCategory')}
        </p>
      )}

      <div className="grid grid-cols-1 gap-[.7rem] md:grid-cols-2">
        {visibleItems.map((phrase) => {
          const favorite = favorites.includes(phrase.key)
          return (
            <article className="grid min-h-28 grid-cols-1 items-stretch rounded-[1.35rem] border border-border bg-surface p-[.8rem] transition-[transform,border-color] duration-[160ms] hover:-translate-y-0.5 hover:border-accent" key={phrase.key}>
              {editingKey === phrase.key ? (
                <form className="flex flex-col gap-2" onSubmit={saveEdit}>
                  <label htmlFor="edit-phrase">{t('phrases.editPhrase')}</label>
                  <input
                    className="min-h-12 min-w-0 rounded-[.75rem] border border-border bg-input-bg p-3 text-text"
                    id="edit-phrase"
                    value={editDraft}
                    maxLength={120}
                    onChange={(event) => setEditDraft(event.target.value)}
                  />
                  <button className="min-h-12 rounded-[.75rem] border-0 bg-accent p-[1px_6px] font-extrabold text-accent-contrast" type="submit">{t('phrases.save')}</button>
                </form>
              ) : (
                <button className="min-w-0 border-0 bg-transparent p-[1px_6px] text-left text-[1.15rem] font-bold text-text wrap-anywhere" onClick={(event) => openPhrase(phrase, event)}>
                  {phrase.text}
                </button>
              )}
              <div className="flex flex-wrap items-center justify-end gap-[.45rem]">
                <button
                  className={favorite
                    ? 'inline-flex h-12 w-12 self-start items-center justify-center rounded-full border border-border bg-transparent p-[1px_6px] text-[#ff7e7e]'
                    : 'inline-flex h-12 w-12 self-start items-center justify-center rounded-full border border-border bg-transparent p-[1px_6px] text-muted'}
                  onClick={() => toggleFavorite(phrase.key)}
                  aria-label={favorite
                    ? t('phrases.favoriteRemove', { text: phrase.text })
                    : t('phrases.favoriteAdd', { text: phrase.text })}
                  aria-pressed={favorite}
                >
                  <Heart size={20} fill={favorite ? 'currentColor' : 'none'} />
                </button>
                <button
                  type="button"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-transparent p-[1px_6px] text-muted"
                  onClick={() => { setEditingKey(phrase.key); setEditDraft(phrase.text) }}
                  aria-label={t('phrases.edit', { text: phrase.text })}
                >
                  <Pencil size={18} />
                </button>
                {pendingDeleteKey === phrase.key ? (
                  <div className="grid flex-[1_1_100%] grid-cols-[1fr_auto_auto] items-center gap-[.45rem] border-t border-border pt-[.55rem]">
                    <p className="m-0 text-muted">{t('phrases.deleteConfirm')}</p>
                    <button className="inline-flex min-h-12 items-center justify-center gap-[.35rem] rounded-[.75rem] border border-danger bg-danger-soft px-[.85rem] py-[.65rem] font-extrabold text-danger" onClick={() => deletePhrase(phrase)}>
                      <Trash2 size={18} /> {t('phrases.deleteButton')}
                    </button>
                    <button className="inline-flex min-h-12 items-center justify-center gap-[.35rem] rounded-[.75rem] border border-border bg-transparent px-[.85rem] py-[.65rem] font-extrabold text-text" onClick={() => setPendingDeleteKey(null)}>
                      {t('phrases.cancel')}
                    </button>
                  </div>
                ) : (
                  <button
                    className="inline-flex min-h-12 items-center justify-center gap-[.35rem] rounded-[.75rem] border border-danger bg-danger-soft px-[.85rem] py-[.65rem] font-extrabold text-danger"
                    onClick={() => setPendingDeleteKey(phrase.key)}
                    aria-label={t('phrases.delete', { text: phrase.text })}
                  >
                    <Trash2 size={18} /> {t('phrases.deleteButton')}
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>

      <form className="mt-1 flex flex-col gap-[.55rem] rounded-2xl bg-surface p-4" onSubmit={addCustom}>
        <label className="font-bold text-muted" htmlFor="custom-phrase">{t('phrases.addLabel', { category: t(`categories.${category}`) })}</label>
        <div className="flex gap-[.55rem]">
          <input
            className="min-h-12 min-w-0 flex-1 rounded-[.75rem] border border-border bg-input-bg p-3 text-text"
            id="custom-phrase"
            maxLength={120}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder={t('phrases.placeholder')}
          />
          <button className="inline-flex min-h-[3.25rem] items-center gap-[.35rem] rounded-[.75rem] border-0 bg-accent px-4 font-extrabold text-accent-contrast" type="submit"><Plus size={18} /> {t('phrases.add')}</button>
        </div>
      </form>
      {status && <p className="m-0 text-muted" role="status">{status}</p>}

      {selected && (
        <div
          ref={dialogRef}
          className="fixed inset-0 z-40 flex flex-col items-center justify-center bg-bg p-8 text-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="phrase-dialog-text"
        >
          <button ref={closeRef} className="absolute top-5 right-5 inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface p-0 text-text" onClick={() => setSelected(null)} aria-label={t('phrases.close')}>
            <X size={24} />
          </button>
          <p id="phrase-dialog-text" className={rotated
            ? 'my-8 max-w-[20ch] rotate-180 text-[clamp(2.5rem,12vw,5rem)] leading-[1.05] font-[850] md:text-[5rem]'
            : 'my-8 max-w-[20ch] text-[clamp(2.5rem,12vw,5rem)] leading-[1.05] font-[850] md:text-[5rem]'}>
            {selected.text}
          </p>
          <div className="flex gap-[.65rem]">
            <button className="inline-flex min-h-12 items-center gap-[.4rem] rounded-full border-0 bg-accent px-4 py-[.7rem] font-extrabold text-accent-contrast" onClick={() => setRotated((value) => !value)} aria-pressed={rotated}>
              <RotateCcw size={20} /> {t('phrases.rotate')}
            </button>
            <button className="inline-flex min-h-12 items-center gap-[.4rem] rounded-full border-0 bg-accent px-4 py-[.7rem] font-extrabold text-accent-contrast" onClick={() => speak(selected.text)}>
              <Volume2 size={20} /> {t('phrases.readAloud')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
