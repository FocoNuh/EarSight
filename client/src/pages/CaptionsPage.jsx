import { useState } from 'react'
import { Mic, Square, Trash2, Keyboard } from 'lucide-react'
import { useSpeechRecognition } from '../hooks/useSpeechRecognition'
import { useWakeLock } from '../hooks/useWakeLock'
import { useT } from '../lib/useT'
import { readNumber, STORAGE_KEYS, writeStorage } from '../lib/storage'

export default function CaptionsPage() {
  const t = useT()
  const {
    supported,
    listening,
    lines,
    interim,
    lastFinal,
    error,
    start,
    stop,
    clear,
    addTyped: addCaption,
  } = useSpeechRecognition()
  const [typed, setTyped] = useState('')
  const [fontScale, setFontScale] = useState(() => readNumber(STORAGE_KEYS.fontScale, 1))
  useWakeLock(listening)

  const addTyped = (event) => {
    event.preventDefault()
    if (!typed.trim()) return
    addCaption(typed)
    setTyped('')
  }

  const changeFontScale = (event) => {
    const next = Number(event.target.value)
    setFontScale(next)
    writeStorage(STORAGE_KEYS.fontScale, next)
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex min-w-0 items-center justify-between pt-[.35rem]"><div className="min-w-0 wrap-anywhere"><p className="m-0 mb-[.85rem] text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('captions.eyebrow')}</p><h1 className="min-w-0 m-0 text-[2.35rem] font-bold tracking-[-.04em] wrap-anywhere">{t('captions.title')}</h1></div>
        <button className="grid h-12 w-12 place-items-center rounded-full border border-border bg-surface p-[1px_6px] text-text" onClick={clear} aria-label={t('captions.clear')}><Trash2 size={20} /></button>
      </div>

      <p className="m-0 text-muted" role="status" aria-live="polite">
        {listening ? t('captions.listening') : supported ? t('captions.ready') : t('captions.unavailable')}
      </p>
      {error && <p className="m-0 border-l-3 border-danger bg-danger-soft p-3 text-warning" role="alert">{t(`speechErrors.${error}`)}</p>}

      <section className="flex max-h-[30rem] min-h-[18rem] flex-col justify-end overflow-y-auto rounded-[1.25rem] border border-border bg-caption-bg p-5" style={{ '--caption-scale': fontScale }} role="log" aria-live="off" aria-label={t('captions.transcript')}>
        {lines.length === 0 && !interim && <p className="my-[1em] self-center text-center text-muted">{t('captions.empty')}</p>}
        {lines.map((line, index) => <p key={`${line}-${index}`} className="my-[.35rem] text-[calc(1.25rem*var(--caption-scale))] leading-[1.35]">{line}</p>)}
        {interim && <p className="my-[.35rem] text-[calc(1.25rem*var(--caption-scale))] leading-[1.35] text-caption-muted">{interim}</p>}
      </section>
      <p className="sr-only" aria-live="polite" aria-atomic="true">{lastFinal}</p>

      <label className="grid grid-cols-[1fr_auto] gap-[.55rem] text-muted" htmlFor="caption-font-scale">
        <span>{t('captions.fontSize')}</span><strong>{Math.round(fontScale * 100)}%</strong>
        <input className="col-span-full w-full accent-accent" id="caption-font-scale" type="range" min="1" max="2.5" step=".1" value={fontScale} onChange={changeFontScale} />
      </label>

      <div className="flex">
        {listening
          ? <button className="inline-flex min-h-[3.25rem] w-full items-center justify-center gap-[.55rem] rounded-full border-0 bg-danger px-[1.15rem] py-3 font-extrabold text-danger-contrast transition-[transform,box-shadow,filter] duration-[160ms] hover:-translate-y-0.5 hover:brightness-[1.06] hover:shadow-[0_.45rem_1.1rem_rgba(0,0,0,.2)] active:translate-y-0 active:scale-[.98]" onClick={stop}><Square size={18} fill="currentColor" /> {t('captions.stop')}</button>
          : <button className="inline-flex min-h-[3.25rem] w-full items-center justify-center gap-[.55rem] rounded-full border-0 bg-accent px-[1.15rem] py-3 font-extrabold text-accent-contrast transition-[transform,box-shadow,filter] duration-[160ms] enabled:hover:-translate-y-0.5 enabled:hover:brightness-[1.06] enabled:hover:shadow-[0_.45rem_1.1rem_rgba(0,0,0,.2)] enabled:active:translate-y-0 enabled:active:scale-[.98] disabled:cursor-progress" onClick={start} disabled={!supported}><Mic size={20} /> {t('captions.start')}</button>}
      </div>

      {!supported && <p className="my-[1em] flex items-center gap-[.45rem] text-[.85rem] text-warning"><Keyboard size={18} /> {t('captions.fallback')}</p>}
      <form className="flex flex-col gap-[.55rem] rounded-2xl bg-surface p-4" onSubmit={addTyped}>
        <label className="font-bold text-muted" htmlFor="typed-caption">{t('captions.typedLabel')}</label>
        <div className="flex gap-[.55rem]"><input className="min-h-12 min-w-0 flex-1 rounded-[.75rem] border border-border bg-input-bg p-3 text-text" id="typed-caption" value={typed} onChange={(event) => setTyped(event.target.value)} placeholder={t('captions.typedPlaceholder')} /><button className="inline-flex min-h-[3.25rem] items-center gap-[.35rem] rounded-[.75rem] border-0 bg-accent px-4 font-extrabold text-accent-contrast" type="submit">{t('captions.add')}</button></div>
      </form>
    </div>
  )
}
